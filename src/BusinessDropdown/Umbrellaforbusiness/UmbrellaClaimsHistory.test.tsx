
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import UmbrellaClaimsHistory from './UmbrellaClaimsHistory';
import { MemoryRouter } from 'react-router-dom';

jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

describe('UmbrellaClaimsHistory - Initial Rendering', () => {
  test('renders title and subtitle', () => {
    render(<MemoryRouter><UmbrellaClaimsHistory /></MemoryRouter>);
    expect(screen.getByText(/Claims & Legal History/i)).toBeInTheDocument();
    expect(screen.getByText(/Prior coverage and claims history/i)).toBeInTheDocument();
  });

  test('displays all form fields', () => {
    render(<MemoryRouter><UmbrellaClaimsHistory /></MemoryRouter>);
    expect(screen.getByText(/Prior Umbrella Coverage/i)).toBeInTheDocument();
    expect(screen.getByText(/Any Liability Claims in Last 5 Years/i)).toBeInTheDocument();
    expect(screen.getByText(/Description of Past Claims/i)).toBeInTheDocument();
    expect(screen.getByText(/Any Lawsuits or Legal Actions Pending/i)).toBeInTheDocument();
  });

  test('shows Save & Continue button', () => {
    render(<MemoryRouter><UmbrellaClaimsHistory /></MemoryRouter>);
    expect(screen.getByRole('button', { name: /Save & Continue/i })).toBeInTheDocument();
  });

  test('shows Back button', () => {
    render(<MemoryRouter><UmbrellaClaimsHistory /></MemoryRouter>);
    expect(screen.getByRole('button', { name: /Back/i })).toBeInTheDocument();
  });

  test('defaults priorUmbrella to Yes', () => {
    render(<MemoryRouter><UmbrellaClaimsHistory /></MemoryRouter>);
    const buttons = screen.getAllByRole('button');
    const yesButtons = buttons.filter(btn => btn.textContent === 'Yes' && btn.getAttribute('aria-pressed') === 'true');
    expect(yesButtons.length).toBeGreaterThanOrEqual(1);
  });

  test('defaults hadClaims5y to Yes', () => {
    render(<MemoryRouter><UmbrellaClaimsHistory /></MemoryRouter>);
    const buttons = screen.getAllByRole('button');
    const yesButtons = buttons.filter(btn => btn.textContent === 'Yes' && btn.getAttribute('aria-pressed') === 'true');
    expect(yesButtons.length).toBeGreaterThanOrEqual(2);
  });

  test('defaults lawsuitsPending to Yes', () => {
    render(<MemoryRouter><UmbrellaClaimsHistory /></MemoryRouter>);
    const buttons = screen.getAllByRole('button');
    const yesButtons = buttons.filter(btn => btn.textContent === 'Yes' && btn.getAttribute('aria-pressed') === 'true');
    expect(yesButtons.length).toBe(3);
  });

  test('displays optional labels', () => {
    render(<MemoryRouter><UmbrellaClaimsHistory /></MemoryRouter>);
    const optionalLabels = screen.getAllByText('(Optional)');
    expect(optionalLabels.length).toBe(2);
  });
});

describe('UmbrellaClaimsHistory - Form Inputs', () => {
  test('toggles priorUmbrella to No', () => {
    render(<MemoryRouter><UmbrellaClaimsHistory /></MemoryRouter>);
    const buttons = screen.getAllByRole('button');
    const noButtons = buttons.filter(btn => btn.textContent === 'No' && btn.hasAttribute('aria-pressed'));
    fireEvent.click(noButtons[0]);

    const updatedButtons = screen.getAllByRole('button');
    const noButtonPressed = updatedButtons.find(btn => btn.textContent === 'No' && btn.getAttribute('aria-pressed') === 'true');
    expect(noButtonPressed).toBeInTheDocument();
  });

  test('toggles hadClaims5y to No', () => {
    render(<MemoryRouter><UmbrellaClaimsHistory /></MemoryRouter>);
    const buttons = screen.getAllByRole('button');
    const noButtons = buttons.filter(btn => btn.textContent === 'No' && btn.hasAttribute('aria-pressed'));
    fireEvent.click(noButtons[1]);

    const updatedButtons = screen.getAllByRole('button');
    const noButtonsPressed = updatedButtons.filter(btn => btn.textContent === 'No' && btn.getAttribute('aria-pressed') === 'true');
    expect(noButtonsPressed.length).toBeGreaterThanOrEqual(1);
  });

  test('handles past claims description textarea', () => {
    render(<MemoryRouter><UmbrellaClaimsHistory /></MemoryRouter>);
    const textarea = screen.getByPlaceholderText(/Describe past liability claims/i);
    fireEvent.change(textarea, { target: { value: 'Slip and fall incident in 2020, settled for $50,000' } });
    expect(textarea).toHaveValue('Slip and fall incident in 2020, settled for $50,000');
  });

  test('toggles lawsuitsPending to No', () => {
    render(<MemoryRouter><UmbrellaClaimsHistory /></MemoryRouter>);
    const buttons = screen.getAllByRole('button');
    const noButtons = buttons.filter(btn => btn.textContent === 'No' && btn.hasAttribute('aria-pressed'));
    fireEvent.click(noButtons[2]);

    const updatedButtons = screen.getAllByRole('button');
    const noButtonsPressed = updatedButtons.filter(btn => btn.textContent === 'No' && btn.getAttribute('aria-pressed') === 'true');
    expect(noButtonsPressed.length).toBeGreaterThanOrEqual(1);
  });
});

describe('UmbrellaClaimsHistory - Validation', () => {
  test('shows error when hadClaims5y is Yes and pastClaimsDesc is empty', () => {
    render(<MemoryRouter><UmbrellaClaimsHistory /></MemoryRouter>);
    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);
    expect(screen.getByText('Please provide details about past claims')).toBeInTheDocument();
  });

  test('does not show error when hadClaims5y is No and pastClaimsDesc is empty', () => {
    render(<MemoryRouter><UmbrellaClaimsHistory /></MemoryRouter>);
    const buttons = screen.getAllByRole('button');
    const noButtons = buttons.filter(btn => btn.textContent === 'No' && btn.hasAttribute('aria-pressed'));
    fireEvent.click(noButtons[1]);

    const continueButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(continueButton);

    expect(screen.queryByText('Please provide details about past claims')).not.toBeInTheDocument();
  });

  test('clears error when valid input is provided', () => {
    render(<MemoryRouter><UmbrellaClaimsHistory /></MemoryRouter>);
    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);

    expect(screen.getByText('Please provide details about past claims')).toBeInTheDocument();

    const textarea = screen.getByPlaceholderText(/Describe past liability claims/i);
    fireEvent.change(textarea, { target: { value: 'Claim details here' } });

    expect(screen.queryByText('Please provide details about past claims')).not.toBeInTheDocument();
  });
});

describe('UmbrellaClaimsHistory - Conditional Validation', () => {
  test('requires pastClaimsDesc when hadClaims5y is Yes', () => {
    render(<MemoryRouter><UmbrellaClaimsHistory /></MemoryRouter>);
    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);
    expect(screen.getByText('Please provide details about past claims')).toBeInTheDocument();
  });

  test('does not require pastClaimsDesc when hadClaims5y is No', () => {
    render(<MemoryRouter><UmbrellaClaimsHistory /></MemoryRouter>);
    const buttons = screen.getAllByRole('button');
    const noButtons = buttons.filter(btn => btn.textContent === 'No' && btn.hasAttribute('aria-pressed'));
    fireEvent.click(noButtons[1]);

    const continueButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(continueButton);

    expect(screen.queryByText('Please provide details about past claims')).not.toBeInTheDocument();
  });

  test('allows submission with empty pastClaimsDesc when hadClaims5y is No', () => {
    const onContinue = jest.fn();
    render(<MemoryRouter><UmbrellaClaimsHistory onContinue={onContinue} /></MemoryRouter>);

    const buttons = screen.getAllByRole('button');
    const noButtons = buttons.filter(btn => btn.textContent === 'No' && btn.hasAttribute('aria-pressed'));
    fireEvent.click(noButtons[1]);

    const continueButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(continueButton);

    expect(onContinue).toHaveBeenCalled();
  });
});

describe('UmbrellaClaimsHistory - Navigation', () => {
  test('calls onBack when Back button is clicked', () => {
    const onBack = jest.fn();
    render(<MemoryRouter><UmbrellaClaimsHistory onBack={onBack} /></MemoryRouter>);

    const backButton = screen.getByRole('button', { name: /Back/i });
    fireEvent.click(backButton);

    expect(onBack).toHaveBeenCalledTimes(1);
  });

  test('calls onContinue with form data on valid submission', () => {
    const onContinue = jest.fn();
    render(<MemoryRouter><UmbrellaClaimsHistory onContinue={onContinue} /></MemoryRouter>);

    const textarea = screen.getByPlaceholderText(/Describe past liability claims/i);
    fireEvent.change(textarea, { target: { value: 'Slip and fall incident in 2020' } });

    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);

    expect(onContinue).toHaveBeenCalledWith({
      priorUmbrella: 'Yes',
      hadClaims5y: 'Yes',
      pastClaimsDesc: 'Slip and fall incident in 2020',
      lawsuitsPending: 'Yes',
    });
  });

  test('does not call onContinue on invalid submission', () => {
    const onContinue = jest.fn();
    render(<MemoryRouter><UmbrellaClaimsHistory onContinue={onContinue} /></MemoryRouter>);

    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);

    expect(onContinue).not.toHaveBeenCalled();
  });

  test('calls onContinue with all No values when toggled', () => {
    const onContinue = jest.fn();
    render(<MemoryRouter><UmbrellaClaimsHistory onContinue={onContinue} /></MemoryRouter>);

    let buttons = screen.getAllByRole('button');
    let noButtons = buttons.filter(btn => btn.textContent === 'No' && btn.hasAttribute('aria-pressed'));

    fireEvent.click(noButtons[0]);

    buttons = screen.getAllByRole('button');
    noButtons = buttons.filter(btn => btn.textContent === 'No' && btn.hasAttribute('aria-pressed'));
    fireEvent.click(noButtons[1]);

    buttons = screen.getAllByRole('button');
    noButtons = buttons.filter(btn => btn.textContent === 'No' && btn.hasAttribute('aria-pressed'));
    fireEvent.click(noButtons[2]);

    const continueButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(continueButton);

    expect(onContinue).toHaveBeenCalledWith({
      priorUmbrella: 'No',
      hadClaims5y: 'No',
      pastClaimsDesc: '',
      lawsuitsPending: 'No',
    });
  });
});

describe('UmbrellaClaimsHistory - Segmented Controls', () => {
  test('segmented buttons have aria-pressed attribute', () => {
    render(<MemoryRouter><UmbrellaClaimsHistory /></MemoryRouter>);
    const buttons = screen.getAllByRole('button');
    const segmentedButtons = buttons.filter(btn => btn.hasAttribute('aria-pressed'));
    expect(segmentedButtons.length).toBeGreaterThan(0);
  });

  test('only one button is active per segmented control', () => {
    render(<MemoryRouter><UmbrellaClaimsHistory /></MemoryRouter>);
    const buttons = screen.getAllByRole('button');
    const yesButtons = buttons.filter(btn => btn.textContent === 'Yes' && btn.getAttribute('aria-pressed') === 'true');
    expect(yesButtons.length).toBe(3);
  });

  test('clicking Yes button activates it', () => {
    render(<MemoryRouter><UmbrellaClaimsHistory /></MemoryRouter>);
    let buttons = screen.getAllByRole('button');
    const noButtons = buttons.filter(btn => btn.textContent === 'No' && btn.hasAttribute('aria-pressed'));

    fireEvent.click(noButtons[0]);

    buttons = screen.getAllByRole('button');
    const yesButtons = buttons.filter(btn => btn.textContent === 'Yes' && btn.hasAttribute('aria-pressed'));
    fireEvent.click(yesButtons[0]);

    const updatedButtons = screen.getAllByRole('button');
    const yesButtonPressed = updatedButtons.filter(btn =>
      btn.textContent === 'Yes' && btn.getAttribute('aria-pressed') === 'true'
    );
    expect(yesButtonPressed.length).toBeGreaterThan(0);
  });
});

describe('UmbrellaClaimsHistory - Edge Cases', () => {
  test('handles empty textarea submission when hadClaims5y is No', () => {
    const onContinue = jest.fn();
    render(<MemoryRouter><UmbrellaClaimsHistory onContinue={onContinue} /></MemoryRouter>);

    const buttons = screen.getAllByRole('button');
    const noButtons = buttons.filter(btn => btn.textContent === 'No' && btn.hasAttribute('aria-pressed'));
    fireEvent.click(noButtons[1]);

    const continueButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(continueButton);

    expect(onContinue).toHaveBeenCalledWith(expect.objectContaining({
      pastClaimsDesc: '',
    }));
  });

  test('handles whitespace-only textarea when hadClaims5y is Yes', () => {
    render(<MemoryRouter><UmbrellaClaimsHistory /></MemoryRouter>);
    const textarea = screen.getByPlaceholderText(/Describe past liability claims/i);
    fireEvent.change(textarea, { target: { value: '   ' } });

    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);

    expect(screen.getByText('Please provide details about past claims')).toBeInTheDocument();
  });

  test('displays info tooltip', () => {
    render(<MemoryRouter><UmbrellaClaimsHistory /></MemoryRouter>);
    const infoIcons = screen.getAllByTestId('Info-icon');
    expect(infoIcons.length).toBeGreaterThan(0);
  });

  test('textarea accepts long text', () => {
    render(<MemoryRouter><UmbrellaClaimsHistory /></MemoryRouter>);
    const textarea = screen.getByPlaceholderText(/Describe past liability claims/i);
    const longText = 'A'.repeat(1000);
    fireEvent.change(textarea, { target: { value: longText } });
    expect(textarea).toHaveValue(longText);
  });
});

describe('UmbrellaClaimsHistory - Accessibility', () => {
  test('info icon has aria-label', () => {
    render(<MemoryRouter><UmbrellaClaimsHistory /></MemoryRouter>);
    const infoSpans = screen.getAllByLabelText('Info');
    expect(infoSpans.length).toBeGreaterThan(0);
  });

  test('all segmented buttons are keyboard accessible', () => {
    render(<MemoryRouter><UmbrellaClaimsHistory /></MemoryRouter>);
    const buttons = screen.getAllByRole('button');
    const segmentedButtons = buttons.filter(btn => btn.hasAttribute('aria-pressed'));
    segmentedButtons.forEach(btn => {
      expect(btn).toHaveAttribute('type', 'button');
    });
  });

  test('Save & Continue button is not disabled by default', () => {
    render(<MemoryRouter><UmbrellaClaimsHistory /></MemoryRouter>);
    const button = screen.getByRole('button', { name: /Save & Continue/i });
    expect(button).not.toBeDisabled();
  });
});

describe('UmbrellaClaimsHistory - Form State Management', () => {
  test('maintains form state across multiple interactions', () => {
    render(<MemoryRouter><UmbrellaClaimsHistory /></MemoryRouter>);

    const buttons = screen.getAllByRole('button');
    const noButtons = buttons.filter(btn => btn.textContent === 'No' && btn.hasAttribute('aria-pressed'));
    fireEvent.click(noButtons[0]);

    const textarea = screen.getByPlaceholderText(/Describe past liability claims/i);
    fireEvent.change(textarea, { target: { value: 'Test claim' } });

    fireEvent.click(noButtons[2]);

    expect(textarea).toHaveValue('Test claim');
  });

  test('error state persists until corrected', () => {
    render(<MemoryRouter><UmbrellaClaimsHistory /></MemoryRouter>);
    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);

    expect(screen.getByText('Please provide details about past claims')).toBeInTheDocument();

    const buttons = screen.getAllByRole('button');
    const noButtons = buttons.filter(btn => btn.textContent === 'No' && btn.hasAttribute('aria-pressed'));
    fireEvent.click(noButtons[0]);

    expect(screen.getByText('Please provide details about past claims')).toBeInTheDocument();
  });

  test('clears error when valid text is provided', () => {
    render(<MemoryRouter><UmbrellaClaimsHistory /></MemoryRouter>);
    const button = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(button);

    expect(screen.getByText('Please provide details about past claims')).toBeInTheDocument();

    const textarea = screen.getByPlaceholderText(/Describe past liability claims/i);
    fireEvent.change(textarea, { target: { value: 'Some text' } });

    expect(screen.queryByText('Please provide details about past claims')).not.toBeInTheDocument();
  });
});
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
