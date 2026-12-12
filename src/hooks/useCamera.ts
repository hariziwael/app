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

  const [state, setState] = useState<CameraState>({
    stream: null,
    error: null,
    isInitializing: false,
    facingMode,
  });

  // Check if camera is supported
  const isSupported = typeof navigator !== 'undefined' &&
    navigator.mediaDevices &&
    typeof navigator.mediaDevices.getUserMedia === 'function';

  // Initialize camera stream
  const initializeStream = useCallback(async (mode: 'user' | 'environment'): Promise<MediaStream | null> => {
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
          errorMessage = 'Camera is already in use by another application.';
        } else if (err.name === 'OverconstrainedError') {
          errorMessage = 'Camera does not support the requested resolution. Trying fallback...';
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
  }, [isSupported, width, height, frameRate, onStream, onError]);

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
      streamRef.current = null;
    }

    setState((prev) => ({ ...prev, stream: null, error: null }));
  }, []);

  // Switch camera (front/back)
  const switchCamera = useCallback(async (): Promise<MediaStream | null> => {
    const newMode = currentFacingModeRef.current === 'user' ? 'environment' : 'user';
    return startCamera(newMode);
  }, [startCamera]);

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
    isSupported,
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