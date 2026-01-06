import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import WorkersConsentSubmit, { WorkersBusinessInfo } from './WorkersConsentSubmit';
import type { JobClass } from './EmployeeClassifications';
import type { RiskAssessmentForm } from './RiskAssessment';

// Mock react-router-dom
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

// Mock lucide-react icons
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

// Mock FinalStepConditions
jest.mock('../../components/FinalStepConditions', () => {
  return function MockFinalStepConditions({ agreeConsent, agreeHipaa, onChangeConsent, onChangeHipaa }: any) {
    const React = require('react');
    return React.createElement('div', { "data-testid": "final-step-conditions" },
      React.createElement('label', null,
        React.createElement('input', {
          type: 'checkbox',
          checked: agreeConsent,
          onChange: (e: any) => onChangeConsent(e.target.checked),
          "data-testid": "consent-checkbox"
        }),
        'Consent'
      ),
      React.createElement('label', null,
        React.createElement('input', {
          type: 'checkbox',
          checked: agreeHipaa,
          onChange: (e: any) => onChangeHipaa(e.target.checked),
          "data-testid": "hipaa-checkbox"
        }),
        'HIPAA'
      )
    );
  };
});

// Mock fetch
global.fetch = jest.fn();

describe('WorkersConsentSubmit', () => {
  const mockOnBack = jest.fn();
  const mockOnSubmit = jest.fn();
  const mockOnEditBusiness = jest.fn();
  const mockOnEditClassifications = jest.fn();
  const mockOnEditRisk = jest.fn();

  const mockBusiness: WorkersBusinessInfo = {
    businessName: 'Test Company',
    contactName: 'John Doe',
    contactEmail: 'john@test.com',
    contactPhone: '(555) 123-4567',
    street: '123 Main St',
    city: 'New York',
    state: 'NY',
    zip: '10001',
    businessType: 'Technology',
    entityType: 'LLC',
    employees: '50',
    yearsInBusiness: '5',
    fein: '12-3456789',
  };

  const mockClassifications: JobClass[] = [
    {
      id: 'j1',
      label: 'Job 1 Info',
      role: 'Driver',
      count: '10',
      payroll: '50,000',
      description: 'Delivery drivers',
      states: ['NY', 'NJ'],
    },
  ];

  const mockRisk: RiskAssessmentForm = {
    hadPriorPolicy: 'Yes',
    priorCarrier: 'ABC Insurance',
    policyExpiry: '31/12/2024',
    pastClaims: 'Yes',
    priorClaimDesc: 'Minor workplace injury claim in 2023',
    oshaViolations3yr: 'No',
    safetyProgram: 'Yes',
    desiredEffectiveDate: '01/01/2025',
    notes: 'Need comprehensive coverage',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockClear();
  });

  const renderComponent = (props = {}) => {
    return render(
      <MemoryRouter>
        <WorkersConsentSubmit
          business={mockBusiness}
          classifications={mockClassifications}
          risk={mockRisk}
          has1099="Yes"
          indepCount="5"
          seasonal="No"
          onBack={mockOnBack}
          onSubmit={mockOnSubmit}
          onEditBusiness={mockOnEditBusiness}
          onEditClassifications={mockOnEditClassifications}
          onEditRisk={mockOnEditRisk}
          {...props}
        />
      </MemoryRouter>
    );
  };

  // ========== Initial Rendering ==========
  describe('Initial Rendering', () => {
    it('should render title and subtitle', () => {
      renderComponent();
      expect(screen.getByText('Review & Submit')).toBeInTheDocument();
      expect(screen.getByText('Confirm everything looks right before sending')).toBeInTheDocument();
    });

    it('should render all section titles', () => {
      renderComponent();
      expect(screen.getByText('Business & Financial Info')).toBeInTheDocument();
      expect(screen.getByText('Employee Classifications')).toBeInTheDocument();
      expect(screen.getByText('Coverage & Risk Assessment')).toBeInTheDocument();
    });

    it('should render consent checkboxes', () => {
      renderComponent();
      expect(screen.getByTestId('consent-checkbox')).toBeInTheDocument();
      expect(screen.getByTestId('hipaa-checkbox')).toBeInTheDocument();
    });

    it('should render submit button disabled initially', () => {
      renderComponent();
      const submitButton = screen.getByRole('button', { name: /Consent & Submit/i });
      expect(submitButton).toBeDisabled();
    });

    it('should render Back button', () => {
      renderComponent();
      expect(screen.getByRole('button', { name: /Back/i })).toBeInTheDocument();
    });

    it('should render security footer', () => {
      renderComponent();
      expect(screen.getByText(/Your data is encrypted and securely transmitted./i)).toBeInTheDocument();
    });
  });

  // ========== Business Information Display ==========
  describe('Business Information Display', () => {
    it('should display business name', () => {
      renderComponent();
      expect(screen.getByText('Test Company')).toBeInTheDocument();
    });

    it('should display contact information', () => {
      renderComponent();
      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByText('john@test.com')).toBeInTheDocument();
      expect(screen.getByText('(555) 123-4567')).toBeInTheDocument();
    });

    it('should display business details', () => {
      renderComponent();
      expect(screen.getByText('Technology')).toBeInTheDocument();
      expect(screen.getByText('LLC')).toBeInTheDocument();
      expect(screen.getByText('50')).toBeInTheDocument();
      expect(screen.getByText('12-3456789')).toBeInTheDocument();
      const fiveTexts = screen.getAllByText('5');
      expect(fiveTexts.length).toBeGreaterThan(0);
    });

    it('should display address information', () => {
      renderComponent();
      expect(screen.getByText('123 Main St')).toBeInTheDocument();
      expect(screen.getByText('New York')).toBeInTheDocument();
      expect(screen.getByText('NY 10001')).toBeInTheDocument();
    });

    it('should display dash for missing business data', () => {
      renderComponent({ business: { ...mockBusiness, businessType: '' } });
      const dashes = screen.getAllByText('—');
      expect(dashes.length).toBeGreaterThan(0);
    });
  });

  // ========== Employee Classifications Display ==========
  describe('Employee Classifications Display', () => {
    it('should display job classification details', () => {
      renderComponent();
      expect(screen.getByText('Job 1 Info')).toBeInTheDocument();
      expect(screen.getByText('Driver')).toBeInTheDocument();
      expect(screen.getByText('10')).toBeInTheDocument();
      expect(screen.getByText('$50,000')).toBeInTheDocument();
      expect(screen.getByText('Delivery drivers')).toBeInTheDocument();
    });

    it('should display states of operation', () => {
      renderComponent();
      expect(screen.getByText('NY, NJ')).toBeInTheDocument();
    });

    it('should display 1099 contractor information', () => {
      renderComponent();
      const yesTexts = screen.getAllByText('Yes');
      expect(yesTexts.length).toBeGreaterThan(0);
      const fiveTexts = screen.getAllByText('5');
      expect(fiveTexts.length).toBeGreaterThan(0);
    });

    it('should display seasonal worker information', () => {
      renderComponent();
      const noTexts = screen.getAllByText('No');
      expect(noTexts.length).toBeGreaterThan(0);
    });

    it('should show dash when no classifications', () => {
      renderComponent({ classifications: [] });
      const dashes = screen.getAllByText('—');
      expect(dashes.length).toBeGreaterThan(0);
    });
  });

  // ========== Risk Assessment Display ==========
  describe('Risk Assessment Display', () => {
    it('should display prior policy information', () => {
      renderComponent();
      expect(screen.getByText('ABC Insurance')).toBeInTheDocument();
      expect(screen.getByText('31/12/2024')).toBeInTheDocument();
    });

    it('should display claims information', () => {
      renderComponent();
      expect(screen.getByText('Minor workplace injury claim in 2023')).toBeInTheDocument();
    });

    it('should display safety information', () => {
      renderComponent();
      const yesTexts = screen.getAllByText('Yes');
      const noTexts = screen.getAllByText('No');
      expect(yesTexts.length).toBeGreaterThan(0);
      expect(noTexts.length).toBeGreaterThan(0);
    });

    it('should display desired effective date', () => {
      renderComponent();
      expect(screen.getByText('01/01/2025')).toBeInTheDocument();
    });

    it('should display additional notes', () => {
      renderComponent();
      expect(screen.getByText('Need comprehensive coverage')).toBeInTheDocument();
    });
  });

  // ========== Edit Buttons ==========
  describe('Edit Buttons', () => {
    it('should call onEditBusiness when edit button clicked', () => {
      renderComponent();
      const editButtons = screen.getAllByRole('button', { name: /Edit/i });
      fireEvent.click(editButtons[0]);
      expect(mockOnEditBusiness).toHaveBeenCalled();
    });

    it('should call onEditClassifications when edit button clicked', () => {
      renderComponent();
      const editButtons = screen.getAllByRole('button', { name: /Edit/i });
      fireEvent.click(editButtons[1]);
      expect(mockOnEditClassifications).toHaveBeenCalled();
    });

    it('should call onEditRisk when edit button clicked', () => {
      renderComponent();
      const editButtons = screen.getAllByRole('button', { name: /Edit/i });
      fireEvent.click(editButtons[2]);
      expect(mockOnEditRisk).toHaveBeenCalled();
    });
  });

  // ========== Consent Checkboxes ==========
  describe('Consent Checkboxes', () => {
    it('should enable submit button when both checkboxes checked', () => {
      renderComponent();
      const consentCheckbox = screen.getByTestId('consent-checkbox');
      const hipaaCheckbox = screen.getByTestId('hipaa-checkbox');
      const submitButton = screen.getByRole('button', { name: /Consent & Submit/i });

      expect(submitButton).toBeDisabled();

      fireEvent.click(consentCheckbox);
      fireEvent.click(hipaaCheckbox);

      expect(submitButton).not.toBeDisabled();
    });

    it('should keep submit button disabled with only consent checked', () => {
      renderComponent();
      const consentCheckbox = screen.getByTestId('consent-checkbox');
      const submitButton = screen.getByRole('button', { name: /Consent & Submit/i });

      fireEvent.click(consentCheckbox);

      expect(submitButton).toBeDisabled();
    });

    it('should keep submit button disabled with only HIPAA checked', () => {
      renderComponent();
      const hipaaCheckbox = screen.getByTestId('hipaa-checkbox');
      const submitButton = screen.getByRole('button', { name: /Consent & Submit/i });

      fireEvent.click(hipaaCheckbox);

      expect(submitButton).toBeDisabled();
    });
  });

  // ========== Form Submission ==========
  describe('Form Submission', () => {
    it('should submit successfully with valid data', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ transaction_no: 'WC-12345' }),
      });

      renderComponent();

      fireEvent.click(screen.getByTestId('consent-checkbox'));
      fireEvent.click(screen.getByTestId('hipaa-checkbox'));
      fireEvent.click(screen.getByRole('button', { name: /Consent & Submit/i }));

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalled();
      }, { timeout: 3000 });
    });

    it('should show success message after submission', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ transaction_no: 'WC-12345' }),
      });

      renderComponent();

      fireEvent.click(screen.getByTestId('consent-checkbox'));
      fireEvent.click(screen.getByTestId('hipaa-checkbox'));
      fireEvent.click(screen.getByRole('button', { name: /Consent & Submit/i }));

      await waitFor(() => {
        expect(screen.getByText(/Application Submitted Successfully!/i)).toBeInTheDocument();
      });
    });

    it('should handle API error gracefully', async () => {
      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('API Error'));

      renderComponent();

      fireEvent.click(screen.getByTestId('consent-checkbox'));
      fireEvent.click(screen.getByTestId('hipaa-checkbox'));
      fireEvent.click(screen.getByRole('button', { name: /Consent & Submit/i }));

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalled();
      }, { timeout: 3000 });
    });

    it('should alert when missing business information', async () => {
      const alertSpy = jest.spyOn(window, 'alert').mockImplementation();

      renderComponent({ business: { ...mockBusiness, businessName: '' } });

      fireEvent.click(screen.getByTestId('consent-checkbox'));
      fireEvent.click(screen.getByTestId('hipaa-checkbox'));
      fireEvent.click(screen.getByRole('button', { name: /Consent & Submit/i }));

      await waitFor(() => {
        expect(alertSpy).toHaveBeenCalledWith('Missing required business information. Please go back and complete all fields.');
      });

      alertSpy.mockRestore();
    });

    it('should alert when missing effective date', async () => {
      const alertSpy = jest.spyOn(window, 'alert').mockImplementation();

      renderComponent({ risk: { ...mockRisk, desiredEffectiveDate: '' } });

      fireEvent.click(screen.getByTestId('consent-checkbox'));
      fireEvent.click(screen.getByTestId('hipaa-checkbox'));
      fireEvent.click(screen.getByRole('button', { name: /Consent & Submit/i }));

      await waitFor(() => {
        expect(alertSpy).toHaveBeenCalledWith('Missing required effective date. Please go back and complete all fields.');
      });

      alertSpy.mockRestore();
    });
  });

  // ========== API Payload ==========
  describe('API Payload', () => {
    it('should send correct payload structure', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ transaction_no: 'WC-12345' }),
      });

      renderComponent();

      fireEvent.click(screen.getByTestId('consent-checkbox'));
      fireEvent.click(screen.getByTestId('hipaa-checkbox'));
      fireEvent.click(screen.getByRole('button', { name: /Consent & Submit/i }));

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalled();
      });

      const callArgs = (global.fetch as jest.Mock).mock.calls[0];
      const payload = JSON.parse(callArgs[1].body);

      expect(payload).toMatchObject({
        business_name: 'Test Company',
        contact_name: 'John Doe',
        email_address: 'john@test.com',
        phone_number: '(555) 123-4567',
        type_of_business: 'Technology',
        business_entity_type: 'LLC',
        years_in_business: 5,
        fein: '12-3456789',
        independent_contractors: true,
        number_of_contractors: 5,
        temp_seasonal_volunteer_workers: false,
        prior_policy: true,
        prior_insurance_carrier: 'ABC Insurance',
        past_workers_comp_claims: true,
        osha_violations_past_3_years: false,
        safety_program_in_place: true,
      });
    });

    it('should format dates correctly in payload', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ transaction_no: 'WC-12345' }),
      });

      renderComponent();

      fireEvent.click(screen.getByTestId('consent-checkbox'));
      fireEvent.click(screen.getByTestId('hipaa-checkbox'));
      fireEvent.click(screen.getByRole('button', { name: /Consent & Submit/i }));

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalled();
      });

      const callArgs = (global.fetch as jest.Mock).mock.calls[0];
      const payload = JSON.parse(callArgs[1].body);

      expect(payload.desired_effective_date).toBe('2025-01-01');
      expect(payload.current_policy_expiration_date).toBe('2024-12-31');
    });
  });

  // ========== Navigation ==========
  describe('Navigation', () => {
    it('should call onBack when Back button clicked', () => {
      renderComponent();
      const backButton = screen.getByRole('button', { name: /Back/i });
      fireEvent.click(backButton);
      expect(mockOnBack).toHaveBeenCalled();
    });
  });

  // ========== Missing Data Handling ==========
  describe('Missing Data Handling', () => {
    it('should display dashes for missing risk data', () => {
      renderComponent({ risk: undefined });
      const dashes = screen.getAllByText('—');
      expect(dashes.length).toBeGreaterThan(0);
    });

    it('should handle missing classifications gracefully', () => {
      renderComponent({ classifications: undefined });
      const dashes = screen.getAllByText('—');
      expect(dashes.length).toBeGreaterThan(0);
    });
  });
});