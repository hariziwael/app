// Frontend configuration module for Pillowfort
// Uses Vite environment variables for API and Socket.IO URLs
//
// To override URLs, set these environment variables (in .env or Vercel/etc):
//   VITE_API_URL - backend API base URL (REQUIRED in production)
//   VITE_SOCKET_URL - Socket.IO server URL (REQUIRED in production)
//
// Vite exposes env vars prefixed with VITE_ to the browser via import.meta.env.
// Only variables starting with VITE_ are exposed to the client.

const isProduction = import.meta.env.MODE === 'production';

// Get API URL from Vite env var - NO localhost fallback in production
function getApiUrl(): string {
  const url = import.meta.env.VITE_API_URL;
  if (!url) {
    if (isProduction) {
      throw new Error('[Pillowfort Config] VITE_API_URL is required in production. Set it in your Cloudflare Workers environment variables.');
    }
    // Local development fallback
    return 'http://localhost:3000';
  }
  if (isProduction && url.includes('localhost')) {
    console.warn('[Pillowfort Config] VITE_API_URL contains localhost in production. This will not work.');
  }
  return url;
}

// Get Socket.IO URL from Vite env var - NO localhost fallback in production
function getSocketUrl(): string {
  const url = import.meta.env.VITE_SOCKET_URL;
  if (!url) {
    if (isProduction) {
      throw new Error('[Pillowfort Config] VITE_SOCKET_URL is required in production. Set it in your Cloudflare Workers environment variables.');
    }
    // Local development fallback
    return 'http://localhost:3000';
  }
  if (isProduction && url.includes('localhost')) {
    console.warn('[Pillowfort Config] VITE_SOCKET_URL contains localhost in production. This will not work.');
  }
  return url;
}

// Production-ready URLs (validated, no localhost fallback in production)
export const API_URL = getApiUrl();
export const SOCKET_URL = getSocketUrl();

// Export production flag for other modules
export { isProduction };

// Validate that URLs are not localhost in production
if (isProduction) {
  const productionWarnings: string[] = [];
  if (API_URL.includes('localhost')) {
    productionWarnings.push(
      'API_URL is set to localhost in production. This will not work in production.'
    );
  }
  if (SOCKET_URL.includes('localhost')) {
    productionWarnings.push(
      'SOCKET_URL is set to localhost in production. This will not work in production.'
    );
  }
  if (productionWarnings.length > 0) {
    console.warn('[Pillowfort Config]', ...productionWarnings);
  }
}

// ============================================
// ICE Server Configuration (Cloudflare Realtime TURN)
// ============================================
// TURN credentials are obtained from the backend at runtime
// They are NOT exposed via Vite environment variables (server-side only)

export interface IceServerConfig {
  iceServers: RTCIceServer[];
  fallback?: boolean;
}

// Cache for ICE servers to avoid repeated requests
let iceServerCache: { data: IceServerConfig; expiresAt: number } | null = null;

/**
 * Fetch ICE server configuration from backend
 * Backend requests temporary credentials from Cloudflare Realtime TURN API
 */
export async function fetchIceServers(roomCode: string, participantToken: string): Promise<RTCIceServer[]> {
  const now = Date.now();

  // Return cached ICE servers if still valid (with 5-minute buffer)
  if (iceServerCache && now < iceServerCache.expiresAt - 5 * 60 * 1000) {
    console.log('[Pillowfort Config] Using cached ICE servers');
    return iceServerCache.data.iceServers;
  }

  try {
    const response = await fetch(`${API_URL}/api/turn/credentials?roomCode=${encodeURIComponent(roomCode)}&participantToken=${encodeURIComponent(participantToken)}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch ICE servers: ${response.status}`);
    }

    const result = await response.json();

    if (!result.success || !result.data?.iceServers) {
      throw new Error('Invalid ICE servers response');
    }

    const iceServers = result.data.iceServers;

    // Cache the ICE servers (TTL from Cloudflare is typically 1 hour)
    // Use a conservative 30-minute cache
    iceServerCache = {
      data: { iceServers, fallback: result.data.fallback },
      expiresAt: now + 30 * 60 * 1000,
    };

    console.log('[Pillowfort Config] Fetched ICE servers:', iceServers.length, result.data.fallback ? '(fallback)' : '');
    return iceServers;

  } catch (error) {
    console.warn('[Pillowfort Config] Failed to fetch ICE servers from backend, using STUN-only fallback:', error);

    // STUN-only fallback
    const fallbackServers: RTCIceServer[] = [
      { urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302', 'stun:stun2.l.google.com:19302'] },
    ];

    iceServerCache = {
      data: { iceServers: fallbackServers, fallback: true },
      expiresAt: now + 5 * 60 * 1000, // Short cache for fallback
    };

    return fallbackServers;
  }
}

/**
 * Get STUN-only ICE servers (synchronous fallback)
 * Used when async fetch is not available or as immediate fallback
 */
export function getStunOnlyIceServers(): RTCIceServer[] {
  return [
    { urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302', 'stun:stun2.l.google.com:19302'] },
  ];
}