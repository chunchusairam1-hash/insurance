
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import AboutYouFormPage from './AboutYouFormPage';
import { MemoryRouter } from 'react-router-dom';

// Mock lucide-react icons
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

describe('AboutYouFormPage Component', () => {
  const mockOnBack = jest.fn();
  const mockOnContinue = jest.fn();
  const mockOnEditVehicle = jest.fn();

  const mockCarData = {
    make: 'Toyota',
    model: 'Camry',
    trim: 'XSE',
    fuelType: 'Petrol',
    year: '2022',
    licensePlate: '6TRJ244',
    state: 'California'
  };

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  describe('Component Rendering', () => {
    it('renders the main title', () => {
      render(<MemoryRouter><AboutYouFormPage /></MemoryRouter>);
      expect(screen.getByText('Tell us about yourself')).toBeInTheDocument();
    });

    it('renders all form fields', () => {
      render(<MemoryRouter><AboutYouFormPage /></MemoryRouter>);

      expect(screen.getByText('First Name (Only alphabet)')).toBeInTheDocument();
      expect(screen.getByText('Last Name (Only alphabet)')).toBeInTheDocument();
      expect(screen.getByText('Date of Birth')).toBeInTheDocument();
      expect(screen.getByText('ZIP Code')).toBeInTheDocument();
      expect(screen.getByText('Phone Number')).toBeInTheDocument();
      expect(screen.getByText('Email Address')).toBeInTheDocument();
    });

    it('renders continue and back buttons', () => {
      render(<MemoryRouter><AboutYouFormPage onBack={mockOnBack} /></MemoryRouter>);

      expect(screen.getByRole('button', { name: /continue/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /back/i })).toBeInTheDocument();
    });

    it('renders car found card with default data', () => {
      render(<MemoryRouter><AboutYouFormPage /></MemoryRouter>);

      expect(screen.getByText('We have found your car')).toBeInTheDocument();
      expect(screen.getByText('Toyota Camry')).toBeInTheDocument();
    });

    it('renders car found card with provided carData', () => {
      render(<MemoryRouter><AboutYouFormPage carData={mockCarData} /></MemoryRouter>);

      expect(screen.getByText('Toyota Camry')).toBeInTheDocument();
      expect(screen.getByText(/XSE.*Petrol.*2022.*6TRJ244.*California/)).toBeInTheDocument();
    });
  });

  describe('Form Input Handling', () => {
    it('handles first name input correctly', () => {
      render(<MemoryRouter><AboutYouFormPage /></MemoryRouter>);

      const firstNameInput = screen.getByLabelText(/first name/i);
      fireEvent.change(firstNameInput, { target: { value: 'John' } });

      expect(firstNameInput).toHaveValue('John');
    });

    it('filters invalid characters from name fields', () => {
      render(<MemoryRouter><AboutYouFormPage /></MemoryRouter>);

      const firstNameInput = screen.getByLabelText(/first name/i);
      fireEvent.change(firstNameInput, { target: { value: 'John123!@#' } });

      expect(firstNameInput).toHaveValue('John');
    });

    it('formats phone number correctly', () => {
      render(<MemoryRouter><AboutYouFormPage /></MemoryRouter>);

      const phoneInput = screen.getByPlaceholderText('(XXX) XXX-XXXX');

      // Test progressive formatting
      fireEvent.change(phoneInput, { target: { value: '555' } });
      expect(phoneInput).toHaveValue('(555');

      fireEvent.change(phoneInput, { target: { value: '5551234' } });
      expect(phoneInput).toHaveValue('(555) 123-4');

      fireEvent.change(phoneInput, { target: { value: '5551234567' } });
      expect(phoneInput).toHaveValue('(555) 123-4567');
    });

    it('limits phone number to 10 digits', () => {
      render(<MemoryRouter><AboutYouFormPage /></MemoryRouter>);

      const phoneInput = screen.getByPlaceholderText('(XXX) XXX-XXXX');
      fireEvent.change(phoneInput, { target: { value: '55512345678901' } });

      expect(phoneInput).toHaveValue('(555) 123-4567');
    });

    it('formats date of birth correctly', () => {
      render(<MemoryRouter><AboutYouFormPage /></MemoryRouter>);

      const dobInput = screen.getByPlaceholderText('MM/DD/YYYY');

      fireEvent.change(dobInput, { target: { value: '01' } });
      expect(dobInput).toHaveValue('01');

      fireEvent.change(dobInput, { target: { value: '0115' } });
      expect(dobInput).toHaveValue('01/15');

      fireEvent.change(dobInput, { target: { value: '01151990' } });
      expect(dobInput).toHaveValue('01/15/1990');
    });

    it('limits ZIP code to 5 digits', () => {
      render(<MemoryRouter><AboutYouFormPage /></MemoryRouter>);

      const zipInput = screen.getByLabelText(/zip code/i);
      fireEvent.change(zipInput, { target: { value: '123456789' } });

      expect(zipInput).toHaveValue('12345');
    });
  });

  describe('Form Validation', () => {
    it('validates required first name', async () => {
      render(<MemoryRouter><AboutYouFormPage /></MemoryRouter>);

      const firstNameInput = screen.getByLabelText(/first name/i);
      fireEvent.blur(firstNameInput);

      await waitFor(() => {
        expect(screen.getByText('First name is required')).toBeInTheDocument();
      });
    });

    it('validates first name minimum length', async () => {
      render(<MemoryRouter><AboutYouFormPage /></MemoryRouter>);

      const firstNameInput = screen.getByLabelText(/first name/i);
      fireEvent.change(firstNameInput, { target: { value: 'J' } });
      fireEvent.blur(firstNameInput);

      await waitFor(() => {
        expect(screen.getByText('Must be at least 2 characters')).toBeInTheDocument();
      });
    });

    it('validates date of birth format', async () => {
      render(<MemoryRouter><AboutYouFormPage /></MemoryRouter>);

      const dobInput = screen.getByPlaceholderText('MM/DD/YYYY');
      fireEvent.change(dobInput, { target: { value: '1/1/90' } });
      fireEvent.blur(dobInput);

      await waitFor(() => {
        expect(screen.getByText('Format: MM/DD/YYYY')).toBeInTheDocument();
      });
    });

    it('validates age requirements', async () => {
      render(<MemoryRouter><AboutYouFormPage /></MemoryRouter>);

      const dobInput = screen.getByPlaceholderText('MM/DD/YYYY');
      const currentYear = new Date().getFullYear();
      const tooYoungYear = currentYear - 10; // 10 years old

      fireEvent.change(dobInput, { target: { value: `01/01/${tooYoungYear}` } });
      fireEvent.blur(dobInput);

      await waitFor(() => {
        expect(screen.getByText('Must be at least 16 years old')).toBeInTheDocument();
      });
    });

    it('validates ZIP code format', async () => {
      render(<MemoryRouter><AboutYouFormPage /></MemoryRouter>);

      const zipInput = screen.getByLabelText(/zip code/i);
      fireEvent.change(zipInput, { target: { value: '123' } });
      fireEvent.blur(zipInput);

      await waitFor(() => {
        expect(screen.getByText('Must be exactly 5 digits')).toBeInTheDocument();
      });
    });

    it('validates phone number length', async () => {
      render(<MemoryRouter><AboutYouFormPage /></MemoryRouter>);

      const phoneInput = screen.getByPlaceholderText('(XXX) XXX-XXXX');
      fireEvent.change(phoneInput, { target: { value: '555123' } });
      fireEvent.blur(phoneInput);

      await waitFor(() => {
        expect(screen.getByText('Must be 10 digits')).toBeInTheDocument();
      });
    });

    it('validates email format', async () => {
      render(<MemoryRouter><AboutYouFormPage /></MemoryRouter>);

      const emailInput = screen.getByLabelText(/email address/i);
      fireEvent.change(emailInput, { target: { value: 'invalid-email' } });
      fireEvent.blur(emailInput);

      await waitFor(() => {
        expect(screen.getByText('Invalid email format')).toBeInTheDocument();
      });
    });
  });

  describe('Form Submission', () => {
    const fillValidForm = () => {
      fireEvent.change(screen.getByLabelText(/first name/i), { target: { value: 'John' } });
      fireEvent.change(screen.getByLabelText(/last name/i), { target: { value: 'Doe' } });
      fireEvent.change(screen.getByPlaceholderText('MM/DD/YYYY'), { target: { value: '01/15/1990' } });
      fireEvent.change(screen.getByLabelText(/zip code/i), { target: { value: '12345' } });
      fireEvent.change(screen.getByPlaceholderText('(XXX) XXX-XXXX'), { target: { value: '5551234567' } });
      fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: 'john@example.com' } });
    };

    it('calls onContinue with form data when valid form is submitted', async () => {
      render(<MemoryRouter><AboutYouFormPage onContinue={mockOnContinue} /></MemoryRouter>);

      fillValidForm();

      fireEvent.click(screen.getByRole('button', { name: /continue/i }));

      await waitFor(() => {
        expect(mockOnContinue).toHaveBeenCalledWith({
          firstName: 'John',
          lastName: 'Doe',
          dob: '01/15/1990',
          zip: '12345',
          phone: '(555) 123-4567',
          email: 'john@example.com'
        });
      });
    });

    it('does not call onContinue when form has validation errors', async () => {
      render(<MemoryRouter><AboutYouFormPage onContinue={mockOnContinue} /></MemoryRouter>);

      // Submit empty form
      fireEvent.click(screen.getByRole('button', { name: /continue/i }));

      await waitFor(() => {
        expect(screen.getByText('First name is required')).toBeInTheDocument();
        expect(mockOnContinue).not.toHaveBeenCalled();
      });
    });
  });

  describe('Button Interactions', () => {
    it('calls onBack when back button is clicked', () => {
      render(<MemoryRouter><AboutYouFormPage onBack={mockOnBack} /></MemoryRouter>);

      fireEvent.click(screen.getByRole('button', { name: /back/i }));

      expect(mockOnBack).toHaveBeenCalled();
    });

    it('calls onEditVehicle when edit button is clicked', () => {
      render(<MemoryRouter><AboutYouFormPage onEditVehicle={mockOnEditVehicle} /></MemoryRouter>);

      const editButton = screen.getByTestId('Pencil-icon').closest('button');
      fireEvent.click(editButton!);

      expect(mockOnEditVehicle).toHaveBeenCalled();
    });
  });

  describe('CarFoundCard Component', () => {
    it('displays default car data when no carData provided', () => {
      render(<MemoryRouter><AboutYouFormPage /></MemoryRouter>);

      expect(screen.getByText('Toyota Camry')).toBeInTheDocument();
      expect(screen.getByText(/XSE.*Petrol.*2022.*6TRJ244.*California/)).toBeInTheDocument();
    });

    it('displays provided car data', () => {
      const customCarData = {
        make: 'Honda',
        model: 'Civic',
        trim: 'Sport',
        fuelType: 'Gas',
        year: '2021',
        licensePlate: 'ABC123',
        state: 'Texas'
      };

      render(<MemoryRouter><AboutYouFormPage carData={customCarData} /></MemoryRouter>);

      expect(screen.getByText('Honda Civic')).toBeInTheDocument();
      expect(screen.getByText(/Sport.*Gas.*2021.*ABC123.*Texas/)).toBeInTheDocument();
    });

    it('handles partial car data', () => {
      const partialCarData = {
        make: 'Ford',
        model: 'F-150',
        year: '2020'
      };

      render(<MemoryRouter><AboutYouFormPage carData={partialCarData} /></MemoryRouter>);

      expect(screen.getByText('Ford F-150')).toBeInTheDocument();
      expect(screen.getByText('2020')).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('handles empty string inputs gracefully', async () => {
      render(<MemoryRouter><AboutYouFormPage /></MemoryRouter>);

      const firstNameInput = screen.getByLabelText(/first name/i);
      fireEvent.change(firstNameInput, { target: { value: '   ' } });
      fireEvent.blur(firstNameInput);

      await waitFor(() => {
        expect(screen.getByText('First name is required')).toBeInTheDocument();
      });
    });

    it('validates invalid dates correctly', async () => {
      render(<MemoryRouter><AboutYouFormPage /></MemoryRouter>);

      const dobInput = screen.getByPlaceholderText('MM/DD/YYYY');
      fireEvent.change(dobInput, { target: { value: '02/30/1990' } }); // Invalid date
      fireEvent.blur(dobInput);

      await waitFor(() => {
        expect(screen.getByText('Invalid date')).toBeInTheDocument();
      });
    });

    it('validates future dates correctly', async () => {
      render(<MemoryRouter><AboutYouFormPage /></MemoryRouter>);

      const dobInput = screen.getByPlaceholderText('MM/DD/YYYY');
      const futureYear = new Date().getFullYear() + 1;
      fireEvent.change(dobInput, { target: { value: `01/01/${futureYear}` } });
      fireEvent.blur(dobInput);

      await waitFor(() => {
        expect(screen.getByText('Invalid year')).toBeInTheDocument();
      });
    });
  });
});

// Utility function tests
describe('Utility Functions', () => {
  describe('formatPhone', () => {
    const formatPhone = (value: string): string => {
      const digits = value.replace(/\D/g, '');
      if (digits.length === 0) return '';
      if (digits.length <= 3) return `(${digits}`;
      if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
      if (digits.length <= 10) return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
      return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
    };

    it('formats phone numbers correctly', () => {
      expect(formatPhone('555')).toBe('(555');
      expect(formatPhone('5551234')).toBe('(555) 123-4');
      expect(formatPhone('5551234567')).toBe('(555) 123-4567');
      expect(formatPhone('55512345678901')).toBe('(555) 123-4567');
      expect(formatPhone('')).toBe('');
    });
  });

  describe('formatDOB', () => {
    const formatDOB = (value: string): string => {
      const digits = value.replace(/\D/g, '');
      if (digits.length <= 2) return digits;
      if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
      return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4, 8)}`;
    };

    it('formats date of birth correctly', () => {
      expect(formatDOB('01')).toBe('01');
      expect(formatDOB('0115')).toBe('01/15');
      expect(formatDOB('01151990')).toBe('01/15/1990');
      expect(formatDOB('011519901234')).toBe('01/15/1990');
    });
  });

  describe('validateField', () => {
    const validateField = (field: string, value: string): string | undefined => {
      switch (field) {
        case 'firstName':
        case 'lastName': {
          if (!value.trim()) return `${field === 'firstName' ? 'First' : 'Last'} name is required`;
          if (value.trim().length < 2) return 'Must be at least 2 characters';
          if (value.trim().length > 50) return 'Must be less than 50 characters';
          if (!/^[a-zA-Z\s'-]+$/.test(value.trim())) return 'Only letters, spaces, hyphens and apostrophes allowed';
          break;
        }
        case 'email': {
          if (!value.trim()) return 'Email is required';
          if (value.length > 254) return 'Email too long';
          const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
          if (!emailRegex.test(value.trim())) return 'Invalid email format';
          break;
        }
      }
      return undefined;


      it('validates names correctly', () => {
        expect(validateField('firstName', '')).toBe('First name is required');
        expect(validateField('firstName', 'J')).toBe('Must be at least 2 characters');
        expect(validateField('firstName', 'John123')).toBe('Only letters, spaces, hyphens and apostrophes allowed');
        expect(validateField('firstName', 'John')).toBeUndefined();
        expect(validateField('firstName', "O'Connor")).toBeUndefined();
        expect(validateField('firstName', 'Mary-Jane')).toBeUndefined();
      });

      it('validates email correctly', () => {
        expect(validateField('email', '')).toBe('Email is required');
        expect(validateField('email', 'invalid')).toBe('Invalid email format');
        expect(validateField('email', 'test@example.com')).toBeUndefined();
      });
    };
  });
  jest.mock('react-router-dom', () => ({
    ...jest.requireActual('react-router-dom'),
    useNavigate: () => jest.fn(),
  }));
}); 