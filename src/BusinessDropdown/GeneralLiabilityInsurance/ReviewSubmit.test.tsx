import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import ReviewSubmit, { BusinessInfoOps, RiskAssessment, CoveragePreferences } from './ReviewSubmit';
import { MemoryRouter } from 'react-router-dom';

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

jest.mock('../../components/HeadersBar', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "header-bar" }, "HeaderBar")
}));

jest.mock('../../components/StepProgressBarLiability', () => ({
  GLStepProgressBar: () => require('react').createElement('div', { "data-testid": "progress-bar" }, "ProgressBar")
}));

jest.mock('../../components/FinalStepConditions', () => {
  return function MockFinalStepConditions({ agreeConsent, agreeHipaa, onChangeConsent, onChangeHipaa }: any) {
    return (
      require('react').createElement('div', { "data-testid": "final-step-conditions" }, [
        require('react').createElement('input', {
          key: 'consent',
          type: "checkbox",
          "data-testid": "consent-checkbox",
          checked: agreeConsent,
          onChange: (e: any) => onChangeConsent(e.target.checked)
        }),
        require('react').createElement('input', {
          key: 'hipaa',
          type: "checkbox",
          "data-testid": "hipaa-checkbox",
          checked: agreeHipaa,
          onChange: (e: any) => onChangeHipaa(e.target.checked)
        })
      ])
    );
  };
});

const mockBusinessData: BusinessInfoOps = {
  businessName: 'Test Business',
  contactName: 'John Doe',
  contactEmail: 'john@test.com',
  contactPhone: '(555) 123-4567',
  streetAddress: '123 Main St',
  city: 'Test City',
  state: 'CA',
  zipCode: '90210',
  businessType: 'Retail',
  entityType: 'LLC',
  yearsInOperation: '5',
  fein: '12-3456789',
  numEmployees: '1-5 Employees',
  annualGrossRevenue: '500,000',
  annualPayroll: '200,000',
  primaryActivities: 'Selling widgets',
  premisesOwnedOrLeased: 'Leased',
  squareFootage: '1500',
};

const mockRiskData: RiskAssessment = {
  hasSubcontractors: true,
  subcontractPct: '20',
  requireInsurance: true,
  collectCertificates: true,
  statesCSV: 'CA,NY',
  customersVisit: true,
  highRiskUsed: false,
  highRiskDesc: '',
};

const mockCoverageData: CoveragePreferences = {
  priorGL: false,
  prevCarrier: '',
  policyExp: '',
  anyClaims: false,
  claimsDesc: '',
  coverageLimit: '$1,000,000',
  deductible: '$1,000',
  additionalInsured: '',
  certNeeded: true,
  policyStart: '01/01/2024',
  notes: '',
};

describe('ReviewSubmit (GL)', () => {
  const defaultProps = {
    onBack: jest.fn(),
    onContinue: jest.fn(),
    businessData: mockBusinessData,
    riskData: mockRiskData,
    coverageData: mockCoverageData,
    onEditBusiness: jest.fn(),
    onEditRisk: jest.fn(),
    onEditCoverage: jest.fn(),
  };

  const renderComponent = (props = {}) => {
    return render(
      <MemoryRouter>
        <ReviewSubmit {...defaultProps} {...props} />
      </MemoryRouter>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  it('submits successfully and navigates to standardized path', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ transaction_no: 'GL-12345' }),
    });

    renderComponent();

    fireEvent.click(screen.getByTestId('consent-checkbox'));
    fireEvent.click(screen.getByTestId('hipaa-checkbox'));

    const submitBtn = screen.getByRole('button', { name: /Consent & Submit/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith(
        expect.stringContaining('/insurance/general-quote-submitted?type=general&ref=GL-12345')
      );
    }, { timeout: 3000 });
  });
});
