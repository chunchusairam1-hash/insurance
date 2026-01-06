import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import ConsentSubmit from './ConsentSubmit';

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

jest.mock('lucide-react', () => ({
  Briefcase: () => require('react').createElement('div', { "data-testid": "briefcase-icon" }),
  Scale: () => require('react').createElement('div', { "data-testid": "scale-icon" }),
  ClipboardList: () => require('react').createElement('div', { "data-testid": "clipboard-list-icon" }),
  ArrowRight: () => require('react').createElement('div', { "data-testid": "arrow-right-icon" }),
  ShieldCheck: () => require('react').createElement('div', { "data-testid": "shield-check-icon" }),
}));

jest.mock('../../components/FinalStepConditions', () => {
  return function MockFinalStepConditions({
    agreeConsent,
    agreeHipaa,
    onChangeConsent,
    onChangeHipaa
  }: any) {
    return (
      require('react').createElement('div', { "data-testid": "final-step-conditions" }, [
        require('react').createElement('label', { key: 'consent-label' }, [
          require('react').createElement('input', {
            key: 'consent-input',
            type: "checkbox",
            checked: agreeConsent,
            onChange: (e: any) => onChangeConsent(e.target.checked),
            "data-testid": "consent-checkbox"
          }),
          "Consent"
        ]),
        require('react').createElement('label', { key: 'hipaa-label' }, [
          require('react').createElement('input', {
            key: 'hipaa-input',
            type: "checkbox",
            checked: agreeHipaa,
            onChange: (e: any) => onChangeHipaa(e.target.checked),
            "data-testid": "hipaa-checkbox"
          }),
          "HIPAA"
        ])
      ])
    );
  };
});

const mockBusiness = {
  businessName: 'Acme Corp',
  contactName: 'John Doe',
  contactEmail: 'john@acme.com',
  contactPhone: '(555) 123-4567',
  street: '123 Main St',
  city: 'New York',
  state: 'NY',
  zip: '10001',
  businessType: 'Retail',
  employees: '10',
  yearsInBusiness: '5',
  annualRevenue: '1,000,000',
  description: 'Retail shop',
  statesOfOp: ['NY', 'NJ'],
};

const mockCoverage = {
  currentCarrier: 'ABC Insurance',
  policyExpiry: '15/12/2024',
  coverageLimit: '$1,000,000',
  deductible: '$5,000',
  basis: 'Claims-Made' as const,
  retroNeeded: 'Yes' as const,
  retroDate: '01/01/2020',
};

const mockRisk = {
  priorClaims: 'No' as const,
  priorClaimDetails: '',
  subcontracted: 'No' as const,
  subcontractPercent: '0',
  coverageFor1099: 'No' as const,
  legalReviewed: 'Yes' as const,
  licenses: 'ABC-123',
  startDate: '01/01/2024',
  additionalInsured: '',
  specialNeeds: '',
};

const renderComponent = (props = {}) => {
  return render(
    <MemoryRouter>
      <ConsentSubmit
        business={mockBusiness}
        coverage={mockCoverage}
        risk={mockRisk}
        onBack={jest.fn()}
        onSubmit={jest.fn()}
        onEditBusiness={jest.fn()}
        onEditCoverage={jest.fn()}
        onEditRisk={jest.fn()}
        {...props}
      />
    </MemoryRouter>
  );
};

describe('ConsentSubmit (PL)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  test('submits successfully and navigates to standardized path', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ transaction_no: 'PL-12345' }),
    });

    renderComponent();

    fireEvent.click(screen.getByTestId('consent-checkbox'));
    fireEvent.click(screen.getByTestId('hipaa-checkbox'));

    fireEvent.click(screen.getByRole('button', { name: /consent & submit/i }));

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith(
        expect.stringContaining('/insurance/professional-liability-quote-submitted?type=professional-liability&ref=PL-12345')
      );
    }, { timeout: 3000 });
  });

  test('handles API failure gracefully and still navigates', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      text: async () => 'Error',
    });

    renderComponent();

    fireEvent.click(screen.getByTestId('consent-checkbox'));
    fireEvent.click(screen.getByTestId('hipaa-checkbox'));

    fireEvent.click(screen.getByRole('button', { name: /consent & submit/i }));

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith(
        expect.stringContaining('/insurance/professional-liability-quote-submitted?type=professional-liability&ref=PL-')
      );
    }, { timeout: 3000 });
  });
});
