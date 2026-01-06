import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import AnnuityPersonalInfo from './AnnuityPersonalInfo';
import { MemoryRouter } from 'react-router-dom';

// Mock all the child components
jest.mock('../components/HeadersBar', () => {
  return function MockHeaderBar() {
    return require('react').createElement('div', { "data-testid": "header-bar" }, 'Header Bar');
  };
});

jest.mock('../components/StepProgressBarAnnuity', () => {
  return function MockStepProgressBar({ steps, current, onStepClick }: any) {
    return require('react').createElement('div', { "data-testid": "step-progress-bar" },
      require('react').createElement('span', { "data-testid": "current-step" }, current),
      steps.map((step: any, idx: number) =>
        require('react').createElement('button', {
          "key": step.label,
          "data-testid": `step-${step.label}`,
          "onClick": () => onStepClick(idx)
        }, step.label)
      )
    );
  };
});

jest.mock('../components/StatsSatisfaction', () => {
  return function MockStatsSatisfaction() {
    return require('react').createElement('div', { "data-testid": "stats-satisfaction" }, 'Stats Satisfaction');
  };
});

jest.mock('./AnnuityType', () => {
  return function MockAnnuityType({ onContinue, onBack }: any) {
    return require('react').createElement('div', { "data-testid": "annuity-type" },
      require('react').createElement('button', { onClick: () => onContinue('deferred') }, 'Continue'),
      require('react').createElement('button', { onClick: onBack }, 'Back')
    );
  };
});

jest.mock('./FinancialDetails', () => {
  return function MockFinancialDetails({ onContinue, onBack }: any) {
    return require('react').createElement('div', { "data-testid": "financial-details" },
      require('react').createElement('button', { onClick: () => onContinue({ amount: '50000', startDate: '2024', age: '65', duration: 'single', frequency: '' }) }, 'Continue'),
      require('react').createElement('button', { onClick: onBack }, 'Back')
    );
  };
});

jest.mock('./AnnuityPayoutPreferences', () => {
  return function MockAnnuityPayoutPreferences({ onContinue, onBack }: any) {
    return require('react').createElement('div', { "data-testid": "payout-preferences" },
      require('react').createElement('button', { onClick: () => onContinue({ payoutAmount: '1000', payoutOption: 'monthly', payoutNote: 'test' }) }, 'Continue'),
      require('react').createElement('button', { onClick: onBack }, 'Back')
    );
  };
});

jest.mock('./Beneficiary', () => {
  return function MockBeneficiaryInformation({ onContinue, onBack }: any) {
    return require('react').createElement('div', { "data-testid": "beneficiary-info" },
      require('react').createElement('button', { onClick: () => onContinue([{ id: '1', name: 'John Doe', percentage: '100', dob: '01/01/1990', relationship: 'Spouse' }]) }, 'Continue'),
      require('react').createElement('button', { onClick: onBack }, 'Back')
    );
  };
});

jest.mock('./RetirementGoals', () => {
  return function MockRetirementGoals({ onContinue, onBack }: any) {
    return require('react').createElement('div', { "data-testid": "retirement-goals" },
      require('react').createElement('button', { onClick: () => onContinue('comfortable-retirement') }, 'Continue'),
      require('react').createElement('button', { onClick: onBack }, 'Back')
    );
  };
});

jest.mock('./RiskTolerance', () => {
  return function MockRiskTolerance({ onContinue, onBack }: any) {
    return require('react').createElement('div', { "data-testid": "risk-tolerance" },
      require('react').createElement('button', { onClick: () => onContinue('moderate') }, 'Continue'),
      require('react').createElement('button', { onClick: onBack }, 'Back')
    );
  };
});

jest.mock('./ExistingInsuranceInvestment', () => {
  return function MockExistingInsuranceInvestment({ onContinue, onBack }: any) {
    return require('react').createElement('div', { "data-testid": "existing-insurance" },
      require('react').createElement('button', { onClick: () => onContinue({ products: { 'Life Insurance': true } }) }, 'Continue'),
      require('react').createElement('button', { onClick: onBack }, 'Back')
    );
  };
});

jest.mock('./AdditionalDetailsPreferences', () => {
  return function MockAdditionalDetailsPreferences({ onContinue, onBack }: any) {
    return require('react').createElement('div', { "data-testid": "additional-details" },
      require('react').createElement('button', { onClick: () => onContinue({ method: 'phone', time: 'morning', notes: 'test notes' }) }, 'Continue'),
      require('react').createElement('button', { onClick: onBack }, 'Back')
    );
  };
});

jest.mock('./AnnuityReviewSubmit', () => {
  return function MockAnnuityReviewSubmit({ onBack }: { onBack: () => void }) {
    return require('react').createElement('div', { "data-testid": "review-submit" },
      require('react').createElement('button', { onClick: onBack }, 'Back')
    );
  };
});

describe('AnnuityPersonalInfo Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  const renderComponent = () => {
    return render(<MemoryRouter><AnnuityPersonalInfo /></MemoryRouter>);
  };

  describe('Initial Rendering', () => {
    test('renders header and step progress bar', () => {
      renderComponent();

      expect(screen.getByTestId('header-bar')).toBeInTheDocument();
      expect(screen.getByTestId('step-progress-bar')).toBeInTheDocument();
      expect(screen.getByTestId('current-step')).toHaveTextContent('0');
    });

    test('renders personal info form on step 0', () => {
      renderComponent();

      expect(screen.getByRole('heading', { name: /Who needs Annuity coverage?/ })).toBeInTheDocument();
      expect(screen.getByLabelText(/First Name/)).toBeInTheDocument();
      expect(screen.getByLabelText(/Last Name/)).toBeInTheDocument();
      expect(screen.getByLabelText('Date of Birth')).toBeInTheDocument();
      expect(screen.getByLabelText('Gender')).toBeInTheDocument();
      expect(screen.getByLabelText(/Social Security Number/)).toBeInTheDocument();
      expect(screen.getByLabelText('Marital Status')).toBeInTheDocument();
      expect(screen.getByLabelText('Contact Phone')).toBeInTheDocument();
      expect(screen.getByLabelText('Email Address')).toBeInTheDocument();
      expect(screen.getByLabelText('Street Address')).toBeInTheDocument();
      expect(screen.getByLabelText('City')).toBeInTheDocument();
      expect(screen.getByLabelText('State')).toBeInTheDocument();
      expect(screen.getByLabelText('ZIP Code')).toBeInTheDocument();
    });

    test('renders stats satisfaction component', () => {
      renderComponent();
      expect(screen.getByTestId('stats-satisfaction')).toBeInTheDocument();
    });
  });

  describe('Form Input Handling', () => {
    test('handles text input changes', async () => {
      const user = userEvent.setup();
      renderComponent();

      const firstNameInput = screen.getByLabelText(/First Name/);
      await user.type(firstNameInput, 'John');

      expect(firstNameInput).toHaveValue('John');
    });

    test('formats SSN input correctly', async () => {
      const user = userEvent.setup();
      renderComponent();

      const ssnInput = screen.getByLabelText(/Social Security Number/);
      await user.type(ssnInput, '123456789');

      expect(ssnInput).toHaveValue('123-45-6789');
    });

    test('handles phone input', async () => {
      const user = userEvent.setup();
      renderComponent();

      const phoneInput = screen.getByLabelText('Contact Phone');
      await user.type(phoneInput, '1234567890');

      expect(phoneInput).toHaveValue('(123) 456-7890');
    });

    test('handles date input', async () => {
      const user = userEvent.setup();
      renderComponent();

      const dobInput = screen.getByLabelText('Date of Birth');
      await user.type(dobInput, '01/01/1990');

      expect(dobInput).toHaveValue('01/01/1990');
    });

    test('handles gender selection', async () => {
      const user = userEvent.setup();
      renderComponent();

      const maleButton = screen.getByRole('button', { name: 'Male' });
      await user.click(maleButton);

      expect(maleButton).toHaveAttribute('aria-pressed', 'true');
    });

    test('handles select field changes', async () => {
      const user = userEvent.setup();
      renderComponent();

      const stateSelect = screen.getByLabelText('State');
      await user.selectOptions(stateSelect, 'CA');

      expect(stateSelect).toHaveValue('CA');
    });
  });

  describe('Input Validation', () => {
    test('shows validation errors for empty required fields', async () => {
      const user = userEvent.setup();
      renderComponent();

      const getStartedButton = screen.getByRole('button', { name: /Get Started/ });
      await user.click(getStartedButton);

      await waitFor(() => {
        expect(screen.getByText('First name is required')).toBeInTheDocument();
        expect(screen.getByText('Last name is required')).toBeInTheDocument();
        expect(screen.getByText('Date of birth is required')).toBeInTheDocument();
        expect(screen.getByText('Please select gender')).toBeInTheDocument();
        expect(screen.getByText('SSN is required')).toBeInTheDocument();
        expect(screen.getByText('Please select marital status')).toBeInTheDocument();
        expect(screen.getByText('Phone number is required')).toBeInTheDocument();
        expect(screen.getByText('Email is required')).toBeInTheDocument();
        expect(screen.getByText('Street address is required')).toBeInTheDocument();
        expect(screen.getByText('City is required')).toBeInTheDocument();
        expect(screen.getByText('Please select state')).toBeInTheDocument();
        expect(screen.getByText('ZIP code is required')).toBeInTheDocument();
      });
    });

    test('validates name fields for alphabetic characters only', async () => {
      const user = userEvent.setup();
      renderComponent();

      const firstNameInput = screen.getByLabelText(/First Name/);
      await user.type(firstNameInput, 'John123');

      expect(firstNameInput).toHaveValue('John');
    });

    test('validates email format', async () => {
      const user = userEvent.setup();
      renderComponent();

      const emailInput = screen.getByLabelText('Email Address');
      await user.type(emailInput, 'invalid-email');

      const getStartedButton = screen.getByRole('button', { name: /Get Started/ });
      await user.click(getStartedButton);

      await waitFor(() => {
        expect(screen.getByText('Please enter a valid email address')).toBeInTheDocument();
      });
    });

    test('validates date format', async () => {
      const user = userEvent.setup();
      renderComponent();

      const dobInput = screen.getByLabelText('Date of Birth');
      await user.type(dobInput, '0101200');

      const getStartedButton = screen.getByRole('button', { name: /Get Started/ });
      await user.click(getStartedButton);

      await waitFor(() => {
        expect(screen.getByText(/Invalid date format/)).toBeInTheDocument();
      });
    });

    test('validates SSN format', async () => {
      const user = userEvent.setup();
      renderComponent();

      const ssnInput = screen.getByLabelText(/Social Security Number/);
      await user.type(ssnInput, '123');

      const getStartedButton = screen.getByRole('button', { name: /Get Started/ });
      await user.click(getStartedButton);

      await waitFor(() => {
        expect(screen.getByText('SSN must be in format XXX-XX-XXXX')).toBeInTheDocument();
      });
    });

    test('clears errors when user starts typing', async () => {
      const user = userEvent.setup();
      renderComponent();

      // Trigger validation error
      const getStartedButton = screen.getByRole('button', { name: /Get Started/ });
      await user.click(getStartedButton);

      await waitFor(() => {
        expect(screen.getByText('First name is required')).toBeInTheDocument();
      });

      // Start typing to clear error
      const firstNameInput = screen.getByLabelText(/First Name/);
      await user.type(firstNameInput, 'J');

      await waitFor(() => {
        expect(screen.queryByText('First name is required')).not.toBeInTheDocument();
      });
    });
  });

  describe('Form Submission and Navigation', () => {
    const fillValidForm = async (user: any) => {
      await user.type(screen.getByLabelText(/First Name/), 'John');
      await user.type(screen.getByLabelText(/Last Name/), 'Doe');
      await user.type(screen.getByLabelText('Date of Birth'), '01/01/1990');
      await user.click(screen.getByRole('button', { name: 'Male' }));
      await user.type(screen.getByLabelText(/Social Security Number/), '123456789');
      await user.selectOptions(screen.getByLabelText('Marital Status'), 'Single');
      await user.type(screen.getByLabelText('Contact Phone'), '1234567890');
      await user.type(screen.getByLabelText('Email Address'), 'john@example.com');
      await user.type(screen.getByLabelText('Street Address'), '123 Main St');
      await user.type(screen.getByLabelText('City'), 'Anytown');
      await user.selectOptions(screen.getByLabelText('State'), 'CA');
      await user.type(screen.getByLabelText('ZIP Code'), '12345');
    };

    test('proceeds to next step with valid form data', async () => {
      const user = userEvent.setup();
      renderComponent();

      await fillValidForm(user);

      const getStartedButton = screen.getByRole('button', { name: /Get Started/ });
      await user.click(getStartedButton);

      await waitFor(() => {
        expect(screen.getByTestId('current-step')).toHaveTextContent('1');
        expect(screen.getByTestId('annuity-type')).toBeInTheDocument();
      }, { timeout: 15000 });
    }, 20000);

    test('navigates through all steps', async () => {
      const user = userEvent.setup();
      renderComponent();

      // Fill and submit personal info
      await fillValidForm(user);
      await user.click(screen.getByRole('button', { name: /Get Started/ }));

      // Step 1: Annuity Type
      await waitFor(() => {
        expect(screen.getByTestId('annuity-type')).toBeInTheDocument();
      }, { timeout: 15000 });
      await user.click(screen.getByText('Continue'));

      // Step 2: Financial Details
      await waitFor(() => {
        expect(screen.getByTestId('financial-details')).toBeInTheDocument();
      }, { timeout: 15000 });
      await user.click(screen.getByText('Continue'));

      // Step 3: Payout Preferences
      await waitFor(() => {
        expect(screen.getByTestId('payout-preferences')).toBeInTheDocument();
      }, { timeout: 15000 });
      await user.click(screen.getByText('Continue'));

      // Step 4: Beneficiary Info
      await waitFor(() => {
        expect(screen.getByTestId('beneficiary-info')).toBeInTheDocument();
      }, { timeout: 15000 });
      await user.click(screen.getByText('Continue'));

      // Step 5: Retirement Goals
      await waitFor(() => {
        expect(screen.getByTestId('retirement-goals')).toBeInTheDocument();
      }, { timeout: 15000 });
      await user.click(screen.getByText('Continue'));

      // Step 6: Risk Tolerance
      await waitFor(() => {
        expect(screen.getByTestId('risk-tolerance')).toBeInTheDocument();
      }, { timeout: 15000 });
      await user.click(screen.getByText('Continue'));

      // Step 7: Existing Insurance
      await waitFor(() => {
        expect(screen.getByTestId('existing-insurance')).toBeInTheDocument();
      }, { timeout: 15000 });
      await user.click(screen.getByText('Continue'));

      // Step 8: Additional Details
      await waitFor(() => {
        expect(screen.getByTestId('additional-details')).toBeInTheDocument();
      }, { timeout: 15000 });
      await user.click(screen.getByText('Continue'));

      // Step 9: Review Submit
      await waitFor(() => {
        expect(screen.getByTestId('review-submit')).toBeInTheDocument();
      }, { timeout: 15000 });
    }, 30000);

    test('navigates back through steps', async () => {
      const user = userEvent.setup();
      renderComponent();

      // Navigate to step 1
      await fillValidForm(user);
      await user.click(screen.getByRole('button', { name: /Get Started/ }));

      await waitFor(() => {
        expect(screen.getByTestId('annuity-type')).toBeInTheDocument();
      }, { timeout: 15000 });

      // Go back to step 0
      await user.click(screen.getByText('Back'));

      await waitFor(() => {
        expect(screen.getByTestId('current-step')).toHaveTextContent('0');
        expect(screen.getByRole('heading', { name: /Who needs Annuity coverage?/ })).toBeInTheDocument();
      }, { timeout: 15000 });
    }, 20000);
  });

  describe('Step Progress Bar Integration', () => {
    test('allows clicking on step buttons to navigate', async () => {
      const user = userEvent.setup();
      renderComponent();

      const step1Button = screen.getByTestId('step-Annuity Type');
      await user.click(step1Button);

      expect(screen.getByTestId('current-step')).toHaveTextContent('1');
    });

    test('displays correct step titles', () => {
      renderComponent();

      expect(screen.getByRole('heading', { name: /Who needs Annuity coverage?/ })).toBeInTheDocument();
    });
  });

  describe('Input Formatting Edge Cases', () => {
    test('limits name input length', async () => {
      const user = userEvent.setup();
      renderComponent();

      const longName = 'a'.repeat(60);
      const firstNameInput = screen.getByLabelText(/First Name/);
      await user.type(firstNameInput, longName);

      expect((firstNameInput as HTMLInputElement).value.length).toBeLessThanOrEqual(50);
    }, 10000);

    test('limits ZIP code to 5 digits', async () => {
      const user = userEvent.setup();
      renderComponent();

      const zipInput = screen.getByLabelText('ZIP Code');
      await user.type(zipInput, '123456789');

      expect(zipInput).toHaveValue('12345');
    });

    test('handles partial SSN formatting', async () => {
      const user = userEvent.setup();
      renderComponent();

      const ssnInput = screen.getByLabelText(/Social Security Number/);
      await user.type(ssnInput, '12345');

      expect(ssnInput).toHaveValue('123-45');
    });

    test('handles partial phone input', async () => {
      const user = userEvent.setup();
      renderComponent();

      const phoneInput = screen.getByLabelText('Contact Phone');
      await user.type(phoneInput, '12345');

      expect(phoneInput).toHaveValue('(123) 45');
    });
  });

  describe('Accessibility', () => {
    test('has proper ARIA attributes for gender buttons', () => {
      renderComponent();

      const maleButton = screen.getByRole('button', { name: 'Male' });
      const femaleButton = screen.getByRole('button', { name: 'Female' });

      expect(maleButton).toHaveAttribute('aria-pressed', 'false');
      expect(femaleButton).toHaveAttribute('aria-pressed', 'false');
    });

    test('has proper labels for all form fields', () => {
      renderComponent();

      expect(screen.getByLabelText(/First Name/)).toBeInTheDocument();
      expect(screen.getByLabelText(/Last Name/)).toBeInTheDocument();
      expect(screen.getByLabelText('Date of Birth')).toBeInTheDocument();
      expect(screen.getByLabelText('Gender')).toBeInTheDocument();
      expect(screen.getByLabelText(/Social Security Number/)).toBeInTheDocument();
      expect(screen.getByLabelText('Marital Status')).toBeInTheDocument();
      expect(screen.getByLabelText('Contact Phone')).toBeInTheDocument();
      expect(screen.getByLabelText('Email Address')).toBeInTheDocument();
      expect(screen.getByLabelText('Street Address')).toBeInTheDocument();
      expect(screen.getByLabelText('City')).toBeInTheDocument();
      expect(screen.getByLabelText('State')).toBeInTheDocument();
      expect(screen.getByLabelText('ZIP Code')).toBeInTheDocument();
    });
  });

  describe('Privacy Policy Links', () => {
    test('renders privacy policy links', () => {
      renderComponent();

      expect(screen.getByText('Privacy Policy')).toBeInTheDocument();
      expect(screen.getByText('Terms of Use')).toBeInTheDocument();
      expect(screen.getByText('Disclaimers')).toBeInTheDocument();
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));