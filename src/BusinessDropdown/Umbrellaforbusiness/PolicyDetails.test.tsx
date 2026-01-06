import React from 'react';

import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import PolicyDetails from './PolicyDetails';
import { MemoryRouter } from 'react-router-dom';

jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop).toLowerCase()}-icon`, ...props });
  }
}));

describe('PolicyDetails - Initial Rendering', () => {
  test('renders title and subtitle', () => {
    render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
    expect(screen.getByText(/Policy Details/i)).toBeInTheDocument();
    expect(screen.getByText(/Policy specifics and special requirements/i)).toBeInTheDocument();
  });

  test('displays all form fields', () => {
    render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
    expect(screen.getByPlaceholderText('DD/MM/YYYY')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Enter broker\/agent name/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/List any additional insured parties/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Any special coverage needs/i)).toBeInTheDocument();
  });

  test('shows Save & Continue button', () => {
    render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
    expect(screen.getByRole('button', { name: /Save & Continue/i })).toBeInTheDocument();
  });

  test('shows Back button', () => {
    render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
    expect(screen.getByRole('button', { name: /Back/i })).toBeInTheDocument();
  });

  test('displays optional labels', () => {
    render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
    const optionalLabels = screen.getAllByText('(Optional)');
    expect(optionalLabels.length).toBe(3);
  });

  test('displays info tooltips', () => {
    render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
    const infoIcons = screen.getAllByTestId('info-icon');
    expect(infoIcons.length).toBe(2);
  });
});

describe('PolicyDetails - Form Inputs', () => {
  test('handles start date input', () => {
    render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
    const input = screen.getByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(input, { target: { value: '01/01/2024' } });
    expect(input).toHaveValue('01/01/2024');
  });

  test('handles broker name input', () => {
    render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
    const input = screen.getByPlaceholderText(/Enter broker\/agent name/i);
    fireEvent.change(input, { target: { value: 'John Smith Insurance' } });
    expect(input).toHaveValue('John Smith Insurance');
  });

  test('handles additional insured textarea', () => {
    render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
    const textarea = screen.getByPlaceholderText(/List any additional insured parties/i);
    fireEvent.change(textarea, { target: { value: 'ABC Corp, XYZ LLC' } });
    expect(textarea).toHaveValue('ABC Corp, XYZ LLC');
  });

  test('handles special notes textarea', () => {
    render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
    const textarea = screen.getByPlaceholderText(/Any special coverage needs/i);
    fireEvent.change(textarea, { target: { value: 'Need coverage for international operations' } });
    expect(textarea).toHaveValue('Need coverage for international operations');
  });
});

describe('PolicyDetails - Validation', () => {
  test('shows error when start date is empty', () => {
    render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);
    expect(screen.getByText('Policy start date is required')).toBeInTheDocument();
  });

  test('does not show error when start date is provided', () => {
    render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
    const input = screen.getByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(input, { target: { value: '01/01/2024' } });

    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);

    expect(screen.queryByText('Policy start date is required')).not.toBeInTheDocument();
  });

  test('clears error when valid input is provided', () => {
    render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);

    expect(screen.getByText('Policy start date is required')).toBeInTheDocument();

    const input = screen.getByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(input, { target: { value: '01/01/2024' } });

    expect(screen.queryByText('Policy start date is required')).not.toBeInTheDocument();
  });

  test('handles whitespace-only start date as empty', () => {
    render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
    const input = screen.getByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(input, { target: { value: '   ' } });

    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);

    expect(screen.getByText('Policy start date is required')).toBeInTheDocument();
  });
});

describe('PolicyDetails - Optional Fields', () => {
  test('allows submission without broker name', () => {
    const onContinue = jest.fn();
    render(<MemoryRouter><PolicyDetails onContinue={onContinue} /></MemoryRouter>);

    const input = screen.getByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(input, { target: { value: '01/01/2024' } });

    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);

    expect(onContinue).toHaveBeenCalledWith(expect.objectContaining({
      brokerName: '',
    }));
  });

  test('allows submission without additional insured', () => {
    const onContinue = jest.fn();
    render(<MemoryRouter><PolicyDetails onContinue={onContinue} /></MemoryRouter>);

    const input = screen.getByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(input, { target: { value: '01/01/2024' } });

    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);

    expect(onContinue).toHaveBeenCalledWith(expect.objectContaining({
      additionalInsured: '',
    }));
  });

  test('allows submission without special notes', () => {
    const onContinue = jest.fn();
    render(<MemoryRouter><PolicyDetails onContinue={onContinue} /></MemoryRouter>);

    const input = screen.getByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(input, { target: { value: '01/01/2024' } });

    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);

    expect(onContinue).toHaveBeenCalledWith(expect.objectContaining({
      specialNotes: '',
    }));
  });
});

describe('PolicyDetails - Navigation', () => {
  test('calls onBack when Back button is clicked', () => {
    const onBack = jest.fn();
    render(<MemoryRouter><PolicyDetails onBack={onBack} /></MemoryRouter>);

    const backButton = screen.getByRole('button', { name: /Back/i });
    fireEvent.click(backButton);

    expect(onBack).toHaveBeenCalledTimes(1);
  });

  test('calls onContinue with form data on valid submission', () => {
    const onContinue = jest.fn();
    render(<MemoryRouter><PolicyDetails onContinue={onContinue} /></MemoryRouter>);

    const startDateInput = screen.getByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(startDateInput, { target: { value: '15/06/2024' } });

    const brokerInput = screen.getByPlaceholderText(/Enter broker\/agent name/i);
    fireEvent.change(brokerInput, { target: { value: 'Smith Insurance Agency' } });

    const additionalInsuredTextarea = screen.getByPlaceholderText(/List any additional insured parties/i);
    fireEvent.change(additionalInsuredTextarea, { target: { value: 'ABC Corporation' } });

    const specialNotesTextarea = screen.getByPlaceholderText(/Any special coverage needs/i);
    fireEvent.change(specialNotesTextarea, { target: { value: 'International coverage required' } });

    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);

    expect(onContinue).toHaveBeenCalledWith({
      startDate: '15/06/2024',
      brokerName: 'Smith Insurance Agency',
      additionalInsured: 'ABC Corporation',
      specialNotes: 'International coverage required',
    });
  });

  test('does not call onContinue on invalid submission', () => {
    const onContinue = jest.fn();
    render(<MemoryRouter><PolicyDetails onContinue={onContinue} /></MemoryRouter>);

    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);

    expect(onContinue).not.toHaveBeenCalled();
  });

  test('calls onContinue with only required field filled', () => {
    const onContinue = jest.fn();
    render(<MemoryRouter><PolicyDetails onContinue={onContinue} /></MemoryRouter>);

    const input = screen.getByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(input, { target: { value: '01/01/2024' } });

    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);

    expect(onContinue).toHaveBeenCalledWith({
      startDate: '01/01/2024',
      brokerName: '',
      additionalInsured: '',
      specialNotes: '',
    });
  });
});

describe('PolicyDetails - Edge Cases', () => {
  test('handles long text in broker name', () => {
    render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
    const input = screen.getByPlaceholderText(/Enter broker\/agent name/i);
    const longText = 'A'.repeat(200);
    fireEvent.change(input, { target: { value: longText } });
    expect(input).toHaveValue(longText);
  });

  test('handles long text in additional insured textarea', () => {
    render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
    const textarea = screen.getByPlaceholderText(/List any additional insured parties/i);
    const longText = 'B'.repeat(1000);
    fireEvent.change(textarea, { target: { value: longText } });
    expect(textarea).toHaveValue(longText);
  });

  test('handles long text in special notes textarea', () => {
    render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
    const textarea = screen.getByPlaceholderText(/Any special coverage needs/i);
    const longText = 'C'.repeat(1000);
    fireEvent.change(textarea, { target: { value: longText } });
    expect(textarea).toHaveValue(longText);
  });

  test('handles special characters in inputs', () => {
    render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
    const input = screen.getByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(input, { target: { value: '01/01/2024 @#$%' } });
    // Date input filters out non-date characters
    expect(input).toHaveValue('01/01/2024');
  });

  test('handles empty string submission after having value', () => {
    render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
    const input = screen.getByPlaceholderText('DD/MM/YYYY');

    fireEvent.change(input, { target: { value: '01/01/2024' } });
    expect(input).toHaveValue('01/01/2024');

    fireEvent.change(input, { target: { value: '' } });
    expect(input).toHaveValue('');

    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);

    expect(screen.getByText('Policy start date is required')).toBeInTheDocument();
  });
});

describe('PolicyDetails - Accessibility', () => {
  test('start date input has numeric inputMode', () => {
    render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
    const input = screen.getByPlaceholderText('DD/MM/YYYY');
    expect(input).toHaveAttribute('inputMode', 'numeric');
  });

  test('info icons have aria-label', () => {
    render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
    const infoSpans = screen.getAllByLabelText('Info');
    expect(infoSpans.length).toBe(2);
  });

  test('Save & Continue button is not disabled by default', () => {
    render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
    const button = screen.getByRole('button', { name: /Save & Continue/i });
    expect(button).not.toBeDisabled();
  });

  test('all inputs are keyboard accessible', () => {
    render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
    const startDateInput = screen.getByPlaceholderText('DD/MM/YYYY');
    const brokerInput = screen.getByPlaceholderText(/Enter broker\/agent name/i);

    expect(startDateInput).toHaveAttribute('name', 'startDate');
    expect(brokerInput).toHaveAttribute('name', 'brokerName');
  });
});

describe('PolicyDetails - Form State Management', () => {
  test('maintains form state across multiple interactions', () => {
    render(<MemoryRouter><PolicyDetails /></MemoryRouter>);

    const startDateInput = screen.getByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(startDateInput, { target: { value: '01/01/2024' } });

    const brokerInput = screen.getByPlaceholderText(/Enter broker\/agent name/i);
    fireEvent.change(brokerInput, { target: { value: 'Test Broker' } });

    expect(startDateInput).toHaveValue('01/01/2024');
    expect(brokerInput).toHaveValue('Test Broker');
  });

  test('error state persists until corrected', () => {
    render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);

    expect(screen.getByText('Policy start date is required')).toBeInTheDocument();

    const brokerInput = screen.getByPlaceholderText(/Enter broker\/agent name/i);
    fireEvent.change(brokerInput, { target: { value: 'Test' } });

    expect(screen.getByText('Policy start date is required')).toBeInTheDocument();
  });

  test('clears error immediately when start date is provided', () => {
    render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);

    expect(screen.getByText('Policy start date is required')).toBeInTheDocument();

    const input = screen.getByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(input, { target: { value: '01/01/2024' } });

    expect(screen.queryByText('Policy start date is required')).not.toBeInTheDocument();
  });

  test('handles multiple validation attempts', () => {
    render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
    const button = screen.getByRole('button', { name: /Save & Continue/i });

    fireEvent.click(button);
    expect(screen.getByText('Policy start date is required')).toBeInTheDocument();

    fireEvent.click(button);
    expect(screen.getByText('Policy start date is required')).toBeInTheDocument();

    const input = screen.getByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(input, { target: { value: '01/01/2024' } });

    fireEvent.click(button);
    expect(screen.queryByText('Policy start date is required')).not.toBeInTheDocument();
  });
});

describe('PolicyDetails - Field Labels', () => {
  test('displays correct label for start date', () => {
    render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
    expect(screen.getByText('Desired Policy Start Date')).toBeInTheDocument();
  });

  test('displays correct label for broker name', () => {
    render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
    expect(screen.getByText('Broker/Agent Name')).toBeInTheDocument();
  });

  test('displays correct label for additional insured', () => {
    render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
    expect(screen.getByText('Additional Insured Parties')).toBeInTheDocument();
  });

  test('displays correct label for special notes', () => {
    render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
    expect(screen.getByText('Special Coverage Needs or Notes')).toBeInTheDocument();
  });
});
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
