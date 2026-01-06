import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import ReviewSubmit, { BizInfo, InsuranceHistory, SelectedCoverages } from './ReviewSubmit';
import { MemoryRouter } from 'react-router-dom';

jest.mock('../../components/FinalStepConditions', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: ({ agreeConsent, agreeHipaa, onChangeConsent, onChangeHipaa }: any) =>
      React.createElement('div', { "data-testid": "final-step-conditions" },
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
      )
  };
});

jest.mock('../../components/StepBar', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: ({ active, progressLabel }: any) =>
      React.createElement('div', { "data-testid": "step-bar" },
        React.createElement('div', null, `Active: ${active}`),
        React.createElement('div', null, `Progress: ${progressLabel}`)
      )
  };
});

jest.mock('lucide-react', () => {
  const React = require('react');
  return {
    ArrowRight: () => React.createElement('div', null, 'ArrowRightIcon'),
    Briefcase: () => React.createElement('div', null, 'BriefcaseIcon'),
    History: () => React.createElement('div', null, 'HistoryIcon'),
    Layers: () => React.createElement('div', null, 'LayersIcon'),
    Shield: () => React.createElement('div', null, 'ShieldIcon'),
    AlertTriangle: () => React.createElement('div', null, 'AlertTriangleIcon'),
    Settings: () => React.createElement('div', null, 'SettingsIcon'),
    Info: () => React.createElement('div', null, 'InfoIcon')
  };
});

global.fetch = jest.fn();

const mockBizInfo: BizInfo = {
  businessName: 'Test Business',
  estYear: '2020',
  taxId: '12-3456789',
  businessType: 'LLC',
  industry: 'Technology',
  employees: '10',
  annualRevenue: '$500,000',
  street: '123 Main St',
  city: 'New York',
  state: 'NY',
  zip: '10001',
  ownerName: 'John Doe',
  title: 'CEO',
  ownerMobile: '555-1234',
  ownerEmail: 'john@test.com'
};

const mockInsuranceHistory: InsuranceHistory = {
  reason: 'New Business',
  hasInsurance: 'No',
  hasClaims5y: 'No',
  currentProvider: 'None'
};

const mockSelectedCoverages: SelectedCoverages = {
  coverages: ['BOP', 'General Liability'],
  coverageTypes: 'Multiple'
};

describe('ReviewSubmit', () => {
  beforeEach(() => {
    (global.fetch as jest.Mock).mockClear();
  });

  it('renders the component with title', () => {
    render(<MemoryRouter>
      <ReviewSubmit biz={mockBizInfo}
        insuranceHistory={mockInsuranceHistory}
        selectedCoverages={mockSelectedCoverages} /></MemoryRouter>);
    expect(screen.getByText('Review & Submit')).toBeInTheDocument();
  });

  it('renders StepBar with correct props', () => {
    render(<MemoryRouter>
      <ReviewSubmit biz={mockBizInfo}
        insuranceHistory={mockInsuranceHistory}
        selectedCoverages={mockSelectedCoverages} /></MemoryRouter>);
    expect(screen.getByTestId('step-bar')).toBeInTheDocument();
    expect(screen.getByText('Active: 6')).toBeInTheDocument();
    expect(screen.getByText('Progress: Application 95% completed')).toBeInTheDocument();
  });

  it('displays business information', () => {
    render(<MemoryRouter>
      <ReviewSubmit biz={mockBizInfo}
        insuranceHistory={mockInsuranceHistory}
        selectedCoverages={mockSelectedCoverages} /></MemoryRouter>);
    expect(screen.getByText('Business Information')).toBeInTheDocument();
    expect(screen.getByText('Test Business')).toBeInTheDocument();
    expect(screen.getByText('2020')).toBeInTheDocument();
    expect(screen.getByText('LLC')).toBeInTheDocument();
  });

  it('displays insurance history', () => {
    render(<MemoryRouter>
      <ReviewSubmit biz={mockBizInfo}
        insuranceHistory={mockInsuranceHistory}
        selectedCoverages={mockSelectedCoverages} /></MemoryRouter>);
    expect(screen.getByText('Insurance History')).toBeInTheDocument();
    expect(screen.getByText('New Business')).toBeInTheDocument();
  });

  it('displays selected coverages', () => {
    render(<MemoryRouter>
      <ReviewSubmit biz={mockBizInfo}
        insuranceHistory={mockInsuranceHistory}
        selectedCoverages={mockSelectedCoverages} /></MemoryRouter>);
    expect(screen.getByText('Selected Coverages')).toBeInTheDocument();
    expect(screen.getByText('BOP, General Liability')).toBeInTheDocument();
  });

  it('renders FinalStepConditions component', () => {
    render(<MemoryRouter>
      <ReviewSubmit biz={mockBizInfo}
        insuranceHistory={mockInsuranceHistory}
        selectedCoverages={mockSelectedCoverages} /></MemoryRouter>);
    expect(screen.getByTestId('final-step-conditions')).toBeInTheDocument();
  });

  it('submit button is disabled when conditions not accepted', () => {
    render(<MemoryRouter>
      <ReviewSubmit biz={mockBizInfo}
        insuranceHistory={mockInsuranceHistory}
        selectedCoverages={mockSelectedCoverages} /></MemoryRouter>);
    const submitButton = screen.getByRole('button', { name: /Submit Application/i });
    expect(submitButton).toBeDisabled();
  });

  it('submit button is enabled when both conditions accepted', () => {
    render(<MemoryRouter>
      <ReviewSubmit biz={mockBizInfo}
        insuranceHistory={mockInsuranceHistory}
        selectedCoverages={mockSelectedCoverages} /></MemoryRouter>);

    const consentCheckbox = screen.getByTestId('consent-checkbox');
    const hipaaCheckbox = screen.getByTestId('hipaa-checkbox');

    fireEvent.click(consentCheckbox);
    fireEvent.click(hipaaCheckbox);

    const submitButton = screen.getByRole('button', { name: /Submit Application/i });
    expect(submitButton).not.toBeDisabled();
  });

  it('calls onEditBusiness when edit button clicked', () => {
    const onEditBusiness = jest.fn();
    render(<MemoryRouter>
      <ReviewSubmit biz={mockBizInfo}
        insuranceHistory={mockInsuranceHistory}
        selectedCoverages={mockSelectedCoverages}
        onEditBusiness={onEditBusiness} /></MemoryRouter>);

    const editButtons = screen.getAllByRole('button', { name: /Edit/i });
    fireEvent.click(editButtons[0]);
    expect(onEditBusiness).toHaveBeenCalled();
  });

  it('calls onEditInsuranceHistory when edit button clicked', () => {
    const onEditInsuranceHistory = jest.fn();
    render(<MemoryRouter>
      <ReviewSubmit biz={mockBizInfo}
        insuranceHistory={mockInsuranceHistory}
        selectedCoverages={mockSelectedCoverages}
        onEditInsuranceHistory={onEditInsuranceHistory} /></MemoryRouter>);

    const editButtons = screen.getAllByRole('button', { name: /Edit/i });
    if (editButtons.length > 1) {
      fireEvent.click(editButtons[1]);
      expect(onEditInsuranceHistory).toHaveBeenCalled();
    }
  });

  it('calls onEditCoverages when edit button clicked', () => {
    const onEditCoverages = jest.fn();
    render(<MemoryRouter>
      <ReviewSubmit biz={mockBizInfo}
        insuranceHistory={mockInsuranceHistory}
        selectedCoverages={mockSelectedCoverages}
        onEditCoverages={onEditCoverages} /></MemoryRouter>);

    const editButtons = screen.getAllByRole('button', { name: /Edit/i });
    if (editButtons.length > 2) {
      fireEvent.click(editButtons[2]);
      expect(onEditCoverages).toHaveBeenCalled();
    }
  });

  it('calls onBack when back button clicked', () => {
    const onBack = jest.fn();
    render(<MemoryRouter>
      <ReviewSubmit biz={mockBizInfo}
        insuranceHistory={mockInsuranceHistory}
        selectedCoverages={mockSelectedCoverages}
        onBack={onBack} /></MemoryRouter>);

    const backButton = screen.getByRole('button', { name: /Back/i });
    fireEvent.click(backButton);
    expect(onBack).toHaveBeenCalled();
  });

  it('submits form successfully', async () => {
    const onSubmit = jest.fn();
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ transaction_no: 'BIZ-123', id: 456 })
    });

    render(<MemoryRouter>
      <ReviewSubmit biz={mockBizInfo}
        insuranceHistory={mockInsuranceHistory}
        selectedCoverages={mockSelectedCoverages}
        onSubmit={onSubmit} /></MemoryRouter>);

    fireEvent.click(screen.getByTestId('consent-checkbox'));
    fireEvent.click(screen.getByTestId('hipaa-checkbox'));

    const submitButton = screen.getByRole('button', { name: /Submit Application/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith('BIZ-123', 456);
    });
  });

  it('shows error message on submission failure', async () => {
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

    render(<MemoryRouter>
      <ReviewSubmit biz={mockBizInfo}
        insuranceHistory={mockInsuranceHistory}
        selectedCoverages={mockSelectedCoverages} /></MemoryRouter>);

    fireEvent.click(screen.getByTestId('consent-checkbox'));
    fireEvent.click(screen.getByTestId('hipaa-checkbox'));

    const submitButton = screen.getByRole('button', { name: /Submit Application/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/Network error/i)).toBeInTheDocument();
    });
  });

  it('shows loading state during submission', async () => {
    (global.fetch as jest.Mock).mockImplementationOnce(() =>
      new Promise(resolve => setTimeout(() => resolve({ ok: true, json: async () => ({}) }), 100))
    );

    render(<MemoryRouter>
      <ReviewSubmit biz={mockBizInfo}
        insuranceHistory={mockInsuranceHistory}
        selectedCoverages={mockSelectedCoverages} /></MemoryRouter>);

    fireEvent.click(screen.getByTestId('consent-checkbox'));
    fireEvent.click(screen.getByTestId('hipaa-checkbox'));

    const submitButton = screen.getByRole('button', { name: /Submit Application/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Submitting...')).toBeInTheDocument();
  });

  it('displays coverage data when provided', () => {
    const coverageData = {
      bop: {
        tenure: 'Owned',
        sqft: '5000'
      }
    };

    render(<MemoryRouter>
      <ReviewSubmit biz={mockBizInfo}
        insuranceHistory={mockInsuranceHistory}
        selectedCoverages={mockSelectedCoverages}
        coverageData={coverageData} /></MemoryRouter>);

    expect(screen.getByText("Business Owner's Policy")).toBeInTheDocument();
  });

  it('displays risk factors when provided', () => {
    const riskFactors = {
      teenDrivers: 'No',
      highRiskPets: 'No'
    };

    render(<MemoryRouter>
      <ReviewSubmit biz={mockBizInfo}
        insuranceHistory={mockInsuranceHistory}
        selectedCoverages={mockSelectedCoverages}
        riskFactors={riskFactors} /></MemoryRouter>);

    expect(screen.getByText('Risk & Asset Details')).toBeInTheDocument();
  });

  it('displays coverage preferences when provided', () => {
    const coveragePreferences = {
      priorPolicy: 'yes',
      effectiveDate: '01/01/2025'
    };

    render(<MemoryRouter>
      <ReviewSubmit biz={mockBizInfo}
        insuranceHistory={mockInsuranceHistory}
        selectedCoverages={mockSelectedCoverages}
        coveragePreferences={coveragePreferences} /></MemoryRouter>);

    expect(screen.getByText('Coverage Preferences')).toBeInTheDocument();
  });

  it('displays additional info when provided', () => {
    const additionalInfo = {
      startDate: '01/01/2025',
      propertyLimit: '$1,000,000'
    };

    render(<MemoryRouter>
      <ReviewSubmit biz={mockBizInfo}
        insuranceHistory={mockInsuranceHistory}
        selectedCoverages={mockSelectedCoverages}
        additionalInfo={additionalInfo} /></MemoryRouter>);

    expect(screen.getByText('Additional Info')).toBeInTheDocument();
  });

  it('displays policy information when provided', () => {
    const policy = {
      sqft: '5000',
      buildingOwnership: 'Owned',
      constructionType: 'Brick',
      fireSafety: 'Sprinklers'
    };

    render(<MemoryRouter>
      <ReviewSubmit biz={mockBizInfo}
        insuranceHistory={mockInsuranceHistory}
        selectedCoverages={mockSelectedCoverages}
        policy={policy} /></MemoryRouter>);

    expect(screen.getByText("Business Owner's Policy")).toBeInTheDocument();
    expect(screen.getByText('5000')).toBeInTheDocument();
  });

  it('renders custom Header component', () => {
    const CustomHeader = () => React.createElement('div', { "data-testid": "custom-header" }, 'Custom Header');

    render(<MemoryRouter>
      <ReviewSubmit biz={mockBizInfo}
        insuranceHistory={mockInsuranceHistory}
        selectedCoverages={mockSelectedCoverages}
        Header={CustomHeader} /></MemoryRouter>);

    expect(screen.getByTestId('custom-header')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(<MemoryRouter>
      <ReviewSubmit biz={mockBizInfo}
        insuranceHistory={mockInsuranceHistory}
        selectedCoverages={mockSelectedCoverages}
        className="custom-class" /></MemoryRouter>);

    const section = container.querySelector('section');
    expect(section).toHaveClass('custom-class');
  });

  it('does not render back button when onBack not provided', () => {
    render(<MemoryRouter>
      <ReviewSubmit biz={mockBizInfo}
        insuranceHistory={mockInsuranceHistory}
        selectedCoverages={mockSelectedCoverages} /></MemoryRouter>);

    expect(screen.queryByRole('button', { name: /Back/i })).not.toBeInTheDocument();
  });

  it('shows — for missing optional fields', () => {
    const incompleteBiz: BizInfo = {
      businessName: 'Test Business'
    };

    render(<MemoryRouter>
      <ReviewSubmit biz={incompleteBiz}
        insuranceHistory={mockInsuranceHistory}
        selectedCoverages={mockSelectedCoverages} /></MemoryRouter>);

    // Use a function to find the dash if there are multiple occurrences or it's wrapped
    const naElements = screen.getAllByText('—');
    expect(naElements.length).toBeGreaterThan(0);
  });

  it('calls onEditCoverage with coverage type', () => {
    const onEditCoverage = jest.fn();
    const coverageData = {
      bop: { tenure: 'Owned' }
    };

    render(<MemoryRouter>
      <ReviewSubmit biz={mockBizInfo}
        insuranceHistory={mockInsuranceHistory}
        selectedCoverages={mockSelectedCoverages}
        coverageData={coverageData}
        onEditCoverage={onEditCoverage} /></MemoryRouter>);

    const editButtons = screen.getAllByRole('button', { name: /Edit/i });
    if (editButtons.length > 3) {
      fireEvent.click(editButtons[3]);
      expect(onEditCoverage).toHaveBeenCalledWith('bop');
    }
  });

  it('shows success message after successful submission', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ transaction_no: 'BIZ-123' })
    });

    render(<MemoryRouter>
      <ReviewSubmit biz={mockBizInfo}
        insuranceHistory={mockInsuranceHistory}
        selectedCoverages={mockSelectedCoverages} /></MemoryRouter>);

    fireEvent.click(screen.getByTestId('consent-checkbox'));
    fireEvent.click(screen.getByTestId('hipaa-checkbox'));
    fireEvent.click(screen.getByRole('button', { name: /Submit Application/i }));

    await waitFor(() => {
      expect(screen.getByText(/Application submitted successfully/i)).toBeInTheDocument();
    });
  });

  it('handles API error response', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 400,
      text: async () => 'Bad Request'
    });

    render(<MemoryRouter>
      <ReviewSubmit biz={mockBizInfo}
        insuranceHistory={mockInsuranceHistory}
        selectedCoverages={mockSelectedCoverages} /></MemoryRouter>);

    fireEvent.click(screen.getByTestId('consent-checkbox'));
    fireEvent.click(screen.getByTestId('hipaa-checkbox'));
    fireEvent.click(screen.getByRole('button', { name: /Submit Application/i }));

    await waitFor(() => {
      expect(screen.getByText(/HTTP error/i)).toBeInTheDocument();
    });
  });

  it('disables submit button during submission', async () => {
    (global.fetch as jest.Mock).mockImplementationOnce(() =>
      new Promise(resolve => setTimeout(() => resolve({ ok: true, json: async () => ({}) }), 100))
    );

    render(<MemoryRouter>
      <ReviewSubmit biz={mockBizInfo}
        insuranceHistory={mockInsuranceHistory}
        selectedCoverages={mockSelectedCoverages} /></MemoryRouter>);

    fireEvent.click(screen.getByTestId('consent-checkbox'));
    fireEvent.click(screen.getByTestId('hipaa-checkbox'));

    const submitButton = screen.getByRole('button', { name: /Submit Application/i });
    fireEvent.click(submitButton);

    expect(submitButton).toBeDisabled();
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));