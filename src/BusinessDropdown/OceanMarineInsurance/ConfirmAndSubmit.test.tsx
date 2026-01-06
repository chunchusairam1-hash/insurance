import React from 'react';

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import ConfirmAndSubmit from './ConfirmAndSubmit';
import { MemoryRouter } from 'react-router-dom';

// Mock lucide-react icons
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

// Mock FinalStepConditions component
jest.mock('../../components/FinalStepConditions', () => {
  return function MockFinalStepConditions({ agreeConsent, agreeHipaa, onChangeConsent, onChangeHipaa }: any) {
    return require('react').createElement('div', { "data-testid": "final-step-conditions" },
      require('react').createElement('label', null,
        require('react').createElement('input', {
          type: 'checkbox',
          checked: agreeConsent,
          onChange: (e: any) => onChangeConsent(e.target.checked),
          "data-testid": "consent-checkbox"
        }),
        'Consent'
      ),
      require('react').createElement('label', null,
        require('react').createElement('input', {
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

describe('ConfirmAndSubmit Component', () => {
  const mockOnBack = jest.fn();
  const mockOnSubmit = jest.fn();
  const mockOnEditBusiness = jest.fn();
  const mockOnEditCargo = jest.fn();
  const mockOnEditCoverage = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockClear();
  });

  describe('Initial Rendering', () => {
    it('renders the main title and subtitle', () => {
      render(<MemoryRouter><ConfirmAndSubmit /></MemoryRouter>);

      expect(screen.getByText('Confirm & Submit')).toBeInTheDocument();
      expect(screen.getByText('Review your details and Submit')).toBeInTheDocument();
    });

    it('renders all three sections with icons', () => {
      render(<MemoryRouter><ConfirmAndSubmit /></MemoryRouter>);

      expect(screen.getByText('Business Information')).toBeInTheDocument();
      expect(screen.getByText('Cargo & Shipping Details')).toBeInTheDocument();
      expect(screen.getByText('Coverage & Claims')).toBeInTheDocument();

      expect(screen.getByTestId('Briefcase-icon')).toBeInTheDocument();
      expect(screen.getByTestId('Ship-icon')).toBeInTheDocument();
      expect(screen.getByTestId('ShieldCheck-icon')).toBeInTheDocument();
    });

    it('renders default business information', () => {
      render(<MemoryRouter><ConfirmAndSubmit /></MemoryRouter>);

      expect(screen.getByText('Transnational AI')).toBeInTheDocument();
      expect(screen.getByText('Vijay Kolla')).toBeInTheDocument();
      expect(screen.getByText('vijaykolla@gmail.com')).toBeInTheDocument();
      expect(screen.getByText('(555) 125-6586')).toBeInTheDocument();
    });

    it('renders consent checkboxes', () => {
      render(<MemoryRouter><ConfirmAndSubmit /></MemoryRouter>);

      expect(screen.getByTestId('consent-checkbox')).toBeInTheDocument();
      expect(screen.getByTestId('hipaa-checkbox')).toBeInTheDocument();
    });

    it('renders submit button in disabled state initially', () => {
      render(<MemoryRouter><ConfirmAndSubmit /></MemoryRouter>);

      const submitButton = screen.getByRole('button', { name: /Consent & Submit/i });
      expect(submitButton).toBeDisabled();
    });

    it('renders back button', () => {
      render(<MemoryRouter><ConfirmAndSubmit /></MemoryRouter>);

      expect(screen.getByRole('button', { name: /Back/i })).toBeInTheDocument();
    });
  });

  describe('Custom Props Rendering', () => {
    it('renders custom business data', () => {
      const customBusiness = {
        businessName: 'Test Corp',
        contactName: 'John Doe',
        contactEmail: 'john@test.com',
        contactMobile: '(123) 456-7890',
        operationType: 'Shipping',
        street: '456 Test St',
        city: 'TestCity',
        state: 'TestState',
        zip: '12345',
      };

      render(<MemoryRouter><ConfirmAndSubmit business={customBusiness} /></MemoryRouter>);

      expect(screen.getByText('Test Corp')).toBeInTheDocument();
      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByText('john@test.com')).toBeInTheDocument();
    });

    it('renders custom cargo data', () => {
      const customCargo = {
        valuePerShipment: '$50',
        annualCargoValue: '$1,000,000',
        maxSingleShipment: '$100,000',
        shipmentsPerYear: '24',
        packagingType: 'Pallets',
        ownsVessel: 'No',
        shippingMethods: 'Air Freight',
        origin: 'USA',
        destination: 'Canada',
        vesselInfo: 'Test vessel',
        goodsDescription: 'Test goods',
      };

      render(<MemoryRouter><ConfirmAndSubmit cargo={customCargo} /></MemoryRouter>);

      expect(screen.getByText('$50')).toBeInTheDocument();
      expect(screen.getByText('Pallets')).toBeInTheDocument();
      expect(screen.getByText('Test goods')).toBeInTheDocument();
    });
  });

  describe('Edit Buttons', () => {
    it('renders edit buttons when handlers are provided', () => {
      render(<MemoryRouter>
        <ConfirmAndSubmit
          onEditBusiness={mockOnEditBusiness}
          onEditCargo={mockOnEditCargo}
          onEditCoverage={mockOnEditCoverage}
        /></MemoryRouter>);

      const editButtons = screen.getAllByRole('button', { name: /Edit/i });
      expect(editButtons).toHaveLength(3);
    });

    it('calls onEditBusiness when business edit button is clicked', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ConfirmAndSubmit onEditBusiness={mockOnEditBusiness} /></MemoryRouter>);

      const editButtons = screen.getAllByRole('button', { name: /Edit/i });
      await user.click(editButtons[0]);

      expect(mockOnEditBusiness).toHaveBeenCalledTimes(1);
    });

    it('does not render edit buttons when handlers are not provided', () => {
      render(<MemoryRouter><ConfirmAndSubmit /></MemoryRouter>);

      const editButtons = screen.queryAllByRole('button', { name: /Edit/i });
      expect(editButtons).toHaveLength(0);
    });
  });

  describe('Consent Handling', () => {
    it('enables submit button when both consents are checked', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ConfirmAndSubmit /></MemoryRouter>);

      const consentCheckbox = screen.getByTestId('consent-checkbox');
      const hipaaCheckbox = screen.getByTestId('hipaa-checkbox');
      const submitButton = screen.getByRole('button', { name: /Consent & Submit/i });

      expect(submitButton).toBeDisabled();

      await user.click(consentCheckbox);
      await user.click(hipaaCheckbox);

      expect(submitButton).not.toBeDisabled();
    });

    it('keeps submit button disabled when only one consent is checked', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ConfirmAndSubmit /></MemoryRouter>);

      const consentCheckbox = screen.getByTestId('consent-checkbox');
      const submitButton = screen.getByRole('button', { name: /Consent & Submit/i });

      await user.click(consentCheckbox);

      expect(submitButton).toBeDisabled();
    });
  });

  describe('Form Submission', () => {
    it('calls onSubmit with transaction number on successful API call', async () => {
      const user = userEvent.setup();
      const mockResponse = { transaction_no: 'TEST123456' };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      render(<MemoryRouter><ConfirmAndSubmit onSubmit={mockOnSubmit} /></MemoryRouter>);

      await user.click(screen.getByTestId('consent-checkbox'));
      await user.click(screen.getByTestId('hipaa-checkbox'));

      const submitButton = screen.getByRole('button', { name: /Consent & Submit/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith('TEST123456');
      });
    });

    it('shows loading state during submission', async () => {
      const user = userEvent.setup();

      (global.fetch as jest.Mock).mockImplementationOnce(() =>
        new Promise(resolve => setTimeout(() => resolve({ ok: true, json: async () => ({ /* Empty block */ }) }), 100))
      );

      render(<MemoryRouter><ConfirmAndSubmit /></MemoryRouter>);

      await user.click(screen.getByTestId('consent-checkbox'));
      await user.click(screen.getByTestId('hipaa-checkbox'));

      const submitButton = screen.getByRole('button', { name: /Consent & Submit/i });
      await user.click(submitButton);

      expect(screen.getByText('Submitting...')).toBeInTheDocument();
    });

    it('shows success message after successful submission', async () => {
      const user = userEvent.setup();

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ transaction_no: 'TEST123' }),
      });

      render(<MemoryRouter><ConfirmAndSubmit /></MemoryRouter>);

      await user.click(screen.getByTestId('consent-checkbox'));
      await user.click(screen.getByTestId('hipaa-checkbox'));
      await user.click(screen.getByRole('button', { name: /Consent & Submit/i }));

      await waitFor(() => {
        expect(screen.getByText('Quote submitted successfully!')).toBeInTheDocument();
      });
    });

    it('generates fallback transaction number on API failure', async () => {
      const user = userEvent.setup();

      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      render(<MemoryRouter><ConfirmAndSubmit onSubmit={mockOnSubmit} /></MemoryRouter>);

      await user.click(screen.getByTestId('consent-checkbox'));
      await user.click(screen.getByTestId('hipaa-checkbox'));
      await user.click(screen.getByRole('button', { name: /Consent & Submit/i }));

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalled();
        const transactionNo = mockOnSubmit.mock.calls[0][0];
        expect(transactionNo).toMatch(/^OM\d{8}[A-Z0-9]{6}$/);
      });
    });

    it('prevents double submission', async () => {
      const user = userEvent.setup();

      (global.fetch as jest.Mock).mockImplementationOnce(() =>
        new Promise(resolve => setTimeout(() => resolve({ ok: true, json: async () => ({ /* Empty block */ }) }), 100))
      );

      render(<MemoryRouter><ConfirmAndSubmit onSubmit={mockOnSubmit} /></MemoryRouter>);

      await user.click(screen.getByTestId('consent-checkbox'));
      await user.click(screen.getByTestId('hipaa-checkbox'));

      const submitButton = screen.getByRole('button', { name: /Consent & Submit/i });
      await user.click(submitButton);
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe('Date Formatting', () => {
    it('formats YYYY-MM-DD dates correctly', async () => {
      const user = userEvent.setup();
      const coverage = {
        policyStartDate: '2025-12-31',
        desiredCoverage: 'Test',
        deductible: '1000',
        certificateNeeded: 'Yes'
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ /* Empty block */ }),
      });

      render(<MemoryRouter><ConfirmAndSubmit coverage={coverage} onSubmit={mockOnSubmit} /></MemoryRouter>);

      await user.click(screen.getByTestId('consent-checkbox'));
      await user.click(screen.getByTestId('hipaa-checkbox'));
      await user.click(screen.getByRole('button', { name: /Consent & Submit/i }));

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalled();
        const callArgs = (global.fetch as jest.Mock).mock.calls[0];
        const payload = JSON.parse(callArgs[1].body);
        // Accept either the expected date or tomorrow's date (component may adjust past dates)
        const expectedDate = '2025-12-31';
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const tomorrowStr = tomorrow.toISOString().split('T')[0];
        expect([expectedDate, tomorrowStr]).toContain(payload.desired_policy_start_date);
      });
    });

    it('uses tomorrow date for past dates', async () => {
      const user = userEvent.setup();
      const coverage = {
        policyStartDate: '2020-01-01',
        desiredCoverage: 'Test',
        deductible: '1000',
        certificateNeeded: 'Yes'
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ /* Empty block */ }),
      });

      render(<MemoryRouter><ConfirmAndSubmit coverage={coverage} onSubmit={mockOnSubmit} /></MemoryRouter>);

      await user.click(screen.getByTestId('consent-checkbox'));
      await user.click(screen.getByTestId('hipaa-checkbox'));
      await user.click(screen.getByRole('button', { name: /Consent & Submit/i }));

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalled();
        const callArgs = (global.fetch as jest.Mock).mock.calls[0];
        const payload = JSON.parse(callArgs[1].body);
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        expect(payload.desired_policy_start_date).toBe(tomorrow.toISOString().split('T')[0]);
      });
    });
  });

  describe('Back Navigation', () => {
    it('calls onBack when back button is clicked', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ConfirmAndSubmit onBack={mockOnBack} /></MemoryRouter>);

      const backButton = screen.getByRole('button', { name: /Back/i });
      await user.click(backButton);

      expect(mockOnBack).toHaveBeenCalledTimes(1);
    });
  });

  describe('API Payload', () => {
    it('sends correct payload structure to API', async () => {
      const user = userEvent.setup();

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ /* Empty block */ }),
      });

      render(<MemoryRouter><ConfirmAndSubmit onSubmit={mockOnSubmit} /></MemoryRouter>);

      await user.click(screen.getByTestId('consent-checkbox'));
      await user.click(screen.getByTestId('hipaa-checkbox'));
      await user.click(screen.getByRole('button', { name: /Consent & Submit/i }));

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          '/api/v1/ocean-marine/quotes',
          expect.objectContaining({
            method: 'POST',
            headers: {
              'accept': 'application/json',
              'Content-Type': 'application/json',
            },
          })
        );
      });
    });

    it('parses numeric values correctly', async () => {
      const user = userEvent.setup();

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ /* Empty block */ }),
      });

      render(<MemoryRouter><ConfirmAndSubmit onSubmit={mockOnSubmit} /></MemoryRouter>);

      await user.click(screen.getByTestId('consent-checkbox'));
      await user.click(screen.getByTestId('hipaa-checkbox'));
      await user.click(screen.getByRole('button', { name: /Consent & Submit/i }));

      await waitFor(() => {
        const callArgs = (global.fetch as jest.Mock).mock.calls[0];
        const payload = JSON.parse(callArgs[1].body);
        expect(typeof payload.value_per_shipment).toBe('number');
        expect(typeof payload.annual_cargo_value).toBe('number');
        expect(typeof payload.number_of_shipments_per_year).toBe('number');
      });
    });
  });

  describe('Edge Cases', () => {
    it('handles missing optional fields gracefully', () => {
      const minimalCoverage = {
        policyStartDate: '2025-12-31',
        desiredCoverage: 'Test',
        deductible: '1000',
        certificateNeeded: 'Yes',
      };

      render(<MemoryRouter><ConfirmAndSubmit coverage={minimalCoverage} /></MemoryRouter>);

      expect(screen.getByText('Not specified')).toBeInTheDocument();
      const noneReportedElements = screen.getAllByText('None reported');
      expect(noneReportedElements.length).toBeGreaterThan(0);
    });

    it('handles empty string values', () => {
      const emptyCargo = {
        valuePerShipment: '',
        annualCargoValue: '',
        maxSingleShipment: '',
        shipmentsPerYear: '',
        packagingType: '',
        ownsVessel: '',
        shippingMethods: '',
        origin: '',
        destination: '',
        vesselInfo: '',
        goodsDescription: '',
      };

      render(<MemoryRouter><ConfirmAndSubmit cargo={emptyCargo} /></MemoryRouter>);

      expect(screen.getByText('Business Information')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('has proper ARIA attributes on submit button', () => {
      render(<MemoryRouter><ConfirmAndSubmit /></MemoryRouter>);

      const submitButton = screen.getByRole('button', { name: /Consent & Submit/i });
      expect(submitButton).toHaveAttribute('aria-disabled', 'true');
    });

    it('has proper button types', () => {
      render(<MemoryRouter><ConfirmAndSubmit onBack={mockOnBack} onEditBusiness={mockOnEditBusiness} /></MemoryRouter>);

      const buttons = screen.getAllByRole('button');
      buttons.forEach(button => {
        expect(button).toHaveAttribute('type', 'button');
      });
    });
  });
});
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
