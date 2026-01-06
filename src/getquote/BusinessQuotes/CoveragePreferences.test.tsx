import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import CoveragePreferences from './CoveragePreferences';
import { MemoryRouter } from 'react-router-dom';

jest.mock('../../components/HeadersBar', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "header-bar" }, "HeaderBar")
}));

jest.mock('../../components/StepBar', () => ({
  __esModule: true,
  default: ({ active, progressLabel }: any) => require('react').createElement('div', { "data-testid": "step-bar" }, [
    require('react').createElement('div', { key: 'active' }, `Active: ${active}`),
    require('react').createElement('div', { key: 'progress' }, `Progress: ${progressLabel}`)
  ])
}));

jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', {
      'data-testid': `${String(prop).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}-icon`,
      ...props
    });
  }
}));

describe('CoveragePreferences', () => {
  it('renders the component with title and subtitle', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    expect(screen.getByText('Coverage Preferences')).toBeInTheDocument();
    expect(screen.getByText('Desired coverage and final details')).toBeInTheDocument();
  });

  it('renders HeaderBar and StepBar', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    expect(screen.getByTestId('header-bar')).toBeInTheDocument();
    expect(screen.getByTestId('step-bar')).toBeInTheDocument();
    expect(screen.getByText('Active: 4')).toBeInTheDocument();
    expect(screen.getByText('Progress: Application 70% completed')).toBeInTheDocument();
  });

  it('renders all form fields', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    expect(screen.getByText("Prior Workers' Compensation Policy?")).toBeInTheDocument();
    expect(screen.getByText('Prior Insurance Carrier')).toBeInTheDocument();
    expect(screen.getByText('Current Policy Expiration Date')).toBeInTheDocument();
    expect(screen.getByText("Any Past Workers' Compensation Claims?")).toBeInTheDocument();
    expect(screen.getByText('Description of Prior Claims')).toBeInTheDocument();
    expect(screen.getByText('OSHA Violations in Past 3 Years?')).toBeInTheDocument();
    expect(screen.getByText('Safety Program in Place?')).toBeInTheDocument();
    expect(screen.getByText('Desired Effective Date')).toBeInTheDocument();
    expect(screen.getByText('Additional Notes or Coverage Requests')).toBeInTheDocument();
  });

  it('selects prior policy yes', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    const yesButtons = screen.getAllByRole('radio', { name: /yes/i });
    fireEvent.click(yesButtons[0]);
    expect(yesButtons[0]).toHaveAttribute('aria-checked', 'true');
  });

  it('selects prior policy no', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    const noButtons = screen.getAllByRole('radio', { name: /no/i });
    fireEvent.click(noButtons[0]);
    expect(noButtons[0]).toHaveAttribute('aria-checked', 'true');
  });

  it('updates prior carrier text input', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    const input = screen.getByPlaceholderText('Enter previous carrier name');
    fireEvent.change(input, { target: { value: 'ABC Insurance' } });
    expect(input).toHaveValue('ABC Insurance');
  });

  it('formats policy expiry date input', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(inputs[0], { target: { value: '15122024' } });
    expect(inputs[0]).toHaveValue('15/12/2024');
  });

  it('selects past claims yes', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    const yesButtons = screen.getAllByRole('radio', { name: /yes/i });
    fireEvent.click(yesButtons[1]);
    expect(yesButtons[1]).toHaveAttribute('aria-checked', 'true');
  });

  it('selects past claims no', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    const noButtons = screen.getAllByRole('radio', { name: /no/i });
    fireEvent.click(noButtons[1]);
    expect(noButtons[1]).toHaveAttribute('aria-checked', 'true');
  });

  it('updates claims description textarea', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    const textarea = screen.getByPlaceholderText(/Describe the workers' compensation claims/i);
    fireEvent.change(textarea, { target: { value: 'Test claim description' } });
    expect(textarea).toHaveValue('Test claim description');
  });

  it('selects OSHA violations yes', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    const yesButtons = screen.getAllByRole('radio', { name: /yes/i });
    fireEvent.click(yesButtons[2]);
    expect(yesButtons[2]).toHaveAttribute('aria-checked', 'true');
  });

  it('selects OSHA violations no', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    const noButtons = screen.getAllByRole('radio', { name: /no/i });
    fireEvent.click(noButtons[2]);
    expect(noButtons[2]).toHaveAttribute('aria-checked', 'true');
  });

  it('selects safety program yes', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    const yesButtons = screen.getAllByRole('radio', { name: /yes/i });
    fireEvent.click(yesButtons[3]);
    expect(yesButtons[3]).toHaveAttribute('aria-checked', 'true');
  });

  it('selects safety program no', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    const noButtons = screen.getAllByRole('radio', { name: /no/i });
    fireEvent.click(noButtons[3]);
    expect(noButtons[3]).toHaveAttribute('aria-checked', 'true');
  });

  it('formats effective date input', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
    const effectiveDateInput = inputs[1];
    fireEvent.change(effectiveDateInput, { target: { value: '20122024' } });
    expect(effectiveDateInput).toHaveValue('20/12/2024');
  });

  it('updates additional notes textarea', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    const textarea = screen.getByPlaceholderText(/Any special coverage requests/i);
    fireEvent.change(textarea, { target: { value: 'Special request' } });
    expect(textarea).toHaveValue('Special request');
  });

  it('shows error when effective date is empty on submit', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);
    expect(screen.getByText('Effective date is required')).toBeInTheDocument();
  });

  it('shows error when effective date is invalid', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(inputs[1], { target: { value: '99/99/9999' } });
    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);
    expect(screen.getByText('Please enter a valid future date (DD/MM/YYYY)')).toBeInTheDocument();
  });

  it('shows error when past claims is yes but description is empty', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    const yesButtons = screen.getAllByRole('radio', { name: /yes/i });
    fireEvent.click(yesButtons[1]);

    const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(inputs[1], { target: { value: '31/12/2025' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);
    expect(screen.getByText('Please describe the past claims')).toBeInTheDocument();
  });

  it('clears effective date error when valid date is entered', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);
    expect(screen.getByText('Effective date is required')).toBeInTheDocument();

    const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(inputs[1], { target: { value: '31/12/2025' } });
    expect(screen.queryByText('Effective date is required')).not.toBeInTheDocument();
  });

  it('clears claims description error when text is entered', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    const yesButtons = screen.getAllByRole('radio', { name: /yes/i });
    fireEvent.click(yesButtons[1]);

    const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(inputs[1], { target: { value: '31/12/2025' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);
    expect(screen.getByText('Please describe the past claims')).toBeInTheDocument();

    const textarea = screen.getByPlaceholderText(/Describe the workers' compensation claims/i);
    fireEvent.change(textarea, { target: { value: 'Claim description' } });
    expect(screen.queryByText('Please describe the past claims')).not.toBeInTheDocument();
  });

  it('calls onNext with form data when valid', async () => {
    const onNext = jest.fn();
    render(<MemoryRouter><CoveragePreferences onNext={onNext} /></MemoryRouter>);

    // Use a date far in the future to avoid validation issues
    const futureDate = new Date();
    futureDate.setFullYear(futureDate.getFullYear() + 1);
    const futureDateStr = `${futureDate.getDate().toString().padStart(2, '0')}${(futureDate.getMonth() + 1).toString().padStart(2, '0')}${futureDate.getFullYear()}`;
    const expectedDateStr = `${futureDate.getDate().toString().padStart(2, '0')}/${(futureDate.getMonth() + 1).toString().padStart(2, '0')}/${futureDate.getFullYear()}`;

    const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(inputs[1], { target: { value: futureDateStr } });

    // Wait for the date to be formatted
    await waitFor(() => {
      expect(inputs[1]).toHaveValue(expectedDateStr);
    });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(onNext).toHaveBeenCalledWith(expect.objectContaining({
        effectiveDate: expectedDateStr
      }));
    });
  });

  it('does not call onNext when form is invalid', () => {
    const onNext = jest.fn();
    render(<MemoryRouter><CoveragePreferences onNext={onNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(onNext).not.toHaveBeenCalled();
  });

  it('calls onBack when back button is clicked', () => {
    const onBack = jest.fn();
    render(<MemoryRouter><CoveragePreferences onBack={onBack} /></MemoryRouter>);

    const backButton = screen.getByRole('button', { name: /Back/i });
    fireEvent.click(backButton);

    expect(onBack).toHaveBeenCalled();
  });

  it('allows switching between yes and no for prior policy', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    const yesButtons = screen.getAllByRole('radio', { name: /yes/i });
    const noButtons = screen.getAllByRole('radio', { name: /no/i });

    fireEvent.click(yesButtons[0]);
    expect(yesButtons[0]).toHaveAttribute('aria-checked', 'true');

    fireEvent.click(noButtons[0]);
    expect(noButtons[0]).toHaveAttribute('aria-checked', 'true');
    expect(yesButtons[0]).toHaveAttribute('aria-checked', 'false');
  });

  it('submits complete form with all fields filled', async () => {
    const onNext = jest.fn();
    render(<MemoryRouter><CoveragePreferences onNext={onNext} /></MemoryRouter>);

    const yesButtons = screen.getAllByRole('radio', { name: /yes/i });
    fireEvent.click(yesButtons[0]);
    fireEvent.click(yesButtons[1]);
    fireEvent.click(yesButtons[2]);
    fireEvent.click(yesButtons[3]);

    const carrierInput = screen.getByPlaceholderText('Enter previous carrier name');
    fireEvent.change(carrierInput, { target: { value: 'Test Carrier' } });

    // Use future dates to avoid validation issues
    const futureDate1 = new Date();
    futureDate1.setFullYear(futureDate1.getFullYear() + 1);
    const futureDate1Str = `${futureDate1.getDate().toString().padStart(2, '0')}${(futureDate1.getMonth() + 1).toString().padStart(2, '0')}${futureDate1.getFullYear()}`;
    const expectedDate1Str = `${futureDate1.getDate().toString().padStart(2, '0')}/${(futureDate1.getMonth() + 1).toString().padStart(2, '0')}/${futureDate1.getFullYear()}`;

    const futureDate2 = new Date();
    futureDate2.setFullYear(futureDate2.getFullYear() + 2);
    const futureDate2Str = `${futureDate2.getDate().toString().padStart(2, '0')}${(futureDate2.getMonth() + 1).toString().padStart(2, '0')}${futureDate2.getFullYear()}`;
    const expectedDate2Str = `${futureDate2.getDate().toString().padStart(2, '0')}/${(futureDate2.getMonth() + 1).toString().padStart(2, '0')}/${futureDate2.getFullYear()}`;

    const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(inputs[0], { target: { value: futureDate1Str } });
    fireEvent.change(inputs[1], { target: { value: futureDate2Str } });

    // Wait for dates to be formatted
    await waitFor(() => {
      expect(inputs[0]).toHaveValue(expectedDate1Str);
      expect(inputs[1]).toHaveValue(expectedDate2Str);
    });

    const claimsTextarea = screen.getByPlaceholderText(/Describe the workers' compensation claims/i);
    fireEvent.change(claimsTextarea, { target: { value: 'Test claims' } });

    const notesTextarea = screen.getByPlaceholderText(/Any special coverage requests/i);
    fireEvent.change(notesTextarea, { target: { value: 'Test notes' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(onNext).toHaveBeenCalledWith({
        priorPolicy: 'yes',
        priorCarrier: 'Test Carrier',
        policyExpiry: expectedDate1Str,
        pastClaims: 'yes',
        claimsDesc: 'Test claims',
        oshaViolations: 'yes',
        safetyProgram: 'yes',
        effectiveDate: expectedDate2Str,
        additionalNotes: 'Test notes'
      });
    });
  });

  it('does not require claims description when past claims is no', async () => {
    const onNext = jest.fn();
    render(<MemoryRouter><CoveragePreferences onNext={onNext} /></MemoryRouter>);

    const noButtons = screen.getAllByRole('radio', { name: /no/i });
    fireEvent.click(noButtons[1]);

    // Use a date far in the future to avoid validation issues
    const futureDate = new Date();
    futureDate.setFullYear(futureDate.getFullYear() + 1);
    const futureDateStr = `${futureDate.getDate().toString().padStart(2, '0')}${(futureDate.getMonth() + 1).toString().padStart(2, '0')}${futureDate.getFullYear()}`;
    const expectedDateStr = `${futureDate.getDate().toString().padStart(2, '0')}/${(futureDate.getMonth() + 1).toString().padStart(2, '0')}/${futureDate.getFullYear()}`;

    const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(inputs[1], { target: { value: futureDateStr } });

    // Wait for date to be formatted
    await waitFor(() => {
      expect(inputs[1]).toHaveValue(expectedDateStr);
    });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(onNext).toHaveBeenCalled();
    });
    expect(screen.queryByText('Please describe the past claims')).not.toBeInTheDocument();
  });

  it('applies custom className to section', () => {
    const { container } = render(<MemoryRouter><CoveragePreferences className="custom-class" /></MemoryRouter>);
    const section = container.querySelector('section');
    expect(section).toHaveClass('custom-class');
  });

  it('does not call onNext or onBack if not provided', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);

    const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(inputs[1], { target: { value: '31/12/2025' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    const backButton = screen.getByRole('button', { name: /Back/i });

    expect(() => fireEvent.click(submitButton)).not.toThrow();
    expect(() => fireEvent.click(backButton)).not.toThrow();
  });

  it('handles form submission with preventDefault', () => {
    const onNext = jest.fn();
    render(<MemoryRouter><CoveragePreferences onNext={onNext} /></MemoryRouter>);

    const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(inputs[1], { target: { value: '31/12/2025' } });

    const form = screen.getByRole('button', { name: /Save & Continue/i }).closest('form');
    const submitEvent = new Event('submit', { bubbles: true, cancelable: true });
    const preventDefaultSpy = jest.spyOn(submitEvent, 'preventDefault');

    form?.dispatchEvent(submitEvent);

    expect(preventDefaultSpy).toHaveBeenCalled();
  });

  it('limits date input to 10 characters', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
    expect(inputs[0]).toHaveAttribute('maxLength', '10');
    expect(inputs[1]).toHaveAttribute('maxLength', '10');
  });

  it('formats date with slashes automatically', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');

    fireEvent.change(inputs[1], { target: { value: '1' } });
    expect(inputs[1]).toHaveValue('1');

    fireEvent.change(inputs[1], { target: { value: '15' } });
    expect(inputs[1]).toHaveValue('15');

    fireEvent.change(inputs[1], { target: { value: '151' } });
    expect(inputs[1]).toHaveValue('15/1');

    fireEvent.change(inputs[1], { target: { value: '1512' } });
    expect(inputs[1]).toHaveValue('15/12');

    fireEvent.change(inputs[1], { target: { value: '15122' } });
    expect(inputs[1]).toHaveValue('15/12/2');
  });

  it('shows multiple errors simultaneously', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    const yesButtons = screen.getAllByRole('radio', { name: /yes/i });
    fireEvent.click(yesButtons[1]);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Effective date is required')).toBeInTheDocument();
    expect(screen.getByText('Please describe the past claims')).toBeInTheDocument();
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
