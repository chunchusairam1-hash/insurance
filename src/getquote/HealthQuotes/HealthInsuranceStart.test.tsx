import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import HealthInsuranceStart from './HealthInsuranceStart';
import { MemoryRouter } from 'react-router-dom';

// Mock lucide-react icons
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

// Mock components
jest.mock('../../components/HeadersBar', () => {
  return function MockHeaderBar() {
    return require('react').createElement('div', { "data-testid": "header-bar" }, "Header Bar");
  };
});

jest.mock('../../components/StepProgressBar', () => ({
  HealthStepProgressBar: ({ currentStep }: { currentStep: number }) => (
    require('react').createElement('div', { "data-testid": "step-progress-bar" }, `Step ${currentStep}`)
  )
}));

jest.mock('../../components/StatsSatisfaction', () => {
  return function MockStatsSatisfaction() {
    return require('react').createElement('div', { "data-testid": "stats-satisfaction" }, "Stats Satisfaction");
  };
});

jest.mock('./HealthLifestyle', () => {
  return function MockHealthLifestyle({ onBack, onSubmit }: any) {
    const React = require('react');
    return React.createElement('div', { "data-testid": "health-lifestyle" },
      React.createElement('button', { onClick: onBack }, 'Back to Step 0'),
      React.createElement('button', { onClick: () => onSubmit({ lifestyle: 'data' }) }, 'Continue to Step 2')
    );
  };
});

jest.mock('./HouseholdIncome', () => {
  return function MockHouseholdIncome({ onBack, onSubmit }: any) {
    const React = require('react');
    return React.createElement('div', { "data-testid": "household-income" },
      React.createElement('button', { onClick: onBack }, 'Back to Step 1'),
      React.createElement('button', { onClick: () => onSubmit({ income: 'data' }) }, 'Continue to Step 3')
    );
  };
});

jest.mock('./CoveragePreferencesForm', () => {
  return function MockCoveragePreferencesForm({ onBack, onSubmit }: any) {
    const React = require('react');
    return React.createElement('div', { "data-testid": "coverage-preferences" },
      React.createElement('button', { onClick: onBack }, 'Back to Step 2'),
      React.createElement('button', { onClick: () => onSubmit({ coverage: 'data' }) }, 'Continue to Step 4')
    );
  };
});

jest.mock('./ConsentSubmit', () => {
  return function MockConsentSubmit({ onBack, onSubmit }: any) {
    const React = require('react');
    return React.createElement('div', { "data-testid": "consent-submit" },
      React.createElement('button', { onClick: onBack }, 'Back to Step 3'),
      React.createElement('button', { onClick: onSubmit }, 'Submit Application')
    );
  };
});

describe('HealthInsuranceStart Component', () => {
  const mockProps = {
    onSubmit: jest.fn(),
    className: 'test-class'
  };

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  describe('Initial Rendering', () => {
    it('renders the main heading', () => {
      render(<MemoryRouter><HealthInsuranceStart {...mockProps} /></MemoryRouter>);
      expect(screen.getByText(/Who needs/)).toBeInTheDocument();
      expect(screen.getByText('Health Insurance')).toBeInTheDocument();
      expect(screen.getByText(/coverage/)).toBeInTheDocument();
    });

    it('renders header bar and progress bar', () => {
      render(<MemoryRouter><HealthInsuranceStart {...mockProps} /></MemoryRouter>);
      expect(screen.getByTestId('header-bar')).toBeInTheDocument();
      expect(screen.getByTestId('step-progress-bar')).toBeInTheDocument();
    });

    it('renders time and compliance indicators', () => {
      render(<MemoryRouter><HealthInsuranceStart {...mockProps} /></MemoryRouter>);
      expect(screen.getByText('Est. 2 minutes')).toBeInTheDocument();
      expect(screen.getByText('HIPAA Compliant')).toBeInTheDocument();
    });

    it('renders all form fields', () => {
      render(<MemoryRouter><HealthInsuranceStart {...mockProps} /></MemoryRouter>);

      expect(screen.getByPlaceholderText('John')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Doe')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('DD/MM/YYYY')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('john.doe@example.com')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('(XXX) XXX-XXXX')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('123 Main Street')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('City name')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('90001')).toBeInTheDocument();
    });

    it('renders gender radio buttons', () => {
      render(<MemoryRouter><HealthInsuranceStart {...mockProps} /></MemoryRouter>);

      const radioButtons = screen.getAllByRole('radio');
      const maleRadio = radioButtons[0]; // First radio is male
      const femaleRadio = radioButtons[1]; // Second radio is female

      expect(maleRadio).toBeInTheDocument();
      expect(femaleRadio).toBeInTheDocument();
      expect(maleRadio).toBeChecked(); // Default selection
    });

    it('renders state dropdown with options', () => {
      render(<MemoryRouter><HealthInsuranceStart {...mockProps} /></MemoryRouter>);

      const stateSelect = screen.getByDisplayValue('Select State');
      expect(stateSelect).toBeInTheDocument();
    });

    it('applies custom className', () => {
      const { container } = render(<MemoryRouter><HealthInsuranceStart className="custom-class" /></MemoryRouter>);
      expect(container.firstChild).toHaveClass('custom-class');
    });
  });

  describe('Form Input Handling', () => {
    it('handles first name input with formatting', () => {
      render(<MemoryRouter><HealthInsuranceStart {...mockProps} /></MemoryRouter>);

      const firstNameInput = screen.getByPlaceholderText('John');
      fireEvent.change(firstNameInput, { target: { value: 'John123' } });

      expect(firstNameInput).toHaveValue('John'); // Numbers filtered out
    });

    it('handles last name input with formatting', () => {
      render(<MemoryRouter><HealthInsuranceStart {...mockProps} /></MemoryRouter>);

      const lastNameInput = screen.getByPlaceholderText('Doe');
      fireEvent.change(lastNameInput, { target: { value: 'Doe-Smith' } });

      expect(lastNameInput).toHaveValue('Doe-Smith');
    });

    it('handles date of birth formatting', () => {
      render(<MemoryRouter><HealthInsuranceStart {...mockProps} /></MemoryRouter>);

      const dobInput = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(dobInput, { target: { value: '15011990' } });

      expect(dobInput).toHaveValue('15/01/1990');
    });

    it('handles phone number formatting', () => {
      render(<MemoryRouter><HealthInsuranceStart {...mockProps} /></MemoryRouter>);

      const phoneInput = screen.getByPlaceholderText('(XXX) XXX-XXXX');
      fireEvent.change(phoneInput, { target: { value: '5551234567' } });

      expect(phoneInput).toHaveValue('(555) 123-4567');
    });

    it('handles email input', () => {
      render(<MemoryRouter><HealthInsuranceStart {...mockProps} /></MemoryRouter>);

      const emailInput = screen.getByPlaceholderText('john.doe@example.com');
      fireEvent.change(emailInput, { target: { value: 'test@example.com' } });

      expect(emailInput).toHaveValue('test@example.com');
    });

    it('handles gender selection', () => {
      render(<MemoryRouter><HealthInsuranceStart {...mockProps} /></MemoryRouter>);

      const radioButtons = screen.getAllByRole('radio');
      const femaleRadio = radioButtons[1]; // Second radio is female
      fireEvent.click(femaleRadio);

      expect(femaleRadio).toBeChecked();
    });

    it('handles address fields', () => {
      render(<MemoryRouter><HealthInsuranceStart {...mockProps} /></MemoryRouter>);

      const streetInput = screen.getByPlaceholderText('123 Main Street');
      const cityInput = screen.getByPlaceholderText('City name');
      const zipInput = screen.getByPlaceholderText('90001');

      fireEvent.change(streetInput, { target: { value: '456 Oak Avenue' } });
      fireEvent.change(cityInput, { target: { value: 'Los Angeles' } });
      fireEvent.change(zipInput, { target: { value: '90210' } });

      expect(streetInput).toHaveValue('456 Oak Avenue');
      expect(cityInput).toHaveValue('Los Angeles');
      expect(zipInput).toHaveValue('90210');
    });

    it('handles state selection', () => {
      render(<MemoryRouter><HealthInsuranceStart {...mockProps} /></MemoryRouter>);

      const stateSelect = screen.getByDisplayValue('Select State');
      fireEvent.change(stateSelect, { target: { value: 'CA' } });

      expect(stateSelect).toHaveValue('CA');
    });
  });

  describe('Form Validation', () => {
    it('shows no errors initially', () => {
      render(<MemoryRouter><HealthInsuranceStart {...mockProps} /></MemoryRouter>);

      expect(screen.queryByText(/is required/)).not.toBeInTheDocument();
    });

    it('shows validation errors after submit attempt', () => {
      render(<MemoryRouter><HealthInsuranceStart {...mockProps} /></MemoryRouter>);

      const submitButton = screen.getByRole('button', { name: /get started/i });
      fireEvent.click(submitButton);

      expect(screen.getByText('First name is required.')).toBeInTheDocument();
      expect(screen.getByText('Last name is required.')).toBeInTheDocument();
      expect(screen.getByText('Date of birth is required.')).toBeInTheDocument();
      expect(screen.getByText('Email is required.')).toBeInTheDocument();
      expect(screen.getByText('Phone is required.')).toBeInTheDocument();
    });

    it('validates first name requirements', () => {
      render(<MemoryRouter><HealthInsuranceStart {...mockProps} /></MemoryRouter>);

      const firstNameInput = screen.getByPlaceholderText('John');
      const submitButton = screen.getByRole('button', { name: /get started/i });

      // Test short name
      fireEvent.change(firstNameInput, { target: { value: 'A' } });
      fireEvent.click(submitButton);
      expect(screen.getByText('First name must be at least 2 characters.')).toBeInTheDocument();
    });

    it('shows general error message when form is invalid', () => {
      render(<MemoryRouter><HealthInsuranceStart {...mockProps} /></MemoryRouter>);

      const submitButton = screen.getByRole('button', { name: /get started/i });
      fireEvent.click(submitButton);

      expect(screen.getByText('Please fix the highlighted fields to continue')).toBeInTheDocument();
    });
  });

  describe('Form Submission', () => {
    const fillValidForm = () => {
      fireEvent.change(screen.getByPlaceholderText('John'), { target: { value: 'John' } });
      fireEvent.change(screen.getByPlaceholderText('Doe'), { target: { value: 'Doe' } });
      fireEvent.change(screen.getByPlaceholderText('DD/MM/YYYY'), { target: { value: '15/01/1990' } });
      fireEvent.change(screen.getByPlaceholderText('john.doe@example.com'), { target: { value: 'john@example.com' } });
      fireEvent.change(screen.getByPlaceholderText('(XXX) XXX-XXXX'), { target: { value: '5551234567' } });
      fireEvent.change(screen.getByPlaceholderText('123 Main Street'), { target: { value: '123 Main St' } });
      fireEvent.change(screen.getByPlaceholderText('City name'), { target: { value: 'Los Angeles' } });
      fireEvent.change(screen.getByDisplayValue('Select State'), { target: { value: 'CA' } });
      fireEvent.change(screen.getByPlaceholderText('90001'), { target: { value: '90210' } });
    };

    it('proceeds to next step with valid form', () => {
      render(<MemoryRouter><HealthInsuranceStart {...mockProps} /></MemoryRouter>);

      fillValidForm();

      const submitButton = screen.getByRole('button', { name: /get started/i });
      fireEvent.click(submitButton);

      expect(screen.getByTestId('health-lifestyle')).toBeInTheDocument();
    });

    it('does not proceed with invalid form', () => {
      render(<MemoryRouter><HealthInsuranceStart {...mockProps} /></MemoryRouter>);

      const submitButton = screen.getByRole('button', { name: /get started/i });
      fireEvent.click(submitButton);

      expect(screen.queryByTestId('health-lifestyle')).not.toBeInTheDocument();
    });
  });

  describe('Multi-Step Navigation', () => {
    it('navigates through all steps forward', () => {
      render(<MemoryRouter><HealthInsuranceStart {...mockProps} /></MemoryRouter>);

      const fillValidForm = () => {
        fireEvent.change(screen.getByPlaceholderText('John'), { target: { value: 'John' } });
        fireEvent.change(screen.getByPlaceholderText('Doe'), { target: { value: 'Doe' } });
        fireEvent.change(screen.getByPlaceholderText('DD/MM/YYYY'), { target: { value: '15/01/1990' } });
        fireEvent.change(screen.getByPlaceholderText('john.doe@example.com'), { target: { value: 'john@example.com' } });
        fireEvent.change(screen.getByPlaceholderText('(XXX) XXX-XXXX'), { target: { value: '5551234567' } });
        fireEvent.change(screen.getByPlaceholderText('123 Main Street'), { target: { value: '123 Main St' } });
        fireEvent.change(screen.getByPlaceholderText('City name'), { target: { value: 'Los Angeles' } });
        fireEvent.change(screen.getByDisplayValue('Select State'), { target: { value: 'CA' } });
        fireEvent.change(screen.getByPlaceholderText('90001'), { target: { value: '90210' } });
      };

      fillValidForm();
      fireEvent.click(screen.getByRole('button', { name: /get started/i }));

      // Step 1
      expect(screen.getByTestId('health-lifestyle')).toBeInTheDocument();
      fireEvent.click(screen.getByText('Continue to Step 2'));

      // Step 2
      expect(screen.getByTestId('household-income')).toBeInTheDocument();
      fireEvent.click(screen.getByText('Continue to Step 3'));

      // Step 3
      expect(screen.getByTestId('coverage-preferences')).toBeInTheDocument();
      fireEvent.click(screen.getByText('Continue to Step 4'));

      // Step 4
      expect(screen.getByTestId('consent-submit')).toBeInTheDocument();
    });

    it('navigates backward through steps', () => {
      render(<MemoryRouter><HealthInsuranceStart {...mockProps} /></MemoryRouter>);

      const fillValidForm = () => {
        fireEvent.change(screen.getByPlaceholderText('John'), { target: { value: 'John' } });
        fireEvent.change(screen.getByPlaceholderText('Doe'), { target: { value: 'Doe' } });
        fireEvent.change(screen.getByPlaceholderText('DD/MM/YYYY'), { target: { value: '15/01/1990' } });
        fireEvent.change(screen.getByPlaceholderText('john.doe@example.com'), { target: { value: 'john@example.com' } });
        fireEvent.change(screen.getByPlaceholderText('(XXX) XXX-XXXX'), { target: { value: '5551234567' } });
        fireEvent.change(screen.getByPlaceholderText('123 Main Street'), { target: { value: '123 Main St' } });
        fireEvent.change(screen.getByPlaceholderText('City name'), { target: { value: 'Los Angeles' } });
        fireEvent.change(screen.getByDisplayValue('Select State'), { target: { value: 'CA' } });
        fireEvent.change(screen.getByPlaceholderText('90001'), { target: { value: '90210' } });
      };

      fillValidForm();
      fireEvent.click(screen.getByRole('button', { name: /get started/i }));
      fireEvent.click(screen.getByText('Continue to Step 2'));
      fireEvent.click(screen.getByText('Continue to Step 3'));
      fireEvent.click(screen.getByText('Continue to Step 4'));

      // Now test backward navigation
      fireEvent.click(screen.getByText('Back to Step 3'));
      expect(screen.getByTestId('coverage-preferences')).toBeInTheDocument();

      fireEvent.click(screen.getByText('Back to Step 2'));
      expect(screen.getByTestId('household-income')).toBeInTheDocument();

      fireEvent.click(screen.getByText('Back to Step 1'));
      expect(screen.getByTestId('health-lifestyle')).toBeInTheDocument();

      fireEvent.click(screen.getByText('Back to Step 0'));
      expect(screen.getByText(/Who needs/)).toBeInTheDocument();
    });
  });

  describe('Input Formatting and Filtering', () => {
    it('filters non-alphabetic characters from name fields', () => {
      render(<MemoryRouter><HealthInsuranceStart {...mockProps} /></MemoryRouter>);

      const firstNameInput = screen.getByPlaceholderText('John');
      fireEvent.change(firstNameInput, { target: { value: 'John123!@#' } });

      expect(firstNameInput).toHaveValue('John');
    });

    it('limits name field length', () => {
      render(<MemoryRouter><HealthInsuranceStart {...mockProps} /></MemoryRouter>);

      const longName = 'A'.repeat(60);
      const firstNameInput = screen.getByPlaceholderText('John');
      fireEvent.change(firstNameInput, { target: { value: longName } });

      expect((firstNameInput as HTMLInputElement).value.length).toBe(50);
    });

    it('filters non-numeric characters from ZIP code', () => {
      render(<MemoryRouter><HealthInsuranceStart {...mockProps} /></MemoryRouter>);

      const zipInput = screen.getByPlaceholderText('90001');
      fireEvent.change(zipInput, { target: { value: '90210abc' } });

      expect(zipInput).toHaveValue('90210');
    });

    it('limits ZIP code to 5 digits', () => {
      render(<MemoryRouter><HealthInsuranceStart {...mockProps} /></MemoryRouter>);

      const zipInput = screen.getByPlaceholderText('90001');
      fireEvent.change(zipInput, { target: { value: '902101234' } });

      expect(zipInput).toHaveValue('90210');
    });

    it('limits email length', () => {
      render(<MemoryRouter><HealthInsuranceStart {...mockProps} /></MemoryRouter>);

      const longEmail = 'a'.repeat(95) + '@example.com';
      const emailInput = screen.getByPlaceholderText('john.doe@example.com');
      fireEvent.change(emailInput, { target: { value: longEmail } });

      expect((emailInput as HTMLInputElement).value.length).toBe(100);
    });
  });

  describe('Accessibility', () => {
    it('has proper fieldset structure', () => {
      render(<MemoryRouter><HealthInsuranceStart {...mockProps} /></MemoryRouter>);

      expect(screen.getByRole('group', { name: /address/i })).toBeInTheDocument();
    });

    it('sets aria-invalid on invalid fields after validation', () => {
      render(<MemoryRouter><HealthInsuranceStart {...mockProps} /></MemoryRouter>);

      const submitButton = screen.getByRole('button', { name: /get started/i });
      fireEvent.click(submitButton);

      const firstNameInput = screen.getByPlaceholderText('John');
      expect(firstNameInput).toHaveAttribute('aria-invalid', 'true');
    });
  });

  describe('Component Memoization', () => {
    it('renders without unnecessary re-renders', () => {
      const { rerender } = render(<MemoryRouter><HealthInsuranceStart {...mockProps} /></MemoryRouter>);

      // Re-render with same props
      rerender(<MemoryRouter><HealthInsuranceStart {...mockProps} /></MemoryRouter>);

      // Component should still be functional
      expect(screen.getByText(/Who needs/)).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('handles empty form submission gracefully', () => {
      render(<MemoryRouter><HealthInsuranceStart {...mockProps} /></MemoryRouter>);

      const submitButton = screen.getByRole('button', { name: /get started/i });

      // Multiple rapid clicks
      fireEvent.click(submitButton);
      fireEvent.click(submitButton);
      fireEvent.click(submitButton);

      // Should show validation errors
      expect(screen.getByText('First name is required.')).toBeInTheDocument();
    });
  });

  describe('Terms and Privacy Links', () => {
    it('renders privacy policy and terms links', () => {
      render(<MemoryRouter><HealthInsuranceStart {...mockProps} /></MemoryRouter>);

      expect(screen.getByText('Privacy Policy')).toBeInTheDocument();
      expect(screen.getByText('Terms of Use')).toBeInTheDocument();
    });
  });

  describe('Stats Satisfaction Component', () => {
    it('renders stats satisfaction component', () => {
      render(<MemoryRouter><HealthInsuranceStart {...mockProps} /></MemoryRouter>);

      expect(screen.getByTestId('stats-satisfaction')).toBeInTheDocument();
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));