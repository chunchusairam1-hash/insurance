import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import CybersecurityMeasures from './CybersecurityMeasures';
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
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop).toLowerCase()}-icon`, ...props });
  }
}));

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

describe('CybersecurityMeasures', () => {
  const mockOnBack = jest.fn();
  const mockOnNext = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders the component with all form fields', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const titles = screen.getAllByText('Cybersecurity Measures');
    expect(titles.length).toBeGreaterThan(0);
    expect(screen.getByText('Cybersecurity Frameworks Followed')).toBeInTheDocument();
    expect(screen.getByText('MFA (Multi-Factor Authentication) Used?')).toBeInTheDocument();
    expect(screen.getByText('Data Encryption Used?')).toBeInTheDocument();
    expect(screen.getByText('Endpoint Protection in Place?')).toBeInTheDocument();
    expect(screen.getByText('Cybersecurity Awareness Training Conducted?')).toBeInTheDocument();
  });

  test('renders HeaderBar and StepBar components', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    expect(screen.getByTestId('header-bar')).toBeInTheDocument();
    expect(screen.getByTestId('step-bar')).toBeInTheDocument();
    expect(screen.getByText('Application 40% completed')).toBeInTheDocument();
    expect(screen.getByText('Active: 3')).toBeInTheDocument();
  });

  test('renders Save & Continue and Back buttons', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    expect(screen.getByRole('button', { name: /Save & Continue/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Back/i })).toBeInTheDocument();
  });

  test('displays all 12 cybersecurity framework options', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    expect(screen.getByLabelText('NIST Framework')).toBeInTheDocument();
    expect(screen.getByLabelText('SOC 2')).toBeInTheDocument();
    expect(screen.getByLabelText('PCI DSS')).toBeInTheDocument();
    expect(screen.getByLabelText('CCPA Compliance')).toBeInTheDocument();
    expect(screen.getByLabelText('COSO')).toBeInTheDocument();
    expect(screen.getByLabelText('ITIL')).toBeInTheDocument();
    expect(screen.getByLabelText('FAIR')).toBeInTheDocument();
    expect(screen.getByLabelText('ISO 27001')).toBeInTheDocument();
    expect(screen.getByLabelText('HIPAA Security Rule')).toBeInTheDocument();
    expect(screen.getByLabelText('GDPR Compliance')).toBeInTheDocument();
    expect(screen.getByLabelText('None Implemented')).toBeInTheDocument();
    expect(screen.getByLabelText('Other')).toBeInTheDocument();
  });

  test('allows user to select a framework', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const nistCheckbox = screen.getByLabelText('NIST Framework');
    fireEvent.click(nistCheckbox);

    expect(nistCheckbox).toBeChecked();
  });

  test('allows user to select multiple frameworks', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const nistCheckbox = screen.getByLabelText('NIST Framework');
    const soc2Checkbox = screen.getByLabelText('SOC 2');
    const iso27001Checkbox = screen.getByLabelText('ISO 27001');

    fireEvent.click(nistCheckbox);
    fireEvent.click(soc2Checkbox);
    fireEvent.click(iso27001Checkbox);

    expect(nistCheckbox).toBeChecked();
    expect(soc2Checkbox).toBeChecked();
    expect(iso27001Checkbox).toBeChecked();
  });

  test('allows user to uncheck a framework', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const nistCheckbox = screen.getByLabelText('NIST Framework');

    fireEvent.click(nistCheckbox);
    expect(nistCheckbox).toBeChecked();

    fireEvent.click(nistCheckbox);
    expect(nistCheckbox).not.toBeChecked();
  });

  test('shows error when no framework is selected on submit', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please select at least one cybersecurity framework')).toBeInTheDocument();
  });

  test('clears framework error when user selects a framework', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please select at least one cybersecurity framework')).toBeInTheDocument();

    const nistCheckbox = screen.getByLabelText('NIST Framework');
    fireEvent.click(nistCheckbox);

    expect(screen.queryByText('Please select at least one cybersecurity framework')).not.toBeInTheDocument();
  });

  test('renders MFA Yes/No buttons', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const yesButtons = screen.getAllByRole('button', { name: 'Yes' });
    const noButtons = screen.getAllByRole('button', { name: 'No' });

    expect(yesButtons.length).toBeGreaterThanOrEqual(4);
    expect(noButtons.length).toBeGreaterThanOrEqual(4);
  });

  test('allows user to select Yes for MFA', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const yesButtons = screen.getAllByRole('button', { name: 'Yes' });
    fireEvent.click(yesButtons[0]);

    expect(yesButtons[0]).toHaveAttribute('aria-pressed', 'true');
  });

  test('allows user to select No for MFA', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const noButtons = screen.getAllByRole('button', { name: 'No' });
    fireEvent.click(noButtons[0]);

    expect(noButtons[0]).toHaveAttribute('aria-pressed', 'true');
  });

  test('shows error when MFA is not selected on submit', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please specify if MFA is used')).toBeInTheDocument();
  });

  test('clears MFA error when user selects an option', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please specify if MFA is used')).toBeInTheDocument();

    const yesButtons = screen.getAllByRole('button', { name: 'Yes' });
    fireEvent.click(yesButtons[0]);

    expect(screen.queryByText('Please specify if MFA is used')).not.toBeInTheDocument();
  });

  test('allows user to select Yes for encryption', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const yesButtons = screen.getAllByRole('button', { name: 'Yes' });
    fireEvent.click(yesButtons[1]);

    expect(yesButtons[1]).toHaveAttribute('aria-pressed', 'true');
  });

  test('allows user to select No for encryption', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const noButtons = screen.getAllByRole('button', { name: 'No' });
    fireEvent.click(noButtons[1]);

    expect(noButtons[1]).toHaveAttribute('aria-pressed', 'true');
  });

  test('shows error when encryption is not selected on submit', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please specify if data encryption is used')).toBeInTheDocument();
  });

  test('clears encryption error when user selects an option', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please specify if data encryption is used')).toBeInTheDocument();

    const yesButtons = screen.getAllByRole('button', { name: 'Yes' });
    fireEvent.click(yesButtons[1]);

    expect(screen.queryByText('Please specify if data encryption is used')).not.toBeInTheDocument();
  });

  test('allows user to select Yes for endpoint protection', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const yesButtons = screen.getAllByRole('button', { name: 'Yes' });
    fireEvent.click(yesButtons[2]);

    expect(yesButtons[2]).toHaveAttribute('aria-pressed', 'true');
  });

  test('allows user to select No for endpoint protection', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const noButtons = screen.getAllByRole('button', { name: 'No' });
    fireEvent.click(noButtons[2]);

    expect(noButtons[2]).toHaveAttribute('aria-pressed', 'true');
  });

  test('shows error when endpoint protection is not selected on submit', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please specify if endpoint protection is in place')).toBeInTheDocument();
  });

  test('clears endpoint error when user selects an option', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please specify if endpoint protection is in place')).toBeInTheDocument();

    const yesButtons = screen.getAllByRole('button', { name: 'Yes' });
    fireEvent.click(yesButtons[2]);

    expect(screen.queryByText('Please specify if endpoint protection is in place')).not.toBeInTheDocument();
  });

  test('allows user to select Yes for training', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const yesButtons = screen.getAllByRole('button', { name: 'Yes' });
    fireEvent.click(yesButtons[3]);

    expect(yesButtons[3]).toHaveAttribute('aria-pressed', 'true');
  });

  test('allows user to select No for training', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const noButtons = screen.getAllByRole('button', { name: 'No' });
    fireEvent.click(noButtons[3]);

    expect(noButtons[3]).toHaveAttribute('aria-pressed', 'true');
  });

  test('shows error when training is not selected on submit', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please specify if cybersecurity training is conducted')).toBeInTheDocument();
  });

  test('clears training error when user selects an option', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please specify if cybersecurity training is conducted')).toBeInTheDocument();

    const yesButtons = screen.getAllByRole('button', { name: 'Yes' });
    fireEvent.click(yesButtons[3]);

    expect(screen.queryByText('Please specify if cybersecurity training is conducted')).not.toBeInTheDocument();
  });

  test('does not call onNext when form has validation errors', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(mockOnNext).not.toHaveBeenCalled();
  });

  test('calls onNext with form data when all fields are valid (all Yes)', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const nistCheckbox = screen.getByLabelText('NIST Framework');
    fireEvent.click(nistCheckbox);

    const yesButtons = screen.getAllByRole('button', { name: 'Yes' });
    fireEvent.click(yesButtons[0]); // MFA
    fireEvent.click(yesButtons[1]); // Encryption
    fireEvent.click(yesButtons[2]); // Endpoint
    fireEvent.click(yesButtons[3]); // Training

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(mockOnNext).toHaveBeenCalledWith(
      expect.objectContaining({
        mfa: 'yes',
        encryption: 'yes',
        endpoint: 'yes',
        training: 'yes',
      })
    );
  });

  test('calls onNext with form data when all fields are valid (all No)', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const noneCheckbox = screen.getByLabelText('None Implemented');
    fireEvent.click(noneCheckbox);

    const noButtons = screen.getAllByRole('button', { name: 'No' });
    fireEvent.click(noButtons[0]); // MFA
    fireEvent.click(noButtons[1]); // Encryption
    fireEvent.click(noButtons[2]); // Endpoint
    fireEvent.click(noButtons[3]); // Training

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(mockOnNext).toHaveBeenCalledWith(
      expect.objectContaining({
        mfa: 'no',
        encryption: 'no',
        endpoint: 'no',
        training: 'no',
      })
    );
  });

  test('calls onNext with multiple frameworks selected', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const nistCheckbox = screen.getByLabelText('NIST Framework');
    const soc2Checkbox = screen.getByLabelText('SOC 2');
    const iso27001Checkbox = screen.getByLabelText('ISO 27001');

    fireEvent.click(nistCheckbox);
    fireEvent.click(soc2Checkbox);
    fireEvent.click(iso27001Checkbox);

    const yesButtons = screen.getAllByRole('button', { name: 'Yes' });
    fireEvent.click(yesButtons[0]);
    fireEvent.click(yesButtons[1]);
    fireEvent.click(yesButtons[2]);
    fireEvent.click(yesButtons[3]);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(mockOnNext).toHaveBeenCalledWith(
      expect.objectContaining({
        frameworks: expect.objectContaining({
          'NIST Framework': true,
          'SOC 2': true,
          'ISO 27001': true,
        }),
      })
    );
  });

  test('calls onBack when Back button is clicked', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const backButton = screen.getByRole('button', { name: /Back/i });
    fireEvent.click(backButton);

    expect(mockOnBack).toHaveBeenCalledTimes(1);
  });

  test('has proper labels for all form fields', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    expect(screen.getByText('Cybersecurity Frameworks Followed')).toBeInTheDocument();
    expect(screen.getByText('MFA (Multi-Factor Authentication) Used?')).toBeInTheDocument();
    expect(screen.getByText('Data Encryption Used?')).toBeInTheDocument();
    expect(screen.getByText('Endpoint Protection in Place?')).toBeInTheDocument();
    expect(screen.getByText('Cybersecurity Awareness Training Conducted?')).toBeInTheDocument();
  });

  test('displays shield icon in form header', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    expect(screen.getByTestId('shield-icon')).toBeInTheDocument();
  });

  test('allows switching between Yes and No for MFA', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const yesButtons = screen.getAllByRole('button', { name: 'Yes' });
    const noButtons = screen.getAllByRole('button', { name: 'No' });

    fireEvent.click(yesButtons[0]);
    expect(yesButtons[0]).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(noButtons[0]);
    expect(noButtons[0]).toHaveAttribute('aria-pressed', 'true');
    expect(yesButtons[0]).toHaveAttribute('aria-pressed', 'false');
  });

  test('allows switching between Yes and No for encryption', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const yesButtons = screen.getAllByRole('button', { name: 'Yes' });
    const noButtons = screen.getAllByRole('button', { name: 'No' });

    fireEvent.click(yesButtons[1]);
    expect(yesButtons[1]).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(noButtons[1]);
    expect(noButtons[1]).toHaveAttribute('aria-pressed', 'true');
    expect(yesButtons[1]).toHaveAttribute('aria-pressed', 'false');
  });

  test('allows switching between Yes and No for endpoint protection', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const yesButtons = screen.getAllByRole('button', { name: 'Yes' });
    const noButtons = screen.getAllByRole('button', { name: 'No' });

    fireEvent.click(yesButtons[2]);
    expect(yesButtons[2]).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(noButtons[2]);
    expect(noButtons[2]).toHaveAttribute('aria-pressed', 'true');
    expect(yesButtons[2]).toHaveAttribute('aria-pressed', 'false');
  });

  test('allows switching between Yes and No for training', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const yesButtons = screen.getAllByRole('button', { name: 'Yes' });
    const noButtons = screen.getAllByRole('button', { name: 'No' });

    fireEvent.click(yesButtons[3]);
    expect(yesButtons[3]).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(noButtons[3]);
    expect(noButtons[3]).toHaveAttribute('aria-pressed', 'true');
    expect(yesButtons[3]).toHaveAttribute('aria-pressed', 'false');
  });

  test('shows all validation errors when submitting empty form', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please select at least one cybersecurity framework')).toBeInTheDocument();
    expect(screen.getByText('Please specify if MFA is used')).toBeInTheDocument();
    expect(screen.getByText('Please specify if data encryption is used')).toBeInTheDocument();
    expect(screen.getByText('Please specify if endpoint protection is in place')).toBeInTheDocument();
    expect(screen.getByText('Please specify if cybersecurity training is conducted')).toBeInTheDocument();
  });
});
