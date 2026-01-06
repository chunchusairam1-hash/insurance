import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import CurrentBenefitsCoverage from './CurrentBenefitsCoverage';
import { MemoryRouter } from 'react-router-dom';

jest.mock('../../../../components/HeadersBar', () => ({
  __esModule: true,
  default: () => require('react').createElement("div", { "data-testid": "header-bar" }, "HeaderBar"),
}));

jest.mock('../../../../components/StepBar', () => ({
  __esModule: true,
  default: ({ active, progressLabel }: any) => require('react').createElement("div", { "data-testid": "step-bar" },
    require('react').createElement("div", null, progressLabel),
    require('react').createElement("div", null, `Active: ${active}`)
  ),
}));

jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

describe('CurrentBenefitsCoverage', () => {
  const mockOnBack = jest.fn();
  const mockOnContinue = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  it('renders without crashing', () => {
    render(<MemoryRouter><CurrentBenefitsCoverage /></MemoryRouter>);
    expect(screen.getByText('Current Benefits & Coverage')).toBeInTheDocument();
  });

  it('renders all form fields', () => {
    render(<MemoryRouter><CurrentBenefitsCoverage /></MemoryRouter>);

    expect(screen.getByPlaceholderText(/Enter current carrier name/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Enter monthly premium amount/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Enter percentage/i)).toBeInTheDocument();
    expect(screen.getAllByRole('combobox')).toHaveLength(2);
  });

  it('handles text input changes', () => {
    render(<MemoryRouter><CurrentBenefitsCoverage /></MemoryRouter>);

    const carrierInput = screen.getByPlaceholderText(/Enter current carrier name/i);
    fireEvent.change(carrierInput, { target: { name: 'lifeCarrier', value: 'Test Carrier' } });

    expect(carrierInput).toHaveValue('Test Carrier');
  });

  it('formats currency input correctly', () => {
    render(<MemoryRouter><CurrentBenefitsCoverage /></MemoryRouter>);

    const premiumInput = screen.getByPlaceholderText(/Enter monthly premium amount/i);
    fireEvent.change(premiumInput, { target: { name: 'monthlyPremium', value: '$1234.56' } });

    expect(premiumInput).toHaveValue('1234.56');
  });

  it('formats percentage input correctly', () => {
    render(<MemoryRouter><CurrentBenefitsCoverage /></MemoryRouter>);

    const contributionInput = screen.getByPlaceholderText(/Enter percentage/i);
    fireEvent.change(contributionInput, { target: { name: 'employerContribution', value: '75' } });

    expect(contributionInput).toHaveValue('75');
  });

  it('limits percentage to 100', () => {
    render(<MemoryRouter><CurrentBenefitsCoverage /></MemoryRouter>);

    const contributionInput = screen.getByPlaceholderText(/Enter percentage/i);
    fireEvent.change(contributionInput, { target: { name: 'employerContribution', value: '150' } });

    expect(contributionInput).toHaveValue('100');
  });

  it('handles select changes', () => {
    render(<MemoryRouter><CurrentBenefitsCoverage /></MemoryRouter>);

    const selects = screen.getAllByRole('combobox');
    const renewalMonthSelect = selects.find(s => s.getAttribute('name') === 'renewalMonth');

    expect(renewalMonthSelect).toBeDefined();
    if (renewalMonthSelect) {
      fireEvent.change(renewalMonthSelect, { target: { value: 'January' } });
      expect(renewalMonthSelect).toHaveValue('January');
    }
  });

  it('handles textarea changes', () => {
    render(<MemoryRouter><CurrentBenefitsCoverage /></MemoryRouter>);

    const designTextarea = screen.getByPlaceholderText(/Describe your current benefit design/i);
    fireEvent.change(designTextarea, { target: { name: 'currentDesign', value: 'Test design' } });

    expect(designTextarea).toHaveValue('Test design');
  });

  it('handles file upload', () => {
    const { container } = render(<MemoryRouter><CurrentBenefitsCoverage /></MemoryRouter>);

    const file = new File(['test'], 'test.csv', { type: 'text/csv' });
    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;

    if (fileInput) {
      fireEvent.change(fileInput, { target: { files: [file] } });
      expect(screen.getByText('test.csv')).toBeInTheDocument();
    }
  });

  it('calls onBack when back button is clicked', () => {
    render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} /></MemoryRouter>);

    const backButton = screen.getByText('Back');
    fireEvent.click(backButton);

    expect(mockOnBack).toHaveBeenCalledTimes(1);
  });

  it('validates form and calls onContinue on submit', async () => {
    render(<MemoryRouter><CurrentBenefitsCoverage onContinue={mockOnContinue} /></MemoryRouter>);

    const submitButton = screen.getByText(/Save & Continue/i);
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockOnContinue).toHaveBeenCalled();
    });
  });

  it('renders HeaderBar component', () => {
    render(<MemoryRouter><CurrentBenefitsCoverage /></MemoryRouter>);
    expect(screen.getByTestId('header-bar')).toBeInTheDocument();
  });

  it('renders StepBar with correct props', () => {
    render(<MemoryRouter><CurrentBenefitsCoverage /></MemoryRouter>);

    expect(screen.getByTestId('step-bar')).toBeInTheDocument();
    expect(screen.getByText('Application 40% completed')).toBeInTheDocument();
    expect(screen.getByText('Active: 3')).toBeInTheDocument();
  });

  it('submits form with all filled data', async () => {
    render(<MemoryRouter><CurrentBenefitsCoverage onContinue={mockOnContinue} /></MemoryRouter>);

    fireEvent.change(screen.getByPlaceholderText(/Enter current carrier name/i), {
      target: { name: 'lifeCarrier', value: 'ABC Insurance' }
    });

    fireEvent.change(screen.getByPlaceholderText(/Enter monthly premium amount/i), {
      target: { name: 'monthlyPremium', value: '5000' }
    });

    fireEvent.change(screen.getByPlaceholderText(/Enter percentage/i), {
      target: { name: 'employerContribution', value: '80' }
    });

    const submitButton = screen.getByText(/Save & Continue/i);
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockOnContinue).toHaveBeenCalledWith(
        expect.objectContaining({
          lifeCarrier: 'ABC Insurance',
          monthlyPremium: '5000',
          employerContribution: '80'
        })
      );
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));