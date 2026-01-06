import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import ConsentSubmitLife from './ConsentSubmitLife';
import { MemoryRouter } from 'react-router-dom';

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

// Mock fetch
global.fetch = jest.fn();

describe('ConsentSubmitLife Component', () => {
  const mockBusiness = {
    businessName: 'Acme Corp',
    industryType: 'Technology',
    federalTaxId: '12-3456789',
    typeOfGroup: 'Corporation',
    contactName: 'John Doe',
    contactEmail: 'john@acme.com',
    contactMobile: '555-1234',
    street: '123 Main St',
    city: 'New York',
    state: 'NY',
    zip: '10001'
  };

  const mockSummary = {
    eligibleEmployees: '50',
    employeesToInsure: '45',
    effectiveDate: '01/15/2025',
    waitingPeriod: '30 days',
    employeeLocations: 'NY, CA, TX',
    coverageTypes: 'Basic Life, AD&D'
  };

  const mockBenefits = {
    currentCarrier: 'MetLife',
    monthlyPremium: '$5,000',
    employerContribution: '75%',
    renewalMonth: 'January',
    benefitDesign: 'Basic life insurance',
    unionMix: 'All Non-Union',
    brokerName: 'ABC Brokers'
  };

  const mockOnEditBusiness = jest.fn();
  const mockOnEditSummary = jest.fn();
  const mockOnEditBenefits = jest.fn();
  const mockOnSubmit = jest.fn();
  const mockOnBack = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockClear();
  });

  // ===== Initial Rendering Tests =====
  describe('Initial Rendering', () => {
    it('should render the component with title and subtitle', () => {
      render(<MemoryRouter>
        <ConsentSubmitLife business={mockBusiness}
          summary={mockSummary}
          benefits={mockBenefits} /></MemoryRouter>);
      expect(screen.getByRole('heading', { name: 'Consent & Submit' })).toBeInTheDocument();
      expect(screen.getByText('Review your details and Submit')).toBeInTheDocument();
    });

    it('should render all three sections', () => {
      render(<MemoryRouter>
        <ConsentSubmitLife business={mockBusiness}
          summary={mockSummary}
          benefits={mockBenefits} /></MemoryRouter>);
      expect(screen.getByText('Business Information')).toBeInTheDocument();
      expect(screen.getByText('Employee & Coverage')).toBeInTheDocument();
      expect(screen.getByText('Current Benefits')).toBeInTheDocument();
    });

    it('should render consent checkboxes', () => {
      render(<MemoryRouter>
        <ConsentSubmitLife business={mockBusiness}
          summary={mockSummary}
          benefits={mockBenefits} /></MemoryRouter>);
      expect(screen.getByTestId('consent-checkbox')).toBeInTheDocument();
      expect(screen.getByTestId('hipaa-checkbox')).toBeInTheDocument();
    });

    it('should render submit and back buttons', () => {
      render(<MemoryRouter>
        <ConsentSubmitLife business={mockBusiness}
          summary={mockSummary}
          benefits={mockBenefits} /></MemoryRouter>);
      expect(screen.getByRole('button', { name: /consent & submit/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /back/i })).toBeInTheDocument();
    });
  });

  // ===== Business Information Display Tests =====
  describe('Business Information Display', () => {
    it('should display all business information fields', () => {
      render(<MemoryRouter>
        <ConsentSubmitLife business={mockBusiness}
          summary={mockSummary}
          benefits={mockBenefits} /></MemoryRouter>);
      expect(screen.getByText('Acme Corp')).toBeInTheDocument();
      expect(screen.getByText('Technology')).toBeInTheDocument();
      expect(screen.getByText('12-3456789')).toBeInTheDocument();
      expect(screen.getByText('Corporation')).toBeInTheDocument();
      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByText('john@acme.com')).toBeInTheDocument();
      expect(screen.getByText('555-1234')).toBeInTheDocument();
      expect(screen.getByText('123 Main St')).toBeInTheDocument();
      expect(screen.getByText('New York')).toBeInTheDocument();
      expect(screen.getByText('NY')).toBeInTheDocument();
      expect(screen.getByText('10001')).toBeInTheDocument();
    });

    it('should show edit button for business information', () => {
      render(<MemoryRouter>
        <ConsentSubmitLife business={mockBusiness}
          summary={mockSummary}
          benefits={mockBenefits}
          onEditBusiness={mockOnEditBusiness} /></MemoryRouter>);
      const editButtons = screen.getAllByRole('button', { name: /edit/i });
      expect(editButtons.length).toBeGreaterThan(0);
    });
  });

  // ===== Application Summary Display Tests =====
  describe('Application Summary Display', () => {
    it('should display all application summary fields', () => {
      render(<MemoryRouter>
        <ConsentSubmitLife business={mockBusiness}
          summary={mockSummary}
          benefits={mockBenefits} /></MemoryRouter>);
      expect(screen.getByText('50')).toBeInTheDocument();
      expect(screen.getByText('45')).toBeInTheDocument();
      expect(screen.getByText('01/15/2025')).toBeInTheDocument();
      expect(screen.getByText('30 days')).toBeInTheDocument();
      expect(screen.getByText('NY, CA, TX')).toBeInTheDocument();
      expect(screen.getByText('Basic Life, AD&D')).toBeInTheDocument();
    });
  });

  // ===== Current Benefits Display Tests =====
  describe('Current Benefits Display', () => {
    it('should display all current benefits fields', () => {
      render(<MemoryRouter>
        <ConsentSubmitLife business={mockBusiness}
          summary={mockSummary}
          benefits={mockBenefits} /></MemoryRouter>);
      expect(screen.getByText('MetLife')).toBeInTheDocument();
      expect(screen.getByText('$5,000')).toBeInTheDocument();
      expect(screen.getByText('75%')).toBeInTheDocument();
      expect(screen.getByText('January')).toBeInTheDocument();
      expect(screen.getByText('Basic life insurance')).toBeInTheDocument();
      expect(screen.getByText('All Non-Union')).toBeInTheDocument();
      expect(screen.getByText('ABC Brokers')).toBeInTheDocument();
    });
  });

  // ===== Edit Button Tests =====
  describe('Edit Button Functionality', () => {
    it('should call onEditBusiness when business edit button is clicked', () => {
      render(<MemoryRouter>
        <ConsentSubmitLife business={mockBusiness}
          summary={mockSummary}
          benefits={mockBenefits}
          onEditBusiness={mockOnEditBusiness}
          onEditSummary={mockOnEditSummary}
          onEditBenefits={mockOnEditBenefits} /></MemoryRouter>);
      const editButtons = screen.getAllByRole('button', { name: /edit/i });
      fireEvent.click(editButtons[0]);
      expect(mockOnEditBusiness).toHaveBeenCalledTimes(1);
    });

    it('should call onEditSummary when summary edit button is clicked', () => {
      render(<MemoryRouter>
        <ConsentSubmitLife business={mockBusiness}
          summary={mockSummary}
          benefits={mockBenefits}
          onEditBusiness={mockOnEditBusiness}
          onEditSummary={mockOnEditSummary}
          onEditBenefits={mockOnEditBenefits} /></MemoryRouter>);
      const editButtons = screen.getAllByRole('button', { name: /edit/i });
      fireEvent.click(editButtons[1]);
      expect(mockOnEditSummary).toHaveBeenCalledTimes(1);
    });

    it('should call onEditBenefits when benefits edit button is clicked', () => {
      render(<MemoryRouter>
        <ConsentSubmitLife business={mockBusiness}
          summary={mockSummary}
          benefits={mockBenefits}
          onEditBusiness={mockOnEditBusiness}
          onEditSummary={mockOnEditSummary}
          onEditBenefits={mockOnEditBenefits} /></MemoryRouter>);
      const editButtons = screen.getAllByRole('button', { name: /edit/i });
      fireEvent.click(editButtons[2]);
      expect(mockOnEditBenefits).toHaveBeenCalledTimes(1);
    });
  });

  // ===== Consent Checkbox Tests =====
  describe('Consent Checkbox Handling', () => {
    it('should enable submit button when both checkboxes are checked', () => {
      render(<MemoryRouter>
        <ConsentSubmitLife business={mockBusiness}
          summary={mockSummary}
          benefits={mockBenefits} /></MemoryRouter>);
      const submitButton = screen.getByRole('button', { name: /consent & submit/i });
      expect(submitButton).toBeDisabled();

      const consentCheckbox = screen.getByTestId('consent-checkbox');
      const hipaaCheckbox = screen.getByTestId('hipaa-checkbox');

      fireEvent.click(consentCheckbox);
      fireEvent.click(hipaaCheckbox);

      expect(submitButton).not.toBeDisabled();
    });

    it('should keep submit button disabled when only consent is checked', () => {
      render(<MemoryRouter>
        <ConsentSubmitLife business={mockBusiness}
          summary={mockSummary}
          benefits={mockBenefits} /></MemoryRouter>);
      const submitButton = screen.getByRole('button', { name: /consent & submit/i });
      const consentCheckbox = screen.getByTestId('consent-checkbox');

      fireEvent.click(consentCheckbox);

      expect(submitButton).toBeDisabled();
    });

    it('should keep submit button disabled when only HIPAA is checked', () => {
      render(<MemoryRouter>
        <ConsentSubmitLife business={mockBusiness}
          summary={mockSummary}
          benefits={mockBenefits} /></MemoryRouter>);
      const submitButton = screen.getByRole('button', { name: /consent & submit/i });
      const hipaaCheckbox = screen.getByTestId('hipaa-checkbox');

      fireEvent.click(hipaaCheckbox);

      expect(submitButton).toBeDisabled();
    });
  });

  // ===== Form Submission Tests =====
  describe('Form Submission', () => {
    it('should call onSubmit with transaction number on successful API response', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ transaction_no: 'GL-20250115-123456' })
      });

      render(<MemoryRouter>
        <ConsentSubmitLife business={mockBusiness}
          summary={mockSummary}
          benefits={mockBenefits}
          onSubmit={mockOnSubmit} /></MemoryRouter>);

      const consentCheckbox = screen.getByTestId('consent-checkbox');
      const hipaaCheckbox = screen.getByTestId('hipaa-checkbox');
      fireEvent.click(consentCheckbox);
      fireEvent.click(hipaaCheckbox);

      const submitButton = screen.getByRole('button', { name: /consent & submit/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith('GL-20250115-123456');
      }, { timeout: 3000 });
    });

    it('should show success message after submission', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ transaction_no: 'GL-20250115-123456' })
      });

      render(<MemoryRouter>
        <ConsentSubmitLife business={mockBusiness}
          summary={mockSummary}
          benefits={mockBenefits}
          onSubmit={mockOnSubmit} /></MemoryRouter>);

      const consentCheckbox = screen.getByTestId('consent-checkbox');
      const hipaaCheckbox = screen.getByTestId('hipaa-checkbox');
      fireEvent.click(consentCheckbox);
      fireEvent.click(hipaaCheckbox);

      const submitButton = screen.getByRole('button', { name: /consent & submit/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/Group Life Insurance application submitted successfully/i)).toBeInTheDocument();
      });
    });

    it('should handle API error and use fallback transaction number', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 500,
        text: async () => 'Server error'
      });

      render(<MemoryRouter>
        <ConsentSubmitLife business={mockBusiness}
          summary={mockSummary}
          benefits={mockBenefits}
          onSubmit={mockOnSubmit} /></MemoryRouter>);

      const consentCheckbox = screen.getByTestId('consent-checkbox');
      const hipaaCheckbox = screen.getByTestId('hipaa-checkbox');
      fireEvent.click(consentCheckbox);
      fireEvent.click(hipaaCheckbox);

      const submitButton = screen.getByRole('button', { name: /consent & submit/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalled();
        const callArg = mockOnSubmit.mock.calls[0][0];
        expect(callArg).toMatch(/^GL-\d{8}-\d{6}$/);
      }, { timeout: 3000 });
    });

    it('should handle network error and use fallback transaction number', async () => {
      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      render(<MemoryRouter>
        <ConsentSubmitLife business={mockBusiness}
          summary={mockSummary}
          benefits={mockBenefits}
          onSubmit={mockOnSubmit} /></MemoryRouter>);

      const consentCheckbox = screen.getByTestId('consent-checkbox');
      const hipaaCheckbox = screen.getByTestId('hipaa-checkbox');
      fireEvent.click(consentCheckbox);
      fireEvent.click(hipaaCheckbox);

      const submitButton = screen.getByRole('button', { name: /consent & submit/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalled();
        const callArg = mockOnSubmit.mock.calls[0][0];
        expect(callArg).toMatch(/^GL-\d{8}-\d{6}$/);
      }, { timeout: 3000 });
    });

    it('should show submitting state during submission', async () => {
      (global.fetch as jest.Mock).mockImplementationOnce(() =>
        new Promise(resolve => setTimeout(() => resolve({
          ok: true,
          json: async () => ({ transaction_no: 'GL-20250115-123456' })
        }), 100))
      );

      render(<MemoryRouter>
        <ConsentSubmitLife business={mockBusiness}
          summary={mockSummary}
          benefits={mockBenefits}
          onSubmit={mockOnSubmit} /></MemoryRouter>);

      const consentCheckbox = screen.getByTestId('consent-checkbox');
      const hipaaCheckbox = screen.getByTestId('hipaa-checkbox');
      fireEvent.click(consentCheckbox);
      fireEvent.click(hipaaCheckbox);

      const submitButton = screen.getByRole('button', { name: /consent & submit/i });
      fireEvent.click(submitButton);

      expect(screen.getByText('Submitting...')).toBeInTheDocument();

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalled();
      }, { timeout: 3000 });
    });
  });

  // ===== Navigation Tests =====
  describe('Navigation', () => {
    it('should call onBack when back button is clicked', () => {
      render(<MemoryRouter>
        <ConsentSubmitLife business={mockBusiness}
          summary={mockSummary}
          benefits={mockBenefits}
          onBack={mockOnBack} /></MemoryRouter>);
      const backButton = screen.getByRole('button', { name: /back/i });
      fireEvent.click(backButton);
      expect(mockOnBack).toHaveBeenCalledTimes(1);
    });

    it('should not crash when onBack is not provided', () => {
      render(<MemoryRouter>
        <ConsentSubmitLife business={mockBusiness}
          summary={mockSummary}
          benefits={mockBenefits} /></MemoryRouter>);
      const backButton = screen.getByRole('button', { name: /back/i });
      fireEvent.click(backButton);
      expect(mockOnBack).not.toHaveBeenCalled();
    });
  });

  // ===== Helper Function Tests =====
  describe('Helper Functions', () => {
    it('should format MM/DD/YYYY date correctly for API', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ transaction_no: 'GL-20250115-123456' })
      });

      render(<MemoryRouter>
        <ConsentSubmitLife business={mockBusiness}
          summary={{ ...mockSummary, effectiveDate: '01/15/2025' }}
          benefits={mockBenefits}
          onSubmit={mockOnSubmit} /></MemoryRouter>);

      const consentCheckbox = screen.getByTestId('consent-checkbox');
      const hipaaCheckbox = screen.getByTestId('hipaa-checkbox');
      fireEvent.click(consentCheckbox);
      fireEvent.click(hipaaCheckbox);

      const submitButton = screen.getByRole('button', { name: /consent & submit/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalled();
        const callArgs = (global.fetch as jest.Mock).mock.calls[0];
        const payload = JSON.parse(callArgs[1].body);
        expect(payload.requested_effective_date).toBe('2025-01-15');
      });
    });

    it('should handle empty date string', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ transaction_no: 'GL-20250115-123456' })
      });

      render(<MemoryRouter>
        <ConsentSubmitLife business={mockBusiness}
          summary={{ ...mockSummary, effectiveDate: '' }}
          benefits={mockBenefits}
          onSubmit={mockOnSubmit} /></MemoryRouter>);

      const consentCheckbox = screen.getByTestId('consent-checkbox');
      const hipaaCheckbox = screen.getByTestId('hipaa-checkbox');
      fireEvent.click(consentCheckbox);
      fireEvent.click(hipaaCheckbox);

      const submitButton = screen.getByRole('button', { name: /consent & submit/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalled();
      });
    });
  });

  // ===== Edge Cases Tests =====
  describe('Edge Cases', () => {
    it('should not submit when checkboxes are not checked', () => {
      render(<MemoryRouter>
        <ConsentSubmitLife business={mockBusiness}
          summary={mockSummary}
          benefits={mockBenefits}
          onSubmit={mockOnSubmit} /></MemoryRouter>);

      const submitButton = screen.getByRole('button', { name: /consent & submit/i });
      fireEvent.click(submitButton);

      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    it('should disable back button during submission', async () => {
      (global.fetch as jest.Mock).mockImplementationOnce(() =>
        new Promise(resolve => setTimeout(() => resolve({
          ok: true,
          json: async () => ({ transaction_no: 'GL-20250115-123456' })
        }), 100))
      );

      render(<MemoryRouter>
        <ConsentSubmitLife business={mockBusiness}
          summary={mockSummary}
          benefits={mockBenefits}
          onSubmit={mockOnSubmit}
          onBack={mockOnBack} /></MemoryRouter>);

      const consentCheckbox = screen.getByTestId('consent-checkbox');
      const hipaaCheckbox = screen.getByTestId('hipaa-checkbox');
      fireEvent.click(consentCheckbox);
      fireEvent.click(hipaaCheckbox);

      const submitButton = screen.getByRole('button', { name: /consent & submit/i });
      fireEvent.click(submitButton);

      const backButton = screen.getByRole('button', { name: /back/i });
      expect(backButton).toBeDisabled();

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalled();
      }, { timeout: 3000 });
    });

    it('should handle empty business fields gracefully', async () => {
      const emptyBusiness = {
        businessName: '',
        industryType: '',
        federalTaxId: '',
        typeOfGroup: '',
        contactName: '',
        contactEmail: '',
        contactMobile: '',
        street: '',
        city: '',
        state: '',
        zip: ''
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ transaction_no: 'GL-20250115-123456' })
      });

      render(<MemoryRouter>
        <ConsentSubmitLife business={emptyBusiness}
          summary={mockSummary}
          benefits={mockBenefits}
          onSubmit={mockOnSubmit} /></MemoryRouter>);

      const consentCheckbox = screen.getByTestId('consent-checkbox');
      const hipaaCheckbox = screen.getByTestId('hipaa-checkbox');
      fireEvent.click(consentCheckbox);
      fireEvent.click(hipaaCheckbox);

      const submitButton = screen.getByRole('button', { name: /consent & submit/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalled();
      });
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
