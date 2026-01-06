// Security utility functions to prevent CWE vulnerabilities

// Security utility functions to prevent CWE vulnerabilities

/**
 * Sanitize HTML content to prevent XSS (CWE-79)
 * Note: For production use, consider using DOMPurify library for comprehensive XSS protection
 */
export function sanitizeHtml(html: string): string {
  if (!html) return '';

  try {
    // More comprehensive XSS prevention
    return html
      .replace(/[<>"'&]/g, (match) => {
        const entities: Record<string, string> = {
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#x27;',
          '&': '&amp;'
        };
        return entities[match] || match;
      })
      .replace(/javascript:/gi, '')
      .replace(/on\w+\s*=/gi, '')
      .replace(/data:/gi, '')
      .replace(/vbscript:/gi, '');
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('HTML sanitization error:', error);
    return '';
  }
}

/**
 * Validate and sanitize URLs to prevent open redirects (CWE-601)
 */
export function sanitizeUrl(url: string): string {
  if (!url) return '/';

  const allowedDomains = ['localhost', '127.0.0.1'];
  if (typeof window !== 'undefined') {
    allowedDomains.push(window.location.hostname);
  }

  try {
    const urlObj = new URL(url, window?.location?.origin);
    return allowedDomains.includes(urlObj.hostname) ? url : '/';
  } catch {
    return '/';
  }
}

/**
 * Generate cryptographically secure random values (CWE-330)
 * Throws error if secure random is not available
 */
export function secureRandom(): number {
  if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
    return window.crypto.getRandomValues(new Uint32Array(1))[0];
  }

  // For Node.js environments - use dynamic import
  if (typeof globalThis !== 'undefined' && 'crypto' in globalThis) {
    try {
      const nodeCrypto = globalThis.crypto as { getRandomValues?: (arr: Uint32Array) => Uint32Array };
      if (nodeCrypto.getRandomValues) {
        return nodeCrypto.getRandomValues(new Uint32Array(1))[0];
      }
    } catch {
      // Node.js crypto not available via globalThis
    }
  }

  throw new Error('Cryptographically secure random number generation is not available');
}

/**
 * Sanitize log messages to prevent log injection (CWE-117)
 */
export function sanitizeLogMessage(message: string): string {
  if (!message) return '';
  return message
    .replace(/[\r\n]/g, '')
    .replace(/[<>]/g, '')
    .substring(0, 1000);
}

/**
 * Validate input to prevent injection attacks
 */
export function validateInput(input: string, type: 'email' | 'phone' | 'name' | 'text' = 'text'): boolean {
  if (!input || typeof input !== 'string') return false;

  const patterns = {
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    phone: /^[\d\s-+()]+$/,
    name: /^[a-zA-Z\s-'.]+$/,
    text: /^[^<>{}]*$/
  };

  try {
    return patterns[type].test(input) && input.length <= 1000;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Input validation error:', error);
    return false;
  }
}

/**
 * Secure storage wrapper - Note: This provides obfuscation, not encryption
 * For sensitive data, use proper encryption libraries
 */
export const secureStorage = {
  setItem(key: string, value: string): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        // Base64 encoding for basic obfuscation (not security)
        window.localStorage.setItem(key, btoa(value));
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error('Storage error:', error);
      }
    }
  },

  getItem(key: string): string | null {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const value = window.localStorage.getItem(key);
        return value ? atob(value) : null;
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error('Storage decode error:', error);
        return null;
      }
    }
    return null;
  },

  removeItem(key: string): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.removeItem(key);
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error('Storage removal error:', error);
      }
    }
  }
};

/**
 * Safe error message generator to prevent information disclosure (CWE-200)
 */
export function getSafeErrorMessage(): string {
  return 'An error occurred. Please try again.';
}

/**
 * Timing-safe string comparison to prevent timing attacks
 */
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false;
  }

  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }

  return result === 0;
}

/**
 * CSRF token generator and validator
 */
export const csrf = {
  generateToken(): string {
    try {
      return btoa(secureRandom().toString());
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('CSRF token generation error:', error);
      throw new Error('Unable to generate secure CSRF token');
    }
  },

  validateToken(token: string, expectedToken: string): boolean {
    if (!token || !expectedToken || typeof token !== 'string' || typeof expectedToken !== 'string') {
      return false;
    }
    return timingSafeEqual(token, expectedToken);
  }
};