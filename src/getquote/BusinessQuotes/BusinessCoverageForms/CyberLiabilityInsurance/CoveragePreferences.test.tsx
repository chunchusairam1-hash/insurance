import React from 'react';
import { render, screen, fireEvent, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import CoveragePreferences from './CoveragePreferences';
import { MemoryRouter } from 'react-router-dom';

// Mock lucide-react
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}-icon`, ...props });
  }
}));

describe('CoveragePreferences', () => {
  const mockOnBack = jest.fn();
  const mockOnContinue = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  const renderComponent = (initial = { /* Empty block */ }) => {
    return render(<MemoryRouter>
      <CoveragePreferences onBack={mockOnBack}
        onContinue={mockOnContinue}
        initial={initial} /></MemoryRouter>);
  };

  test('renders all form fields', () => {
    renderComponent();

    expect(screen.getByText('Coverage Preferences')).toBeInTheDocument();
    expect(screen.getByText('Prior Cyber Insurance Coverage?')).toBeInTheDocument();
    expect(screen.getByLabelText('Previous Insurer')).toBeInTheDocument();
    expect(screen.getByLabelText('Current Policy Expiration Date')).toBeInTheDocument();
    expect(screen.getByText('Any Prior Cyber Incidents or Breaches?')).toBeInTheDocument();
    expect(screen.getByLabelText('Description of Past Incidents')).toBeInTheDocument();
    expect(screen.getByLabelText('Desired Coverage Start Date')).toBeInTheDocument();
    expect(screen.getByLabelText('Desired Coverage Limit')).toBeInTheDocument();
    expect(screen.getByLabelText('Desired Deductible')).toBeInTheDocument();
    expect(screen.getByLabelText('Regulatory or Compliance Requirements')).toBeInTheDocument();
    expect(screen.getByLabelText('Third-Party Vendors with Data Access')).toBeInTheDocument();
    expect(screen.getByText('Business Continuity or Incident Response Plan?')).toBeInTheDocument();
    expect(screen.getByLabelText('Special Requirements or Notes')).toBeInTheDocument();
  });

  test('handles segmented yes/no changes', () => {
    renderComponent();

    // Find Prior incidents section
    const group = screen.getByRole('group', { name: /Any Prior Cyber Incidents or Breaches\?/i });

    const noRadio = within(group).getByRole('radio', { name: /no/i });
    fireEvent.click(noRadio);
    expect(noRadio).toBeChecked();

    const yesRadio = within(group).getByRole('radio', { name: /yes/i });
    fireEvent.click(yesRadio);
    expect(yesRadio).toBeChecked();
  });

  test('updates text fields', () => {
    renderComponent();

    const insurerInput = screen.getByLabelText('Previous Insurer');
    fireEvent.change(insurerInput, { target: { value: 'Global Insurance' } });
    expect(insurerInput).toHaveValue('Global Insurance');

    const descTextarea = screen.getByLabelText('Description of Past Incidents');
    fireEvent.change(descTextarea, { target: { value: 'Small data leak in 2022' } });
    expect(descTextarea).toHaveValue('Small data leak in 2022');
  });

  test('updates select fields', () => {
    renderComponent();

    const limitSelect = screen.getByLabelText('Desired Coverage Limit');
    fireEvent.change(limitSelect, { target: { value: '$3,000,000' } });
    expect(limitSelect).toHaveValue('$3,000,000');

    const deductibleSelect = screen.getByLabelText('Desired Deductible');
    fireEvent.change(deductibleSelect, { target: { value: '$2,500' } });
    expect(deductibleSelect).toHaveValue('$2,500');
  });

  test('calls onContinue with form data', () => {
    renderComponent();

    fireEvent.change(screen.getByLabelText('Previous Insurer'), { target: { value: 'Test Insurer' } });

    fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));

    expect(mockOnContinue).toHaveBeenCalledWith(expect.objectContaining({
      previousInsurer: 'Test Insurer',
      priorCoverage: 'yes', // default
    }));
  });

  test('calls onBack when back button is clicked', () => {
    renderComponent();
    fireEvent.click(screen.getByRole('button', { name: /Back/i }));
    expect(mockOnBack).toHaveBeenCalled();
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
