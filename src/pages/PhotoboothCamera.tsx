import { useParams, useNavigate } from 'react-router-dom'
import { useState, useRef, useCallback, useEffect } from 'react'
import { CameraFeed, type CameraFeedRef } from '../components/CameraFeed'
import { usePeerConnection } from '../components/PeerConnectionManager'
import type { ConnectionState, ParticipantRole } from '../types'

export default function PhotoboothCamera() {
  const { code } = useParams()
  const navigate = useNavigate()

  // Get stored room info
  const roomCode = code?.toUpperCase() || localStorage.getItem('currentRoomCode') || ''
  const participantToken = localStorage.getItem('currentParticipantToken') || ''
  const participantRole = (localStorage.getItem('currentParticipantRole') as ParticipantRole) || 'A'

  // Local state
  const [currentFilter, setCurrentFilter] = useState('filter-vintage')
  const [musicPlaying, setMusicPlaying] = useState(true)
  const [countdown, setCountdown] = useState(3)
  const [showCountdown, setShowCountdown] = useState(false)
  const [currentPose, setCurrentPose] = useState(1)
  const [localStream, setLocalStream] = useState<MediaStream | null>(null)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [cameraReady, setCameraReady] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState<ConnectionState>('INITIALIZING')
  const [isConnected, setIsConnected] = useState(false)

  const poses = [
    { number: 1, title: 'A natural smile', subtitle: 'Natural smile' },
    { number: 2, title: 'Hand heart', subtitle: 'Hand heart' },
    { number: 3, title: 'Funny face', subtitle: 'Funny face' },
    { number: 4, title: 'Send a kiss', subtitle: 'Send a kiss' },
  ]

  const filters = [
    { id: 'filter-original', label: 'Original' },
    { id: 'filter-bw', label: 'B&W' },
    { id: 'filter-warm', label: 'Warm' },
    { id: 'filter-cool', label: 'Cool' },
    { id: 'filter-vintage', label: 'Vintage Film' },
    { id: 'filter-glow', label: 'Soft Glow' },
    { id: 'filter-hd', label: 'HD Enhance' },
  ]

  // Refs
  const localCameraRef = useRef<CameraFeedRef>(null)
  const remoteVideoRef = useRef<HTMLVideoElement>(null)
  const countdownIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // WebRTC peer connection
  const {
    remoteStream,
    isConnected: webrtcConnected,
    isConnecting,
  } = usePeerConnection({
    roomCode,
    participantToken,
    participantRole,
    localStream,
    remoteVideoRef,
    onConnectionStateChange: (state) => {
      setConnectionStatus(state);
    },
    onRemoteStream: () => {
      // Remote stream received
    },
    onError: (error) => {
      console.error('WebRTC error:', error);
    },
    autoStart: true,
  })

  // Sync connection state
  useEffect(() => {
    setIsConnected(webrtcConnected);
  }, [webrtcConnected]);

  // Handle camera stream
  const handleCameraStream = useCallback(() => {
    setCameraReady(true);
    setCameraError(null);
  }, []);

  const handleCameraError = useCallback((error: string) => {
    setCameraError(error);
    setCameraReady(false);
    setLocalStream(null);
  }, []);

  // Countdown logic
  const handleShutter = useCallback(() => {
    if (showCountdown) return;

    setShowCountdown(true)
    setCountdown(3)

    countdownIntervalRef.current = setInterval(() => {
      setCountdown(c => {
        if (c <= 1) {
          if (countdownIntervalRef.current) {
            clearInterval(countdownIntervalRef.current)
            countdownIntervalRef.current = null
          }
          setCurrentPose(p => {
            if (p >= 4) {
              setShowCountdown(false)
              return p
            }
            return p + 1
          })
          return 3
        }
        return c - 1
      })
    }, 1000)
  }, [showCountdown])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current)
      }
    }
  }, [])

  // Determine role-based labels
  const isRoleA = participantRole === 'A'
  const localLabel = isRoleA ? 'You · Local' : 'You · Local'
  const remoteLabel = isRoleA ? 'Partner · Remote' : 'Partner · Remote'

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
    )
  }

  return (
    <div className="min-h-[884px] max-w-md mx-auto px-md py-md flex flex-col justify-between gap-sm bg-light-surface text-light-on-surface font-body antialiased" data-stitch-vh="min-h-[884px]===min-h-screen">
      <header className="flex items-center justify-between gap-sm">
        <div className="inline-flex items-center gap-xs px-sm py-xs rounded-full bg-light-surface-container-low border border-light-outline-variant">
          <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-light-tertiary' : 'bg-light-primary animate-pulse'}`} aria-hidden="true"></span>
          <span className="font-mono text-label-sm text-light-on-surface tabular-nums" data-design-text-token="label-sm">{roomCode}</span>
        </div>
        <button
          id="music-toggle"
          type="button"
          onClick={() => setMusicPlaying(!musicPlaying)}
          className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant"
        >
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">music_note</span>
          <span className="font-label text-label-sm" data-design-text-token="label-sm">Laufey · From The Start</span>
          <span id="music-icon" className="material-symbols-outlined text-body-md" aria-hidden="true">{musicPlaying ? 'pause' : 'play_arrow'}</span>
        </button>
      </header>

      <section className="flex items-center justify-between gap-sm px-xs">
        <div className="flex flex-col">
          <span className="font-mono text-label-sm text-light-primary tabular-nums" data-design-text-token="label-sm">POSE {String(currentPose).padStart(2, '0')} OF 04</span>
          <h1 className="font-headline text-headline-md text-light-on-surface" data-design-text-token="headline-md">{poses[currentPose - 1]?.title || 'A natural smile'}</h1>
        </div>
        <div className="flex items-center gap-xs" aria-label="4 poses progress">
          {[1, 2, 3, 4].map(n => (
            <span
              key={n}
              className={`w-2 h-2 rounded-full ${n <= currentPose ? 'bg-light-primary' : 'bg-light-outline-variant'}`}
            ></span>
          ))}
        </div>
      </section>

      <main className="relative flex-1 min-h-[430px] rounded-2xl overflow-hidden bg-light-surface-container border border-light-outline-variant shadow-sm grid grid-rows-2 gap-xs p-xs">
        {/* Remote Participant Video (top) */}
        <div className="relative rounded-xl overflow-hidden bg-light-surface-container-high">
          {remoteStream ? (
            <>
              <video
                ref={remoteVideoRef}
                className={`w-full h-full object-cover ${currentFilter}`}
                autoPlay
                playsInline
                muted
                aria-label={`${remoteLabel} live camera`}
              />
              <div className="absolute top-sm left-sm px-sm py-xs rounded-full bg-light-surface-container-lowest/90 border border-light-outline-variant inline-flex items-center gap-xs">
                <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-light-tertiary' : 'bg-light-primary animate-pulse'}`} aria-hidden="true"></span>
                <span className="font-label text-label-sm text-light-on-surface" data-design-text-token="label-sm">{remoteLabel}</span>
              </div>
            </>
          ) : (
            <>
              <div className="w-full h-full flex items-center justify-center bg-light-surface-container-highest">
                <div className="text-center text-light-on-surface-variant p-4">
                  <span className="material-symbols-outlined text-4xl mb-2 block">person_outline</span>
                  <p>Waiting for {remoteLabel.split(' ')[0]}...</p>
                  <p className="text-xs font-mono text-light-primary mt-1">{roomCode}</p>
                </div>
              </div>
              <div className="absolute top-sm left-sm px-sm py-xs rounded-full bg-light-surface-container-lowest/90 border border-light-outline-variant inline-flex items-center gap-xs">
                <span className="w-2 h-2 rounded-full bg-light-outline" aria-hidden="true"></span>
                <span className="font-label text-label-sm text-light-on-surface-variant" data-design-text-token="label-sm">{remoteLabel} (connecting)</span>
              </div>
            </>
          )}
        </div>

        {/* Local Camera Preview (bottom) */}
        <div className="relative rounded-xl overflow-hidden bg-light-surface-container-high">
          <CameraFeed
            ref={localCameraRef}
            autoStart={true}
            facingMode="user"
            onStream={handleCameraStream}
            onError={handleCameraError}
            onCameraReady={setCameraReady}
          />
          <div className="absolute bottom-sm left-sm px-sm py-xs rounded-full bg-light-surface-container-lowest/90 border border-light-outline-variant inline-flex items-center gap-xs">
            <span className={`w-2 h-2 rounded-full ${cameraReady ? 'bg-light-tertiary' : 'bg-light-primary animate-pulse'}`} aria-hidden="true"></span>
            <span className="font-label text-label-sm text-light-on-surface" data-design-text-token="label-sm">{localLabel}</span>
          </div>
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
        </div>

        {/* Countdown Overlay */}
        {showCountdown && (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div className="w-24 h-24 rounded-full bg-light-surface-container-lowest/90 border border-light-outline-variant shadow-md flex flex-col items-center justify-center">
              <span id="countdown-num" className="font-display text-display-lg-mobile text-light-primary tabular-nums leading-none" data-design-text-token="display-lg-mobile">{countdown}</span>
              <span className="font-mono text-label-sm text-light-on-surface-variant" data-design-text-token="label-sm">SYNCED</span>
            </div>
          </div>
        )}

        {/* Connection Status Indicator */}
        {!isConnected && (
          <div className="absolute top-2 right-2 z-10" aria-live="polite">
            <div className={`px-2 py-1 rounded-full text-xs font-mono ${isConnecting ? 'bg-light-primary/90 text-light-on-primary' : 'bg-light-error/90 text-light-on-error'}`}>
              {isConnecting ? 'Connecting...' : connectionStatus}
            </div>
          </div>
        )}
      </main>

      <section className="flex items-center gap-xs overflow-x-auto py-xs" aria-label="Camera filters">
        {filters.map(filter => (
          <button
            key={filter.id}
            type="button"
            data-filter={filter.id}
            onClick={() => setCurrentFilter(filter.id)}
            className={`filter-chip shrink-0 px-md py-xs rounded-full font-label text-label-sm ${currentFilter === filter.id ? 'bg-light-primary text-light-on-primary' : 'bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant'}`}
            aria-pressed={currentFilter === filter.id}
            data-design-text-token="label-sm"
          >
            {filter.label}
          </button>
        ))}
      </section>

      <footer className="flex items-center justify-around gap-md py-sm">
        <button
          data-component-id="button-icon"
          data-component-type="button"
          data-component-variant="icon"
          type="button"
          aria-label="Toggle flash"
          className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant shadow-sm active:scale-95 transition-transform duration-shutter-tap"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">flash_auto</span>
        </button>

        <button
          data-component-id="button-icon"
          data-component-type="button"
          data-component-variant="icon"
          type="button"
          aria-label="Retake pose"
          className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant shadow-sm active:scale-95 transition-transform duration-shutter-tap"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">refresh</span>
        </button>

        <button
          id="shutter-btn"
          type="button"
          onClick={handleShutter}
          disabled={showCountdown || !cameraReady || !isConnected}
          aria-label="Capture synchronized photo"
          className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-light-primary text-light-on-primary border-4 border-light-secondary-container shadow-md active:scale-95 transition-transform duration-shutter-tap disabled:opacity-50"
        >
          <span className="material-symbols-outlined text-headline-lg-mobile" aria-hidden="true">photo_camera</span>
        </button>

        <button
          data-component-id="button-icon"
          data-component-type="button"
          data-component-variant="icon"
          type="button"
          onClick={() => localCameraRef.current?.switchCamera()}
          aria-label="Switch camera"
          className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant shadow-sm active:scale-95 transition-transform duration-shutter-tap"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">flip_camera_ios</span>
        </button>

        <button
          data-component-id="button-icon"
          data-component-type="button"
          data-component-variant="icon"
          type="button"
          onClick={() => localCameraRef.current?.stopCamera()}
          aria-label="Stop camera"
          className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant shadow-sm active:scale-95 transition-transform duration-shutter-tap"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">videocam_off</span>
        </button>
      </footer>
    </div>
  )
}