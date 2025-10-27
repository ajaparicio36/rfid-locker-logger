/**
 * Environment configuration utilities
 */

export const config = {
  /**
   * Check if running in development mode
   */
  isDevelopment: import.meta.env.VITE_APP_ENV === 'development',
  
  /**
   * Idle timeout in milliseconds (default: 60 seconds)
   */
  idleTimeout: parseInt(import.meta.env.VITE_IDLE_TIMEOUT || '60') * 1000,
  
  /**
   * LocalStorage key for JWT token
   */
  authTokenKey: import.meta.env.VITE_AUTH_TOKEN_KEY || 'rfid_auth_token',
} as const;
