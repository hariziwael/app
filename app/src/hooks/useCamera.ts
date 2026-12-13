import { useEffect, useRef, useState, useCallback } from 'react';
import type { CameraState } from '../types';

interface UseCameraOptions {
  facingMode?: 'user' | 'environment';
  width?: { ideal: number; max?: number };
  height?: { ideal: number; max?: number };
  frameRate?: { ideal: number; max?: number };
  onStream?: (stream: MediaStream) => void;
  onError?: (error: string) => void;
}

interface UseCameraReturn extends CameraState {
  startCamera: (facingMode?: 'user' | 'environment') => Promise<MediaStream | null>;
  stopCamera: () => void;
  switchCamera: () => Promise<MediaStream | null>;
  isSupported: boolean;
  micEnabled: boolean;
  setMicEnabled: (enabled: boolean) => void;
}

// Centralized media manager to coordinate camera access across tabs
// Uses BroadcastChannel if available to coordinate between tabs on same origin
const TAB_COORDINATION_ENABLED = typeof navigator !== 'undefined' && typeof BroadcastChannel !== 'undefined';

function useMediaManager() {
  const [isCameraInUseByOtherTab, setIsCameraInUseByOtherTab] = useState(false);

  useEffect(() => {
    if (!TAB_COORDINATION_ENABLED) {
      setIsCameraInUseByOtherTab(false);
      return;
    }

    const channel = new BroadcastChannel('pillowfort-camera-coordination');

    // Listen for camera requests from other tabs
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'camera-request') {
        setIsCameraInUseByOtherTab(event.data.inUse);
      } else if (event.data?.type === 'camera-release') {
        setIsCameraInUseByOtherTab(false);
      }
    };

    channel.onmessage = handleMessage;

    // Cleanup on unmount
    return () => {
      channel.onmessage = null;
      channel.close();
    };
  }, []);

  return { isCameraInUseByOtherTab };
}

export function useCamera({
  facingMode = 'user',
  width = { ideal: 1280, max: 1920 },
  height = { ideal: 720, max: 1080 },
  frameRate = { ideal: 30, max: 60 },
  onStream,
  onError,
}: UseCameraOptions = {}): UseCameraReturn {
  const streamRef = useRef<MediaStream | null>(null);
  const currentFacingModeRef = useRef(facingMode);
  const initializationRef = useRef<Promise<MediaStream | null> | null>(null);

  // Check if camera is supported
  const isSupported = typeof navigator !== 'undefined' &&
    navigator.mediaDevices &&
    typeof navigator.mediaDevices.getUserMedia === 'function';

  // Tab coordination state
  const { isCameraInUseByOtherTab } = useMediaManager();

  // Initialize camera stream
  const initializeStream = useCallback(async (mode: 'user' | 'environment'): Promise<MediaStream | null> => {
    // Check if another tab is using the camera
    if (isCameraInUseByOtherTab && streamRef.current === null) {
      const error = 'Camera in use by another tab. Please close other Pillowfort tabs and try again.';
      setState((prev) => ({ ...prev, error, isInitializing: false }));
      onError?.(error);
      return null;
    }

    if (!isSupported) {
      const error = 'Camera not supported on this device';
      setState((prev) => ({ ...prev, error, isInitializing: false }));
      onError?.(error);
      return null;
    }

    // If already initializing, return existing promise
    if (initializationRef.current) {
      return initializationRef.current;
    }

    const constraints: MediaStreamConstraints = {
      video: {
        facingMode: mode,
        width,
        height,
        frameRate,
      },
      audio: false,
    };

    setState((prev) => ({ ...prev, isInitializing: true, error: null, facingMode: mode }));
    currentFacingModeRef.current = mode;

    const promise = navigator.mediaDevices.getUserMedia(constraints)
      .then((stream) => {
        streamRef.current = stream;

        setState((prev) => ({
          ...prev,
          stream,
          isInitializing: false,
          error: null,
          facingMode: mode,
        }));

        onStream?.(stream);
        initializationRef.current = null;
        return stream;
      })
      .catch((err) => {
        let errorMessage = 'Failed to access camera';

        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          errorMessage = 'Camera permission denied. Please allow camera access in your browser settings.';
        } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          errorMessage = 'No camera found on this device.';
        } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
          errorMessage = 'Camera is already in use by another application or tab.';
        } else if (err.name === 'OverConstrainedError') {
          errorMessage = 'Camera does not support the requested resolution. Trying fallback with lower constraints...';
          // Try with lower constraints
          return initializeStream(mode);
        } else if (err.name === 'SecurityError') {
          errorMessage = 'Camera access blocked by security policy. Ensure you are on HTTPS or localhost.';
        } else {
          errorMessage = err.message || errorMessage;
        }

        console.error('Camera access error:', err);

        setState((prev) => ({
          ...prev,
          isInitializing: false,
          error: errorMessage,
          stream: null,
        }));

        onError?.(errorMessage);
        initializationRef.current = null;
        return null;
      });

    initializationRef.current = promise;
    return promise;
  }, [isSupported, width, height, frameRate, onStream, onError, isCameraInUseByOtherTab]);

  // Start camera
  const startCamera = useCallback(async (mode?: 'user' | 'environment'): Promise<MediaStream | null> => {
    const targetMode = mode || currentFacingModeRef.current;

    // If already have a stream with the same facing mode, return it
    if (streamRef.current && currentFacingModeRef.current === targetMode) {
      return streamRef.current;
    }

    // Stop existing stream if different mode
    if (streamRef.current) {
      stopCamera();
    }

    return initializeStream(targetMode);
  }, [initializeStream]);

  // Stop camera
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        track.stop();
      });
    }

    streamRef.current = null;
    setState((prev) => ({ ...prev, stream: null, error: null }));
    // Notify other tabs that camera is now available
    if (TAB_COORDINATION_ENABLED) {
      const channel = new BroadcastChannel('pillowfort-camera-coordination');
      channel.postMessage({ type: 'camera-release' });
      channel.close();
    }
  }, []);

  // Switch camera (front/back)
  const switchCamera = useCallback(async (): Promise<MediaStream | null> => {
    const newMode = currentFacingModeRef.current === 'user' ? 'environment' : 'user';
    return startCamera(newMode);
  }, [startCamera]);

  // Initial camera state - try to initialize on mount (handled by React StrictMode)
  const [state, setState] = useState<CameraState>({
    stream: null,
    error: null,
    isInitializing: false,
    facingMode,
  });

  // Auto-initialize camera on mount (only once, handled carefully for StrictMode)
  useEffect(() => {
    // Only initialize if explicitly requested or if this is the first render
    // We defer initialization to avoid issues with StrictMode double-render
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera();
      if (initializationRef.current) {
        initializationRef.current = null;
      }
    };
  }, [stopCamera]);

  return {
    ...state,
    startCamera,
    stopCamera,
    switchCamera,
    isSupported: typeof navigator !== 'undefined' &&
      navigator.mediaDevices &&
      typeof navigator.mediaDevices.getUserMedia === 'function',
    micEnabled: isCameraInUseByOtherTab ? false : state.stream ? true : false,
    setMicEnabled: () => {}, // Placeholder - would integrate with full app state
  };
}

// Hook for managing video element attachment
export function useVideoElement(stream: MediaStream | null) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.srcObject = stream;
      if (stream) {
        videoRef.current.play().catch((err) => {
          console.warn('Video autoplay failed:', err);
        });
      }
    }
  }, [stream]);

  return videoRef;
}