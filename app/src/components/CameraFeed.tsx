import { useEffect, useRef, useImperativeHandle, forwardRef, useCallback } from 'react'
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
  capturePhoto: (filter?: string) => Promise<string | null>
  videoRef: React.RefObject<HTMLVideoElement | null>
  micEnabled: boolean
  setMicEnabled: (enabled: boolean) => void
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
    micEnabled,
    setMicEnabled,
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

  // Capture photo from video element
  const capturePhoto = useCallback(async (filter?: string): Promise<string | null> => {
    if (!videoRef.current || !stream) {
      console.warn('Cannot capture photo: video element or stream not available');
      return null;
    }

    const video = videoRef.current;

    // Check if video is ready
    if (video.readyState < 2) { // HAVE_CURRENT_DATA
      console.warn('Video not ready for capture');
      return null;
    }

    try {
      // Create canvas with video dimensions
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        console.error('Failed to get canvas context');
        return null;
      }

      // Set canvas size to video intrinsic size
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      // Apply filter if provided (CSS filter string)
      if (filter && filter !== 'filter-original') {
        ctx.filter = filter;
      }

      // Draw video frame to canvas (mirrored for front camera)
      ctx.save();
      if (facingMode === 'user') {
        // Mirror horizontally for front-facing camera (selfie view)
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      ctx.restore();

      // Convert to data URL (JPEG for smaller size)
      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      return dataUrl;
    } catch (err) {
      console.error('Photo capture failed:', err);
      return null;
    }
  }, [stream, facingMode]);

  // Expose methods via ref
  useImperativeHandle(ref, () => ({
    startCamera,
    stopCamera,
    switchCamera,
    capturePhoto,
    videoRef,
    micEnabled,
    setMicEnabled,
  }), [startCamera, stopCamera, switchCamera, capturePhoto, micEnabled, setMicEnabled]);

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
      {/* Camera error overlay for when stream fails to play */}
      {stream && error && (
        <div className="absolute inset-0 flex items-center justify-center bg-light-error-container/90 rounded-xl p-4">
          <div className="text-center text-light-on-error-container">
            <span className="material-symbols-outlined text-4xl mb-2 block">videocam_off</span>
            <p className="font-body text-body-md mb-2">Camera error</p>
            <p className="font-body text-body-sm">{error}</p>
            <button
              onClick={() => startCamera(facingMode).then((s) => onCameraReady?.(!!s))}
              className="mt-3 px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm"
            >
              Retry
            </button>
          </div>
        </div>
      )}
      {/* "Tap to start camera preview" overlay when video hasn't played yet */}
      {!stream && !isInitializing && !error && (
        <div className="absolute inset-0 flex items-center justify-center bg-light-surface-container-highest/90 rounded-xl p-4">
          <div className="text-center text-light-on-surface-variant">
            <span className="material-symbols-outlined text-4xl mb-2 block">videocam_off</span>
            <p className="font-body text-body-md">Tap to start camera preview</p>
          </div>
        </div>
      )}
    </div>
  );
});

CameraFeedComponent.displayName = 'CameraFeed';

export const CameraFeed = CameraFeedComponent;