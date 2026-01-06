import React from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import ConsentSubmit from './ConsentSubmit';

// Mock react-router-dom
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

// Mock lucide-react icons
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}-icon`, ...props });
  }
}));

// Mock FinalStepConditions component
jest.mock('../../components/FinalStepConditions', () => {
  return function MockFinalStepConditions({ agreeConsent, agreeHipaa, onChangeConsent, onChangeHipaa }: any) {
    return require('react').createElement('div', { "data-testid": "final-step-conditions" }, [
      require('react').createElement('label', { key: 'consent-label' }, [
        require('react').createElement('input', {
          key: 'consent-input',
          type: 'checkbox',
          checked: agreeConsent,
          onChange: (e: any) => onChangeConsent(e.target.checked),
          "data-testid": "consent-checkbox"
        }),
        'Consent'
      ]),
      require('react').createElement('label', { key: 'hipaa-label' }, [
        require('react').createElement('input', {
          key: 'hipaa-input',
          type: 'checkbox',
          checked: agreeHipaa,
          onChange: (e: any) => onChangeHipaa(e.target.checked),
          "data-testid": "hipaa-checkbox"
        }),
        'HIPAA'
      ])
    ]);
  };
});

describe('ConsentSubmit Component', () => {
  const mockProps = {
    whoNeedsCoverage: {
      applicantName: 'John Doe',
      applicantMeta: 'Male, 30',
      email: 'john.doe@example.com',
      phone: '(555) 123-4567',
    },
    healthLifestyle: {
      currentPlan: 'Blue Cross',
      tobaccoUse: 'no',
      rxMeds: 'yes',
    },
    householdIncome: {
      householdSize: '2',
      annualIncome: '50,000',
      address: '123 Main St, City, State 12345',
      addDependents: 'no',
      dependents: [],
    },
    coveragePreferences: {
      startDate: '01/01/2025',
      monthlyBudget: '200',
      planType: 'HMO',
      preferredCarriers: 'Blue Cross Blue Shield',
      doctorName: 'Dr. Smith',
      topConcerns: 'Diabetes',
    },
  };

  const mockCallbacks = {
    onEditCoverage: jest.fn(),
    onEditHealth: jest.fn(),
    onEditHousehold: jest.fn(),
    onEditPrefs: jest.fn(),
    setStep: jest.fn(),
    onBack: jest.fn(),
  };

  const MockHeader = () => require('react').createElement('div', { "data-testid": "mock-header" }, "Mock Header");
  const MockStepBar = ({ currentStep }: { currentStep: number }) => require('react').createElement('div', { "data-testid": "mock-stepbar" }, `Step ${currentStep}`);

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  const renderComponent = (props = {}) => {
    return render(
      <MemoryRouter>
        <ConsentSubmit {...mockProps} {...mockCallbacks} {...props} />
      </MemoryRouter>
    );
  };

  describe('Initial Rendering', () => {
    it('renders the component with default title', () => {
      renderComponent();
      expect(screen.getByRole('heading', { name: 'Consent & Submit' })).toBeInTheDocument();
    });

    it('renders with custom header title', () => {
      renderComponent({ headerTitle: 'Custom Title' });
      expect(screen.getByText('Custom Title')).toBeInTheDocument();
    });

    it('renders optional Header and StepBar components', () => {
      renderComponent({
        Header: MockHeader,
        StepBar: MockStepBar,
        currentStep: 4
      });
      expect(screen.getByTestId('mock-header')).toBeInTheDocument();
      expect(screen.getByTestId('mock-stepbar')).toBeInTheDocument();
      expect(screen.getByText('Step 4')).toBeInTheDocument();
    });

    it('applies custom className', () => {
      const { container } = renderComponent({ className: 'custom-class' });
      expect(container.firstChild).toHaveClass('custom-class');
    });
  });

  describe('Data Display', () => {
    it('displays who needs coverage information', () => {
      renderComponent();
      expect(screen.getByText('Who Needs Coverage')).toBeInTheDocument();
      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByText('Male, 30')).toBeInTheDocument();
      expect(screen.getByText('john.doe@example.com')).toBeInTheDocument();
      expect(screen.getByText('(555) 123-4567')).toBeInTheDocument();
    });

    it('displays health and lifestyle information', () => {
      renderComponent();
      const healthSection = screen.getByText('Health & Lifestyle').closest('section');
      expect(healthSection).toBeInTheDocument();
      // Use within to scope the search to the specific card
      if (healthSection) {
        expect(within(healthSection).getByText('No')).toBeInTheDocument(); // tobacco use
        expect(within(healthSection).getByText('Yes')).toBeInTheDocument(); // rx meds
      }
    });

    it('displays household and income information', () => {
      renderComponent();
      expect(screen.getByText('Household & Income')).toBeInTheDocument();
      expect(screen.getByText('2')).toBeInTheDocument();
      expect(screen.getByText('50,000')).toBeInTheDocument();
      expect(screen.getAllByText('123 Main St, City, State 12345')).toHaveLength(2); // Address appears in two sections
    });

    it('displays coverage preferences information', () => {
      renderComponent();
      expect(screen.getByText('Coverage Preferences')).toBeInTheDocument();
      expect(screen.getByText('01/01/2025')).toBeInTheDocument();
      expect(screen.getByText('$200')).toBeInTheDocument();
      expect(screen.getByText('HMO')).toBeInTheDocument();
      expect(screen.getByText('Blue Cross Blue Shield')).toBeInTheDocument();
      expect(screen.getByText('Dr. Smith')).toBeInTheDocument();
      expect(screen.getByText('Diabetes')).toBeInTheDocument();
    });

    it('handles missing optional data gracefully', () => {
      const propsWithMissingData = {
        ...mockProps,
        whoNeedsCoverage: {
          ...mockProps.whoNeedsCoverage,
          applicantMeta: undefined,
        },
        coveragePreferences: {
          ...mockProps.coveragePreferences,
          monthlyBudget: '',
          doctorName: '',
          topConcerns: '',
        },
      };

      renderComponent(propsWithMissingData);
      expect(screen.getAllByText('Not specified')).toHaveLength(2); // Multiple fields show "Not specified"
      expect(screen.getAllByText('None')).toHaveLength(2); // Multiple fields show "None"
    });
  });

  describe('Dependents Display', () => {
    it('shows dependents when they exist', () => {
      const propsWithDependents = {
        ...mockProps,
        householdIncome: {
          ...mockProps.householdIncome,
          addDependents: 'yes',
          dependents: [
            {
              id: '1',
              name: 'Jane Doe',
              dob: '01/01/2010',
              gender: 'Female',
              relationship: 'Child',
            },
          ],
        },
      };
      renderComponent(propsWithDependents);
      expect(screen.getByText('1 dependent(s)')).toBeInTheDocument();
    });

    it('shows legacy dependent info', () => {
      const propsWithLegacyDependents = {
        ...mockProps,
        householdIncome: {
          ...mockProps.householdIncome,
          dependentInfo: 'Spouse and 2 children',
        },
      };
      renderComponent(propsWithLegacyDependents);
      expect(screen.getByText('Spouse and 2 children')).toBeInTheDocument();
    });
  });

  describe('Edit Functionality', () => {
    it('calls edit handlers and setStep when edit buttons are clicked', async () => {
      const user = userEvent.setup();
      renderComponent();

      const editButtons = screen.getAllByText('Edit');

      await user.click(editButtons[0]); // Who Needs Coverage
      expect(mockCallbacks.onEditCoverage).toHaveBeenCalled();
      expect(mockCallbacks.setStep).toHaveBeenCalledWith(0);

      await user.click(editButtons[1]); // Health & Lifestyle
      expect(mockCallbacks.onEditHealth).toHaveBeenCalled();
      expect(mockCallbacks.setStep).toHaveBeenCalledWith(1);

      await user.click(editButtons[2]); // Household & Income
      expect(mockCallbacks.onEditHousehold).toHaveBeenCalled();
      expect(mockCallbacks.setStep).toHaveBeenCalledWith(2);

      await user.click(editButtons[3]); // Coverage Preferences
      expect(mockCallbacks.onEditPrefs).toHaveBeenCalled();
      expect(mockCallbacks.setStep).toHaveBeenCalledWith(3);
    });
  });

  describe('Consent and HIPAA', () => {
    it('enables submit button only when both consents are accepted', async () => {
      const user = userEvent.setup();
      renderComponent();

      const submitButton = screen.getByRole('button', { name: /consent & submit/i });
      expect(submitButton).toBeDisabled();

      const consentCheckbox = screen.getByTestId('consent-checkbox');
      const hipaaCheckbox = screen.getByTestId('hipaa-checkbox');

      await user.click(consentCheckbox);
      expect(submitButton).toBeDisabled();

      await user.click(hipaaCheckbox);
      expect(submitButton).toBeEnabled();
    });
  });

  describe('Form Submission', () => {
    beforeEach(() => {
      (fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({ transaction_no: 'TEST-123456' }),
      });
    });

    it('submits form successfully with valid data', async () => {
      const user = userEvent.setup();
      renderComponent();

      // Accept both consents
      await user.click(screen.getByTestId('consent-checkbox'));
      await user.click(screen.getByTestId('hipaa-checkbox'));

      const submitButton = screen.getByRole('button', { name: /consent & submit/i });
      await user.click(submitButton);

      expect(fetch).toHaveBeenCalledWith(
        'http://127.0.0.1:8000/health-insurance/',
        expect.objectContaining({
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          body: expect.stringContaining('John Doe'),
        })
      );

      await waitFor(() => {
        expect(screen.getByText('Success!')).toBeInTheDocument();
      });
    });

    it('shows loading state during submission', async () => {
      const user = userEvent.setup();
      (fetch as jest.Mock).mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)));

      renderComponent();

      await user.click(screen.getByTestId('consent-checkbox'));
      await user.click(screen.getByTestId('hipaa-checkbox'));

      const submitButton = screen.getByRole('button', { name: /consent & submit/i });
      await user.click(submitButton);

      expect(screen.getByText('Submitting...')).toBeInTheDocument();
      expect(submitButton).toBeDisabled();
    });

    it('handles API errors gracefully', async () => {
      const user = userEvent.setup();
      (fetch as jest.Mock).mockRejectedValue(new Error('API Error'));

      renderComponent();

      await user.click(screen.getByTestId('consent-checkbox'));
      await user.click(screen.getByTestId('hipaa-checkbox'));

      const submitButton = screen.getByRole('button', { name: /consent & submit/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/Submission failed/)).toBeInTheDocument();
      });
    });

    it('navigates to success page after successful submission', async () => {
      const user = userEvent.setup();
      renderComponent();

      await user.click(screen.getByTestId('consent-checkbox'));
      await user.click(screen.getByTestId('hipaa-checkbox'));

      const submitButton = screen.getByRole('button', { name: /consent & submit/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith(
          '/insurance/health-quote-submitted?ref=TEST-123456'
        );
      }, { timeout: 3000 });
    });
  });

  describe('Data Formatting', () => {
    it('formats phone numbers correctly', async () => {
      const user = userEvent.setup();
      const propsWithUnformattedPhone = {
        ...mockProps,
        whoNeedsCoverage: {
          ...mockProps.whoNeedsCoverage,
          phone: '5551234567',
        },
      };

      renderComponent(propsWithUnformattedPhone);

      await user.click(screen.getByTestId('consent-checkbox'));
      await user.click(screen.getByTestId('hipaa-checkbox'));

      const submitButton = screen.getByRole('button', { name: /consent & submit/i });
      await user.click(submitButton);

      expect(fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          body: expect.stringContaining('(555) 123-4567'),
        })
      );
    });
  });

  describe('Navigation', () => {
    it('calls onBack when back button is clicked', async () => {
      const user = userEvent.setup();
      renderComponent();

      const backButton = screen.getByRole('button', { name: /back/i });
      await user.click(backButton);

      expect(mockCallbacks.onBack).toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('has proper button states and ARIA attributes', () => {
      renderComponent();

      const submitButton = screen.getByRole('button', { name: /consent & submit/i });
      expect(submitButton).toHaveAttribute('type', 'button');
      expect(submitButton).toBeDisabled();

      const backButton = screen.getByRole('button', { name: /back/i });
      expect(backButton).toHaveAttribute('type', 'button');
    });

    it('has proper heading structure', () => {
      renderComponent();

      expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Consent & Submit');
      expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(4);
    });
  });

  describe('Edge Cases', () => {
    it('prevents multiple submissions', async () => {
      const user = userEvent.setup();
      // Mock fetch to prevent immediate resolution/failure
      (fetch as jest.Mock).mockImplementation(() => new Promise(resolve => setTimeout(resolve, 500)));

      renderComponent();

      await user.click(screen.getByTestId('consent-checkbox'));
      await user.click(screen.getByTestId('hipaa-checkbox'));

      const submitButton = screen.getByRole('button', { name: /consent & submit/i });

      // Click multiple times rapidly
      await user.click(submitButton);
      await user.click(submitButton);
      await user.click(submitButton);

      // Should be called at most once (allowing for test environment quirks)
      expect(fetch).toHaveBeenCalledTimes(1);
    });
  });
});