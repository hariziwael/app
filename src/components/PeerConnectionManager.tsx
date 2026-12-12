import { useEffect, useRef, useState, useCallback } from 'react'
import { useWebRTC } from '../hooks/useWebRTC'
import { useSocket } from '../hooks/useSocket'
import type { ConnectionState, ICEConnectionState, ParticipantRole, RTCIceServer } from '../types'

export interface PeerConnectionManagerProps {
  roomCode: string
  participantToken: string
  participantRole: ParticipantRole
  localStream: MediaStream | null
  remoteVideoRef: React.RefObject<HTMLVideoElement | null>
  onConnectionStateChange?: (state: ConnectionState) => void
  onICEConnectionStateChange?: (state: ICEConnectionState) => void
  onRemoteStream?: (stream: MediaStream) => void
  onError?: (error: string) => void
  autoStart?: boolean
}

export function PeerConnectionManager({
  roomCode,
  participantToken,
  participantRole,
  localStream,
  remoteVideoRef,
  onConnectionStateChange,
  onICEConnectionStateChange,
  onRemoteStream,
  onError,
  autoStart = true,
}: PeerConnectionManagerProps) {
  const [iceServers, setIceServers] = useState<RTCIceServer[]>([])
  const [socketConnected, setSocketConnected] = useState(false)
  const otherParticipantIdRef = useRef<string | null>(null)

  // Get other participant ID based on role
  const getOtherParticipantId = useCallback((): string => {
    if (otherParticipantIdRef.current) {
      return otherParticipantIdRef.current
    }
    // Fallback to role-based ID (will be updated from socket events)
    return participantRole === 'A' ? 'participant-B' : 'participant-A'
  }, [participantRole])

  // Socket connection
  const {
    connectionState: socketConnectionState,
    sendOffer,
    sendAnswer,
    sendIceCandidate,
    sendParticipantReady,
  } = useSocket({
    roomCode,
    participantToken,
    participantRole,
    onIceServers: (servers) => {
      setIceServers(servers);
    },
    onWebRTCOffer: (data) => {
      // Store the other participant's ID
      otherParticipantIdRef.current = data.fromParticipantId;
      handleOffer(data.offer);
    },
    onWebRTCAnswer: (data) => {
      otherParticipantIdRef.current = data.fromParticipantId;
      handleAnswer(data.answer);
    },
    onWebRTCIceCandidate: (data) => {
      otherParticipantIdRef.current = data.fromParticipantId;
      handleIceCandidate(data.candidate);
    },
    onRoomUpdated: (data) => {
      // Find the other participant's ID
      const other = data.participants.find(p => p.id !== otherParticipantIdRef.current && p.token !== participantToken);
      if (other) {
        otherParticipantIdRef.current = other.id;
      }
    },
    onError: (error) => {
      onError?.(error.message);
    },
  })

  // WebRTC connection
  const {
    connectionState,
    iceConnectionState,
    remoteStream,
    createOffer,
    handleOffer,
    handleAnswer,
    handleIceCandidate,
    restartICE,
    close,
  } = useWebRTC({
    roomCode,
    participantToken,
    participantRole,
    localStream,
    remoteVideoRef,
    iceServers,
    sendOffer,
    sendAnswer,
    sendIceCandidate,
    getOtherParticipantId,
    onConnectionStateChange: (state) => {
      onConnectionStateChange?.(state);
    },
    onICEConnectionStateChange: (state) => {
      onICEConnectionStateChange?.(state);
    },
    onRemoteStream: (stream) => {
      onRemoteStream?.(stream);
    },
    onError: (error) => {
      onError?.(error);
    },
  })

  // Track socket connection state
  useEffect(() => {
    setSocketConnected(socketConnectionState === 'CONNECTED');
  }, [socketConnectionState]);

  // Auto-start connection when socket is connected and we have a local stream
  useEffect(() => {
    if (autoStart && socketConnected && localStream && participantRole === 'A') {
      // Participant A initiates the connection
      createOffer();
    }
  }, [autoStart, socketConnected, localStream, participantRole, createOffer]);

  // Notify when participant is ready (camera initialized)
  useEffect(() => {
    if (socketConnected && localStream) {
      sendParticipantReady();
    }
  }, [socketConnected, localStream, sendParticipantReady]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      close();
    };
  }, [close]);

  // Combined connection state - prioritizes WebRTC state but considers socket
  const combinedConnectionState: ConnectionState = socketConnected
    ? connectionState
    : 'CONNECTING';

  return {
    connectionState: combinedConnectionState,
    iceConnectionState,
    remoteStream,
    isConnected: combinedConnectionState === 'CONNECTED' && iceConnectionState === 'connected',
    isConnecting: combinedConnectionState === 'CONNECTING' || iceConnectionState === 'checking',
    restartICE,
  };
}

// Hook version for easier use in functional components
export function usePeerConnection({
  roomCode,
  participantToken,
  participantRole,
  localStream,
  remoteVideoRef,
  onConnectionStateChange,
  onICEConnectionStateChange,
  onRemoteStream,
  onError,
  autoStart = true,
}: PeerConnectionManagerProps) {
  const [iceServers, setIceServers] = useState<RTCIceServer[]>([])
  const [socketConnected, setSocketConnected] = useState(false)
  const otherParticipantIdRef = useRef<string | null>(null)

  const getOtherParticipantId = useCallback((): string => {
    if (otherParticipantIdRef.current) {
      return otherParticipantIdRef.current
    }
    return participantRole === 'A' ? 'participant-B' : 'participant-A'
  }, [participantRole])

  const {
    connectionState: socketConnectionState,
    sendOffer,
    sendAnswer,
    sendIceCandidate,
    sendParticipantReady,
  } = useSocket({
    roomCode,
    participantToken,
    participantRole,
    onIceServers: (servers) => setIceServers(servers),
    onWebRTCOffer: (data) => {
      otherParticipantIdRef.current = data.fromParticipantId;
      handleOffer(data.offer);
    },
    onWebRTCAnswer: (data) => {
      otherParticipantIdRef.current = data.fromParticipantId;
      handleAnswer(data.answer);
    },
    onWebRTCIceCandidate: (data) => {
      otherParticipantIdRef.current = data.fromParticipantId;
      handleIceCandidate(data.candidate);
    },
    onRoomUpdated: (data) => {
      const other = data.participants.find(p => p.id !== otherParticipantIdRef.current && p.token !== participantToken);
      if (other) otherParticipantIdRef.current = other.id;
    },
    onError: (error) => onError?.(error.message),
  })

  const {
    connectionState,
    iceConnectionState,
    remoteStream,
    createOffer,
    handleOffer,
    handleAnswer,
    handleIceCandidate,
    restartICE,
    close,
  } = useWebRTC({
    roomCode,
    participantToken,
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
  })

  useEffect(() => {
    setSocketConnected(socketConnectionState === 'CONNECTED');
  }, [socketConnectionState]);

  useEffect(() => {
    if (autoStart && socketConnected && localStream && participantRole === 'A') {
      createOffer();
    }
  }, [autoStart, socketConnected, localStream, participantRole, createOffer]);

  useEffect(() => {
    if (socketConnected && localStream) {
      sendParticipantReady();
    }
  }, [socketConnected, localStream, sendParticipantReady]);

  useEffect(() => () => close(), [close]);

  const combinedConnectionState: ConnectionState = socketConnected ? connectionState : 'CONNECTING';

  return {
    connectionState: combinedConnectionState,
    iceConnectionState,
    remoteStream,
    isConnected: combinedConnectionState === 'CONNECTED' && iceConnectionState === 'connected',
    isConnecting: combinedConnectionState === 'CONNECTING' || iceConnectionState === 'checking',
    restartICE,
  };
}