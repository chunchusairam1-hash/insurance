import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import UmbrellaInsuranceForm from './UmbrellaInsuranceForm';
import { MemoryRouter } from 'react-router-dom';

jest.setTimeout(20000);

// Mock dependencies
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

jest.mock('../../components/HeadersBar', () => {
  return function MockHeaderBar() {
    return require('react').createElement('div', { "data-testid": "header-bar" }, 'HeaderBar');
  };
});

jest.mock('../../components/StepProgressBar', () => ({
  UmbrellaStepProgressBar: ({ step }: { step: number }) => (
    require('react').createElement('div', { "data-testid": "step-progress-bar" }, `Step: ${step}`)
  ),
}));

jest.mock('./PropertyAssets', () => {
  return function MockPropertyAssets({ onBack, onContinue }: any) {
    return require('react').createElement('div', { "data-testid": "property-assets" },
      require('react').createElement('button', { onClick: onBack }, 'Back'),
      require('react').createElement('button', { onClick: () => onContinue({ vehiclesCount: '2' }) }, 'Continue to Risk')
    );
  };
});

jest.mock('./RiskFactors', () => {
  return function MockRiskFactors({ onBack, onContinue }: any) {
    return require('react').createElement('div', { "data-testid": "risk-factors" },
      require('react').createElement('button', { onClick: onBack }, 'Back to Property'),
      require('react').createElement('button', { onClick: () => onContinue({ teenDrivers: 'no' }) }, 'Continue to Financial')
    );
  };
});

jest.mock('./FinancialOverview', () => {
  return function MockFinancialOverview({ onBack, onContinue }: any) {
    return require('react').createElement('div', { "data-testid": "financial-overview" },
      require('react').createElement('button', { onClick: onBack }, 'Back to Risk'),
      require('react').createElement('button', { onClick: () => onContinue({ annualIncome: '50000' }) }, 'Continue to Review')
    );
  };
});

jest.mock('./ReviewAndSubmit', () => {
  return function MockReviewAndSubmit({ onBack, onSubmit, onEdit }: any) {
    return require('react').createElement('div', { "data-testid": "review-submit" },
      require('react').createElement('button', { onClick: onBack }, 'Back to Financial'),
      require('react').createElement('button', { onClick: onSubmit }, 'Submit'),
      require('react').createElement('button', { onClick: onEdit }, 'Edit Personal')
    );
  };
});

jest.mock('../../components/StatsSatisfaction', () => {
  return function MockStatsSatisfaction() {
    return require('react').createElement('div', { "data-testid": "stats-satisfaction" }, 'StatsSatisfaction');
  };
});

describe('UmbrellaInsuranceForm Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  describe('Initial Rendering', () => {
    it('renders the initial form with all required elements', () => {
      render(<MemoryRouter><UmbrellaInsuranceForm /></MemoryRouter>);

      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Who needs Umbrella Insurance coverage?');
      expect(screen.getByText('Est. 2 minutes')).toBeInTheDocument();
      expect(screen.getByText('Secure & Private')).toBeInTheDocument();
      expect(screen.getByText('What is Umbrella Insurance?')).toBeInTheDocument();
      expect(screen.getByText('Get Started')).toBeInTheDocument();
    });

    it('renders all form fields', () => {
      render(<MemoryRouter><UmbrellaInsuranceForm /></MemoryRouter>);

      expect(screen.getByPlaceholderText('Enter first name')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Enter last name')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('DD/MM/YYYY')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Enter email address')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('(XXX) XXX-XXXX')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Enter street address')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Enter city')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('12345')).toBeInTheDocument();
    });

    it('renders gender radio buttons', () => {
      render(<MemoryRouter><UmbrellaInsuranceForm /></MemoryRouter>);

      expect(screen.getByRole('radio', { name: 'male' })).toBeInTheDocument();
      expect(screen.getByRole('radio', { name: 'female' })).toBeInTheDocument();
    });

    it('renders state dropdown with options', () => {
      render(<MemoryRouter><UmbrellaInsuranceForm /></MemoryRouter>);

      const stateSelect = screen.getByDisplayValue('Select State');
      expect(stateSelect).toBeInTheDocument();

      // Check some state options
      expect(screen.getByText('California')).toBeInTheDocument();
      expect(screen.getByText('New York')).toBeInTheDocument();
      expect(screen.getByText('Texas')).toBeInTheDocument();
    });
  });

  describe('Form Input Handling', () => {
    it('handles first name input with formatting', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><UmbrellaInsuranceForm /></MemoryRouter>);

      const firstNameInput = screen.getByPlaceholderText('Enter first name');
      await user.type(firstNameInput, 'John123');

      expect(firstNameInput).toHaveValue('John');
    });

    it('handles last name input with formatting', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><UmbrellaInsuranceForm /></MemoryRouter>);

      const lastNameInput = screen.getByPlaceholderText('Enter last name');
      await user.type(lastNameInput, 'Doe456');

      expect(lastNameInput).toHaveValue('Doe');
    });

    it('formats date of birth input', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><UmbrellaInsuranceForm /></MemoryRouter>);

      const dobInput = screen.getByPlaceholderText('DD/MM/YYYY');
      await user.type(dobInput, '15011990');

      expect(dobInput).toHaveValue('15/01/1990');
    });

    it('formats phone number input', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><UmbrellaInsuranceForm /></MemoryRouter>);

      const phoneInput = screen.getByPlaceholderText('(XXX) XXX-XXXX');
      await user.type(phoneInput, '1234567890');

      expect(phoneInput).toHaveValue('(123) 456-7890');
    });

    it('handles gender selection', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><UmbrellaInsuranceForm /></MemoryRouter>);

      const maleRadio = screen.getByRole('radio', { name: 'male' });
      await user.click(maleRadio);

      expect(maleRadio).toBeChecked();

      const femaleRadio = screen.getByRole('radio', { name: 'female' });
      await user.click(femaleRadio);

      expect(femaleRadio).toBeChecked();
      expect(maleRadio).not.toBeChecked();
    });

    it('handles email input', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><UmbrellaInsuranceForm /></MemoryRouter>);

      const emailInput = screen.getByPlaceholderText('Enter email address');
      await user.type(emailInput, 'test@example.com');

      expect(emailInput).toHaveValue('test@example.com');
    });

    it('handles address fields', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><UmbrellaInsuranceForm /></MemoryRouter>);

      const streetInput = screen.getByPlaceholderText('Enter street address');
      await user.type(streetInput, '123 Main St');
      expect(streetInput).toHaveValue('123 Main St');

      const cityInput = screen.getByPlaceholderText('Enter city');
      await user.type(cityInput, 'New York123');
      expect(cityInput).toHaveValue('New York');

      const stateSelect = screen.getByDisplayValue('Select State');
      await user.selectOptions(stateSelect, 'California');
      expect(stateSelect).toHaveValue('California');

      const zipInput = screen.getByPlaceholderText('12345');
      await user.type(zipInput, '90210abc');
      expect(zipInput).toHaveValue('90210');
    });
  });

  describe('Form Validation', () => {
    it('shows validation errors when submitting empty form', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><UmbrellaInsuranceForm /></MemoryRouter>);

      const submitButton = screen.getByText('Get Started');
      await user.click(submitButton);

      await waitFor(() => {
        const errors = screen.getAllByText('This field is required.');
        expect(errors.length).toBeGreaterThan(0);
      });
    });

    it('validates first name requirements', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><UmbrellaInsuranceForm /></MemoryRouter>);

      const firstNameInput = screen.getByPlaceholderText('Enter first name');

      // Test too short
      await user.type(firstNameInput, 'A');
      await user.tab();

      await waitFor(() => {
        expect(screen.getByText('Must be at least 2 characters.')).toBeInTheDocument();
      });

      // Note: Invalid character validation is not tested here because
      // the formatName function automatically strips invalid characters
      // during input, making this validation unreachable in normal usage
    });

    it('validates date of birth', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><UmbrellaInsuranceForm /></MemoryRouter>);

      const dobInput = screen.getByPlaceholderText('DD/MM/YYYY');

      // Test invalid format
      await user.type(dobInput, '32/13/2000');
      await user.tab();

      await waitFor(() => {
        expect(screen.getByText('Use format DD/MM/YYYY with a valid date.')).toBeInTheDocument();
      });

      // Test underage
      await user.clear(dobInput);
      const currentYear = new Date().getFullYear();
      await user.type(dobInput, `01/01/${currentYear - 10}`);
      await user.tab();

      await waitFor(() => {
        expect(screen.getByText('You must be 18 or older.')).toBeInTheDocument();
      });
    });

    it('validates email format', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><UmbrellaInsuranceForm /></MemoryRouter>);

      const emailInput = screen.getByPlaceholderText('Enter email address');
      await user.type(emailInput, 'invalid-email');
      await user.tab();

      await waitFor(() => {
        expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument();
      });
    });

    it('validates phone number format', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><UmbrellaInsuranceForm /></MemoryRouter>);

      const phoneInput = screen.getByPlaceholderText('(XXX) XXX-XXXX');
      await user.type(phoneInput, '123');
      await user.tab();

      await waitFor(() => {
        expect(screen.getByText('Enter a valid phone number (XXX) XXX-XXXX.')).toBeInTheDocument();
      });
    });

    it('validates ZIP code format', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><UmbrellaInsuranceForm /></MemoryRouter>);

      const zipInput = screen.getByPlaceholderText('12345');
      await user.type(zipInput, '123');
      await user.tab();

      await waitFor(() => {
        expect(screen.getByText(/Enter a \d+-digit ZIP code/)).toBeInTheDocument();
      });
    });

    it('clears validation errors when valid input is provided', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><UmbrellaInsuranceForm /></MemoryRouter>);

      const firstNameInput = screen.getByPlaceholderText('Enter first name');

      // Trigger error
      await user.type(firstNameInput, 'A');
      await user.tab();

      await waitFor(() => {
        expect(screen.getByText('Must be at least 2 characters.')).toBeInTheDocument();
      });

      // Fix error
      await user.clear(firstNameInput);
      await user.type(firstNameInput, 'John');

      await waitFor(() => {
        expect(screen.queryByText('Must be at least 2 characters.')).not.toBeInTheDocument();
      });
    });
  });

  describe('Form Submission and Navigation', () => {
    const fillValidForm = async (user: any) => {
      await user.type(screen.getByPlaceholderText('Enter first name'), 'John');
      await user.type(screen.getByPlaceholderText('Enter last name'), 'Doe');
      await user.type(screen.getByPlaceholderText('DD/MM/YYYY'), '15/01/1990');
      await user.click(screen.getByRole('radio', { name: 'male' }));
      await user.type(screen.getByPlaceholderText('Enter email address'), 'john@example.com');
      await user.type(screen.getByPlaceholderText('(XXX) XXX-XXXX'), '1234567890');
      await user.type(screen.getByPlaceholderText('Enter street address'), '123 Main St');
      await user.type(screen.getByPlaceholderText('Enter city'), 'New York');
      const stateSelect = screen.getByRole('combobox');
      await user.selectOptions(stateSelect, 'California');
      await user.type(screen.getByPlaceholderText('12345'), '90210');
    };

    it('proceeds to PropertyAssets step when form is valid', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><UmbrellaInsuranceForm /></MemoryRouter>);

      await fillValidForm(user);

      const submitButton = screen.getByText('Get Started');
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByTestId('property-assets')).toBeInTheDocument();
      }, { timeout: 10000 });
    });

    it('navigates through all steps correctly', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><UmbrellaInsuranceForm /></MemoryRouter>);

      // Fill and submit initial form
      await fillValidForm(user);
      await user.click(screen.getByText('Get Started'));

      // Should be on PropertyAssets step
      await waitFor(() => {
        expect(screen.getByTestId('property-assets')).toBeInTheDocument();
      }, { timeout: 15000 });

      // Continue to RiskFactors
      await user.click(screen.getByText('Continue to Risk'));

      await waitFor(() => {
        expect(screen.getByTestId('risk-factors')).toBeInTheDocument();
      }, { timeout: 15000 });

      // Continue to FinancialOverview
      await user.click(screen.getByText('Continue to Financial'));

      await waitFor(() => {
        expect(screen.getByTestId('financial-overview')).toBeInTheDocument();
      }, { timeout: 15000 });

      // Continue to ReviewAndSubmit
      await user.click(screen.getByText('Continue to Review'));

      await waitFor(() => {
        expect(screen.getByTestId('review-submit')).toBeInTheDocument();
      }, { timeout: 15000 });
    }, 30000);

    it('handles back navigation correctly', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><UmbrellaInsuranceForm /></MemoryRouter>);

      // Navigate to PropertyAssets
      await fillValidForm(user);
      await user.click(screen.getByText('Get Started'));

      await waitFor(() => {
        expect(screen.getByTestId('property-assets')).toBeInTheDocument();
      }, { timeout: 15000 });

      // Go back to personal info
      await user.click(screen.getByText('Back'));

      await waitFor(() => {
        expect(screen.getByText('Get Started')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('Enter first name')).toHaveValue('John');
      }, { timeout: 15000 });
    }, 20000);
  });

  describe('Step Progress and State Management', () => {
    const fillValidForm = async (user: any) => {
      await user.type(screen.getByPlaceholderText('Enter first name'), 'John');
      await user.type(screen.getByPlaceholderText('Enter last name'), 'Doe');
      await user.type(screen.getByPlaceholderText('DD/MM/YYYY'), '15/01/1990');
      await user.click(screen.getByRole('radio', { name: 'male' }));
      await user.type(screen.getByPlaceholderText('Enter email address'), 'john@example.com');
      await user.type(screen.getByPlaceholderText('(XXX) XXX-XXXX'), '1234567890');
      await user.type(screen.getByPlaceholderText('Enter street address'), '123 Main St');
      await user.type(screen.getByPlaceholderText('Enter city'), 'New York');
      const stateSelect = screen.getByRole('combobox');
      await user.selectOptions(stateSelect, 'California');
      await user.type(screen.getByPlaceholderText('12345'), '90210');
    };

    it('displays correct step progress', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><UmbrellaInsuranceForm /></MemoryRouter>);

      // Initial step
      expect(screen.getByTestId('step-progress-bar')).toHaveTextContent('Step: 0');

      // Navigate to step 1
      await fillValidForm(user);
      await user.click(screen.getByText('Get Started'));

      await waitFor(() => {
        expect(screen.getByTestId('step-progress-bar')).toHaveTextContent('Step: 1');
      }, { timeout: 15000 });
    }, 20000);

    it('preserves form data across navigation', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><UmbrellaInsuranceForm /></MemoryRouter>);

      // Fill form
      await fillValidForm(user);

      // Navigate away and back
      await user.click(screen.getByText('Get Started'));

      await waitFor(() => {
        expect(screen.getByTestId('property-assets')).toBeInTheDocument();
      }, { timeout: 15000 });

      await user.click(screen.getByText('Back'));

      await waitFor(() => {
        expect(screen.getByPlaceholderText('Enter first name')).toHaveValue('John');
        expect(screen.getByPlaceholderText('Enter email address')).toHaveValue('john@example.com');
      }, { timeout: 15000 });
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('handles form submission with partial validation errors', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><UmbrellaInsuranceForm /></MemoryRouter>);

      // Fill only some fields
      await user.type(screen.getByPlaceholderText('Enter first name'), 'John');
      await user.type(screen.getByPlaceholderText('Enter email address'), 'invalid-email');

      await user.click(screen.getByText('Get Started'));

      // Should show multiple errors
      await waitFor(() => {
        expect(screen.getByText('This field is required.')).toBeInTheDocument();
        expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument();
      });
    });

    it('handles rapid input changes', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><UmbrellaInsuranceForm /></MemoryRouter>);

      const firstNameInput = screen.getByPlaceholderText('Enter first name');

      // Rapid typing
      await user.type(firstNameInput, 'A');
      await user.type(firstNameInput, 'B');
      await user.type(firstNameInput, 'C');

      expect(firstNameInput).toHaveValue('ABC');
    });

    it('handles special characters in name fields', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><UmbrellaInsuranceForm /></MemoryRouter>);

      const firstNameInput = screen.getByPlaceholderText('Enter first name');
      await user.type(firstNameInput, "O'Connor-Smith");

      expect(firstNameInput).toHaveValue("O'Connor-Smith");
    });
  });

  describe('Accessibility', () => {
    it('has proper form labels', () => {
      render(<MemoryRouter><UmbrellaInsuranceForm /></MemoryRouter>);

      expect(screen.getByText('First Name')).toBeInTheDocument();
      expect(screen.getByText('Last Name')).toBeInTheDocument();
      expect(screen.getByText('Date of Birth')).toBeInTheDocument();
      expect(screen.getByText('Gender')).toBeInTheDocument();
      expect(screen.getByText('Email Address')).toBeInTheDocument();
      expect(screen.getByText('Phone Number')).toBeInTheDocument();
    });

    it('has proper fieldset for address', () => {
      render(<MemoryRouter><UmbrellaInsuranceForm /></MemoryRouter>);

      const addressFieldset = screen.getByRole('group', { name: 'Address' });
      expect(addressFieldset).toBeInTheDocument();
    });

    it('has proper radio button accessibility', () => {
      render(<MemoryRouter><UmbrellaInsuranceForm /></MemoryRouter>);

      const maleRadio = screen.getByRole('radio', { name: 'male' });
      const femaleRadio = screen.getByRole('radio', { name: 'female' });

      expect(maleRadio).toBeInTheDocument();
      expect(femaleRadio).toBeInTheDocument();
    });
  });
});
