import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import FinalStepConsent from './FinalStepConditions';
import { MemoryRouter } from 'react-router-dom';

// Mock lucide-react to make assertions easier and more reliable
jest.mock('lucide-react', () => {
  const React = require('react');
  return {
    Check: (props: any) => React.createElement('div', { ...props, 'data-testid': 'check-icon' }),
    ChevronDown: (props: any) => React.createElement('div', { ...props, 'data-testid': 'chevron-down-icon' }),
    FileText: (props: any) => React.createElement('div', { ...props, 'data-testid': 'file-text-icon' }),
  };
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

describe('FinalStepConsent', () => {
  // Test 1: Component renders with default props
  test('renders with default props', () => {
    render(<MemoryRouter><FinalStepConsent /></MemoryRouter>);
    expect(screen.getByText('Final Step - Consent & Submit')).toBeInTheDocument();
    expect(screen.getByText('View Electronic Consent Statement')).toBeInTheDocument();
  });

  // Test 2: Custom title prop works
  test('renders with custom title', () => {
    render(<MemoryRouter><FinalStepConsent title="Custom Title" /></MemoryRouter>);
    expect(screen.getByText('Custom Title')).toBeInTheDocument();
  });

  // Test 3: Accordion opens when defaultOpen is true
  test('opens accordion when defaultOpen is true', () => {
    render(<MemoryRouter><FinalStepConsent defaultOpen={true} /></MemoryRouter>);
    expect(screen.getByText('Hide Electronic Consent Statement')).toBeInTheDocument();
    expect(screen.getByText(/By submitting this request/)).toBeInTheDocument();
  });

  // Test 4: Accordion toggles on button click
  test('toggles accordion on button click', () => {
    render(<MemoryRouter><FinalStepConsent /></MemoryRouter>);

    const toggleButton = screen.getByRole('button', { name: /View Electronic Consent Statement/i });
    expect(screen.getByText('View Electronic Consent Statement')).toBeInTheDocument();

    fireEvent.click(toggleButton);
    expect(screen.getByText('Hide Electronic Consent Statement')).toBeInTheDocument();
    expect(screen.getByText(/By submitting this request/)).toBeInTheDocument();

    fireEvent.click(toggleButton);
    expect(screen.getByText('View Electronic Consent Statement')).toBeInTheDocument();
  });

  // Test 5: Checkboxes work in uncontrolled mode
  test('checkboxes work in uncontrolled mode', () => {
    render(<MemoryRouter><FinalStepConsent /></MemoryRouter>);

    const consentCheckbox = screen.getByLabelText('I agree to the Electronic Consent Statement');
    const hipaaCheckbox = screen.getByLabelText('HIPAA Authorization: I allow insurers to access my health info.');

    expect(consentCheckbox).not.toBeChecked();
    expect(hipaaCheckbox).not.toBeChecked();

    fireEvent.click(consentCheckbox);
    expect(consentCheckbox).toBeChecked();

    fireEvent.click(hipaaCheckbox);
    expect(hipaaCheckbox).toBeChecked();
  });

  // Test 6: Controlled mode works for consent checkbox
  test('controlled mode works for consent checkbox', () => {
    const onChangeConsent = jest.fn();
    render(<MemoryRouter><FinalStepConsent agreeConsent={false} onChangeConsent={onChangeConsent} /></MemoryRouter>);

    const consentCheckbox = screen.getByLabelText('I agree to the Electronic Consent Statement');
    expect(consentCheckbox).not.toBeChecked();

    fireEvent.click(consentCheckbox);
    expect(onChangeConsent).toHaveBeenCalledWith(true);
  });

  // Test 7: Controlled mode works for HIPAA checkbox
  test('controlled mode works for HIPAA checkbox', () => {
    const onChangeHipaa = jest.fn();
    render(<MemoryRouter><FinalStepConsent agreeHipaa={true} onChangeHipaa={onChangeHipaa} /></MemoryRouter>);

    const hipaaCheckbox = screen.getByLabelText('HIPAA Authorization: I allow insurers to access my health info.');
    expect(hipaaCheckbox).toBeChecked();

    fireEvent.click(hipaaCheckbox);
    expect(onChangeHipaa).toHaveBeenCalledWith(false);
  });

  // Test 8: Custom className is applied
  test('applies custom className', () => {
    const { container } = render(<MemoryRouter><FinalStepConsent className="custom-class" /></MemoryRouter>);
    expect(container.firstChild).toHaveClass('custom-class');
  });

  // Test 9: Accordion content displays all required text
  test('displays complete consent statement when opened', () => {
    render(<MemoryRouter><FinalStepConsent defaultOpen={true} /></MemoryRouter>);

    expect(screen.getByText(/By submitting this request/)).toBeInTheDocument();
    expect(screen.getByText(/You consent to receive communications/)).toBeInTheDocument();
    expect(screen.getByText(/You affirm that the information provided/)).toBeInTheDocument();
    expect(screen.getByText(/You authorize the insurance border agency/)).toBeInTheDocument();
    expect(screen.getByText(/You understand that your consent/)).toBeInTheDocument();
    expect(screen.getByText(/You acknowledge that you have the ability/)).toBeInTheDocument();
    expect(screen.getByText(/By clicking "Submit,"/)).toBeInTheDocument();
  });

  // Test 10: Mixed controlled/uncontrolled mode
  test('handles mixed controlled and uncontrolled state', () => {
    const onChangeConsent = jest.fn();
    render(<MemoryRouter><FinalStepConsent agreeConsent={true} onChangeConsent={onChangeConsent} /></MemoryRouter>);

    const consentCheckbox = screen.getByLabelText('I agree to the Electronic Consent Statement');
    const hipaaCheckbox = screen.getByLabelText('HIPAA Authorization: I allow insurers to access my health info.');

    expect(consentCheckbox).toBeChecked();
    expect(hipaaCheckbox).not.toBeChecked();

    // Controlled checkbox
    fireEvent.click(consentCheckbox);
    expect(onChangeConsent).toHaveBeenCalledWith(false);

    // Uncontrolled checkbox
    fireEvent.click(hipaaCheckbox);
    expect(hipaaCheckbox).toBeChecked();
  });

  // Test 11: Aria attributes are correct
  test('has correct aria attributes', () => {
    render(<MemoryRouter><FinalStepConsent /></MemoryRouter>);

    const toggleButton = screen.getByRole('button', { name: /View Electronic Consent Statement/i });
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(toggleButton);
    expect(toggleButton).toHaveAttribute('aria-expanded', 'true');
  });

  // Test 12: SVG icon is present
  test('renders SVG icon', () => {
    const { container } = render(<MemoryRouter><FinalStepConsent /></MemoryRouter>);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveAttribute('viewBox', '0 0 20 21');
  });

  // Test 13: Chevron rotation works
  test('chevron rotates when accordion opens', () => {
    render(<MemoryRouter><FinalStepConsent /></MemoryRouter>);

    const chevron = screen.getByTestId('chevron-down-icon');
    expect(chevron).not.toHaveClass('rotate-180');

    const toggleButton = screen.getByRole('button', { name: /View Electronic Consent Statement/i });
    fireEvent.click(toggleButton);

    expect(chevron).toHaveClass('rotate-180');
  });

  // Test 14: FileText icon is present
  test('renders FileText icon', () => {
    render(<MemoryRouter><FinalStepConsent /></MemoryRouter>);
    expect(screen.getByTestId('file-text-icon')).toBeInTheDocument();
  });

  // Test 15: Checkbox state persistence in uncontrolled mode
  test('maintains checkbox state in uncontrolled mode', () => {
    render(<MemoryRouter><FinalStepConsent /></MemoryRouter>);

    const consentCheckbox = screen.getByLabelText('I agree to the Electronic Consent Statement');

    fireEvent.click(consentCheckbox);
    expect(consentCheckbox).toBeChecked();

    // Toggle accordion (should not affect checkbox state)
    const toggleButton = screen.getByRole('button', { name: /View Electronic Consent Statement/i });
    fireEvent.click(toggleButton);
    fireEvent.click(toggleButton);

    expect(consentCheckbox).toBeChecked();
  });
});
