// Shared types for frontend - mirrors backend types

export type RoomStatus = 'WAITING' | 'READY' | 'ACTIVE' | 'COMPLETED';

export type ParticipantRole = 'A' | 'B';

// Connection states for WebRTC and Socket.IO
export type ConnectionState = 'INITIALIZING' | 'CONNECTING' | 'CONNECTED' | 'DISCONNECTED' | 'RECONNECTING' | 'FAILED';
export type ICEConnectionState = 'new' | 'checking' | 'connected' | 'completed' | 'failed' | 'disconnected' | 'closed';

// WebRTC types
export type RTCIceServer = {
  urls: string | string[];
  username?: string;
  credential?: string;
};

// Re-export WebRTC types for convenience
export type RTCSessionDescriptionInit = globalThis.RTCSessionDescriptionInit;
export type RTCIceCandidateInit = globalThis.RTCIceCandidateInit;

export interface RoomParticipant {
  id: string;
  name: string;
  role: ParticipantRole;
  connected: boolean;
  joinedAt: Date;
  token: string;
  cameraReady?: boolean;
  cameraError?: string;
}

export interface Room {
  id: string;
  roomCode: string;
  participants: RoomParticipant[];
  status: RoomStatus;
  createdAt: Date;
  expiresAt: Date;
  currentPose?: number;
  photosTaken?: number;
}

export interface CreateRoomRequest {
  displayName: string;
}

export interface JoinRoomRequest {
  roomCode: string;
  displayName: string;
}

export const SocketEvent = {
  JoinRoom: 'join-room',
  LeaveRoom: 'leave-room',
  ParticipantReady: 'participant-ready',
  Heartbeat: 'heartbeat',
  WebRTCOffer: 'webrtc-offer',
  WebRTCAnswer: 'webrtc-answer',
  WebRTCIceCandidate: 'webrtc-ice-candidate',
} as const

export const SocketResponse = {
  RoomUpdated: 'room-updated',
  ParticipantJoined: 'participant-joined',
  ParticipantLeft: 'participant-left',
  RoomReady: 'room-ready',
  RoomExpired: 'room-expired',
  Error: 'error',
  IceServers: 'ice-servers',
} as const

export const ErrorCode = {
  InvalidRoomCode: 'INVALID_ROOM_CODE',
  RoomNotFound: 'ROOM_NOT_FOUND',
  RoomExpired: 'ROOM_EXPIRED',
  RoomFull: 'ROOM_FULL',
  DuplicateJoin: 'DUPLICATE_JOIN',
  InvalidToken: 'INVALID_TOKEN',
} as const

export type SocketEventType = typeof SocketEvent[keyof typeof SocketEvent]
export type SocketResponseType = typeof SocketResponse[keyof typeof SocketResponse]
export type ErrorCodeType = typeof ErrorCode[keyof typeof ErrorCode]

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: ErrorCodeType;
    message: string;
  };
  timestamp: Date;
}

export interface CreateRoomResponse {
  roomCode: string;
  roomId: string;
  invitationUrl: string;
  participantToken: string;
  participantRole: ParticipantRole;
  status: RoomStatus;
}

export interface JoinRoomResponse {
  roomCode: string;
  participantToken: string;
  participantRole: ParticipantRole;
  status: RoomStatus;
  otherParticipant?: {
    name: string;
    role: ParticipantRole;
  };
  isReconnect?: boolean;
}

export interface ErrorResponse {
  success: boolean;
  error: {
    code: ErrorCodeType;
    message: string;
  };
  timestamp: Date;
}

// WebRTC signaling types
export interface WebRTCOfferData {
  offer: RTCSessionDescriptionInit;
  fromParticipantId: string;
  fromParticipantName: string;
  fromParticipantRole: ParticipantRole;
}

export interface WebRTCAnswerData {
  answer: RTCSessionDescriptionInit;
  fromParticipantId: string;
  fromParticipantName: string;
  fromParticipantRole: ParticipantRole;
}

export interface WebRTCIceCandidateData {
  candidate: RTCIceCandidateInit;
  fromParticipantId: string;
  fromParticipantName: string;
  fromParticipantRole: ParticipantRole;
}

export interface IceServersData {
  iceServers: RTCIceServer[];
}

// Camera state
export interface CameraState {
  stream: MediaStream | null;
  error: string | null;
  isInitializing: boolean;
  facingMode: 'user' | 'environment';
}