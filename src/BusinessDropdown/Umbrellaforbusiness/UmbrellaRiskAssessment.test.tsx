import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import UmbrellaRiskAssessment from './UmbrellaRiskAssessment';
import { MemoryRouter } from 'react-router-dom';

jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

describe('UmbrellaRiskAssessment - Initial Rendering', () => {
  test('renders title and subtitle', () => {
    render(<MemoryRouter> <UmbrellaRiskAssessment /></MemoryRouter >);
    expect(screen.getByText(/Coverage & Risk Assessment/i)).toBeInTheDocument();
    expect(screen.getByText(/Current coverage, risk factors, and operations/i)).toBeInTheDocument();
  });

  test('displays all form fields', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    expect(screen.getByPlaceholderText(/List all existing liability policies/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText('1,000,000')).toBeInTheDocument();
    expect(screen.getByText(/Desired Umbrella Coverage Limit/i)).toBeInTheDocument();
  });

  test('shows Save & Continue button', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    expect(screen.getByRole('button', { name: /Save & Continue/i })).toBeInTheDocument();
  });

  test('shows Back button', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    expect(screen.getByRole('button', { name: /Back/i })).toBeInTheDocument();
  });

  test('defaults highRiskOps to Yes', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const buttons = screen.getAllByRole('button');
    const yesButton = buttons.find(btn => btn.textContent === 'Yes' && btn.getAttribute('aria-pressed') === 'true');
    expect(yesButton).toBeInTheDocument();
  });

  test('defaults thirdPartyContracts to Yes', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const buttons = screen.getAllByRole('button');
    const yesButtons = buttons.filter(btn => btn.textContent === 'Yes' && btn.getAttribute('aria-pressed') === 'true');
    expect(yesButtons.length).toBeGreaterThanOrEqual(2);
  });
});

describe('UmbrellaRiskAssessment - Form Inputs', () => {
  test('handles existing policies input', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const input = screen.getByPlaceholderText(/List all existing liability policies/i);
    fireEvent.change(input, { target: { value: 'General Liability, Auto Liability' } });
    expect(input).toHaveValue('General Liability, Auto Liability');
  });

  test('formats total limits with currency formatting', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const input = screen.getByPlaceholderText('1,000,000');
    fireEvent.change(input, { target: { value: '1000000' } });
    expect(input).toHaveValue('1,000,000');
  });

  test('handles desired limit selection', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: '$2,000,000' } });
    expect(select).toHaveValue('$2,000,000');
  });

  test('toggles highRiskOps to No', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const buttons = screen.getAllByRole('button');
    const noButton = buttons.find(btn => btn.textContent === 'No' && btn.hasAttribute('aria-pressed'));
    fireEvent.click(noButton!);

    const updatedButtons = screen.getAllByRole('button');
    const noButtonPressed = updatedButtons.find(btn => btn.textContent === 'No' && btn.getAttribute('aria-pressed') === 'true');
    expect(noButtonPressed).toBeInTheDocument();
  });

  test('handles high-risk details textarea', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const textarea = screen.getByPlaceholderText(/Describe high-risk activities/i);
    fireEvent.change(textarea, { target: { value: 'Working at heights, heavy machinery operation' } });
    expect(textarea).toHaveValue('Working at heights, heavy machinery operation');
  });

  test('handles locations textarea', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const textarea = screen.getByPlaceholderText(/List all business operation locations/i);
    fireEvent.change(textarea, { target: { value: '123 Main St, New York, NY; 456 Oak Ave, Boston, MA' } });
    expect(textarea).toHaveValue('123 Main St, New York, NY; 456 Oak Ave, Boston, MA');
  });

  test('handles vehicles owned input (numeric only)', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const input = screen.getByPlaceholderText('e.g. 3');
    fireEvent.change(input, { target: { value: 'abc15xyz' } });
    expect(input).toHaveValue('15');
  });

  test('toggles thirdPartyContracts to No', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const buttons = screen.getAllByRole('button');
    const noButtons = buttons.filter(btn => btn.textContent === 'No' && btn.hasAttribute('aria-pressed'));
    fireEvent.click(noButtons[1]);

    const updatedButtons = screen.getAllByRole('button');
    const noButtonsPressed = updatedButtons.filter(btn => btn.textContent === 'No' && btn.getAttribute('aria-pressed') === 'true');
    expect(noButtonsPressed.length).toBeGreaterThanOrEqual(1);
  });
});

describe('UmbrellaRiskAssessment - Validation', () => {
  test('shows error when existing policies is empty', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);
    expect(screen.getByText('Please list existing liability policies')).toBeInTheDocument();
  });

  test('shows error when existing policies is too short', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const input = screen.getByPlaceholderText(/List all existing liability policies/i);
    fireEvent.change(input, { target: { value: 'Short' } });
    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);
    expect(screen.getByText('Please provide more detailed information about existing policies')).toBeInTheDocument();
  });

  test('shows error when total limits is empty', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);
    expect(screen.getByText('Total liability limits is required')).toBeInTheDocument();
  });

  test('shows error when total limits is below minimum', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const input = screen.getByPlaceholderText('1,000,000');
    fireEvent.change(input, { target: { value: '50000' } });
    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);
    expect(screen.getByText('Total liability limits must be at least $100,000')).toBeInTheDocument();
  });

  test('shows error when desired limit is not selected', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);
    expect(screen.getByText('Desired umbrella coverage limit is required')).toBeInTheDocument();
  });

  test('shows error when locations is empty', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);
    expect(screen.getByText('Business operation locations are required')).toBeInTheDocument();
  });

  test('shows error when locations is too short', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const textarea = screen.getByPlaceholderText(/List all business operation locations/i);
    fireEvent.change(textarea, { target: { value: 'NYC' } });
    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);
    expect(screen.getByText('Please provide more detailed location information')).toBeInTheDocument();
  });

  test('shows error when vehicles owned is empty', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);
    expect(screen.getByText('Number of vehicles owned is required')).toBeInTheDocument();
  });

  test('shows error when vehicles owned exceeds maximum', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const input = screen.getByPlaceholderText('e.g. 3');
    fireEvent.change(input, { target: { value: '1500' } });
    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);
    expect(screen.getByText('Number of vehicles cannot exceed 1,000')).toBeInTheDocument();
  });

  test('shows error when high-risk details is empty and highRiskOps is Yes', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);
    expect(screen.getByText('Please provide details about high-risk activities')).toBeInTheDocument();
  });

  test('shows error when high-risk details is too short and highRiskOps is Yes', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const textarea = screen.getByPlaceholderText(/Describe high-risk activities/i);
    fireEvent.change(textarea, { target: { value: 'Short text' } });
    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);
    expect(screen.getByText('Please provide more detailed information about high-risk activities')).toBeInTheDocument();
  });

  test('clears error when valid input is provided', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const input = screen.getByPlaceholderText(/List all existing liability policies/i);
    const button = screen.getByRole('button', { name: /Save & Continue/i });

    fireEvent.click(button);
    expect(screen.getByText('Please list existing liability policies')).toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'General Liability, Professional Liability' } });
    expect(screen.queryByText('Please list existing liability policies')).not.toBeInTheDocument();
  });
});

describe('UmbrellaRiskAssessment - Conditional Validation', () => {
  test('does not require high-risk details when highRiskOps is No', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);

    const buttons = screen.getAllByRole('button');
    const noButton = buttons.find(btn => btn.textContent === 'No' && btn.hasAttribute('aria-pressed'));
    fireEvent.click(noButton!);

    const input1 = screen.getByPlaceholderText(/List all existing liability policies/i);
    fireEvent.change(input1, { target: { value: 'General Liability Policy, Auto Liability' } });

    const input2 = screen.getByPlaceholderText('1,000,000');
    fireEvent.change(input2, { target: { value: '1000000' } });

    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: '$2,000,000' } });

    const textarea = screen.getByPlaceholderText(/List all business operation locations/i);
    fireEvent.change(textarea, { target: { value: '123 Main St, New York, NY 10001' } });

    const input3 = screen.getByPlaceholderText('e.g. 3');
    fireEvent.change(input3, { target: { value: '5' } });

    const continueButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(continueButton);

    expect(screen.queryByText('Please provide details about high-risk activities')).not.toBeInTheDocument();
  });

  test('shows optional label for high-risk details when highRiskOps is No', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);

    const buttons = screen.getAllByRole('button');
    const noButton = buttons.find(btn => btn.textContent === 'No' && btn.hasAttribute('aria-pressed'));
    fireEvent.click(noButton!);

    expect(screen.getByText('(Optional)')).toBeInTheDocument();
  });

  test('does not show optional label for high-risk details when highRiskOps is Yes', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const optionalLabels = screen.queryAllByText('(Optional)');
    expect(optionalLabels.length).toBe(0);
  });
});

describe('UmbrellaRiskAssessment - Navigation', () => {
  test('calls onBack when Back button is clicked', () => {
    const onBack = jest.fn();
    render(<MemoryRouter><UmbrellaRiskAssessment onBack={onBack} /></MemoryRouter>);

    const backButton = screen.getByRole('button', { name: /Back/i });
    fireEvent.click(backButton);

    expect(onBack).toHaveBeenCalledTimes(1);
  });

  test('calls onContinue with form data on valid submission', () => {
    const onContinue = jest.fn();
    render(<MemoryRouter><UmbrellaRiskAssessment onContinue={onContinue} /></MemoryRouter>);

    const input1 = screen.getByPlaceholderText(/List all existing liability policies/i);
    fireEvent.change(input1, { target: { value: 'General Liability, Professional Liability' } });

    const input2 = screen.getByPlaceholderText('1,000,000');
    fireEvent.change(input2, { target: { value: '1000000' } });

    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: '$2,000,000' } });

    const textarea1 = screen.getByPlaceholderText(/Describe high-risk activities/i);
    fireEvent.change(textarea1, { target: { value: 'Working at heights and heavy machinery operation' } });

    const textarea2 = screen.getByPlaceholderText(/List all business operation locations/i);
    fireEvent.change(textarea2, { target: { value: '123 Main St, New York, NY 10001' } });

    const input3 = screen.getByPlaceholderText('e.g. 3');
    fireEvent.change(input3, { target: { value: '5' } });

    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);

    expect(onContinue).toHaveBeenCalledWith({
      existingPolicies: 'General Liability, Professional Liability',
      totalLimits: '1,000,000',
      desiredLimit: '$2,000,000',
      highRiskOps: 'Yes',
      highRiskDetails: 'Working at heights and heavy machinery operation',
      locations: '123 Main St, New York, NY 10001',
      vehiclesOwned: '5',
      thirdPartyContracts: 'Yes',
    });
  });

  test('does not call onContinue on invalid submission', () => {
    const onContinue = jest.fn();
    render(<MemoryRouter><UmbrellaRiskAssessment onContinue={onContinue} /></MemoryRouter>);

    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);

    expect(onContinue).not.toHaveBeenCalled();
  });
});

describe('UmbrellaRiskAssessment - Helper Functions', () => {
  test('formats currency progressively', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const input = screen.getByPlaceholderText('1,000,000');

    fireEvent.change(input, { target: { value: '100000' } });
    expect(input).toHaveValue('100,000');

    fireEvent.change(input, { target: { value: '5000000' } });
    expect(input).toHaveValue('5,000,000');
  });

  test('strips non-numeric characters from currency input', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const input = screen.getByPlaceholderText('1,000,000');
    fireEvent.change(input, { target: { value: 'abc1000000def' } });
    expect(input).toHaveValue('1,000,000');
  });

  test('strips non-numeric characters from vehicles input', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const input = screen.getByPlaceholderText('e.g. 3');
    fireEvent.change(input, { target: { value: 'abc25xyz' } });
    expect(input).toHaveValue('25');
  });

  test('handles empty currency input', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const input = screen.getByPlaceholderText('1,000,000');
    fireEvent.change(input, { target: { value: '' } });
    expect(input).toHaveValue('');
  });
});

describe('UmbrellaRiskAssessment - Dropdown Options', () => {
  test('displays all desired limit options', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const select = screen.getByRole('combobox');
    const options = Array.from(select.querySelectorAll('option')).map(opt => opt.textContent);

    expect(options).toContain('$1,000,000');
    expect(options).toContain('$2,000,000');
    expect(options).toContain('$3,000,000');
    expect(options).toContain('$5,000,000');
    expect(options).toContain('$10,000,000');
  });
});

describe('UmbrellaRiskAssessment - Edge Cases', () => {
  test('accepts minimum valid total limits (100,000)', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const input = screen.getByPlaceholderText('1,000,000');
    fireEvent.change(input, { target: { value: '100000' } });

    const input1 = screen.getByPlaceholderText(/List all existing liability policies/i);
    fireEvent.change(input1, { target: { value: 'General Liability Policy' } });

    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: '$1,000,000' } });

    const textarea1 = screen.getByPlaceholderText(/Describe high-risk activities/i);
    fireEvent.change(textarea1, { target: { value: 'Working at heights and heavy machinery' } });

    const textarea2 = screen.getByPlaceholderText(/List all business operation locations/i);
    fireEvent.change(textarea2, { target: { value: '123 Main St, New York, NY' } });

    const input3 = screen.getByPlaceholderText('e.g. 3');
    fireEvent.change(input3, { target: { value: '5' } });

    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);

    expect(screen.queryByText('Total liability limits must be at least $100,000')).not.toBeInTheDocument();
  });

  test('accepts maximum valid vehicles (1000)', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const input = screen.getByPlaceholderText('e.g. 3');
    fireEvent.change(input, { target: { value: '1000' } });

    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);

    expect(screen.queryByText('Number of vehicles cannot exceed 1,000')).not.toBeInTheDocument();
  });

  test('accepts zero vehicles', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const input = screen.getByPlaceholderText('e.g. 3');
    fireEvent.change(input, { target: { value: '0' } });

    expect(input).toHaveValue('0');
  });

  test('displays info tooltips', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const infoIcons = screen.getAllByTestId('Info-icon');
    expect(infoIcons.length).toBeGreaterThan(0);
  });
});

describe('UmbrellaRiskAssessment - Accessibility', () => {
  test('segmented buttons have aria-pressed attribute', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const buttons = screen.getAllByRole('button');
    const segmentedButtons = buttons.filter(btn => btn.hasAttribute('aria-pressed'));
    expect(segmentedButtons.length).toBeGreaterThan(0);
  });

  test('currency input has numeric inputMode', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const input = screen.getByPlaceholderText('1,000,000');
    expect(input).toHaveAttribute('inputMode', 'numeric');
  });

  test('vehicles input has numeric inputMode', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const input = screen.getByPlaceholderText('e.g. 3');
    expect(input).toHaveAttribute('inputMode', 'numeric');
  });

  test('info icons have aria-label', () => {
    render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
    const infoSpans = screen.getAllByLabelText('Info');
    expect(infoSpans.length).toBeGreaterThan(0);
  });
});
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
