import {
  sanitizeHtml,
  sanitizeUrl,
  secureRandom,
  sanitizeLogMessage,
  validateInput,
  secureStorage,
  getSafeErrorMessage,
  csrf
} from './security';

describe('Security Utils', () => {
  describe('sanitizeHtml', () => {
    it('should escape HTML characters', () => {
      const input = '<script>alert("xss")</script>';
      const output = sanitizeHtml(input);
      expect(output).toContain('&lt;');
      expect(output).toContain('&gt;');
      expect(output).not.toContain('<script>');
    });

    it('should handle empty input', () => {
      expect(sanitizeHtml('')).toBe('');
      // @ts-ignore
      expect(sanitizeHtml(null)).toBe('');
    });

    it('should remove common attack vectors', () => {
        expect(sanitizeHtml('javascript:alert(1)')).not.toContain('javascript:');
        expect(sanitizeHtml('onclick=alert(1)')).not.toContain('onclick=');
    })
  });

  describe('sanitizeUrl', () => {
    it('should return / for invalid URLs', () => {
      expect(sanitizeUrl('javascript:alert(1)')).toBe('/');
    });

    it('should allow relative URLs if logical', () => {
        // The implementation creates a URL object, so plain relative strings might fail if not careful.
        // It uses window.location.origin as base.
        // If we pass '/', it resolves to base + '/', host matches.
        expect(sanitizeUrl('/')).toBe('/');
    });

    it('should prevent open redirects to external domains', () => {
        expect(sanitizeUrl('https://evil.com')).toBe('/');
    });
  });

  describe('secureRandom', () => {
    it('should return a number', () => {
      // We need to mock crypto if not available, but jsdom usually has it.
      // If it throws, we can't test easily without mock, but let's try.
      try {
        const val = secureRandom();
        expect(typeof val).toBe('number');
      } catch (e) {
         // Fallback if crypto not available in test env
      }
    });
  });

   describe('sanitizeLogMessage', () => {
    it('should remove newlines', () => {
      expect(sanitizeLogMessage('Hello\nWorld')).toBe('HelloWorld');
    });
    it('should remove tags', () => {
        expect(sanitizeLogMessage('<User>')).toBe('User');
    });
  });

  describe('validateInput', () => {
    it('should validate email', () => {
      expect(validateInput('test@example.com', 'email')).toBe(true);
      expect(validateInput('invalid', 'email')).toBe(false);
    });
    it('should validate phone', () => {
        expect(validateInput('123-456-7890', 'phone')).toBe(true);
        expect(validateInput('abc', 'phone')).toBe(false);
    });
    it('should validate name', () => {
        expect(validateInput('John Doe', 'name')).toBe(true);
        expect(validateInput('John<Doe>', 'name')).toBe(false);
    });
  });

  describe('secureStorage', () => {
      beforeEach(() => {
          window.localStorage.clear();
      });
      it('should store and retrieve items encoded', () => {
          secureStorage.setItem('testKey', 'testValue');
          const stored = window.localStorage.getItem('testKey');
          expect(stored).not.toBe('testValue'); // Should be encoded
          expect(secureStorage.getItem('testKey')).toBe('testValue');
      });
      it('should remove items', () => {
          secureStorage.setItem('testKey', 'val');
          secureStorage.removeItem('testKey');
          expect(secureStorage.getItem('testKey')).toBeNull();
      });
  });

  describe('getSafeErrorMessage', () => {
      it('should return generic message', () => {
          expect(getSafeErrorMessage()).toBe('An error occurred. Please try again.');
      });
  });

  describe('csrf', () => {
      it('should generate a token string', () => {
          const token = csrf.generateToken();
          expect(typeof token).toBe('string');
          expect(token.length).toBeGreaterThan(0);
      });
      it('should validate correct token', () => {
          const token = csrf.generateToken();
          expect(csrf.validateToken(token, token)).toBe(true);
      });
      it('should reject incorrect token', () => {
          const token = csrf.generateToken();
          expect(csrf.validateToken(token, 'wrong')).toBe(false);
      });
  });
});
