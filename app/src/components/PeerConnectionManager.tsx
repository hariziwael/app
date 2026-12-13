import { useEffect, useRef } from 'react'
import { useWebRTC } from '../hooks/useWebRTC'
import { useSocket } from '../hooks/useSocket'
import type { ConnectionState, ICEConnectionState, ParticipantRole, RoomParticipant, RoomStatus } from '../types'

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
  onRoomUpdated?: (data: { participants: RoomParticipant[]; status: RoomStatus }) => void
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
  onRoomUpdated: externalOnRoomUpdated,
  autoStart = true,
}: PeerConnectionManagerProps) {
  // Track other participant ID using ref - this is the deterministic identifier
  const otherParticipantIdRef = useRef<string | null>(null)

  // Socket connection setup
  const {
    connectionState: socketConnectionState,
    sendParticipantReady,
  } = useSocket({
    roomCode,
    participantToken,
    participantRole,
    onIceServers: () => {
      // Ice servers are handled via the ICE configuration in useWebRTC
    },
    onWebRTCOffer: (data) => {
      // Store the other participant's ID from the offer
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
      // Update participant state from room state
      // The backend sends participants: RoomParticipant[]
      // Find the other participant (not the local one)
      const myParticipantId = participantRole === 'A' ? 'participant-A' : 'participant-B';
      const other = data.participants.find(p => p.id !== myParticipantId && p.token !== participantToken);
      if (other) {
        otherParticipantIdRef.current = other.id;
      }
      externalOnRoomUpdated?.(data);
    },
    onError: (error) => {
      onError?.(error.message);
    },
  })

  // WebRTC peer connection with Perfect Negotiation pattern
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

  // Auto-start connection when socket is connected and we have a local stream
  useEffect(() => {
    if (autoStart && socketConnectionState === 'CONNECTED' && localStream && participantRole === 'A') {
      createOffer();
    }
  }, [autoStart, socketConnectionState, localStream, participantRole, createOffer]);

  // Notify when participant is ready (camera initialized)
  useEffect(() => {
    if (socketConnectionState === 'CONNECTED' && localStream) {
      sendParticipantReady();
    }
  }, [socketConnectionState, localStream, sendParticipantReady]);

  // Combined connection state - prioritizes WebRTC state but considers socket
  const combinedConnectionState: ConnectionState = socketConnectionState === 'CONNECTED'
    ? connectionState
    : 'CONNECTING';

  return {
    connectionState: combinedConnectionState,
    iceConnectionState,
    remoteStream,
    isConnected: combinedConnectionState === 'CONNECTED' && iceConnectionState === 'connected',
    isConnecting: combinedConnectionState === 'CONNECTING' || iceConnectionState === 'checking',
    otherParticipantId: otherParticipantIdRef.current,
    getOtherParticipantId: () => otherParticipantIdRef.current || (participantRole === 'A' ? 'participant-B' : 'participant-A'),
    restartICE,
    close,
    onRoomUpdated: (data: { participants: RoomParticipant[]; status: RoomStatus }) => {
      // Update participant state from room
      const myParticipantId = participantRole === 'A' ? 'participant-A' : 'participant-B';
      const other = data.participants.find(p => p.id !== myParticipantId && p.token !== participantToken);
      if (other) {
        otherParticipantIdRef.current = other.id;
      }
      externalOnRoomUpdated?.(data);
    },
  };
}