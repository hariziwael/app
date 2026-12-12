import { useEffect, useRef, useState, useCallback } from 'react';
import type {
  ConnectionState,
  ICEConnectionState,
  ParticipantRole,
  RTCIceServer,
} from '../types';

interface UseWebRTCOptions {
  roomCode: string;
  participantToken: string;
  participantRole: ParticipantRole;
  localStream: MediaStream | null;
  remoteVideoRef: React.RefObject<HTMLVideoElement | null>;
  iceServers: RTCIceServer[];
  sendOffer: (offer: RTCSessionDescriptionInit, targetParticipantId: string) => void;
  sendAnswer: (answer: RTCSessionDescriptionInit, targetParticipantId: string) => void;
  sendIceCandidate: (candidate: RTCIceCandidateInit, targetParticipantId: string) => void;
  getOtherParticipantId: () => string;
  onConnectionStateChange?: (state: ConnectionState) => void;
  onICEConnectionStateChange?: (state: ICEConnectionState) => void;
  onRemoteStream?: (stream: MediaStream) => void;
  onError?: (error: string) => void;
}

interface UseWebRTCReturn {
  connectionState: ConnectionState;
  iceConnectionState: ICEConnectionState;
  remoteStream: MediaStream | null;
  createOffer: () => Promise<void>;
  handleOffer: (offer: RTCSessionDescriptionInit) => Promise<void>;
  handleAnswer: (answer: RTCSessionDescriptionInit) => Promise<void>;
  handleIceCandidate: (candidate: RTCIceCandidateInit) => Promise<void>;
  addLocalStream: (stream: MediaStream) => void;
  removeLocalStream: () => void;
  restartICE: () => Promise<void>;
  close: () => void;
}

export function useWebRTC({
  roomCode: _roomCode,
  participantToken: _participantToken,
  participantRole,
  localStream,
  remoteVideoRef,
  iceServers,
  sendOffer,
  sendAnswer,
  sendIceCandidate,
  getOtherParticipantId,
  onConnectionStateChange,
  onICEConnectionStateChange,
  onRemoteStream,
  onError,
}: UseWebRTCOptions): UseWebRTCReturn {
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const iceCandidateBufferRef = useRef<RTCIceCandidateInit[]>([]);
  const remoteDescriptionSetRef = useRef(false);
  const isCreatingOfferRef = useRef(false);
  const isProcessingOfferRef = useRef(false);

  const [connectionState, setConnectionState] = useState<ConnectionState>('DISCONNECTED');
  const [iceConnectionState, setICEConnectionState] = useState<ICEConnectionState>('new');
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);

  // Notify connection state change
  const notifyConnectionStateChange = useCallback((state: ConnectionState) => {
    setConnectionState(state);
    onConnectionStateChange?.(state);
  }, [onConnectionStateChange]);

  // Notify ICE connection state change
  const notifyICEConnectionStateChange = useCallback((state: ICEConnectionState) => {
    setICEConnectionState(state);
    onICEConnectionStateChange?.(state);
  }, [onICEConnectionStateChange]);

  // Create peer connection
  const createPeerConnection = useCallback((): RTCPeerConnection => {
    if (peerConnectionRef.current) {
      return peerConnectionRef.current;
    }

    const pc = new RTCPeerConnection({
      iceServers,
      iceTransportPolicy: 'all',
      bundlePolicy: 'max-bundle',
      rtcpMuxPolicy: 'require',
    });

    // ICE candidate handling
    pc.onicecandidate = (event: RTCPeerConnectionIceEvent) => {
      if (event.candidate) {
        const targetParticipantId = getOtherParticipantId();
        sendIceCandidate(event.candidate, targetParticipantId);
      }
    };

    // ICE connection state change
    pc.oniceconnectionstatechange = () => {
      const state = pc.iceConnectionState;
      notifyICEConnectionStateChange(state);

      if (state === 'connected' || state === 'completed') {
        notifyConnectionStateChange('CONNECTED');
      } else if (state === 'failed') {
        notifyConnectionStateChange('FAILED');
        onError?.('ICE connection failed. Attempting restart...');
        // Trigger ICE restart
        restartICE();
      } else if (state === 'disconnected') {
        notifyConnectionStateChange('RECONNECTING');
      } else if (state === 'closed') {
        notifyConnectionStateChange('DISCONNECTED');
      }
    };

    // Connection state change
    pc.onconnectionstatechange = () => {
      const state = pc.connectionState;
      if (state === 'connected') {
        notifyConnectionStateChange('CONNECTED');
      } else if (state === 'failed') {
        notifyConnectionStateChange('FAILED');
      } else if (state === 'disconnected') {
        notifyConnectionStateChange('RECONNECTING');
      } else if (state === 'closed') {
        notifyConnectionStateChange('DISCONNECTED');
      }
    };

    // Track handling
    pc.ontrack = (event: RTCTrackEvent) => {
      if (event.streams && event.streams[0]) {
        const stream = event.streams[0];
        setRemoteStream(stream);
        onRemoteStream?.(stream);

        if (remoteVideoRef?.current) {
          remoteVideoRef.current.srcObject = stream;
          remoteVideoRef.current.play().catch((err) => {
            console.warn('Remote video play failed:', err);
          });
        }
      }
    };

    // Negotiation needed (for renegotiation)
    pc.onnegotiationneeded = async () => {
      // Only the initiator (role A) should create offers for renegotiation
      if (participantRole === 'A' && !isCreatingOfferRef.current) {
        await createOffer();
      }
    };

    peerConnectionRef.current = pc;
    return pc;
  }, [
    iceServers,
    getOtherParticipantId,
    sendIceCandidate,
    notifyConnectionStateChange,
    notifyICEConnectionStateChange,
    onError,
    remoteVideoRef,
    onRemoteStream,
    participantRole,
  ]);

  // Add local stream to peer connection
  const addLocalStream = useCallback((stream: MediaStream) => {
    const pc = createPeerConnection();

    // Remove existing tracks
    pc.getSenders().forEach((sender) => {
      if (sender.track) {
        pc.removeTrack(sender);
      }
    });

    // Add new tracks
    stream.getTracks().forEach((track) => {
      pc.addTrack(track, stream);
    });
  }, [createPeerConnection]);

  // Remove local stream
  const removeLocalStream = useCallback(() => {
    if (peerConnectionRef.current) {
      peerConnectionRef.current.getSenders().forEach((sender) => {
        if (sender.track) {
          peerConnectionRef.current!.removeTrack(sender);
        }
      });
    }
  }, []);

  // Create offer
  const createOffer = useCallback(async () => {
    if (isCreatingOfferRef.current) return;

    const pc = createPeerConnection();
    isCreatingOfferRef.current = true;
    notifyConnectionStateChange('CONNECTING');

    try {
      const offer = await pc.createOffer({
        offerToReceiveVideo: true,
        offerToReceiveAudio: false,
      });

      await pc.setLocalDescription(offer);

      const targetParticipantId = getOtherParticipantId();
      sendOffer(offer, targetParticipantId);
    } catch (err) {
      console.error('Error creating offer:', err);
      notifyConnectionStateChange('FAILED');
      onError?.('Failed to create WebRTC offer');
    } finally {
      isCreatingOfferRef.current = false;
    }
  }, [createPeerConnection, getOtherParticipantId, sendOffer, notifyConnectionStateChange, onError]);

  // Handle remote offer
  const handleOffer = useCallback(async (offer: RTCSessionDescriptionInit) => {
    if (isProcessingOfferRef.current) return;

    const pc = createPeerConnection();
    isProcessingOfferRef.current = true;

    try {
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      remoteDescriptionSetRef.current = true;

      // Flush buffered ICE candidates
      while (iceCandidateBufferRef.current.length > 0) {
        const candidate = iceCandidateBufferRef.current.shift();
        if (candidate) {
          try {
            await pc.addIceCandidate(new RTCIceCandidate(candidate));
          } catch (err) {
            console.error('Error adding buffered ICE candidate:', err);
          }
        }
      }

      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      const targetParticipantId = getOtherParticipantId();
      sendAnswer(answer, targetParticipantId);
    } catch (err) {
      console.error('Error handling offer:', err);
      notifyConnectionStateChange('FAILED');
      onError?.('Failed to handle WebRTC offer');
    } finally {
      isProcessingOfferRef.current = false;
    }
  }, [createPeerConnection, getOtherParticipantId, sendAnswer, notifyConnectionStateChange, onError]);

  // Handle remote answer
  const handleAnswer = useCallback(async (answer: RTCSessionDescriptionInit) => {
    const pc = peerConnectionRef.current;
    if (!pc) return;

    try {
      await pc.setRemoteDescription(new RTCSessionDescription(answer));
      remoteDescriptionSetRef.current = true;

      // Flush buffered ICE candidates
      while (iceCandidateBufferRef.current.length > 0) {
        const candidate = iceCandidateBufferRef.current.shift();
        if (candidate) {
          try {
            await pc.addIceCandidate(new RTCIceCandidate(candidate));
          } catch (err) {
            console.error('Error adding buffered ICE candidate:', err);
          }
        }
      }
    } catch (err) {
      console.error('Error handling answer:', err);
      notifyConnectionStateChange('FAILED');
      onError?.('Failed to handle WebRTC answer');
    }
  }, [notifyConnectionStateChange, onError]);

  // Handle ICE candidate
  const handleIceCandidate = useCallback(async (candidate: RTCIceCandidateInit) => {
    const pc = peerConnectionRef.current;
    if (!pc) return;

    try {
      if (remoteDescriptionSetRef.current) {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      } else {
        // Buffer candidate until remote description is set
        iceCandidateBufferRef.current.push(candidate);
      }
    } catch (err) {
      console.error('Error adding ICE candidate:', err);
    }
  }, []);

  // Restart ICE connection
  const restartICE = useCallback(async () => {
    const pc = peerConnectionRef.current;
    if (!pc) return;

    try {
      // Create offer with ICE restart
      const offer = await pc.createOffer({ iceRestart: true });
      await pc.setLocalDescription(offer);

      const targetParticipantId = getOtherParticipantId();
      sendOffer(offer, targetParticipantId);
    } catch (err) {
      console.error('Error restarting ICE:', err);
      onError?.('Failed to restart ICE connection');
    }
  }, [getOtherParticipantId, sendOffer, onError]);

  // Close peer connection
  const close = useCallback(() => {
    if (peerConnectionRef.current) {
      peerConnectionRef.current.onicecandidate = null;
      peerConnectionRef.current.oniceconnectionstatechange = null;
      peerConnectionRef.current.onconnectionstatechange = null;
      peerConnectionRef.current.ontrack = null;
      peerConnectionRef.current.onnegotiationneeded = null;

      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }

    iceCandidateBufferRef.current = [];
    remoteDescriptionSetRef.current = false;
    setRemoteStream(null);
    notifyConnectionStateChange('DISCONNECTED');
    notifyICEConnectionStateChange('closed');
  }, [notifyConnectionStateChange, notifyICEConnectionStateChange]);

  // Handle local stream changes
  useEffect(() => {
    if (localStream) {
      addLocalStream(localStream);
    } else {
      removeLocalStream();
    }

    return () => {
      removeLocalStream();
    };
  }, [localStream, addLocalStream, removeLocalStream]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      close();
    };
  }, [close]);

  return {
    connectionState,
    iceConnectionState,
    remoteStream,
    createOffer,
    handleOffer,
    handleAnswer,
    handleIceCandidate,
    addLocalStream,
    removeLocalStream,
    restartICE,
    close,
  };
}