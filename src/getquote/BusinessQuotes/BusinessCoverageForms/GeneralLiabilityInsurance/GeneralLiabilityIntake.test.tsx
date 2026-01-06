import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import GeneralLiabilityIntake from './GeneralLiabilityIntake';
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

jest.mock('../../../../components/StatsSatisfaction', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "stats-satisfaction" }, "StatsSatisfaction"),
}));

jest.mock('./RiskAssessmentHistory', () => ({
  __esModule: true,
  default: ({ onBack, onContinue }: any) =>
    require('react').createElement('div', { "data-testid": "risk-assessment" }, [
      require('react').createElement('button', { key: 'back', onClick: onBack }, 'Back'),
      require('react').createElement('button', { key: 'continue', onClick: onContinue }, 'Continue')
    ]),
}));

jest.mock('./CoverageRequirements', () => ({
  __esModule: true,
  default: ({ onBack, onContinue }: any) =>
    require('react').createElement('div', { "data-testid": "coverage-requirements" }, [
      require('react').createElement('button', { key: 'back', onClick: onBack }, 'Back'),
      require('react').createElement('button', { key: 'continue', onClick: onContinue }, 'Continue')
    ]),
}));

jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}-icon`, ...props });
  }
}));

describe('GeneralLiabilityIntake', () => {
  const mockOnBack = jest.fn();
  const mockOnNext = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  test('renders the component with all form fields', () => {
    render(<MemoryRouter><GeneralLiabilityIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    expect(screen.getByText(/General Liability Insurance/i)).toBeInTheDocument();
    expect(screen.getByLabelText('Business Name')).toBeInTheDocument();
    expect(screen.getByLabelText('Contact Name')).toBeInTheDocument();
    expect(screen.getByLabelText('Contact Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Contact Phone')).toBeInTheDocument();
  });

  test('renders HeaderBar and StepBar', () => {
    render(<MemoryRouter><GeneralLiabilityIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    expect(screen.getByTestId('header-bar')).toBeInTheDocument();
    expect(screen.getByTestId('step-bar')).toBeInTheDocument();
    expect(screen.getByText('Application 40% completed')).toBeInTheDocument();
  });

  test('renders StatsSatisfaction component', () => {
    render(<MemoryRouter><GeneralLiabilityIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    expect(screen.getByTestId('stats-satisfaction')).toBeInTheDocument();
  });

  test('allows user to enter business name', () => {
    render(<MemoryRouter><GeneralLiabilityIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const input = screen.getByLabelText('Business Name');
    fireEvent.change(input, { target: { value: 'Test Business' } });

    expect(input).toHaveValue('Test Business');
  });

  test('allows user to enter contact name', () => {
    render(<MemoryRouter><GeneralLiabilityIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const input = screen.getByLabelText('Contact Name');
    fireEvent.change(input, { target: { value: 'John Doe' } });

    expect(input).toHaveValue('John Doe');
  });

  test('allows user to enter contact email', () => {
    render(<MemoryRouter><GeneralLiabilityIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const input = screen.getByLabelText('Contact Email');
    fireEvent.change(input, { target: { value: 'test@example.com' } });

    expect(input).toHaveValue('test@example.com');
  });

  test('formats phone number automatically', () => {
    render(<MemoryRouter><GeneralLiabilityIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const input = screen.getByPlaceholderText('(555) 123-6565');
    fireEvent.change(input, { target: { value: '5551234567' } });

    expect(input).toHaveValue('(555) 123-4567');
  });

  test('formats FEIN automatically', () => {
    render(<MemoryRouter><GeneralLiabilityIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const input = screen.getByPlaceholderText('XX-XXXXXXX');
    fireEvent.change(input, { target: { value: '123456789' } });

    expect(input).toHaveValue('12-3456789');
  });

  test('formats currency with commas', () => {
    render(<MemoryRouter><GeneralLiabilityIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const inputs = screen.getAllByPlaceholderText('250,000');
    fireEvent.change(inputs[0], { target: { value: '1000000' } });

    expect(inputs[0]).toHaveValue('1,000,000');
  });

  test('shows validation errors when submitting empty form', () => {
    render(<MemoryRouter><GeneralLiabilityIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Business name is required')).toBeInTheDocument();
    expect(screen.getByText('Contact name is required')).toBeInTheDocument();
    expect(screen.getByText('Contact email is required')).toBeInTheDocument();
  });

  test('validates email format', () => {
    render(<MemoryRouter><GeneralLiabilityIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const emailInput = screen.getByLabelText('Contact Email');
    fireEvent.change(emailInput, { target: { value: 'invalid-email' } });

    const submitButton = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Invalid email format')).toBeInTheDocument();
  });

  test('validates phone number length', () => {
    render(<MemoryRouter><GeneralLiabilityIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const phoneInput = screen.getByPlaceholderText('(555) 123-6565');
    fireEvent.change(phoneInput, { target: { value: '123' } });

    const submitButton = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Phone number must be 10 digits')).toBeInTheDocument();
  });

  test('validates ZIP code format', () => {
    render(<MemoryRouter><GeneralLiabilityIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const zipInput = screen.getByPlaceholderText('Zip Code');
    fireEvent.change(zipInput, { target: { value: '123' } });

    const submitButton = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Invalid ZIP code format')).toBeInTheDocument();
  });

  test('validates FEIN format', () => {
    render(<MemoryRouter><GeneralLiabilityIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const feinInput = screen.getByPlaceholderText('XX-XXXXXXX');
    fireEvent.change(feinInput, { target: { value: '123' } });

    const submitButton = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('FEIN must be in XX-XXXXXXX format')).toBeInTheDocument();
  });

  test('clears error when user corrects field', () => {
    render(<MemoryRouter><GeneralLiabilityIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Business name is required')).toBeInTheDocument();

    const input = screen.getByLabelText('Business Name');
    fireEvent.change(input, { target: { value: 'Test Business' } });

    expect(screen.queryByText('Business name is required')).not.toBeInTheDocument();
  });

  test('renders state dropdown with options', () => {
    render(<MemoryRouter><GeneralLiabilityIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const selects = screen.getAllByRole('combobox');
    const hasStateOptions = selects.some(s => s.querySelector('option[value="CA"]'));
    expect(hasStateOptions).toBe(true);
  });

  test('renders business type dropdown with options', () => {
    render(<MemoryRouter><GeneralLiabilityIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const selects = screen.getAllByRole('combobox');
    const hasBusinessTypeOptions = selects.some(s => s.querySelector('option[value="Retail"]'));
    expect(hasBusinessTypeOptions).toBe(true);
  });

  test('renders employees dropdown with options', () => {
    render(<MemoryRouter><GeneralLiabilityIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const selects = screen.getAllByRole('combobox');
    const hasEmployeeOptions = selects.some(s => s.querySelector('option[value="1-5 Employees"]'));
    expect(hasEmployeeOptions).toBe(true);
  });

  test('renders premises dropdown with options', () => {
    render(<MemoryRouter><GeneralLiabilityIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const selects = screen.getAllByRole('combobox');
    const hasPremisesOptions = selects.some(s => s.querySelector('option[value="Owned"]'));
    expect(hasPremisesOptions).toBe(true);
  });

  test('allows entering primary activities', () => {
    render(<MemoryRouter><GeneralLiabilityIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const textarea = screen.getByPlaceholderText(/Describe your primary business activities/i);
    fireEvent.change(textarea, { target: { value: 'Retail sales' } });

    expect(textarea).toHaveValue('Retail sales');
  });

  test('does not require optional fields', () => {
    render(<MemoryRouter><GeneralLiabilityIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(submitButton);

    // Optional fields should not have error messages
    const errors = screen.queryAllByText(/required/i);
    const errorTexts = errors.map(e => e.textContent);
    expect(errorTexts).not.toContain('Annual Payroll is required');
    expect(errorTexts).not.toContain('Square Footage is required');
  });

  test('calls onBack when Back button is clicked on step 0', () => {
    render(<MemoryRouter><GeneralLiabilityIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const backButton = screen.getByRole('button', { name: /Back/i });
    fireEvent.click(backButton);

    expect(mockOnBack).toHaveBeenCalledTimes(1);
  });

  test('advances to step 1 when form is valid', () => {
    render(<MemoryRouter><GeneralLiabilityIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    fireEvent.change(screen.getByLabelText('Business Name'), { target: { value: 'Test' } });
    fireEvent.change(screen.getByLabelText('Contact Name'), { target: { value: 'John' } });
    fireEvent.change(screen.getByLabelText('Contact Email'), { target: { value: 'test@test.com' } });
    fireEvent.change(screen.getByPlaceholderText('(555) 123-6565'), { target: { value: '5551234567' } });
    fireEvent.change(screen.getByPlaceholderText('Street Address'), { target: { value: '123 Main' } });
    fireEvent.change(screen.getByPlaceholderText('City'), { target: { value: 'City' } });

    const selects = screen.getAllByRole('combobox');
    selects.forEach(select => {
      const options = select.querySelectorAll('option');
      if (options.length > 1) {
        const firstValue = options[1].getAttribute('value');
        if (firstValue) fireEvent.change(select, { target: { value: firstValue } });
      }
    });

    fireEvent.change(screen.getByPlaceholderText('Zip Code'), { target: { value: '12345' } });
    fireEvent.change(screen.getByPlaceholderText('Enter Years'), { target: { value: '5' } });
    fireEvent.change(screen.getByPlaceholderText('XX-XXXXXXX'), { target: { value: '123456789' } });
    fireEvent.change(screen.getAllByPlaceholderText('250,000')[0], { target: { value: '100000' } });
    fireEvent.change(screen.getByPlaceholderText(/Describe your primary/i), { target: { value: 'Sales' } });

    const submitButton = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(submitButton);

    expect(screen.getByTestId('risk-assessment')).toBeInTheDocument();
  });

  test('navigates back from step 1 to step 0', () => {
    render(<MemoryRouter><GeneralLiabilityIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    fireEvent.change(screen.getByLabelText('Business Name'), { target: { value: 'Test' } });
    fireEvent.change(screen.getByLabelText('Contact Name'), { target: { value: 'John' } });
    fireEvent.change(screen.getByLabelText('Contact Email'), { target: { value: 'test@test.com' } });
    fireEvent.change(screen.getByPlaceholderText('(555) 123-6565'), { target: { value: '5551234567' } });
    fireEvent.change(screen.getByPlaceholderText('Street Address'), { target: { value: '123 Main' } });
    fireEvent.change(screen.getByPlaceholderText('City'), { target: { value: 'City' } });

    const selects = screen.getAllByRole('combobox');
    selects.forEach(select => {
      const options = select.querySelectorAll('option');
      if (options.length > 1) {
        const firstValue = options[1].getAttribute('value');
        if (firstValue) fireEvent.change(select, { target: { value: firstValue } });
      }
    });

    fireEvent.change(screen.getByPlaceholderText('Zip Code'), { target: { value: '12345' } });
    fireEvent.change(screen.getByPlaceholderText('Enter Years'), { target: { value: '5' } });
    fireEvent.change(screen.getByPlaceholderText('XX-XXXXXXX'), { target: { value: '123456789' } });
    fireEvent.change(screen.getAllByPlaceholderText('250,000')[0], { target: { value: '100000' } });
    fireEvent.change(screen.getByPlaceholderText(/Describe your primary/i), { target: { value: 'Sales' } });

    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));

    expect(screen.getByTestId('risk-assessment')).toBeInTheDocument();

    const backButton = screen.getByRole('button', { name: /Back/i });
    fireEvent.click(backButton);

    expect(screen.getByLabelText('Business Name')).toBeInTheDocument();
  });

  test('only allows numeric input for years in operation', () => {
    render(<MemoryRouter><GeneralLiabilityIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const input = screen.getByPlaceholderText('Enter Years');
    fireEvent.change(input, { target: { value: 'abc123' } });

    expect(input).toHaveValue('123');
  });

  test('only allows numeric input for square footage', () => {
    render(<MemoryRouter><GeneralLiabilityIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const input = screen.getByPlaceholderText('Enter square footage');
    fireEvent.change(input, { target: { value: 'abc5000' } });

    expect(input).toHaveValue('5000');
  });

  test('displays info tooltips', () => {
    render(<MemoryRouter><GeneralLiabilityIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const infoIcons = screen.getAllByTestId('info-icon');
    expect(infoIcons.length).toBeGreaterThan(0);
  });

  test('accepts valid 5-digit ZIP code', () => {
    render(<MemoryRouter><GeneralLiabilityIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const zipInput = screen.getByPlaceholderText('Zip Code');
    fireEvent.change(zipInput, { target: { value: '12345' } });

    const submitButton = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(submitButton);

    expect(screen.queryByText('Invalid ZIP code format')).not.toBeInTheDocument();
  });

  test('accepts valid ZIP+4 format', () => {
    render(<MemoryRouter><GeneralLiabilityIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const zipInput = screen.getByPlaceholderText('Zip Code');
    fireEvent.change(zipInput, { target: { value: '12345-6789' } });

    const submitButton = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(submitButton);

    expect(screen.queryByText('Invalid ZIP code format')).not.toBeInTheDocument();
  });

  test('limits phone number to 10 digits', () => {
    render(<MemoryRouter><GeneralLiabilityIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const input = screen.getByPlaceholderText('(555) 123-6565');
    fireEvent.change(input, { target: { value: '12345678901234' } });

    expect(input).toHaveValue('(123) 456-7890');
  });

  test('limits FEIN to 9 digits', () => {
    render(<MemoryRouter><GeneralLiabilityIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const input = screen.getByPlaceholderText('XX-XXXXXXX');
    fireEvent.change(input, { target: { value: '12345678901234' } });

    expect(input).toHaveValue('12-3456789');
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
