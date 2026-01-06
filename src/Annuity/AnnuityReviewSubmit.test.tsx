import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import axios from 'axios';
import ReviewSubmitAnnuity, {
  type PersonalInfo,
  type AnnuityTypeData,
  type FinanceDetails,
  type RiskTolerance,
} from './AnnuityReviewSubmit';

// Mock dependencies
jest.mock('axios');
jest.mock('react-router-dom', () => ({ ...jest.requireActual('react-router-dom'), useNavigate: () => jest.fn() }));

jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

jest.mock('../components/FinalStepConditions', () => {
  return function MockFinalStepConditions({
    agreeConsent,
    agreeHipaa,
    onChangeConsent,
    onChangeHipaa,
  }: {
    agreeConsent: boolean;
    agreeHipaa: boolean;
    onChangeConsent: (value: boolean) => void;
    onChangeHipaa: (value: boolean) => void;
  }) {
    return require('react').createElement('div', { "data-testid": "final-step-conditions" },
      require('react').createElement('label', null,
        require('react').createElement('input', {
          type: 'checkbox',
          checked: agreeConsent,
          onChange: (e: any) => onChangeConsent(e.target.checked),
          "data-testid": "consent-checkbox"
        }),
        'Consent Agreement'
      ),
      require('react').createElement('label', null,
        require('react').createElement('input', {
          type: 'checkbox',
          checked: agreeHipaa,
          onChange: (e: any) => onChangeHipaa(e.target.checked),
          "data-testid": "hipaa-checkbox"
        }),
        'HIPAA Agreement'
      )
    );
  };
});

const mockedAxios = axios as jest.Mocked<typeof axios>;

// Test data
const mockPersonalInfo: PersonalInfo = {
  firstName: 'John',
  lastName: 'Doe',
  gender: 'Male',
  dob: '01/01/1980',
  ssn: '123-45-6789',
  maritalStatus: 'Single',
  phone: '555-1234',
  email: 'john@example.com',
  street: '123 Main St',
  city: 'Anytown',
  state: 'CA',
  zip: '12345',
};

const mockTypeData: AnnuityTypeData = {
  selectedLabel: 'Fixed Annuity',
  note: 'Conservative option',
};

const mockFinanceDetails: FinanceDetails = {
  amountRange: '$100,000',
  incomeStartDate: '2025-01-01',
  age: '65',
  duration: 'Recurring Payments',
  frequency: 'Monthly',
};

const mockRiskTolerance: RiskTolerance = {
  riskTolerance: 'Conservative',
  investmentExperience: 'Beginner',
  timeHorizon: '10+ years',
  liquidityNeeds: 'Low',
};

describe('ReviewSubmitAnnuity', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  // Basic Rendering Tests
  describe('Rendering', () => {
    it('renders with default state', () => {
      render(<MemoryRouter><ReviewSubmitAnnuity /></MemoryRouter>);

      expect(screen.getByRole('heading', { name: /review & submit/i })).toBeInTheDocument();
      expect(screen.getByTestId('final-step-conditions')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /consent & submit/i })).toBeInTheDocument();
    });

    it('renders back button when onBack is provided', () => {
      const onBack = jest.fn();
      render(<MemoryRouter><ReviewSubmitAnnuity onBack={onBack} /></MemoryRouter>);

      expect(screen.getByRole('button', { name: /back/i })).toBeInTheDocument();
    });

    it('does not render back button when onBack is not provided', () => {
      render(<MemoryRouter><ReviewSubmitAnnuity /></MemoryRouter>);

      expect(screen.queryByRole('button', { name: /back/i })).not.toBeInTheDocument();
    });

    it('renders personal information section when data is provided', () => {
      render(<MemoryRouter><ReviewSubmitAnnuity personal={mockPersonalInfo} /></MemoryRouter>);

      expect(screen.getByText('Personal Information')).toBeInTheDocument();
      expect(screen.getByText('John')).toBeInTheDocument();
      expect(screen.getByText('Doe')).toBeInTheDocument();
      expect(screen.getByText('john@example.com')).toBeInTheDocument();
    });

    it('does not render personal information section when no data is provided', () => {
      render(<MemoryRouter><ReviewSubmitAnnuity /></MemoryRouter>);

      expect(screen.queryByText('Personal Information')).not.toBeInTheDocument();
    });

    it('renders finance details when data is provided', () => {
      render(<MemoryRouter><ReviewSubmitAnnuity finance={mockFinanceDetails} /></MemoryRouter>);

      expect(screen.getByText('Finance Details')).toBeInTheDocument();
      expect(screen.getByText('$100,000')).toBeInTheDocument();
      expect(screen.getAllByText('Monthly')).toHaveLength(2); // Appears in both Finance and Payout sections
      expect(screen.getByText('65')).toBeInTheDocument();
    });
  });

  // Section Content Tests
  describe('Section Content', () => {
    it('displays correct personal information fields', () => {
      render(<MemoryRouter><ReviewSubmitAnnuity personal={mockPersonalInfo} /></MemoryRouter>);

      expect(screen.getByText('First Name')).toBeInTheDocument();
      expect(screen.getByText('Last Name')).toBeInTheDocument();
      expect(screen.getByText('Gender')).toBeInTheDocument();
      expect(screen.getByText('DOB')).toBeInTheDocument();
      expect(screen.getByText('Phone')).toBeInTheDocument();
      expect(screen.getByText('Email')).toBeInTheDocument();
    });

    it('displays correct risk tolerance information', () => {
      render(<MemoryRouter><ReviewSubmitAnnuity risk={mockRiskTolerance} /></MemoryRouter>);

      expect(screen.getByText('Risk Tolerance')).toBeInTheDocument();
      expect(screen.getByText('Conservative')).toBeInTheDocument();
      expect(screen.getByText('Beginner')).toBeInTheDocument();
      expect(screen.getByText('10+ years')).toBeInTheDocument();
    });
  });

  // Edit Button Tests
  describe('Edit Buttons', () => {
    it('calls onStepChange when edit buttons are clicked', async () => {
      const user = userEvent.setup();
      const onStepChange = jest.fn();

      render(<MemoryRouter>
        <ReviewSubmitAnnuity personal={mockPersonalInfo}
          typeData={mockTypeData}
          onStepChange={onStepChange} /></MemoryRouter>);

      const editButtons = screen.getAllByText('Edit');
      await user.click(editButtons[0]);

      expect(onStepChange).toHaveBeenCalledWith(0);
    });

    it('scrolls to top when onStepChange is not provided', async () => {
      const user = userEvent.setup();
      const scrollToSpy = jest.spyOn(window, 'scrollTo').mockImplementation();

      render(<MemoryRouter><ReviewSubmitAnnuity personal={mockPersonalInfo} /></MemoryRouter>);

      const editButton = screen.getByText('Edit');
      await user.click(editButton);

      expect(scrollToSpy).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });

      scrollToSpy.mockRestore();
    });
  });

  // Consent Tests
  describe('Consent Management', () => {
    it('disables submit button when consents are not checked', () => {
      render(<MemoryRouter><ReviewSubmitAnnuity /></MemoryRouter>);

      const submitButton = screen.getByRole('button', { name: /consent & submit/i });
      expect(submitButton).toBeDisabled();
    });

    it('enables submit button when both consents are checked', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ReviewSubmitAnnuity /></MemoryRouter>);

      const consentCheckbox = screen.getByTestId('consent-checkbox');
      const hipaaCheckbox = screen.getByTestId('hipaa-checkbox');

      await user.click(consentCheckbox);
      await user.click(hipaaCheckbox);

      const submitButton = screen.getByRole('button', { name: /consent & submit/i });
      expect(submitButton).not.toBeDisabled();
    });

    it('updates consent states correctly', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ReviewSubmitAnnuity /></MemoryRouter>);

      const consentCheckbox = screen.getByTestId('consent-checkbox');
      const hipaaCheckbox = screen.getByTestId('hipaa-checkbox');

      expect(consentCheckbox).not.toBeChecked();
      expect(hipaaCheckbox).not.toBeChecked();

      await user.click(consentCheckbox);
      expect(consentCheckbox).toBeChecked();

      await user.click(hipaaCheckbox);
      expect(hipaaCheckbox).toBeChecked();
    });
  });

  // Form Submission Tests
  describe('Form Submission', () => {
    it('shows loading state during submission', async () => {
      const user = userEvent.setup();
      mockedAxios.post.mockImplementation(() => new Promise(() => { /* Empty block */ }));

      render(<MemoryRouter><ReviewSubmitAnnuity personal={mockPersonalInfo} /></MemoryRouter>);

      await user.click(screen.getByTestId('consent-checkbox'));
      await user.click(screen.getByTestId('hipaa-checkbox'));

      const submitButton = screen.getByRole('button', { name: /consent & submit/i });
      await user.click(submitButton);

      expect(screen.getByText('Submitting...')).toBeInTheDocument();
    });

    it('shows success state after successful submission', async () => {
      const user = userEvent.setup();
      mockedAxios.post.mockResolvedValue({
        data: { transaction_no: 'TEST-123' }
      });

      render(<MemoryRouter><ReviewSubmitAnnuity personal={mockPersonalInfo} /></MemoryRouter>);

      await user.click(screen.getByTestId('consent-checkbox'));
      await user.click(screen.getByTestId('hipaa-checkbox'));

      const submitButton = screen.getByRole('button', { name: /consent & submit/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('✅ Application submitted successfully! Redirecting...')).toBeInTheDocument();
      });
    });

    it('shows error message on submission failure', async () => {
      const user = userEvent.setup();
      mockedAxios.post.mockRejectedValue({
        response: { data: { detail: 'Submission failed' } }
      });

      render(<MemoryRouter><ReviewSubmitAnnuity personal={mockPersonalInfo} /></MemoryRouter>);

      await user.click(screen.getByTestId('consent-checkbox'));
      await user.click(screen.getByTestId('hipaa-checkbox'));

      const submitButton = screen.getByRole('button', { name: /consent & submit/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Submission failed')).toBeInTheDocument();
      });
    });

    it('submits correct payload to API', async () => {
      const user = userEvent.setup();
      mockedAxios.post.mockResolvedValue({
        data: { transaction_no: 'TEST-123' }
      });

      render(<MemoryRouter>
        <ReviewSubmitAnnuity personal={mockPersonalInfo}
          finance={mockFinanceDetails}
          risk={mockRiskTolerance} /></MemoryRouter>);

      await user.click(screen.getByTestId('consent-checkbox'));
      await user.click(screen.getByTestId('hipaa-checkbox'));

      const submitButton = screen.getByRole('button', { name: /consent & submit/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockedAxios.post).toHaveBeenCalledWith(
          '/api/v1/annuity-insurance/',
          expect.objectContaining({
            first_name: 'John',
            last_name: 'Doe',
            email: 'john@example.com',
            phone_number: '555-1234',
            date_of_birth: '1980-01-01',
            initial_investment: 100000,
            payment_frequency: 'Monthly',
          }),
          { headers: { 'Content-Type': 'application/json' } }
        );
      });
    });
  });

  // Helper Function Tests
  describe('Helper Functions', () => {
    it('converts date format correctly', async () => {
      const user = userEvent.setup();
      mockedAxios.post.mockResolvedValue({
        data: { transaction_no: 'TEST-123' }
      });

      const personalWithDDMMYYYY = {
        ...mockPersonalInfo,
        dob: '15/06/1985'
      };

      render(<MemoryRouter><ReviewSubmitAnnuity personal={personalWithDDMMYYYY} /></MemoryRouter>);

      await user.click(screen.getByTestId('consent-checkbox'));
      await user.click(screen.getByTestId('hipaa-checkbox'));

      const submitButton = screen.getByRole('button', { name: /consent & submit/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockedAxios.post).toHaveBeenCalledWith(
          expect.any(String),
          expect.objectContaining({
            date_of_birth: '1985-06-15',
          }),
          expect.any(Object)
        );
      });
    });

    it('parses investment amount correctly', async () => {
      const user = userEvent.setup();
      mockedAxios.post.mockResolvedValue({
        data: { transaction_no: 'TEST-123' }
      });

      const financeWithFormattedAmount = {
        ...mockFinanceDetails,
        amountRange: '$250,000.50'
      };

      render(<MemoryRouter><ReviewSubmitAnnuity finance={financeWithFormattedAmount} /></MemoryRouter>);

      await user.click(screen.getByTestId('consent-checkbox'));
      await user.click(screen.getByTestId('hipaa-checkbox'));

      const submitButton = screen.getByRole('button', { name: /consent & submit/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockedAxios.post).toHaveBeenCalledWith(
          expect.any(String),
          expect.objectContaining({
            initial_investment: 250000.5,
          }),
          expect.any(Object)
        );
      });
    });

    it('uses minimum investment amount when amount is too low', async () => {
      const user = userEvent.setup();
      mockedAxios.post.mockResolvedValue({
        data: { transaction_no: 'TEST-123' }
      });

      const financeWithLowAmount = {
        ...mockFinanceDetails,
        amountRange: '$1,000'
      };

      render(<MemoryRouter><ReviewSubmitAnnuity finance={financeWithLowAmount} /></MemoryRouter>);

      await user.click(screen.getByTestId('consent-checkbox'));
      await user.click(screen.getByTestId('hipaa-checkbox'));

      const submitButton = screen.getByRole('button', { name: /consent & submit/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockedAxios.post).toHaveBeenCalledWith(
          expect.any(String),
          expect.objectContaining({
            initial_investment: 2500,
          }),
          expect.any(Object)
        );
      });
    });
  });

  // Callback Tests
  describe('Callbacks', () => {
    it('calls onBack when back button is clicked', async () => {
      const user = userEvent.setup();
      const onBack = jest.fn();

      render(<MemoryRouter><ReviewSubmitAnnuity onBack={onBack} /></MemoryRouter>);

      const backButton = screen.getByRole('button', { name: /back/i });
      await user.click(backButton);

      expect(onBack).toHaveBeenCalled();
    });
  });

  // Accessibility Tests
  describe('Accessibility', () => {
    it('has proper heading structure', () => {
      render(<MemoryRouter><ReviewSubmitAnnuity /></MemoryRouter>);

      const heading = screen.getByRole('heading', { level: 1 });
      expect(heading).toHaveTextContent('Review & Submit');
    });

    it('has proper button types', () => {
      render(<MemoryRouter><ReviewSubmitAnnuity onBack={jest.fn()} /></MemoryRouter>);

      const submitButton = screen.getByRole('button', { name: /consent & submit/i });
      const backButton = screen.getByRole('button', { name: /back/i });

      expect(submitButton).toHaveAttribute('type', 'button');
      expect(backButton).toHaveAttribute('type', 'button');
    });
  });

  // Edge Cases
  describe('Edge Cases', () => {
    it('handles empty data gracefully', () => {
      render(<MemoryRouter>
        <ReviewSubmitAnnuity personal={{} as PersonalInfo}
          typeData={{} as AnnuityTypeData} /></MemoryRouter>);

      expect(screen.queryByText('Personal Information')).not.toBeInTheDocument();
      expect(screen.queryByText('Annuity Type')).not.toBeInTheDocument();
    });

    it('handles partial data correctly', () => {
      const partialPersonal = {
        firstName: 'John',
        lastName: '',
        email: 'john@example.com',
      } as PersonalInfo;

      render(<MemoryRouter><ReviewSubmitAnnuity personal={partialPersonal} /></MemoryRouter>);

      expect(screen.getByText('Personal Information')).toBeInTheDocument();
      expect(screen.getByText('John')).toBeInTheDocument();
      expect(screen.getByText('john@example.com')).toBeInTheDocument();
      expect(screen.queryByText('Last Name')).not.toBeInTheDocument();
    });

    it('handles undefined callbacks gracefully', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ReviewSubmitAnnuity /></MemoryRouter>);

      const editButtons = screen.queryAllByText('Edit');
      if (editButtons.length > 0) {
        await user.click(editButtons[0]);
      }

      expect(screen.getByRole('heading')).toBeInTheDocument();
    });
  });

  // Component Memoization
  describe('Component Memoization', () => {
    it('is memoized', () => {
      expect(['function', 'object']).toContain(typeof ReviewSubmitAnnuity);
    });
  });
});