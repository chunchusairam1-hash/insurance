import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import ConsentSubmit from './ConsentSubmit';
import { MemoryRouter } from 'react-router-dom';
import type { BusinessInfo } from './ConsentSubmit';
import type { CoverageReqForm } from './CoverageRequirements';
import type { RiskAssessmentForm } from './RiskAssessment';

// Mocks
jest.mock('../../../../components/HeadersBar', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', null, 'HeaderBar'),
}));

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

jest.mock('../../../../components/FinalStepConditions', () => {
  return ({ agreeConsent, agreeHipaa, onChangeConsent, onChangeHipaa }: any) => (
    require('react').createElement('div', null,
      require('react').createElement('label', null,
        require('react').createElement('input', {
          type: "checkbox",
          "data-testid": "consent-checkbox",
          checked: agreeConsent,
          onChange: (e: any) => onChangeConsent(e.target.checked)
        }),
        "Consent"
      ),
      require('react').createElement('label', null,
        require('react').createElement('input', {
          type: "checkbox",
          "data-testid": "hipaa-checkbox",
          checked: agreeHipaa,
          onChange: (e: any) => onChangeHipaa(e.target.checked)
        }),
        "HIPAA"
      )
    )
  );
});

describe('ConsentSubmit Component', () => {
  const mockOnSubmit = jest.fn();
  const mockOnBack = jest.fn();
  const mockOnEditBusiness = jest.fn();
  const mockOnEditCoverage = jest.fn();
  const mockOnEditRisk = jest.fn();

  const defaultProps = {
    business: {
      businessName: 'Test Corp',
      contactName: 'John Doe',
      contactEmail: 'john@example.com',
      contactPhone: '123-456-7890',
      street: '123 St',
      city: 'NY',
      state: 'NY',
      zip: '10001',
      businessType: 'IT Consulting',
      employees: '10',
      yearsInBusiness: '5',
      annualRevenue: '100000',
      description: 'Tech stuff',
      statesOfOp: ['NY', 'NJ'],
    } as BusinessInfo,
    coverage: {
      currentCarrier: 'Old Insurance Co',
      policyExpiry: '12/12/2024',
      coverageLimit: '$1,000,000',
      deductible: '$1,000',
      basis: 'Claims-Made',
      retroNeeded: 'Yes',
      retroDate: '01/01/2020',
    } as CoverageReqForm,
    risk: {
      priorClaims: 'No',
      subcontracted: 'No',
      subcontractPercent: '0%',
      coverageFor1099: 'No',
      legalReviewed: 'Yes',
      startDate: '01/01/2025',
      priorClaimDetails: 'None',
      licenses: 'State License 123',
      additionalInsured: 'None',
      specialNeeds: 'None',
    } as RiskAssessmentForm,
    onSubmit: mockOnSubmit,
    onBack: mockOnBack,
    onEditBusiness: mockOnEditBusiness,
    onEditCoverage: mockOnEditCoverage,
    onEditRisk: mockOnEditRisk,
  };

  const renderComponent = (props = {}) =>
    render(
      <MemoryRouter>
        <ConsentSubmit {...defaultProps} {...props} />
      </MemoryRouter>
    );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders business information correctly', () => {
    renderComponent();
    expect(screen.getByText('Test Corp')).toBeInTheDocument();
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('IT Consulting')).toBeInTheDocument();
  });

  test('renders coverage requirements correctly', () => {
    renderComponent();
    expect(screen.getByText('Old Insurance Co')).toBeInTheDocument();
    expect(screen.getByText('12/12/2024')).toBeInTheDocument();
    expect(screen.getByText('$1,000,000')).toBeInTheDocument();
  });

  test('renders risk assessment correctly', () => {
    renderComponent();
    expect(screen.getByText('State License 123')).toBeInTheDocument();
    expect(screen.getByText('01/01/2025')).toBeInTheDocument();
  });

  test('enables submit button only when both checkboxes are checked', () => {
    renderComponent();
    const submitBtn = screen.getByRole('button', { name: /Consent & Submit/i });
    const consentBox = screen.getByTestId('consent-checkbox');
    const hipaaBox = screen.getByTestId('hipaa-checkbox');

    expect(submitBtn).toBeDisabled();

    fireEvent.click(consentBox);
    expect(submitBtn).toBeDisabled();

    fireEvent.click(hipaaBox);
    expect(submitBtn).not.toBeDisabled();

    fireEvent.click(consentBox);
    expect(submitBtn).toBeDisabled();
  });

  test('calls onSubmit when submit button is clicked', async () => {
    renderComponent();
    const submitBtn = screen.getByRole('button', { name: /Consent & Submit/i });
    const consentBox = screen.getByTestId('consent-checkbox');
    const hipaaBox = screen.getByTestId('hipaa-checkbox');

    fireEvent.click(consentBox);
    fireEvent.click(hipaaBox);
    fireEvent.click(submitBtn);

    expect(mockOnSubmit).toHaveBeenCalled();
  });

  test('calls onBack when back button is clicked', () => {
    renderComponent();
    const backBtn = screen.getByRole('button', { name: /Back/i });
    fireEvent.click(backBtn);
    expect(mockOnBack).toHaveBeenCalled();
  });

  test('calls edit functions when edit buttons are clicked', () => {
    renderComponent();
    const editBtns = screen.getAllByRole('button', { name: /Edit/i });

    // Assuming order: Business, Coverage, Risk
    // Note: This relies on DOM order. Since we render in that order, it should work.
    fireEvent.click(editBtns[0]); // Business
    expect(mockOnEditBusiness).toHaveBeenCalled();

    fireEvent.click(editBtns[1]); // Coverage
    expect(mockOnEditCoverage).toHaveBeenCalled();

    fireEvent.click(editBtns[2]); // Risk
    expect(mockOnEditRisk).toHaveBeenCalled();
  });
});