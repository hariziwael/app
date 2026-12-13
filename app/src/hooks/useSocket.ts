import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import type { ConnectionState, RoomParticipant, RoomStatus, ParticipantRole } from '../types';

// Import centralized config
import { API_URL, SOCKET_URL } from '../config';

// Determine server URL based on environment
// Uses Vite environment variables for API and Socket.IO URLs
// Falls back to localhost for local development
const getServerUrl = (): string => {
  if (typeof window !== 'undefined') {
    // In browser, use the configured SOCKET_URL or fall back to origin
    // Relative URLs work for same-origin development
    return SOCKET_URL;
  }
  // Server-side or fallback: use configured API/SOCKET URL
  return SOCKET_URL || API_URL || 'http://localhost:3000';
};

interface UseSocketOptions {
  roomCode: string;
  participantToken: string;
  participantRole: ParticipantRole;
  onRoomUpdated?: (data: { roomCode: string; participants: RoomParticipant[]; status: RoomStatus }) => void;
  onRoomReady?: (data: { roomCode: string; status: RoomStatus }) => void;
  onError?: (error: { message: string; code: string }) => void;
  onIceServers?: (servers: RTCIceServer[]) => void;
  onWebRTCOffer?: (data: { offer: RTCSessionDescriptionInit; fromParticipantId: string; fromParticipantName: string; fromParticipantRole: ParticipantRole }) => void;
  onWebRTCAnswer?: (data: { answer: RTCSessionDescriptionInit; fromParticipantId: string; fromParticipantName: string; fromParticipantRole: ParticipantRole }) => void;
  onWebRTCIceCandidate?: (data: { candidate: RTCIceCandidateInit; fromParticipantId: string; fromParticipantName: string; fromParticipantRole: ParticipantRole }) => void;
  onRoomExpired?: (data: { message: string }) => void;
  // Photo exchange handlers
  onPhotoReceived?: (data: { photo: { id: string; pose: number; dataUrl: string; timestamp: number; fromParticipantId: string; fromParticipantName: string; fromParticipantRole: ParticipantRole } }) => void;
  onPoseCompleted?: (data: { completedPose: number; nextPose: number; photos: { A: any; B: any } }) => void;
  onSessionCompleted?: (data: { photos: { A: any; B: any } }) => void;
}

interface UseSocketReturn {
  socket: Socket | null;
  connectionState: ConnectionState;
  joinRoom: () => Promise<boolean>;
  leaveRoom: () => void;
  sendOffer: (offer: RTCSessionDescriptionInit, targetParticipantId: string) => void;
  sendAnswer: (answer: RTCSessionDescriptionInit, targetParticipantId: string) => void;
  sendIceCandidate: (candidate: RTCIceCandidateInit, targetParticipantId: string) => void;
  sendParticipantReady: () => void;
  sendHeartbeat: () => void;
  sendPhoto: (photo: { id: string; pose: number; dataUrl: string; timestamp: number }) => void;
  requestPhoto: (pose: number) => void;
}

export function useSocket({
  roomCode,
  participantToken,
  participantRole,
  onRoomUpdated,
  onRoomReady,
  onError,
  onIceServers,
  onWebRTCOffer,
  onWebRTCAnswer,
  onWebRTCIceCandidate,
  onRoomExpired,
  onPhotoReceived,
  onPoseCompleted,
  onSessionCompleted,
}: UseSocketOptions): UseSocketReturn {
  const socketRef = useRef<Socket | null>(null);
  const [connectionState, setConnectionState] = useState<ConnectionState>('INITIALIZING');
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const heartbeatIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const joinedRef = useRef(false);

  // Cleanup function
  const cleanup = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    if (heartbeatIntervalRef.current) {
      clearInterval(heartbeatIntervalRef.current);
      heartbeatIntervalRef.current = null;
    }
    if (socketRef.current) {
      socketRef.current.off('connect');
      socketRef.current.off('disconnect');
      socketRef.current.off('connect_error');
      socketRef.current.off('room-updated');
      socketRef.current.off('room-ready');
      socketRef.current.off('error');
      socketRef.current.off('ice-servers');
      socketRef.current.off('webrtc-offer');
      socketRef.current.off('webrtc-answer');
      socketRef.current.off('webrtc-ice-candidate');
      socketRef.current.off('photo-received');
      socketRef.current.off('pose-completed');
      socketRef.current.off('session-completed');
      socketRef.current.off('room-expired');
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    joinedRef.current = false;
    setConnectionState('DISCONNECTED');
  }, []);

  // Initialize socket connection
  useEffect(() => {
    if (!roomCode || !participantToken) return;

    // Create socket connection
    const serverUrl = getServerUrl();
    const socket = io(serverUrl, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
      extraHeaders: {
        'participant-token': participantToken,
        'participant-role': participantRole,
      },
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 10000,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Socket connected:', socket.id);
      setConnectionState('CONNECTING');

      // Join the room
      socket.emit('join-room', { roomId: roomCode, participantToken }, (response: any) => {
        if (response?.success) {
          joinedRef.current = true;
          setConnectionState('CONNECTED');

          // Start heartbeat
          heartbeatIntervalRef.current = setInterval(() => {
            socket.emit('heartbeat', { roomId: roomCode, participantToken });
          }, 15000);
        } else {
          const error = response?.error || { message: 'Failed to join room', code: 'JOIN_FAILED' };
          setConnectionState('FAILED');
          onError?.(error);
        }
      });
    });

    socket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);
      if (heartbeatIntervalRef.current) {
        clearInterval(heartbeatIntervalRef.current);
        heartbeatIntervalRef.current = null;
      }

      if (reason === 'io server disconnect') {
        // Server initiated disconnect - don't reconnect automatically
        setConnectionState('DISCONNECTED');
      } else if (joinedRef.current) {
        // Unexpected disconnect - try to reconnect
        setConnectionState('RECONNECTING');
      }
    });

    socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      setConnectionState('FAILED');
      onError?.({ message: error.message, code: 'CONNECTION_ERROR' });
    });

    socket.on('room-updated', (data) => {
      onRoomUpdated?.(data);
    });

    socket.on('room-ready', (data) => {
      onRoomReady?.(data);
    });

    socket.on('error', (error) => {
      console.error('Socket error:', error);
      onError?.(error);
    });

    socket.on('ice-servers', (data) => {
      onIceServers?.(data.iceServers);
    });

    socket.on('webrtc-offer', (data) => {
      onWebRTCOffer?.(data);
    });

    socket.on('webrtc-answer', (data) => {
      onWebRTCAnswer?.(data);
    });

    socket.on('webrtc-ice-candidate', (data) => {
      onWebRTCIceCandidate?.(data);
    });

    socket.on('photo-received', (data) => {
      onPhotoReceived?.(data);
    });

    socket.on('pose-completed', (data) => {
      onPoseCompleted?.(data);
    });

    socket.on('session-completed', (data) => {
      onSessionCompleted?.(data);
    });

    socket.on('room-expired', (data) => {
      onRoomExpired?.(data);
      cleanup();
    });

    return () => {
      cleanup();
    };
  }, [roomCode, participantToken, participantRole, onRoomUpdated, onRoomReady, onError, onIceServers, onWebRTCOffer, onWebRTCAnswer, onWebRTCIceCandidate, onRoomExpired, onPhotoReceived, onPoseCompleted, onSessionCompleted, cleanup]);

  const joinRoom = useCallback(async (): Promise<boolean> => {
    if (!socketRef.current || joinedRef.current) return false;

    return new Promise((resolve) => {
      socketRef.current?.emit('join-room', { roomId: roomCode, participantToken }, (response: any) => {
        if (response?.success) {
          joinedRef.current = true;
          setConnectionState('CONNECTED');
          resolve(true);
        } else {
          const error = response?.error || { message: 'Failed to join room', code: 'JOIN_FAILED' };
          setConnectionState('FAILED');
          onError?.(error);
          resolve(false);
        }
      });
    });
  }, [roomCode, participantToken, onError]);

  const leaveRoom = useCallback(() => {
    if (socketRef.current && joinedRef.current) {
      socketRef.current.emit('leave-room', { roomId: roomCode, participantToken });
      joinedRef.current = false;
    }
    cleanup();
  }, [roomCode, participantToken, cleanup]);

  const sendOffer = useCallback((offer: RTCSessionDescriptionInit, targetParticipantId: string) => {
    socketRef.current?.emit('webrtc-offer', {
      roomId: roomCode,
      participantToken,
      offer,
      targetParticipantId,
    });
  }, [roomCode, participantToken]);

  const sendAnswer = useCallback((answer: RTCSessionDescriptionInit, targetParticipantId: string) => {
    socketRef.current?.emit('webrtc-answer', {
      roomId: roomCode,
      participantToken,
      answer,
      targetParticipantId,
    });
  }, [roomCode, participantToken]);

  const sendIceCandidate = useCallback((candidate: RTCIceCandidateInit, targetParticipantId: string) => {
    socketRef.current?.emit('webrtc-ice-candidate', {
      roomId: roomCode,
      participantToken,
      candidate,
      targetParticipantId,
    });
  }, [roomCode, participantToken]);

  const sendParticipantReady = useCallback(() => {
    socketRef.current?.emit('participant-ready', { roomId: roomCode, participantToken });
  }, [roomCode, participantToken]);

  const sendHeartbeat = useCallback(() => {
    socketRef.current?.emit('heartbeat', { roomId: roomCode, participantToken });
  }, [roomCode, participantToken]);

  const sendPhoto = useCallback((photo: { id: string; pose: number; dataUrl: string; timestamp: number }) => {
    socketRef.current?.emit('photo-captured', { roomId: roomCode, participantToken, photo });
  }, [roomCode, participantToken]);

  const requestPhoto = useCallback((pose: number) => {
    socketRef.current?.emit('photo-request', { roomId: roomCode, participantToken, pose });
  }, [roomCode, participantToken]);

  return {
    socket: socketRef.current,
    connectionState,
    joinRoom,
    leaveRoom,
    sendOffer,
    sendAnswer,
    sendIceCandidate,
    sendParticipantReady,
    sendHeartbeat,
    sendPhoto,
    requestPhoto,
  };
}