// Frontend configuration module for Pillowfort
// Uses Vite environment variables for API and Socket.IO URLs
//
// To override URLs, set these environment variables (in .env or Vercel/etc):
//   VITE_API_URL - backend API base URL
//   VITE_SOCKET_URL - Socket.IO server URL
//
// Safe defaults for local development are provided below.
// Production URLs should be set via the deployment environment.
//
// Vite exposes env vars prefixed with VITE_ to the browser via import.meta.env.
// Only variables starting with VITE_ are exposed to the client.

// Default URLs for local development
const defaultApiUrl = 'http://localhost:3000';
const defaultSocketUrl = 'http://localhost:3000';

// Get API URL from Vite env var, fallback to default
// Vite exposes env vars prefixed with VITE_ to the browser
export const API_URL = import.meta.env.VITE_API_URL || defaultApiUrl;

// Get Socket.IO URL from Vite env var, fallback to default
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || defaultSocketUrl;

// Production mode check
export const isProduction = import.meta.env.MODE === 'production';

// Validate that URLs are not localhost in production
if (isProduction) {
  const productionWarnings = [];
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
    // Runtime warning - will appear in console during dev
    // In production, ensure proper URLs are set via environment
    console.warn('[Pillowfort Config]', ...productionWarnings);
  }
}