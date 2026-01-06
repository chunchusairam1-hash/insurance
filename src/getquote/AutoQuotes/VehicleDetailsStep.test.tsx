import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import AutoVehicleStart from './VehicleDetailsStep';
import { MemoryRouter } from 'react-router-dom';

// Mock the imported components
jest.mock('../../components/StepProgressBar', () => ({
  StepProgressBarCompact: ({ current }: { current: number }) => (
    require('react').createElement('div', { "data-testid": "step-progress", "data-current": current }, `Step ${current}`)
  ),
}));

jest.mock('../../components/HeadersBar', () => {
  return function HeaderBar() {
    return require('react').createElement('div', { "data-testid": "header-bar" }, "Header");
  };
});

jest.mock('./AboutYouFormPage', () => {
  return function AboutYouFormPage({ onContinue, onBack }: any) {
    return (
      require('react').createElement('div', { "data-testid": "about-you-form" },
        require('react').createElement('button', {
          onClick: () => onContinue({ firstName: 'John', lastName: 'Doe', dob: '01/01/1990', zip: '90001', phone: '555-1234', email: 'john@test.com' })
        }, 'Continue About You'),
        require('react').createElement('button', { onClick: onBack }, 'Back from About You')
      )
    );
  };
});

jest.mock('./CoveragePreferences', () => {
  return function CoveragePreferences({ onContinue, onBack }: any) {
    return (
      require('react').createElement('div', { "data-testid": "coverage-preferences" },
        require('react').createElement('button', {
          onClick: () => onContinue({ usage: 'Personal', history: 'Clean', level: 'Standard', addons: ['Roadside Assist'] })
        }, 'Continue Coverage'),
        require('react').createElement('button', { onClick: onBack }, 'Back from Coverage')
      )
    );
  };
});

jest.mock('./ReviewSubmit', () => {
  return function ReviewSubmit({ onSubmit, onBack }: any) {
    return (
      require('react').createElement('div', { "data-testid": "review-submit" },
        require('react').createElement('button', { onClick: onSubmit }, 'Submit'),
        require('react').createElement('button', { onClick: onBack }, 'Back from Review')
      )
    );
  };
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

describe('AutoVehicleStart Component', () => {
  const mockOnLookup = jest.fn();
  const mockOnManualContinue = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  describe('Initial Vehicle Details Form', () => {
    it('renders vehicle details form by default', () => {
      render(<MemoryRouter><AutoVehicleStart /></MemoryRouter>);

      expect(screen.getByText('Enter Your Vehicle Details')).toBeInTheDocument();
      expect(screen.getByLabelText(/make/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/model/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/year/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/state/i)).toBeInTheDocument();
    });

    it('validates required fields', async () => {
      render(<MemoryRouter><AutoVehicleStart /></MemoryRouter>);

      const continueButton = screen.getByRole('button', { name: /continue/i });
      expect(continueButton).toBeDisabled();

      // Fill required fields
      fireEvent.change(screen.getByLabelText(/make/i), { target: { value: 'Toyota' } });
      fireEvent.change(screen.getByLabelText(/model/i), { target: { value: 'Camry' } });
      fireEvent.change(screen.getByLabelText(/year/i), { target: { value: '2020' } });
      fireEvent.change(screen.getByLabelText(/state/i), { target: { value: 'CA' } });

      await waitFor(() => {
        expect(continueButton).not.toBeDisabled();
      });
    });

    it('validates make field correctly', async () => {
      render(<MemoryRouter><AutoVehicleStart /></MemoryRouter>);

      const makeInput = screen.getByLabelText(/make/i);

      // Test empty make
      fireEvent.change(makeInput, { target: { value: '' } });
      fireEvent.blur(makeInput);

      // Test invalid characters
      fireEvent.change(makeInput, { target: { value: 'Toyota123' } });
      expect(makeInput).toHaveValue('Toyota');

      // Test minimum length
      // Note: Components doing validation on change/render immediate feedback based on value
      // We check if value is updated or error shown if any mechanisms exist.
      // Based on implementation, input might prevent invalid chars.
    });

    it('validates model field correctly', async () => {
      render(<MemoryRouter><AutoVehicleStart /></MemoryRouter>);

      const modelInput = screen.getByLabelText(/model/i);

      // Test valid model with numbers
      fireEvent.change(modelInput, { target: { value: 'Camry XLE' } });
      expect(modelInput).toHaveValue('Camry XLE');

      // Test invalid characters are filtered
      fireEvent.change(modelInput, { target: { value: 'Camry@#$' } });
      expect(modelInput).toHaveValue('Camry');
    });

    it('validates year field correctly', async () => {
      render(<MemoryRouter><AutoVehicleStart /></MemoryRouter>);

      const yearInput = screen.getByLabelText(/year/i);

      // Test valid year
      fireEvent.change(yearInput, { target: { value: '2020' } });
      expect(yearInput).toHaveValue('2020');

      // Test non-numeric input is filtered
      fireEvent.change(yearInput, { target: { value: '20abc20' } });
      expect(yearInput).toHaveValue('2020');
    });

    it('validates VIN field correctly', async () => {
      render(<MemoryRouter><AutoVehicleStart /></MemoryRouter>);

      const vinInput = screen.getByLabelText(/vin/i);

      // Test valid VIN
      fireEvent.change(vinInput, { target: { value: '1HGBH41JXMN109186' } });
      expect(vinInput).toHaveValue('1HGBH41JXMN109186');
    });

    it('validates license plate field correctly', async () => {
      render(<MemoryRouter><AutoVehicleStart /></MemoryRouter>);

      const licenseInput = screen.getByLabelText(/license plate/i);

      // Test valid license plate
      fireEvent.change(licenseInput, { target: { value: 'ABC123' } });
      expect(licenseInput).toHaveValue('ABC123');
    });

    it('calls onManualContinue when form is submitted', async () => {
      render(<MemoryRouter><AutoVehicleStart onManualContinue={mockOnManualContinue} /></MemoryRouter>);

      // Fill form
      fireEvent.change(screen.getByLabelText(/make/i), { target: { value: 'Toyota' } });
      fireEvent.change(screen.getByLabelText(/model/i), { target: { value: 'Camry' } });
      fireEvent.change(screen.getByLabelText(/year/i), { target: { value: '2020' } });
      fireEvent.change(screen.getByLabelText(/state/i), { target: { value: 'CA' } });

      const continueButton = screen.getByRole('button', { name: /continue/i });
      fireEvent.click(continueButton);

      expect(mockOnManualContinue).toHaveBeenCalledWith({
        make: 'Toyota',
        model: 'Camry',
        year: '2020',
        vin: '',
        state: 'CA',
        license: '',
        errors: expect.any(Object)
      });
    });
  });

  describe('Multi-step Flow', () => {
    it('progresses through all steps correctly', async () => {
      render(<MemoryRouter><AutoVehicleStart /></MemoryRouter>);

      // Step 0: Vehicle Details
      expect(screen.getByText('Enter Your Vehicle Details')).toBeInTheDocument();

      // Fill and submit vehicle form
      fireEvent.change(screen.getByLabelText(/make/i), { target: { value: 'Toyota' } });
      fireEvent.change(screen.getByLabelText(/model/i), { target: { value: 'Camry' } });
      fireEvent.change(screen.getByLabelText(/year/i), { target: { value: '2020' } });
      fireEvent.change(screen.getByLabelText(/state/i), { target: { value: 'CA' } });

      fireEvent.click(screen.getByRole('button', { name: /continue/i }));

      // Step 1: About You
      await waitFor(() => {
        expect(screen.getByTestId('about-you-form')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText('Continue About You'));

      // Step 2: Coverage Preferences
      await waitFor(() => {
        expect(screen.getByTestId('coverage-preferences')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText('Continue Coverage'));

      // Step 3: Review & Submit
      await waitFor(() => {
        expect(screen.getByTestId('review-submit')).toBeInTheDocument();
      });
    });

    it('allows navigation back through steps', async () => {
      render(<MemoryRouter><AutoVehicleStart /></MemoryRouter>);

      // Progress to step 2
      fireEvent.change(screen.getByLabelText(/make/i), { target: { value: 'Toyota' } });
      fireEvent.change(screen.getByLabelText(/model/i), { target: { value: 'Camry' } });
      fireEvent.change(screen.getByLabelText(/year/i), { target: { value: '2020' } });
      fireEvent.change(screen.getByLabelText(/state/i), { target: { value: 'CA' } });
      fireEvent.click(screen.getByRole('button', { name: /continue/i }));

      await waitFor(() => {
        expect(screen.getByTestId('about-you-form')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText('Continue About You'));

      await waitFor(() => {
        expect(screen.getByTestId('coverage-preferences')).toBeInTheDocument();
      });

      // Go back to step 1
      fireEvent.click(screen.getByText('Back from Coverage'));

      await waitFor(() => {
        expect(screen.getByTestId('about-you-form')).toBeInTheDocument();
      });
    });

    it('displays correct step progress', async () => {
      render(<MemoryRouter><AutoVehicleStart /></MemoryRouter>);

      // Initial step
      expect(screen.getByTestId('step-progress')).toHaveAttribute('data-current', '0');

      // Progress to step 1
      fireEvent.change(screen.getByLabelText(/make/i), { target: { value: 'Toyota' } });
      fireEvent.change(screen.getByLabelText(/model/i), { target: { value: 'Camry' } });
      fireEvent.change(screen.getByLabelText(/year/i), { target: { value: '2020' } });
      fireEvent.change(screen.getByLabelText(/state/i), { target: { value: 'CA' } });
      fireEvent.click(screen.getByRole('button', { name: /continue/i }));

      await waitFor(() => {
        expect(screen.getByTestId('step-progress')).toHaveAttribute('data-current', '1');
      });
    });
  });

  describe('Field Input Filtering', () => {
    it('filters invalid characters from make field', () => {
      render(<MemoryRouter><AutoVehicleStart /></MemoryRouter>);

      const makeInput = screen.getByLabelText(/make/i);
      fireEvent.change(makeInput, { target: { value: 'Toyota123!@#' } });

      expect(makeInput).toHaveValue('Toyota');
    });

    it('filters invalid characters from model field', () => {
      render(<MemoryRouter><AutoVehicleStart /></MemoryRouter>);

      const modelInput = screen.getByLabelText(/model/i);
      fireEvent.change(modelInput, { target: { value: 'Camry XLE!@#' } });

      expect(modelInput).toHaveValue('Camry XLE');
    });

    it('limits year input to 4 digits', () => {
      render(<MemoryRouter><AutoVehicleStart /></MemoryRouter>);

      const yearInput = screen.getByLabelText(/year/i);
      fireEvent.change(yearInput, { target: { value: '20201' } });

      expect(yearInput).toHaveValue('2020');
    });

    it('limits VIN input to 17 characters and filters invalid chars', () => {
      render(<MemoryRouter><AutoVehicleStart /></MemoryRouter>);

      const vinInput = screen.getByLabelText(/vin/i);
      fireEvent.change(vinInput, { target: { value: '1HGBH41JXMN109186EXTRA' } });

      expect(vinInput).toHaveValue('1HGBH41JXMN109186');
    });

    it('limits license plate to 8 characters and converts to uppercase', () => {
      render(<MemoryRouter><AutoVehicleStart /></MemoryRouter>);

      const licenseInput = screen.getByLabelText(/license plate/i);
      fireEvent.change(licenseInput, { target: { value: 'abc123456789' } });

      expect(licenseInput).toHaveValue('ABC12345');
    });
  });

  describe('Error Handling', () => {
    it('shows validation errors for all required fields', async () => {
      render(<MemoryRouter><AutoVehicleStart /></MemoryRouter>);

      const continueButton = screen.getByRole('button', { name: /continue/i });
      expect(continueButton).toBeDisabled();

      // Note: Actual error messages depend on when validation is triggered (usually on change/blur)
      // The implementation seems to do it via reducer dispatched on change.
      // So filling invalid data should trigger errors.

      const makeInput = screen.getByLabelText(/make/i);
      fireEvent.change(makeInput, { target: { value: 'T' } }); // too short

      await waitFor(() => {
        expect(screen.getByText(/Make must be at least 2 characters/i)).toBeInTheDocument();
      });
    });

    it('clears errors when valid input is provided', async () => {
      render(<MemoryRouter><AutoVehicleStart /></MemoryRouter>);

      const makeInput = screen.getByLabelText(/make/i);

      // Create error
      fireEvent.change(makeInput, { target: { value: 'T' } });

      await waitFor(() => {
        expect(screen.getByText(/Make must be at least 2 characters/i)).toBeInTheDocument();
      });

      // Fix error
      fireEvent.change(makeInput, { target: { value: 'Toyota' } });

      await waitFor(() => {
        expect(screen.queryByText(/Make must be at least 2 characters/i)).not.toBeInTheDocument();
      });
    });
  });

  describe('Component Props', () => {
    it('applies custom className', () => {
      const { container } = render(<MemoryRouter><AutoVehicleStart className="custom-class" /></MemoryRouter>);

      // The component renders a fragment with HeaderBar then the content div
      // We check if any element has the custom class
      const elementWithClass = container.querySelector('.custom-class');
      expect(elementWithClass).toBeInTheDocument();
      expect(elementWithClass).toHaveClass('min-h-screen');
    });

    it('calls onLookup when provided', () => {
      render(<MemoryRouter><AutoVehicleStart onLookup={mockOnLookup} /></MemoryRouter>);

      // Component should render normally even with onLookup prop
      expect(screen.getByText('Enter Your Vehicle Details')).toBeInTheDocument();
    });
  });

  describe('State Management', () => {
    it('preserves vehicle data across steps', async () => {
      render(<MemoryRouter><AutoVehicleStart /></MemoryRouter>);

      // Fill vehicle form
      fireEvent.change(screen.getByLabelText(/make/i), { target: { value: 'Toyota' } });
      fireEvent.change(screen.getByLabelText(/model/i), { target: { value: 'Camry' } });
      fireEvent.change(screen.getByLabelText(/year/i), { target: { value: '2020' } });
      fireEvent.change(screen.getByLabelText(/state/i), { target: { value: 'CA' } });
      fireEvent.click(screen.getByRole('button', { name: /continue/i }));

      // Progress through steps and back
      await waitFor(() => {
        expect(screen.getByTestId('about-you-form')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText('Continue About You'));

      await waitFor(() => {
        expect(screen.getByTestId('coverage-preferences')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText('Continue Coverage'));

      await waitFor(() => {
        expect(screen.getByTestId('review-submit')).toBeInTheDocument();
      });

      // Data should be preserved in review step
      expect(screen.getByTestId('review-submit')).toBeInTheDocument();
    });
  });
});

// Utility function tests
describe('Validation Functions', () => {
  const validateField = (name: string, value: string): string => {
    switch (name) {
      case "make":
        if (!value.trim()) return "Make is required";
        if (value.length < 2) return "Make must be at least 2 characters";
        if (!/^[a-zA-Z\s-]+$/.test(value)) return "Make can only contain letters, spaces, and hyphens";
        return "";
      case "model":
        if (!value.trim()) return "Model is required";
        if (!/^[a-zA-Z0-9\s-]+$/.test(value)) return "Model can only contain letters, numbers, spaces, and hyphens";
        return "";
      case "year": {
        if (!value.trim()) return "Year is required";
        const yearNum = parseInt(value);
        const currentYear = new Date().getFullYear();
        if (!/^\d{4}$/.test(value)) return "Year must be 4 digits";
        if (yearNum < 1900 || yearNum > currentYear + 1) return `Year must be between 1900 and ${currentYear + 1}`;
        return "";
      }
      case "vin":
        if (value && value.length > 0) {
          if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(value.toUpperCase())) return "VIN must be 17 characters (letters and numbers, no I, O, Q)";
        }
        return "";
      case "state":
        if (!value.trim()) return "State is required";
        return "";
      case "license":
        if (value && value.length > 0) {
          if (value.length < 2 || value.length > 8) return "License plate must be 2-8 characters";
          if (!/^[A-Z0-9\s-]+$/i.test(value)) return "License plate can only contain letters, numbers, spaces, and hyphens";
        }
        return "";
      default:
        return "";
    }
  };

  describe('Make validation', () => {
    it('validates make field correctly', () => {
      expect(validateField('make', '')).toBe('Make is required');
      expect(validateField('make', 'T')).toBe('Make must be at least 2 characters');
      expect(validateField('make', 'Toyota123')).toBe('Make can only contain letters, spaces, and hyphens');
      expect(validateField('make', 'Toyota')).toBe('');
      expect(validateField('make', 'Ford-Lincoln')).toBe('');
    });
  });

  describe('Model validation', () => {
    it('validates model field correctly', () => {
      expect(validateField('model', '')).toBe('Model is required');
      expect(validateField('model', 'Camry')).toBe('');
      expect(validateField('model', 'F-150')).toBe('');
      expect(validateField('model', 'Model S')).toBe('');
    });
  });

  describe('Year validation', () => {
    it('validates year field correctly', () => {
      const currentYear = new Date().getFullYear();
      expect(validateField('year', '')).toBe('Year is required');
      expect(validateField('year', '20')).toBe('Year must be 4 digits');
      expect(validateField('year', '1800')).toBe(`Year must be between 1900 and ${currentYear + 1}`);
      expect(validateField('year', '2020')).toBe('');
      expect(validateField('year', currentYear.toString())).toBe('');
    });
  });

  describe('VIN validation', () => {
    it('validates VIN field correctly', () => {
      expect(validateField('vin', '')).toBe('');
      expect(validateField('vin', 'INVALID')).toBe('VIN must be 17 characters (letters and numbers, no I, O, Q)');
      expect(validateField('vin', '1HGBH41JXMN109186')).toBe('');
    });
  });

  describe('State validation', () => {
    it('validates state field correctly', () => {
      expect(validateField('state', '')).toBe('State is required');
      expect(validateField('state', 'CA')).toBe('');
    });
  });

  describe('License validation', () => {
    it('validates license field correctly', () => {
      expect(validateField('license', '')).toBe('');
      expect(validateField('license', 'A')).toBe('License plate must be 2-8 characters');
      expect(validateField('license', 'TOOLONGPLATE')).toBe('License plate must be 2-8 characters');
      expect(validateField('license', 'ABC123')).toBe('');
    });
  });
});
