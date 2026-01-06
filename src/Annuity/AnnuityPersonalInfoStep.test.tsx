import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import AnnuityPersonalInfoStep from './AnnuityPersonalInfoStep';
import { MemoryRouter } from 'react-router-dom';

jest.setTimeout(20000);

// Mock StatsSatisfaction component
jest.mock('../components/StatsSatisfaction', () => {
  return function MockStatsSatisfaction() {
    return require('react').createElement('div', { "data-testid": "stats-satisfaction" }, 'Stats Satisfaction Component');
  };
});

// Mock lucide-react icons
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

describe('AnnuityPersonalInfoStep', () => {
  const mockOnNext = jest.fn();
  const user = userEvent.setup();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  // Rendering Tests
  describe('Rendering', () => {
    it('renders all form fields correctly', () => {
      render(<MemoryRouter><AnnuityPersonalInfoStep onNext={mockOnNext} /></MemoryRouter>);

      // Check for text inputs
      const inputs = screen.getAllByRole('textbox');
      expect(inputs).toHaveLength(9); // 9 text inputs

      // Check for select fields
      const selects = screen.getAllByRole('combobox');
      expect(selects).toHaveLength(2); // 2 select fields

      // Check for gender buttons
      const buttons = screen.getAllByRole('button');
      const genderButtons = buttons.filter(btn => btn.textContent?.includes('Male') || btn.textContent?.includes('Female'));
      expect(genderButtons).toHaveLength(2);
    });

    it('renders gender buttons correctly', () => {
      render(<MemoryRouter><AnnuityPersonalInfoStep onNext={mockOnNext} /></MemoryRouter>);

      const buttons = screen.getAllByRole('button');
      const maleButton = buttons.find(btn => btn.textContent?.includes('Male'));
      const femaleButton = buttons.find(btn => btn.textContent?.includes('Female'));

      expect(maleButton).toBeInTheDocument();
      expect(femaleButton).toBeInTheDocument();
    });

    it('renders submit button and footer elements', () => {
      render(<MemoryRouter><AnnuityPersonalInfoStep onNext={mockOnNext} /></MemoryRouter>);

      expect(screen.getByRole('button', { name: /get started/i })).toBeInTheDocument();
      expect(screen.getByText(/only certified expert will assist you/i)).toBeInTheDocument();
      expect(screen.getByText(/by clicking, you agree to our/i)).toBeInTheDocument();
      expect(screen.getByTestId('stats-satisfaction')).toBeInTheDocument();
    });

    it('renders with default ZIP code value', () => {
      render(<MemoryRouter><AnnuityPersonalInfoStep onNext={mockOnNext} /></MemoryRouter>);

      const inputs = screen.getAllByRole('textbox');
      const zipInput = inputs[8] as HTMLInputElement; // ZIP is the last input (index 8)
      expect(zipInput.value).toBe('90001');
    });
  });

  // Input Interaction Tests
  describe('Input Interactions', () => {
    it('updates text fields when user types', async () => {
      render(<MemoryRouter><AnnuityPersonalInfoStep onNext={mockOnNext} /></MemoryRouter>);

      const inputs = screen.getAllByRole('textbox');

      await user.type(inputs[0], 'John');
      expect(inputs[0]).toHaveValue('John');

      await user.type(inputs[1], 'Doe');
      expect(inputs[1]).toHaveValue('Doe');

      await user.type(inputs[5], 'john@example.com');
      expect(inputs[5]).toHaveValue('john@example.com');
    });

    it('updates select fields when user selects options', async () => {
      render(<MemoryRouter><AnnuityPersonalInfoStep onNext={mockOnNext} /></MemoryRouter>);

      const selects = screen.getAllByRole('combobox');

      await user.selectOptions(selects[0], 'Single');
      expect(selects[0]).toHaveValue('Single');

      await user.selectOptions(selects[1], 'CA');
      expect(selects[1]).toHaveValue('CA');
    });

    it('updates gender when buttons are clicked', async () => {
      render(<MemoryRouter><AnnuityPersonalInfoStep onNext={mockOnNext} /></MemoryRouter>);

      const buttons = screen.getAllByRole('button');
      const maleButton = buttons.find(btn => btn.textContent?.includes('Male'));
      const femaleButton = buttons.find(btn => btn.textContent?.includes('Female'));

      expect(maleButton).toBeDefined();
      expect(femaleButton).toBeDefined();

      await user.click(maleButton!);
      expect(maleButton).toHaveAttribute('aria-pressed', 'true');
      expect(femaleButton).toHaveAttribute('aria-pressed', 'false');

      await user.click(femaleButton!);
      expect(femaleButton).toHaveAttribute('aria-pressed', 'true');
      expect(maleButton).toHaveAttribute('aria-pressed', 'false');
    });
  });

  // Validation Tests
  describe('Validation', () => {
    it('shows validation errors for empty required fields', async () => {
      render(<MemoryRouter><AnnuityPersonalInfoStep onNext={mockOnNext} /></MemoryRouter>);

      const submitButton = screen.getByRole('button', { name: /get started/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('First name is required.')).toBeInTheDocument();
        expect(screen.getByText('Last name is required.')).toBeInTheDocument();
        expect(screen.getByText('Date of birth is required.')).toBeInTheDocument();
        expect(screen.getByText('Please select gender.')).toBeInTheDocument();
        expect(screen.getByText('SSN is required.')).toBeInTheDocument();
        expect(screen.getByText('Please select marital status.')).toBeInTheDocument();
        expect(screen.getByText('Phone number is required.')).toBeInTheDocument();
        expect(screen.getByText('Email is required.')).toBeInTheDocument();
        expect(screen.getByText('Street is required.')).toBeInTheDocument();
        expect(screen.getByText('City is required.')).toBeInTheDocument();
        expect(screen.getByText('Please select state.')).toBeInTheDocument();
      });

      expect(mockOnNext).not.toHaveBeenCalled();
    });

    it('validates name fields for alphabets only', async () => {
      render(<MemoryRouter><AnnuityPersonalInfoStep onNext={mockOnNext} /></MemoryRouter>);

      const inputs = screen.getAllByRole('textbox');

      await user.type(inputs[0], 'John123');
      await user.type(inputs[1], 'Doe@#$');

      const submitButton = screen.getByRole('button', { name: /get started/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getAllByText('Only alphabets allowed.')).toHaveLength(2);
      });
    });

    it('validates date format', async () => {
      render(<MemoryRouter><AnnuityPersonalInfoStep onNext={mockOnNext} /></MemoryRouter>);

      const dobInput = screen.getByPlaceholderText('DD/MM/YYYY');
      await user.type(dobInput, '1990-01-01');

      const submitButton = screen.getByRole('button', { name: /get started/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Invalid date format (DD/MM/YYYY).')).toBeInTheDocument();
      });
    });

    it('validates SSN format', async () => {
      render(<MemoryRouter><AnnuityPersonalInfoStep onNext={mockOnNext} /></MemoryRouter>);

      const inputs = screen.getAllByRole('textbox');
      await user.type(inputs[3], '123-45-6789');

      const submitButton = screen.getByRole('button', { name: /get started/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('SSN must be 9 digits.')).toBeInTheDocument();
      });
    });

    it('validates phone number format', async () => {
      render(<MemoryRouter><AnnuityPersonalInfoStep onNext={mockOnNext} /></MemoryRouter>);

      const inputs = screen.getAllByRole('textbox');
      await user.type(inputs[4], '123-456-7890');

      const submitButton = screen.getByRole('button', { name: /get started/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Invalid phone number.')).toBeInTheDocument();
      });
    });

    it('validates email format', async () => {
      render(<MemoryRouter><AnnuityPersonalInfoStep onNext={mockOnNext} /></MemoryRouter>);

      const inputs = screen.getAllByRole('textbox');
      await user.type(inputs[5], 'invalid-email');

      const submitButton = screen.getByRole('button', { name: /get started/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Invalid email format.')).toBeInTheDocument();
      });
    });

    it('validates ZIP code format', async () => {
      render(<MemoryRouter><AnnuityPersonalInfoStep onNext={mockOnNext} /></MemoryRouter>);

      const inputs = screen.getAllByRole('textbox');
      const zipInput = inputs[8]; // ZIP is the last input (index 8)

      // Clear the default value and enter invalid ZIP
      await user.clear(zipInput);
      await user.type(zipInput, '9000');

      const submitButton = screen.getByRole('button', { name: /get started/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Invalid ZIP code.')).toBeInTheDocument();
      });
    });
  });

  // Form Submission Tests
  describe('Form Submission', () => {
    const validFormData = {
      firstName: 'John',
      lastName: 'Doe',
      dob: '01/01/1990',
      gender: 'male' as const,
      ssn: '123456789',
      maritalStatus: 'Single',
      phone: '1234567890',
      email: 'john@example.com',
      street: '123 Main St',
      city: 'Anytown',
      state: 'CA',
      zip: '90210'
    };

    it('calls onNext with valid form data when all fields are valid', async () => {
      render(<MemoryRouter><AnnuityPersonalInfoStep onNext={mockOnNext} /></MemoryRouter>);

      const inputs = screen.getAllByRole('textbox');
      const selects = screen.getAllByRole('combobox');
      const buttons = screen.getAllByRole('button');
      const maleButton = buttons.find(btn => btn.textContent?.includes('Male'));

      // Fill all required fields
      await user.type(inputs[0], validFormData.firstName);
      await user.type(inputs[1], validFormData.lastName);
      await user.type(inputs[2], validFormData.dob);
      await user.click(maleButton!);
      await user.type(inputs[3], validFormData.ssn);
      await user.selectOptions(selects[0], validFormData.maritalStatus);
      await user.type(inputs[4], validFormData.phone);
      await user.type(inputs[5], validFormData.email);
      await user.type(inputs[6], validFormData.street);
      await user.type(inputs[7], validFormData.city);
      await user.selectOptions(selects[1], validFormData.state);

      const zipInput = inputs[8]; // ZIP is at index 8
      await user.clear(zipInput);
      await user.type(zipInput, validFormData.zip);

      const submitButton = screen.getByRole('button', { name: /get started/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockOnNext).toHaveBeenCalledWith(validFormData);
      }, { timeout: 10000 });
    }, 15000);

    it('does not call onNext when validation fails', async () => {
      render(<MemoryRouter><AnnuityPersonalInfoStep onNext={mockOnNext} /></MemoryRouter>);

      const submitButton = screen.getByRole('button', { name: /get started/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('First name is required.')).toBeInTheDocument();
      });

      expect(mockOnNext).not.toHaveBeenCalled();
    });
  });

  // Component Props Tests
  describe('Component Props', () => {
    it('renders without onNext prop', () => {
      render(<MemoryRouter><AnnuityPersonalInfoStep onNext={undefined} /></MemoryRouter>);

      expect(screen.getByRole('button', { name: /get started/i })).toBeInTheDocument();
    });

    it('handles missing onNext gracefully', async () => {
      render(<MemoryRouter><AnnuityPersonalInfoStep onNext={undefined} /></MemoryRouter>);

      const inputs = screen.getAllByRole('textbox');
      const selects = screen.getAllByRole('combobox');
      const buttons = screen.getAllByRole('button');
      const maleButton = buttons.find(btn => btn.textContent?.includes('Male'));

      // Fill required fields
      await user.type(inputs[0], 'John');
      await user.type(inputs[1], 'Doe');
      await user.type(inputs[2], '01/01/1990');
      await user.click(maleButton!);
      await user.type(inputs[3], '123456789');
      await user.selectOptions(selects[0], 'Single');
      await user.type(inputs[4], '1234567890');
      await user.type(inputs[5], 'john@example.com');
      await user.type(inputs[6], '123 Main St');
      await user.type(inputs[7], 'Anytown');
      await user.selectOptions(selects[1], 'CA');

      const submitButton = screen.getByRole('button', { name: /get started/i });

      expect(() => user.click(submitButton)).not.toThrow();
    });
  });

  // Accessibility Tests
  describe('Accessibility', () => {
    it('has proper ARIA attributes for gender buttons', () => {
      render(<MemoryRouter><AnnuityPersonalInfoStep onNext={mockOnNext} /></MemoryRouter>);

      const buttons = screen.getAllByRole('button');
      const maleButton = buttons.find(btn => btn.textContent?.includes('Male'));
      const femaleButton = buttons.find(btn => btn.textContent?.includes('Female'));

      expect(maleButton).toHaveAttribute('aria-pressed', 'false');
      expect(femaleButton).toHaveAttribute('aria-pressed', 'false');
    });

    it('has proper labels for all form fields', () => {
      render(<MemoryRouter><AnnuityPersonalInfoStep onNext={mockOnNext} /></MemoryRouter>);

      // Check that labels exist for form fields
      expect(screen.getByText(/first name/i)).toBeInTheDocument();
      expect(screen.getByText(/last name/i)).toBeInTheDocument();
      expect(screen.getByText(/date of birth/i)).toBeInTheDocument();
      expect(screen.getByText(/gender/i)).toBeInTheDocument();
      expect(screen.getByText(/social security number/i)).toBeInTheDocument();
      expect(screen.getAllByText(/marital status/i)[0]).toBeInTheDocument();
      expect(screen.getByText(/phone number/i)).toBeInTheDocument();
      expect(screen.getByText(/email address/i)).toBeInTheDocument();
    });

    it('has proper fieldset and legend for address section', () => {
      render(<MemoryRouter><AnnuityPersonalInfoStep onNext={mockOnNext} /></MemoryRouter>);

      expect(screen.getByRole('group', { name: /address/i })).toBeInTheDocument();
    });
  });

  // Edge Cases
  describe('Edge Cases', () => {
    it('handles whitespace-only input correctly', async () => {
      render(<MemoryRouter><AnnuityPersonalInfoStep onNext={mockOnNext} /></MemoryRouter>);

      const inputs = screen.getAllByRole('textbox');
      await user.type(inputs[0], '   ');

      const submitButton = screen.getByRole('button', { name: /get started/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('First name is required.')).toBeInTheDocument();
      });
    });

    it('validates correct date format', async () => {
      render(<MemoryRouter><AnnuityPersonalInfoStep onNext={mockOnNext} /></MemoryRouter>);

      const inputs = screen.getAllByRole('textbox');
      const selects = screen.getAllByRole('combobox');
      const buttons = screen.getAllByRole('button');
      const maleButton = buttons.find(btn => btn.textContent?.includes('Male'));

      await user.type(inputs[2], '31/12/1990');

      // Fill other required fields to test date validation specifically
      await user.type(inputs[0], 'John');
      await user.type(inputs[1], 'Doe');
      await user.click(maleButton!);
      await user.type(inputs[3], '123456789');
      await user.selectOptions(selects[0], 'Single');
      await user.type(inputs[4], '1234567890');
      await user.type(inputs[5], 'john@example.com');
      await user.type(inputs[6], '123 Main St');
      await user.type(inputs[7], 'Anytown');
      await user.selectOptions(selects[1], 'CA');

      const submitButton = screen.getByRole('button', { name: /get started/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockOnNext).toHaveBeenCalled();
      });
    });

    it('validates correct SSN format', async () => {
      render(<MemoryRouter><AnnuityPersonalInfoStep onNext={mockOnNext} /></MemoryRouter>);

      const inputs = screen.getAllByRole('textbox');
      await user.type(inputs[3], '123456789');

      // Should not show error for valid 9-digit SSN
      const submitButton = screen.getByRole('button', { name: /get started/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.queryByText('SSN must be 9 digits.')).not.toBeInTheDocument();
      });
    });

    it('validates correct phone number format', async () => {
      render(<MemoryRouter><AnnuityPersonalInfoStep onNext={mockOnNext} /></MemoryRouter>);

      const inputs = screen.getAllByRole('textbox');
      await user.type(inputs[4], '1234567890');

      // Should not show error for valid 10-digit phone
      const submitButton = screen.getByRole('button', { name: /get started/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.queryByText('Invalid phone number.')).not.toBeInTheDocument();
      });
    });

    it('validates correct email format', async () => {
      render(<MemoryRouter><AnnuityPersonalInfoStep onNext={mockOnNext} /></MemoryRouter>);

      const inputs = screen.getAllByRole('textbox');
      await user.type(inputs[5], 'test@example.com');

      // Should not show error for valid email
      const submitButton = screen.getByRole('button', { name: /get started/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.queryByText('Invalid email format.')).not.toBeInTheDocument();
      });
    });
  });

  // State Management Tests
  describe('State Management', () => {
    it('maintains form state across multiple interactions', async () => {
      render(<MemoryRouter><AnnuityPersonalInfoStep onNext={mockOnNext} /></MemoryRouter>);

      const inputs = screen.getAllByRole('textbox');
      const selects = screen.getAllByRole('combobox');
      const buttons = screen.getAllByRole('button');
      const maleButton = buttons.find(btn => btn.textContent?.includes('Male'));

      await user.type(inputs[0], 'John');
      await user.type(inputs[1], 'Doe');

      // Interact with other fields
      await user.click(maleButton!);
      await user.selectOptions(selects[0], 'Single');

      // Check that previous values are maintained
      expect(inputs[0]).toHaveValue('John');
      expect(inputs[1]).toHaveValue('Doe');
    });

    it('clears errors when valid input is provided', async () => {
      render(<MemoryRouter><AnnuityPersonalInfoStep onNext={mockOnNext} /></MemoryRouter>);

      // Trigger validation error
      const submitButton = screen.getByRole('button', { name: /get started/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('First name is required.')).toBeInTheDocument();
      });

      // Provide valid input
      const inputs = screen.getAllByRole('textbox');
      await user.type(inputs[0], 'John');

      // Click submit again to trigger validation
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.queryByText('First name is required.')).not.toBeInTheDocument();
      });
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
