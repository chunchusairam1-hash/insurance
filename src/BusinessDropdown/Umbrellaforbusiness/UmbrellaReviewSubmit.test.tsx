import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import UmbrellaReviewSubmit from './UmbrellaReviewSubmit';

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

jest.mock('lucide-react', () => {
  const React = require('react');

  return {
    __esModule: true,
    Briefcase: () => React.createElement('div', { 'data-testid': 'briefcase-icon' }),
    Scale: () => React.createElement('div', { 'data-testid': 'scale-icon' }),
    ClipboardList: () => React.createElement('div', { 'data-testid': 'clipboard-list-icon' }),
    Umbrella: () => React.createElement('div', { 'data-testid': 'umbrella-icon' }),
    ArrowRight: () => React.createElement('div', { 'data-testid': 'arrow-right-icon' }),
    ShieldCheck: () => React.createElement('div', { 'data-testid': 'shield-check-icon' }),
  };
});

jest.mock('../../components/FinalStepConditions', () => {
  const React = require('react');

  return function MockFinalStepConditions({
    agreeConsent,
    agreeHipaa,
    onChangeConsent,
    onChangeHipaa
  }: any) {
    return React.createElement(
      'div',
      { 'data-testid': 'final-step-conditions' },
      React.createElement('label', null,
        React.createElement('input', {
          type: 'checkbox',
          checked: agreeConsent,
          onChange: (e: any) => onChangeConsent(e.target.checked),
          'data-testid': 'consent-checkbox',
        }),
        'Consent'
      ),
      React.createElement('label', null,
        React.createElement('input', {
          type: 'checkbox',
          checked: agreeHipaa,
          onChange: (e: any) => onChangeHipaa(e.target.checked),
          'data-testid': 'hipaa-checkbox',
        }),
        'HIPAA'
      )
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
  entityType: 'LLC',
  employees: '10-50 Employees',
  yearsInOperation: '10',
  annualRevenue: '1,000,000',
  annualPayroll: '500,000',
  totalAssets: '2,000,000',
};

const mockCoverageRisk = {
  existingPolicies: 'General Liability, Auto Liability',
  totalLimits: '1,000,000',
  desiredLimit: '$2,000,000',
  highRiskOps: 'Yes' as const,
  highRiskDetails: 'Working at heights',
  locations: '123 Main St, New York, NY',
  vehiclesOwned: '5',
  thirdPartyContracts: 'Yes' as const,
};

const mockClaims = {
  priorUmbrella: 'Yes' as const,
  pastClaims5yr: 'Yes' as const,
  claimsDescription: 'Slip and fall incident',
  lawsuitsPending: 'No' as const,
};

const mockPolicy = {
  startDate: '01/01/2024',
  brokerName: 'Smith Insurance',
  additionalInsured: 'ABC Corp',
  specialNotes: 'International coverage needed',
};

const renderComponent = (props = {}) => {
  return render(
    <MemoryRouter>
      <UmbrellaReviewSubmit
        business={mockBusiness}
        coverageRisk={mockCoverageRisk}
        claims={mockClaims}
        policy={mockPolicy}
        {...props}
      />
    </MemoryRouter>
  );
};

describe('UmbrellaReviewSubmit', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  test('submits form successfully and navigates', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ transaction_no: 'BU-12345' }),
    });

    renderComponent();

    const consentCheckbox = screen.getByTestId('consent-checkbox');
    const hipaaCheckbox = screen.getByTestId('hipaa-checkbox');
    fireEvent.click(consentCheckbox);
    fireEvent.click(hipaaCheckbox);

    const submitButton = screen.getByRole('button', { name: /Consent & Submit/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/v1/businessumbrella/'),
        expect.objectContaining({
          method: 'POST',
        })
      );
    });

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/insurance/business-umbrella-quote-submitted?type=business-umbrella&ref=BU-12345');
    }, { timeout: 3000 });
  });

  test('calls onBack when Back button is clicked', () => {
    const onBack = jest.fn();
    renderComponent({ onBack });

    const backButton = screen.getByRole('button', { name: /Back/i });
    fireEvent.click(backButton);

    expect(onBack).toHaveBeenCalledTimes(1);
  });
});
