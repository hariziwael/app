import { useState, useRef, useCallback, useEffect } from 'react'
import type {
  ConnectionState,
  ICEConnectionState,
  RTCIceServer,
  RTCSessionDescriptionInit,
  RTCIceCandidateInit,
} from '../types';

// Import centralized config with TURN support
import { fetchIceServers, getStunOnlyIceServers } from '../config';

interface UseWebRTCOptions {
  roomCode: string;
  participantToken: string;
  participantRole: string;
  localStream: MediaStream | null;
  remoteVideoRef: React.RefObject<HTMLVideoElement | null>;
  onConnectionStateChange?: (state: ConnectionState) => void;
  onICEConnectionStateChange?: (state: ICEConnectionState) => void;
  onRemoteStream?: (stream: MediaStream) => void;
  onError?: (error: string) => void;
  onMicrophoneToggle?: (enabled: boolean) => void;
  // Signaling callbacks - provided by caller (from useSocket)
  sendOffer?: (offer: RTCSessionDescriptionInit, targetParticipantId: string) => void;
  sendAnswer?: (answer: RTCSessionDescriptionInit, targetParticipantId: string) => void;
  sendIceCandidate?: (candidate: RTCIceCandidateInit, targetParticipantId: string) => void;
  getOtherParticipantId?: () => string;
}

interface UseWebRTCReturn {
  connectionState: ConnectionState;
  iceConnectionState: ICEConnectionState;
  remoteStream: MediaStream | null;
  createOffer: () => Promise<void>;
  handleOffer: (offer: RTCSessionDescriptionInit) => Promise<void>;
  handleAnswer: (answer: RTCSessionDescriptionInit) => Promise<void>;
  handleIceCandidate: (candidate: RTCIceCandidateInit) => void;
  addLocalStream: (stream: MediaStream) => void;
  removeLocalStream: () => void;
  restartICE: () => Promise<void>;
  close: () => void;
  toggleMicrophone: () => Promise<boolean>;
  micEnabled: boolean;
}

// Initialize with STUN-only servers, then upgrade when TURN credentials are fetched
const initialIceServers = getStunOnlyIceServers();

export function useWebRTC({
  roomCode,
  participantToken,
  participantRole,
  localStream,
  remoteVideoRef,
  onConnectionStateChange,
  onICEConnectionStateChange,
  onRemoteStream,
  onError,
  onMicrophoneToggle,
  sendOffer,
  sendAnswer,
  sendIceCandidate,
  getOtherParticipantId,
}: UseWebRTCOptions): UseWebRTCReturn {
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const iceCandidateBufferRef = useRef<RTCIceCandidateInit[]>([]);
  const remoteDescriptionSetRef = useRef(false);
  const isCreatingOfferRef = useRef(false);
  const isProcessingOfferRef = useRef(false);

  // ICE servers state - starts with STUN, upgrades to TURN when fetched
  const [iceServers, setIceServers] = useState<RTCIceServer[]>(initialIceServers);

  // Fetch ICE servers from backend (with Cloudflare TURN credentials)
  const fetchAndSetIceServers = useCallback(async () => {
    try {
      const servers = await fetchIceServers(roomCode, participantToken);
      setIceServers(servers);

      // If we already have a peer connection, trigger ICE restart with new servers
      if (peerConnectionRef.current) {
        console.log('[useWebRTC] Updating ICE servers on existing connection');
        // Note: RTCPeerConnection doesn't support dynamic ICE server updates directly
        // A full ICE restart with new configuration would require recreating the connection
        // For now, the new servers will be used for future connections/restarts
      }
    } catch (error) {
      console.warn('[useWebRTC] Failed to fetch ICE servers, using STUN-only:', error);
    }
  }, [roomCode, participantToken]);

  // Fetch ICE servers on mount
  useEffect(() => {
    fetchAndSetIceServers();
  }, [fetchAndSetIceServers]);

  // State
  const [connectionState, setConnectionState] = useState<ConnectionState>('DISCONNECTED');
  const [iceConnectionState, setICEConnectionState] = useState<ICEConnectionState>('new');
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [micEnabled, setMicEnabled] = useState(false);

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
      iceServers: iceServers,
      iceTransportPolicy: 'all',
      bundlePolicy: 'max-bundle',
      rtcpMuxPolicy: 'require',
    });

    // ICE candidate handling - EMIT LOCAL CANDIDATES
    pc.onicecandidate = (event: RTCPeerConnectionIceEvent) => {
      if (event.candidate && sendIceCandidate && getOtherParticipantId) {
        const targetParticipantId = getOtherParticipantId();
        sendIceCandidate(event.candidate.toJSON(), targetParticipantId);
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
    participantRole,
    notifyICEConnectionStateChange,
    notifyConnectionStateChange,
    onError,
    onRemoteStream,
    remoteVideoRef,
    sendIceCandidate,
    getOtherParticipantId,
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

    // Add video tracks only (photo-only - no audio)
    stream.getTracks().forEach((track) => {
      if (track.kind === 'video') {
        pc.addTrack(track, stream);
      }
    });

    // Set initial microphone state - disabled for photo-only
    // micEnabled is managed separately and not requested from camera
    setMicEnabled(false);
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
    setMicEnabled(false);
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
        offerToReceiveAudio: false, // Photo-only - no audio
      });

      await pc.setLocalDescription(offer);

      // EMIT OFFER via signaling callback
      if (sendOffer && getOtherParticipantId) {
        const targetParticipantId = getOtherParticipantId();
        sendOffer(offer, targetParticipantId);
      }
    } catch (err) {
      console.error('Error creating offer:', err);
      notifyConnectionStateChange('FAILED');
      onError?.('Failed to create WebRTC offer');
    } finally {
      isCreatingOfferRef.current = false;
    }
  }, [createPeerConnection, notifyConnectionStateChange, onError, sendOffer, getOtherParticipantId]);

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

      // EMIT ANSWER via signaling callback
      if (sendAnswer && getOtherParticipantId) {
        const targetParticipantId = getOtherParticipantId();
        sendAnswer(answer, targetParticipantId);
      }
    } catch (err) {
      console.error('Error handling offer:', err);
      notifyConnectionStateChange('FAILED');
      onError?.('Failed to handle WebRTC offer');
    } finally {
      isProcessingOfferRef.current = false;
    }
  }, [createPeerConnection, notifyConnectionStateChange, onError, sendAnswer, getOtherParticipantId]);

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

      // EMIT ICE RESTART OFFER
      if (sendOffer && getOtherParticipantId) {
        const targetParticipantId = getOtherParticipantId();
        sendOffer(offer, targetParticipantId);
      }
    } catch (err) {
      console.error('Error restarting ICE:', err);
      onError?.('Failed to restart ICE connection');
    }
  }, [onError, sendOffer, getOtherParticipantId]);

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
    setMicEnabled(false);
    notifyConnectionStateChange('DISCONNECTED');
    notifyICEConnectionStateChange('closed');
  }, [notifyConnectionStateChange, notifyICEConnectionStateChange]);

  // Toggle microphone (photo-only - kept for interface compatibility but not used)
  const toggleMicrophone = useCallback(async (): Promise<boolean> => {
    // Photo-only application - microphone not used
    // Kept for interface compatibility
    const newEnabled = !micEnabled;
    setMicEnabled(newEnabled);
    onMicrophoneToggle?.(newEnabled);
    return newEnabled;
  }, [micEnabled, onMicrophoneToggle]);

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
    toggleMicrophone,
    micEnabled,
  };
}