import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import RiskAssessmentHistory from './RiskAssessmentHistory';
import { MemoryRouter } from 'react-router-dom';

jest.mock('../../../../components/HeadersBar', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "header-bar" }, "HeaderBar"),
}));

jest.mock('../../../../components/StepBar', () => ({
  __esModule: true,
  default: ({ steps, active, progressLabel }: any) =>
    require('react').createElement('div', { "data-testid": "step-bar" }, [
      require('react').createElement('div', { key: 'label' }, progressLabel),
      require('react').createElement('div', { key: 'active' }, `Active: ${active}`),
      require('react').createElement('div', { key: 'steps' }, `Steps: ${steps ? steps.join(', ') : ''}`)
    ])
}));

jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}-icon`, ...props });
  }
}));

describe('RiskAssessmentHistory', () => {
  const mockOnBack = jest.fn();
  const mockOnContinue = jest.fn();
  const mockOnDataChange = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  test('renders the component with all form fields', () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    expect(screen.getByText(/Risk Assessment/i)).toBeInTheDocument();
    // Use heading role to avoid matching other elements containing "History"
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading.textContent).toMatch(/History/i);
    expect(screen.getByText('Any Subcontractors or Independent Contractors?')).toBeInTheDocument();
    expect(screen.getByText('Percentage of Work Subcontracted')).toBeInTheDocument();
  });

  test('renders HeaderBar and StepBar', () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    expect(screen.getByTestId('header-bar')).toBeInTheDocument();
    expect(screen.getByTestId('step-bar')).toBeInTheDocument();
    expect(screen.getByText('Application 40% completed')).toBeInTheDocument();
  });

  test('renders all Yes/No question groups', () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const yesButtons = screen.getAllByRole('button', { name: 'Yes' });
    const noButtons = screen.getAllByRole('button', { name: 'No' });

    expect(yesButtons.length).toBe(5);
    expect(noButtons.length).toBe(5);
  });

  test('allows selecting Yes for subcontractors', () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const yesButtons = screen.getAllByRole('button', { name: 'Yes' });
    fireEvent.click(yesButtons[0]);

    expect(yesButtons[0]).toHaveAttribute('aria-pressed', 'true');
  });

  test('allows selecting No for subcontractors', () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const noButtons = screen.getAllByRole('button', { name: 'No' });
    fireEvent.click(noButtons[0]);

    expect(noButtons[0]).toHaveAttribute('aria-pressed', 'true');
  });

  test('allows entering percentage of work subcontracted', () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const input = screen.getByPlaceholderText('Enter percentage (0-100)');
    fireEvent.change(input, { target: { value: '50' } });

    expect(input).toHaveValue('50');
  });

  test('formats percentage to remove non-numeric characters', () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const input = screen.getByPlaceholderText('Enter percentage (0-100)');
    fireEvent.change(input, { target: { value: 'abc50xyz' } });

    expect(input).toHaveValue('50');
  });

  test('limits percentage to 100', () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const input = screen.getByPlaceholderText('Enter percentage (0-100)');
    fireEvent.change(input, { target: { value: '150' } });

    expect(input).toHaveValue('100');
  });

  test('allows selecting state from dropdown', () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const stateSelect = screen.getByLabelText('Select states of operation');
    fireEvent.change(stateSelect, { target: { value: 'CA' } });

    expect(stateSelect).toHaveValue('CA');
  });

  test('displays all 50 states in dropdown', () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const stateSelect = screen.getByLabelText('Select states of operation');
    const options = stateSelect.querySelectorAll('option');

    expect(options.length).toBe(51); // 50 states + placeholder
  });

  test('allows entering high-risk description', () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const textarea = screen.getByPlaceholderText(/Describe high-risk operations/i);
    fireEvent.change(textarea, { target: { value: 'Heavy machinery operations' } });

    expect(textarea).toHaveValue('Heavy machinery operations');
  });

  test('sanitizes high-risk description input', () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const textarea = screen.getByPlaceholderText(/Describe high-risk operations/i);
    fireEvent.change(textarea, { target: { value: 'Test<script>alert("xss")</script>' } });

    expect(textarea).toHaveValue('Testscriptalert(xss)/script');
  });

  test('shows validation error when subcontractors not selected', () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please select if you have subcontractors')).toBeInTheDocument();
  });

  test('shows validation error when states not selected', () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please select states of operation')).toBeInTheDocument();
  });

  test('shows validation error when customers visit not selected', () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please specify if customers visit your location')).toBeInTheDocument();
  });

  test('requires percentage when subcontractors is Yes', () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const yesButtons = screen.getAllByRole('button', { name: 'Yes' });
    fireEvent.click(yesButtons[0]);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Percentage is required when using subcontractors')).toBeInTheDocument();
  });

  test('requires insurance question when subcontractors is Yes', () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const yesButtons = screen.getAllByRole('button', { name: 'Yes' });
    fireEvent.click(yesButtons[0]);

    const input = screen.getByPlaceholderText('Enter percentage (0-100)');
    fireEvent.change(input, { target: { value: '50' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please specify if you require insurance')).toBeInTheDocument();
  });

  test('requires certificates question when subcontractors is Yes', () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const yesButtons = screen.getAllByRole('button', { name: 'Yes' });
    fireEvent.click(yesButtons[0]);

    const input = screen.getByPlaceholderText('Enter percentage (0-100)');
    fireEvent.change(input, { target: { value: '50' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please specify if you collect certificates')).toBeInTheDocument();
  });

  test('requires high-risk description when high-risk is Yes', () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const yesButtons = screen.getAllByRole('button', { name: 'Yes' });
    fireEvent.click(yesButtons[4]); // High-risk operations

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please describe high-risk operations')).toBeInTheDocument();
  });

  test('clears error when user corrects field', () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please select if you have subcontractors')).toBeInTheDocument();

    const yesButtons = screen.getAllByRole('button', { name: 'Yes' });
    fireEvent.click(yesButtons[0]);

    expect(screen.queryByText('Please select if you have subcontractors')).not.toBeInTheDocument();
  });

  test('validates percentage format and auto-corrects > 100', () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const yesButtons = screen.getAllByRole('button', { name: 'Yes' });
    fireEvent.click(yesButtons[0]);

    const percentageInput = screen.getByPlaceholderText('Enter percentage (0-100)');
    fireEvent.change(percentageInput, { target: { value: '150' } });

    // The component auto-corrects > 100 to 100
    expect(percentageInput).toHaveValue('100');

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.queryByText('Enter a valid percentage (0-100)')).not.toBeInTheDocument();
  });

  test('calls onBack when Back button is clicked', () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const backButton = screen.getByRole('button', { name: /Back/i });
    fireEvent.click(backButton);

    expect(mockOnBack).toHaveBeenCalledTimes(1);
  });

  test('calls onContinue and onDataChange when form is valid', () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} onDataChange={mockOnDataChange} /></MemoryRouter>);

    const noButtons = screen.getAllByRole('button', { name: 'No' });
    fireEvent.click(noButtons[0]); // Subcontractors
    fireEvent.click(noButtons[3]); // Customers visit

    const stateSelect = screen.getByLabelText('Select states of operation');
    fireEvent.change(stateSelect, { target: { value: 'CA' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(mockOnDataChange).toHaveBeenCalled();
    expect(mockOnContinue).toHaveBeenCalled();
  });

  test('does not call onContinue when form is invalid', () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(mockOnContinue).not.toHaveBeenCalled();
  });

  test('allows switching between Yes and No', () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const yesButtons = screen.getAllByRole('button', { name: 'Yes' });
    const noButtons = screen.getAllByRole('button', { name: 'No' });

    fireEvent.click(yesButtons[0]);
    expect(yesButtons[0]).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(noButtons[0]);
    expect(noButtons[0]).toHaveAttribute('aria-pressed', 'true');
    expect(yesButtons[0]).toHaveAttribute('aria-pressed', 'false');
  });

  test('renders info tooltip', () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const infoIcons = screen.getAllByTestId('info-icon');
    expect(infoIcons.length).toBeGreaterThan(0);
  });

  test('initializes with provided initialData', () => {
    const initialData = {
      hasSubcontractors: true,
      subcontractPct: '25',
      requireInsurance: true,
      collectCertificates: true,
      statesCSV: 'CA',
      customersVisit: true,
      highRiskUsed: false,
      highRiskDesc: '',
    };
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} initialData={initialData} /></MemoryRouter>);

    const input = screen.getByPlaceholderText('Enter percentage (0-100)');
    expect(input).toHaveValue('25');

    const stateSelect = screen.getByLabelText('Select states of operation');
    expect(stateSelect).toHaveValue('CA');
  });

  test('limits percentage input to 3 digits', () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const input = screen.getByPlaceholderText('Enter percentage (0-100)');
    fireEvent.change(input, { target: { value: '12345' } });

    expect(input).toHaveValue('100');
  });

  test('accepts valid percentage values', () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const yesButtons = screen.getAllByRole('button', { name: 'Yes' });
    fireEvent.click(yesButtons[0]);
    fireEvent.click(yesButtons[1]);
    fireEvent.click(yesButtons[2]);

    const input = screen.getByPlaceholderText('Enter percentage (0-100)');
    fireEvent.change(input, { target: { value: '75' } });

    const stateSelect = screen.getByLabelText('Select states of operation');
    fireEvent.change(stateSelect, { target: { value: 'NY' } });

    const noButtons = screen.getAllByRole('button', { name: 'No' });
    fireEvent.click(noButtons[3]);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(mockOnContinue).toHaveBeenCalled();
  });

  test('renders subtitle text', () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    expect(screen.getByText('Risk factors, subcontractors, and insurance history')).toBeInTheDocument();
  });

  test('renders all question labels', () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    expect(screen.getByText('Do You Require Them to Carry Insurance?')).toBeInTheDocument();
    expect(screen.getByText('Do You Collect Certificates from Them?')).toBeInTheDocument();
    expect(screen.getByText('States of Operation')).toBeInTheDocument();
    expect(screen.getByText('Do Customers Visit Your Business Location?')).toBeInTheDocument();
    expect(screen.getByText(/Any High-Risk Operations or Equipment Used/i)).toBeInTheDocument();
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
