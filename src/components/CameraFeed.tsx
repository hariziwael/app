import { useEffect, useRef, useImperativeHandle, forwardRef } from 'react'
import { useCamera, useVideoElement } from '../hooks/useCamera'

export interface CameraFeedProps {
  facingMode?: 'user' | 'environment'
  width?: { ideal: number; max?: number }
  height?: { ideal: number; max?: number }
  frameRate?: { ideal: number; max?: number }
  onStream?: (stream: MediaStream) => void
  onError?: (error: string) => void
  onCameraReady?: (ready: boolean) => void
  autoStart?: boolean
}

export interface CameraFeedRef {
  startCamera: (facingMode?: 'user' | 'environment') => Promise<MediaStream | null>
  stopCamera: () => void
  switchCamera: () => Promise<MediaStream | null>
  videoRef: React.RefObject<HTMLVideoElement | null>
}

const CameraFeedComponent = forwardRef<CameraFeedRef, CameraFeedProps>(({
  facingMode = 'user',
  width = { ideal: 1280, max: 1920 },
  height = { ideal: 720, max: 1080 },
  frameRate = { ideal: 30, max: 60 },
  onStream,
  onError,
  onCameraReady,
  autoStart = true,
}, ref) => {
  const videoRef = useRef<HTMLVideoElement | null>(null)

  const {
    stream,
    error,
    isInitializing,
    startCamera,
    stopCamera,
    switchCamera,
    isSupported,
  } = useCamera({
    facingMode,
    width,
    height,
    frameRate,
    onStream,
    onError: (err) => {
      onError?.(err);
      onCameraReady?.(false);
    },
  })

  // Attach video element to camera hook
  useVideoElement(stream);

  // Auto-start camera
  useEffect(() => {
    if (autoStart && isSupported) {
      startCamera(facingMode).then((stream) => {
        onCameraReady?.(!!stream);
      });
    }
  }, [autoStart, isSupported, facingMode, startCamera, onCameraReady]);

  // Notify camera ready state changes
  useEffect(() => {
    onCameraReady?.(!isInitializing && !!stream && !error);
  }, [stream, error, isInitializing, onCameraReady]);

  // Expose methods via ref
  useImperativeHandle(ref, () => ({
    startCamera,
    stopCamera,
    switchCamera,
    videoRef,
  }), [startCamera, stopCamera, switchCamera]);

  if (!isSupported) {
    return (
      <div className="w-full h-full bg-light-surface-container-high flex items-center justify-center rounded-xl">
        <div className="text-center text-light-on-surface-variant p-4">
          <span className="material-symbols-outlined text-4xl mb-2 block">videocam_off</span>
          <p>Camera not supported on this device</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      <video
        ref={videoRef}
        className="w-full h-full object-cover rounded-xl"
        autoPlay
        playsInline
        muted
        aria-label="Camera feed"
      />
      {isInitializing && (
        <div className="absolute inset-0 flex items-center justify-center bg-light-surface-container-highest/80 rounded-xl">
          <div className="text-center text-light-on-surface-variant">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-light-primary border-t-transparent mx-auto mb-2" />
            <p className="font-label text-label-md">Starting camera...</p>
          </div>
        </div>
      )}
      {error && !stream && (
        <div className="absolute inset-0 flex items-center justify-center bg-light-error-container/90 rounded-xl p-4">
          <div className="text-center text-light-on-error-container">
            <span className="material-symbols-outlined text-4xl mb-2 block">error</span>
            <p className="font-body text-body-md mb-2">Camera unavailable</p>
            <p className="font-body text-body-sm">{error}</p>
          </div>
        </div>
      )}
    </div>
  );
});

CameraFeedComponent.displayName = 'CameraFeed';

export const CameraFeed = CameraFeedComponent;