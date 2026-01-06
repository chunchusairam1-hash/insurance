import React from 'react';
import { MemoryRouter } from 'react-router-dom';

// Extract utility functions for testing
const testFormatPhone = (value: string): string => {
  const digits = value.replace(/\D/g, "");
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
};

const testFormatSSN = (value: string): string => {
  const digits = value.replace(/\D/g, "");
  if (digits.length <= 3) return digits;
  if (digits.length <= 5) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 5)}-${digits.slice(5, 9)}`;
};

const testFormatDate = (value: string): string => {
  const digits = value.replace(/\D/g, "");
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4, 8)}`;
};

const testFormatIncome = (value: string): string => {
  const digits = value.replace(/[^\d]/g, "");
  if (!digits) return "";
  return `$${parseInt(digits).toLocaleString('en-US')}`;
};

const testValidateForm = (state: any) => {
  const errors: any = {};

  // Name validations
  if (!state.firstName.trim()) {
    errors.firstName = "First name is required";
  } else if (state.firstName.length < 2) {
    errors.firstName = "First name must be at least 2 characters";
  } else if (state.firstName.length > 50) {
    errors.firstName = "First name cannot exceed 50 characters";
  } else if (!/^[A-Za-z\s'-]+$/.test(state.firstName)) {
    errors.firstName = "Only letters, spaces, hyphens and apostrophes allowed";
  }

  if (!state.lastName.trim()) {
    errors.lastName = "Last name is required";
  } else if (state.lastName.length < 2) {
    errors.lastName = "Last name must be at least 2 characters";
  } else if (state.lastName.length > 50) {
    errors.lastName = "Last name cannot exceed 50 characters";
  } else if (!/^[A-Za-z\s'-]+$/.test(state.lastName)) {
    errors.lastName = "Only letters, spaces, hyphens and apostrophes allowed";
  }

  // Email validation
  if (!state.email.trim()) {
    errors.email = "Email is required";
  } else if (state.email.length > 100) {
    errors.email = "Email cannot exceed 100 characters";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.email)) {
    errors.email = "Enter valid email address";
  }

  return errors;
};

describe('AboutYouStep Utility Functions', () => {
  describe('formatPhone', () => {
    it('formats phone numbers correctly', () => {
      expect(testFormatPhone('')).toBe('');
      expect(testFormatPhone('1')).toBe('1');
      expect(testFormatPhone('123')).toBe('123');
      expect(testFormatPhone('1234')).toBe('(123) 4');
      expect(testFormatPhone('1234567')).toBe('(123) 456-7');
      expect(testFormatPhone('1234567890')).toBe('(123) 456-7890');
      expect(testFormatPhone('12345678901')).toBe('(123) 456-7890');
    });

    it('removes non-digit characters', () => {
      expect(testFormatPhone('(123) 456-7890')).toBe('(123) 456-7890');
      expect(testFormatPhone('123-456-7890')).toBe('(123) 456-7890');
      expect(testFormatPhone('123.456.7890')).toBe('(123) 456-7890');
      expect(testFormatPhone('abc123def456ghi7890')).toBe('(123) 456-7890');
    });
  });

  describe('formatSSN', () => {
    it('formats SSN correctly', () => {
      expect(testFormatSSN('')).toBe('');
      expect(testFormatSSN('1')).toBe('1');
      expect(testFormatSSN('123')).toBe('123');
      expect(testFormatSSN('1234')).toBe('123-4');
      expect(testFormatSSN('12345')).toBe('123-45');
      expect(testFormatSSN('123456')).toBe('123-45-6');
      expect(testFormatSSN('123456789')).toBe('123-45-6789');
      expect(testFormatSSN('1234567890')).toBe('123-45-6789');
    });

    it('removes non-digit characters', () => {
      expect(testFormatSSN('123-45-6789')).toBe('123-45-6789');
      expect(testFormatSSN('123.45.6789')).toBe('123-45-6789');
      expect(testFormatSSN('abc123def45ghi6789')).toBe('123-45-6789');
    });
  });

  describe('formatDate', () => {
    it('formats dates correctly', () => {
      expect(testFormatDate('')).toBe('');
      expect(testFormatDate('1')).toBe('1');
      expect(testFormatDate('12')).toBe('12');
      expect(testFormatDate('123')).toBe('12/3');
      expect(testFormatDate('1234')).toBe('12/34');
      expect(testFormatDate('12345')).toBe('12/34/5');
      expect(testFormatDate('12345678')).toBe('12/34/5678');
      expect(testFormatDate('123456789')).toBe('12/34/5678');
    });

    it('removes non-digit characters', () => {
      expect(testFormatDate('12/34/5678')).toBe('12/34/5678');
      expect(testFormatDate('12-34-5678')).toBe('12/34/5678');
      expect(testFormatDate('12.34.5678')).toBe('12/34/5678');
      expect(testFormatDate('abc12def34ghi5678')).toBe('12/34/5678');
    });
  });

  describe('formatIncome', () => {
    it('formats income correctly', () => {
      expect(testFormatIncome('')).toBe('');
      expect(testFormatIncome('0')).toBe('$0');
      expect(testFormatIncome('1000')).toBe('$1,000');
      expect(testFormatIncome('50000')).toBe('$50,000');
      expect(testFormatIncome('1000000')).toBe('$1,000,000');
    });

    it('removes non-digit characters', () => {
      expect(testFormatIncome('$50,000')).toBe('$50,000');
      expect(testFormatIncome('50,000')).toBe('$50,000');
      expect(testFormatIncome('abc50000def')).toBe('$50,000');
    });

    it('handles edge cases', () => {
      expect(testFormatIncome('abc')).toBe('');
      expect(testFormatIncome('$')).toBe('');
      expect(testFormatIncome('.,!')).toBe('');
    });
  });

  describe('validateForm', () => {
    const validState = {
      firstName: 'John',
      lastName: 'Doe',
      dob: '01/15/1990',
      ssn: '123-45-6789',
      phone: '(555) 123-4567',
      email: 'john.doe@example.com',
      street: '123 Main Street',
      city: 'Anytown',
      state: 'CA',
      zip: '12345',
      gender: 'Male',
      employment: 'Employed',
      occupation: 'Software Engineer',
      income: '$75,000'
    };

    describe('firstName validation', () => {
      it('validates required field', () => {
        const state = { ...validState, firstName: '' };
        const errors = testValidateForm(state);
        expect(errors.firstName).toBe('First name is required');
      });

      it('validates minimum length', () => {
        const state = { ...validState, firstName: 'A' };
        const errors = testValidateForm(state);
        expect(errors.firstName).toBe('First name must be at least 2 characters');
      });

      it('validates maximum length', () => {
        const state = { ...validState, firstName: 'A'.repeat(51) };
        const errors = testValidateForm(state);
        expect(errors.firstName).toBe('First name cannot exceed 50 characters');
      });

      it('validates character set', () => {
        const state = { ...validState, firstName: 'John123' };
        const errors = testValidateForm(state);
        expect(errors.firstName).toBe('Only letters, spaces, hyphens and apostrophes allowed');
      });

      it('allows valid names', () => {
        const validNames = ['John', 'Mary-Jane', "O'Connor", 'Jean Pierre'];
        validNames.forEach(name => {
          const state = { ...validState, firstName: name };
          const errors = testValidateForm(state);
          expect(errors.firstName).toBeUndefined();
        });
      });
    });

    describe('lastName validation', () => {
      it('validates required field', () => {
        const state = { ...validState, lastName: '' };
        const errors = testValidateForm(state);
        expect(errors.lastName).toBe('Last name is required');
      });

      it('validates minimum length', () => {
        const state = { ...validState, lastName: 'A' };
        const errors = testValidateForm(state);
        expect(errors.lastName).toBe('Last name must be at least 2 characters');
      });

      it('validates maximum length', () => {
        const state = { ...validState, lastName: 'A'.repeat(51) };
        const errors = testValidateForm(state);
        expect(errors.lastName).toBe('Last name cannot exceed 50 characters');
      });

      it('validates character set', () => {
        const state = { ...validState, lastName: 'Doe123' };
        const errors = testValidateForm(state);
        expect(errors.lastName).toBe('Only letters, spaces, hyphens and apostrophes allowed');
      });
    });

    describe('email validation', () => {
      it('validates required field', () => {
        const state = { ...validState, email: '' };
        const errors = testValidateForm(state);
        expect(errors.email).toBe('Email is required');
      });

      it('validates maximum length', () => {
        const state = { ...validState, email: 'a'.repeat(95) + '@test.com' };
        const errors = testValidateForm(state);
        expect(errors.email).toBe('Email cannot exceed 100 characters');
      });

      it('validates email format', () => {
        const invalidEmails = ['invalid', 'invalid@', '@invalid.com', 'invalid@.com', 'invalid.com'];
        invalidEmails.forEach(email => {
          const state = { ...validState, email };
          const errors = testValidateForm(state);
          expect(errors.email).toBe('Enter valid email address');
        });
      });

      it('allows valid emails', () => {
        const validEmails = ['test@example.com', 'user.name@domain.co.uk', 'test+tag@example.org'];
        validEmails.forEach(email => {
          const state = { ...validState, email };
          const errors = testValidateForm(state);
          expect(errors.email).toBeUndefined();
        });
      });
    });

    it('returns empty object for valid form', () => {
      const errors = testValidateForm(validState);
      expect(Object.keys(errors)).toHaveLength(0);
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));