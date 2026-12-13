import { useParams, useNavigate } from 'react-router-dom'
import { useState, useRef, useCallback, useEffect } from 'react'
import { CameraFeed, type CameraFeedRef } from '../components/CameraFeed'
import { useWebRTC } from '../hooks/useWebRTC'
import { useSocket } from '../hooks/useSocket'
import type { ConnectionState, RoomParticipant, ParticipantRole } from '../types'

export default function WaitingRoom() {
  const { code } = useParams()
  const navigate = useNavigate()

  // Get stored room info
  const roomCode = code?.toUpperCase() || localStorage.getItem('currentRoomCode') || ''
  const participantToken = localStorage.getItem('currentParticipantToken') || ''
  const participantRole = (localStorage.getItem('currentParticipantRole') as ParticipantRole) || 'A'

  // Local state
  const [localStream, setLocalStream] = useState<MediaStream | null>(null)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [cameraReady, setCameraReady] = useState(false)
  const [otherParticipant, setOtherParticipant] = useState<RoomParticipant | null>(null)
  const [statusMessage, setStatusMessage] = useState('Initializing...')
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false)
  const [connectionState, setConnectionState] = useState<ConnectionState>('INITIALIZING')

  // Refs
  const localCameraRef = useRef<CameraFeedRef>(null)
  const remoteVideoRef = useRef<HTMLVideoElement>(null)
  const hasNavigatedRef = useRef(false)

  // Track other participant ID for signaling
  const otherParticipantIdRef = useRef<string | null>(null)

  // Socket.IO setup for room synchronization
  const {
    connectionState: socketConnectionState,
    sendOffer,
    sendAnswer,
    sendIceCandidate,
  } = useSocket({
    roomCode,
    participantToken,
    participantRole,
    onRoomUpdated: (data) => {
      // Update other participant state from room update
      // data.participants is RoomParticipant[] from the backend
      console.log('Room updated:', data);

      // Find the other participant (not the local one)
      // Use token comparison since participant IDs are unique per session
      const other = data.participants.find(
        (p) => p.token !== participantToken && p.token !== undefined
      );

      if (other) {
        setOtherParticipant({
          id: other.id,
          name: other.name || 'Partner',
          role: other.role,
          connected: other.connected !== undefined ? other.connected : true,
          joinedAt: other.joinedAt || new Date(),
          token: other.token,
          cameraReady: other.cameraReady || false,
        });
      } else if (data.participants.length > 1) {
        // If we can't find the specific other participant, use the second participant
        const secondParticipant = data.participants.find(
          (p) => p.token !== participantToken && p.token !== undefined
        );
        if (secondParticipant) {
          setOtherParticipant({
            id: secondParticipant.id,
            name: secondParticipant.name || 'Partner',
            role: secondParticipant.role,
            connected: secondParticipant.connected !== undefined ? secondParticipant.connected : true,
            joinedAt: secondParticipant.joinedAt || new Date(),
            token: secondParticipant.token,
            cameraReady: secondParticipant.cameraReady || false,
          });
        }
      }

      // Update connection state from room status
      // Map RoomStatus to ConnectionState
      const statusMap: Record<string, ConnectionState> = {
        'WAITING': 'CONNECTING',
        'READY': 'CONNECTED',
        'ACTIVE': 'CONNECTED',
        'COMPLETED': 'DISCONNECTED',
      };
      setConnectionState(statusMap[data.status] || 'CONNECTING');
    },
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
    onError: (error) => {
      console.error('Socket error:', error);
      setStatusMessage(`Connection error: ${error.message}`);
    },
  })

  // Helper to get other participant ID
  const getOtherParticipantId = useCallback((): string => {
    if (otherParticipantIdRef.current) {
      return otherParticipantIdRef.current;
    }
    // Fallback to role-based ID
    return participantRole === 'A' ? 'participant-B' : 'participant-A';
  }, [participantRole]);

  // WebRTC peer connection
  const {
    connectionState: webrtcConnectionState,
    iceConnectionState,
    remoteStream,
    createOffer: _createOffer,
    handleOffer,
    handleAnswer,
    handleIceCandidate,
  } = useWebRTC({
    roomCode,
    participantToken,
    participantRole,
    localStream,
    remoteVideoRef,
    onConnectionStateChange: (_state: ConnectionState) => {
      // Combined state: if socket is connected AND webRTC is connected, we're fully connected
      const combined = socketConnectionState === 'CONNECTED' && webrtcConnectionState === 'CONNECTED' ? 'CONNECTED' : socketConnectionState === 'CONNECTED' ? 'CONNECTING' : 'INITIALIZING';
      setConnectionState(combined);
    },
    onICEConnectionStateChange: (state: import('../types').ICEConnectionState) => {
      console.log('ICE state:', state);
    },
    onRemoteStream: () => {
      console.log('Remote stream received');
      setStatusMessage('Connected!');
    },
    onError: (error: string) => {
      console.error('WebRTC error:', error);
      setStatusMessage(`Connection error: ${error}`);
    },
    sendOffer,
    sendAnswer,
    sendIceCandidate,
    getOtherParticipantId,
  })

  // Derived connection states
  const isConnected = connectionState === 'CONNECTED' && iceConnectionState === 'connected';

  // Handle camera stream
  const handleCameraStream = useCallback(() => {
    setCameraReady(true);
    setCameraError(null);
    setStatusMessage('Camera ready. Connecting...');
  }, []);

  const handleCameraError = useCallback((error: string) => {
    setCameraError(error);
    setCameraReady(false);
    setLocalStream(null);
    setStatusMessage(`Camera error: ${error}`);
  }, []);

  // Navigate to photobooth when both connected
  useEffect(() => {
    if (isConnected && remoteStream && cameraReady && !hasNavigatedRef.current) {
      hasNavigatedRef.current = true;
      // Small delay to ensure connection is stable
      setTimeout(() => {
        navigate(`/room/${roomCode}/booth`);
      }, 500);
    }
  }, [isConnected, remoteStream, cameraReady, roomCode, navigate]);

  // Handle cleanup on leave
  const handleLeave = useCallback(() => {
    if (localCameraRef.current) {
      localCameraRef.current.stopCamera();
    }
    localStorage.removeItem('currentRoomCode');
    localStorage.removeItem('currentParticipantToken');
    localStorage.removeItem('currentParticipantRole');
    navigate('/');
  }, [navigate]);

  if (!roomCode || !participantToken) {
    return (
      <div className="min-h-screen bg-light-surface flex flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-md rounded-2xl bg-light-surface-container-low border border-light-outline-variant p-8 shadow-soft text-center">
          <div className="inline-flex items-center gap-sm text-light-on-surface mb-6">
            <span className="font-headline text-headline-md" data-design-text-token="headline-md">Pillowfort</span>
            <span className="text-light-primary text-title-lg" aria-hidden="true">♡</span>
          </div>
          <h1 className="font-headline text-headline-lg text-light-on-surface mb-2" data-design-text-token="headline-lg">Session expired</h1>
          <p className="text-light-on-surface-variant mb-6">Please create or join a room again.</p>
          <button onClick={() => navigate('/')} className="w-full px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shadow-soft hover:bg-light-primary-container active:scale-95 transition-transform duration-shutter-tap">
            Go to home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-light-surface flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-md rounded-2xl bg-light-surface-container-low border border-light-outline-variant p-8 shadow-soft">
        {/* Header */}
        <div className="inline-flex items-center gap-sm text-light-on-surface mb-6">
          <span className="font-headline text-headline-md" data-design-text-token="headline-md">Pillowfort</span>
          <span className="text-light-primary text-title-lg" aria-hidden="true">♡</span>
        </div>

        <h1 className="font-headline text-headline-lg text-light-on-surface mb-1" data-design-text-token="headline-lg">
          {otherParticipant ? `Waiting for {otherParticipant.name}` : 'Waiting for your person'}
        </h1>
        <p className="text-light-on-surface-variant mb-6">
          Room code: <span className="font-mono text-xl text-light-primary">{roomCode}</span>
        </p>

        {/* Connection Status */}
        <div className="rounded-xl bg-light-surface-container p-4 mb-6">
          <div className="flex items-center gap-sm mb-3">
            <span className={`w-2 h-2 rounded-full ${
              connectionState === 'CONNECTED' ? 'bg-light-tertiary' :
              connectionState === 'CONNECTING' ? 'bg-light-primary animate-pulse' :
              'bg-light-error'
            }`} aria-hidden="true"></span>
            <span className="font-label text-label-md text-light-on-surface" data-design-text-token="label-md">
              {statusMessage}
            </span>
          </div>

          <div className="text-xs text-light-on-surface-variant font-mono">
            {socketConnectionState !== 'CONNECTED' && (
              <>
                Socket: {socketConnectionState} ·
              </>
            )}
            {connectionState !== 'CONNECTED' && (
              <>
                WebRTC: {connectionState}
              </>
            )}
            ICE: {iceConnectionState}
          </div>
        </div>

        {/* Local Camera Preview */}
        <div className="mb-6">
          <label className="block text-light-on-surface-variant font-label text-label-sm mb-2" data-design-text-token="label-sm">
            Your camera preview
          </label>
          <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-light-surface-container-high">
            <CameraFeed
              ref={localCameraRef}
              autoStart={true}
              facingMode="user"
              onStream={handleCameraStream}
              onError={handleCameraError}
              onCameraReady={setCameraReady}
            />
            {cameraError && (
              <div className="absolute inset-0 flex items-center justify-center bg-light-error-container/90 rounded-xl p-4">
                <div className="text-center text-light-on-error-container">
                  <span className="material-symbols-outlined text-4xl mb-2 block">videocam_off</span>
                  <p className="font-body text-body-md mb-2">Camera unavailable</p>
                  <p className="font-body text-body-sm">{cameraError}</p>
                  <button
                    onClick={() => localCameraRef.current?.startCamera('user')}
                    className="mt-3 px-4 py-2 rounded-full bg-light-error text-light-on-error font-label text-label-sm"
                  >
                    Retry camera
                  </button>
                </div>
              </div>
            )}
            {cameraReady && localStream && (
              <div className="absolute top-2 left-2 px-2 py-1 rounded-full bg-light-tertiary/90 text-light-on-surface-variant text-xs font-mono">
                LIVE
              </div>
            )}
          </div>
        </div>

        {/* Other Participant Status */}
        {otherParticipant && (
          <div className="rounded-xl bg-light-secondary-container p-4 mb-6">
            <div className="flex items-center gap-sm">
              <span className={`w-2 h-2 rounded-full ${otherParticipant.connected ? 'bg-light-tertiary' : 'bg-light-error'}`} aria-hidden="true"></span>
              <span className="font-label text-label-md text-light-on-surface" data-design-text-token="label-md">
                {otherParticipant.name} {otherParticipant.connected ? 'is ready' : 'connecting...'}
              </span>
            </div>
            {otherParticipant.cameraReady && (
              <p className="mt-1 text-sm text-light-on-surface-variant">Camera: Ready</p>
            )}
            {!otherParticipant.cameraReady && otherParticipant.connected && (
              <p className="mt-1 text-sm text-light-on-surface-variant">Camera: Starting...</p>
            )}
          </div>
        )}

        {!otherParticipant && (
          <div className="rounded-xl bg-light-secondary-container p-6 mb-6 text-center">
            <span className="material-symbols-outlined text-4xl text-light-secondary">hourglass_empty</span>
            <p className="mt-2 text-light-on-secondary-container">Waiting for your person to join...</p>
            <p className="text-sm text-light-on-surface-variant mt-1">Share the room code: <span className="font-mono text-light-primary">{roomCode}</span></p>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col gap-sm">
          {isConnected && cameraReady && (
            <button
              onClick={() => navigate(`/room/${roomCode}/booth`)}
              className="w-full px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shadow-soft hover:bg-light-primary-container active:scale-95 transition-transform duration-shutter-tap"
            >
              Continue to photobooth
            </button>
          )}

          <button
            onClick={() => setShowLeaveConfirm(true)}
            className="w-full px-6 py-3 rounded-full border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low transition-colors"
          >
            Leave room
          </button>
        </div>

        {/* Leave Confirmation Modal */}
        {showLeaveConfirm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" role="dialog" aria-modal="true">
            <div className="bg-light-surface-container-low rounded-2xl p-6 max-w-sm w-full border border-light-outline-variant shadow-soft">
              <h2 className="font-headline text-headline-sm text-light-on-surface mb-2" data-design-text-token="headline-sm">Leave room?</h2>
              <p className="text-light-on-surface-variant mb-4">Your session will end and the room will be closed.</p>
              <div className="flex gap-sm">
                <button
                  onClick={() => setShowLeaveConfirm(false)}
                  className="flex-1 px-4 py-2 rounded-full border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low"
                >
                  Stay
                </button>
                <button
                  onClick={handleLeave}
                  className="flex-1 px-4 py-2 rounded-full bg-light-error text-light-on-error font-label text-label-md hover:bg-light-error-container"
                >
                  Leave
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}