import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import RiskFactors from './RiskFactors';
import { MemoryRouter } from 'react-router-dom';

jest.mock('../../components/HeadersBar', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: () => React.createElement('div', { 'data-testid': 'header-bar' }, 'HeaderBar'),
  };
});

jest.mock('../../components/StepBar', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: ({ active, progressLabel }: any) => React.createElement(
      'div',
      { 'data-testid': 'step-bar' },
      React.createElement('div', null, `Active: ${active}`),
      React.createElement('div', null, `Progress: ${progressLabel}`)
    ),
  };
});

jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

describe('RiskFactors', () => {
  it('renders the component with all form fields', () => {
    render(<MemoryRouter><RiskFactors /></MemoryRouter>);
    expect(screen.getByText('Risk Factors')).toBeInTheDocument();
    expect(screen.getByText('Are there any teen drivers in your home?')).toBeInTheDocument();
    expect(screen.getByText('Any pets that could be considered high risk?')).toBeInTheDocument();
    expect(screen.getByText('Have you had any liability claims in the last 5 years?')).toBeInTheDocument();
  });

  it('renders HeaderBar and StepBar', () => {
    render(<MemoryRouter><RiskFactors /></MemoryRouter>);
    expect(screen.getByTestId('header-bar')).toBeInTheDocument();
    expect(screen.getByTestId('step-bar')).toBeInTheDocument();
    expect(screen.getByText('Active: 3')).toBeInTheDocument();
  });

  it('renders Risk Profile section', () => {
    render(<MemoryRouter><RiskFactors /></MemoryRouter>);
    expect(screen.getByText('Your Risk Profile')).toBeInTheDocument();
    expect(screen.getByText(/Teen Drivers:/)).toBeInTheDocument();
    expect(screen.getByText(/Pets:/)).toBeInTheDocument();
    expect(screen.getByText(/Claims History:/)).toBeInTheDocument();
  });

  it('shows "Not specified" for all risk factors initially', () => {
    render(<MemoryRouter><RiskFactors /></MemoryRouter>);
    const notSpecified = screen.getAllByText('Not specified');
    expect(notSpecified).toHaveLength(3);
  });

  it('selects teen drivers Yes option', () => {
    render(<MemoryRouter><RiskFactors /></MemoryRouter>);
    const yesRadio = screen.getAllByRole('radio', { name: /Yes/i })[0];
    fireEvent.click(yesRadio);
    expect(yesRadio).toBeChecked();
  });

  it('selects teen drivers No option', () => {
    render(<MemoryRouter><RiskFactors /></MemoryRouter>);
    const noRadio = screen.getAllByRole('radio', { name: /No/i })[0];
    fireEvent.click(noRadio);
    expect(noRadio).toBeChecked();
  });

  it('selects high-risk pets Yes option', () => {
    render(<MemoryRouter><RiskFactors /></MemoryRouter>);
    const yesRadio = screen.getAllByRole('radio', { name: /Yes/i })[1];
    fireEvent.click(yesRadio);
    expect(yesRadio).toBeChecked();
  });

  it('selects high-risk pets No option', () => {
    render(<MemoryRouter><RiskFactors /></MemoryRouter>);
    const noRadio = screen.getAllByRole('radio', { name: /No/i })[1];
    fireEvent.click(noRadio);
    expect(noRadio).toBeChecked();
  });

  it('selects past claims Yes option', () => {
    render(<MemoryRouter><RiskFactors /></MemoryRouter>);
    const yesRadio = screen.getAllByRole('radio', { name: /Yes/i })[2];
    fireEvent.click(yesRadio);
    expect(yesRadio).toBeChecked();
  });

  it('selects past claims No option', () => {
    render(<MemoryRouter><RiskFactors /></MemoryRouter>);
    const noRadio = screen.getAllByRole('radio', { name: /No/i })[2];
    fireEvent.click(noRadio);
    expect(noRadio).toBeChecked();
  });

  it('shows validation errors when submitting empty form', () => {
    render(<MemoryRouter><RiskFactors /></MemoryRouter>);
    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please select whether there are teen drivers in your home')).toBeInTheDocument();
    expect(screen.getByText('Please select whether you have high-risk pets')).toBeInTheDocument();
    expect(screen.getByText('Please select whether you have had liability claims')).toBeInTheDocument();
  });

  it('clears error when teen drivers field is selected', () => {
    render(<MemoryRouter><RiskFactors /></MemoryRouter>);
    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please select whether there are teen drivers in your home')).toBeInTheDocument();

    const yesRadio = screen.getAllByRole('radio', { name: /Yes/i })[0];
    fireEvent.click(yesRadio);

    expect(screen.queryByText('Please select whether there are teen drivers in your home')).not.toBeInTheDocument();
  });

  it('clears error when pets field is selected', () => {
    render(<MemoryRouter><RiskFactors /></MemoryRouter>);
    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please select whether you have high-risk pets')).toBeInTheDocument();

    const noRadio = screen.getAllByRole('radio', { name: /No/i })[1];
    fireEvent.click(noRadio);

    expect(screen.queryByText('Please select whether you have high-risk pets')).not.toBeInTheDocument();
  });

  it('clears error when claims field is selected', () => {
    render(<MemoryRouter><RiskFactors /></MemoryRouter>);
    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please select whether you have had liability claims')).toBeInTheDocument();

    const yesRadio = screen.getAllByRole('radio', { name: /Yes/i })[2];
    fireEvent.click(yesRadio);

    expect(screen.queryByText('Please select whether you have had liability claims')).not.toBeInTheDocument();
  });

  it('calls onNext with form data when all fields are filled', () => {
    const onNext = jest.fn();
    render(<MemoryRouter><RiskFactors onNext={onNext} /></MemoryRouter>);

    fireEvent.click(screen.getAllByRole('radio', { name: /Yes/i })[0]);
    fireEvent.click(screen.getAllByRole('radio', { name: /No/i })[1]);
    fireEvent.click(screen.getAllByRole('radio', { name: /Yes/i })[2]);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(onNext).toHaveBeenCalledWith({
      teenDrivers: 'Yes',
      highRiskPets: 'No',
      pastClaims: 'Yes'
    });
  });

  it('does not call onNext when form is invalid', () => {
    const onNext = jest.fn();
    render(<MemoryRouter><RiskFactors onNext={onNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(onNext).not.toHaveBeenCalled();
  });

  it('calls onBack when back button is clicked', () => {
    const onBack = jest.fn();
    render(<MemoryRouter><RiskFactors onBack={onBack} /></MemoryRouter>);

    const backButton = screen.getByRole('button', { name: /Back/i });
    fireEvent.click(backButton);

    expect(onBack).toHaveBeenCalled();
  });

  it('updates risk profile to show "Higher Risk" for Yes selections', () => {
    render(<MemoryRouter><RiskFactors /></MemoryRouter>);

    fireEvent.click(screen.getAllByRole('radio', { name: /Yes/i })[0]);
    fireEvent.click(screen.getAllByRole('radio', { name: /Yes/i })[1]);
    fireEvent.click(screen.getAllByRole('radio', { name: /Yes/i })[2]);

    const higherRisk = screen.getAllByText('Higher Risk');
    expect(higherRisk).toHaveLength(3);
  });

  it('updates risk profile to show "Lower Risk" for No selections', () => {
    render(<MemoryRouter><RiskFactors /></MemoryRouter>);

    fireEvent.click(screen.getAllByRole('radio', { name: /No/i })[0]);
    fireEvent.click(screen.getAllByRole('radio', { name: /No/i })[1]);
    fireEvent.click(screen.getAllByRole('radio', { name: /No/i })[2]);

    const lowerRisk = screen.getAllByText('Lower Risk');
    expect(lowerRisk).toHaveLength(3);
  });

  it('updates risk profile dynamically when changing selections', () => {
    render(<MemoryRouter><RiskFactors /></MemoryRouter>);

    fireEvent.click(screen.getAllByRole('radio', { name: /Yes/i })[0]);
    expect(screen.getAllByText('Higher Risk')).toHaveLength(1);

    fireEvent.click(screen.getAllByRole('radio', { name: /No/i })[0]);
    expect(screen.getAllByText('Lower Risk')).toHaveLength(1);
  });

  it('allows switching between Yes and No for teen drivers', () => {
    render(<MemoryRouter><RiskFactors /></MemoryRouter>);

    const yesRadio = screen.getAllByRole('radio', { name: /Yes/i })[0];
    const noRadio = screen.getAllByRole('radio', { name: /No/i })[0];

    fireEvent.click(yesRadio);
    expect(yesRadio).toBeChecked();
    expect(noRadio).not.toBeChecked();

    fireEvent.click(noRadio);
    expect(noRadio).toBeChecked();
    expect(yesRadio).not.toBeChecked();
  });

  it('allows switching between Yes and No for pets', () => {
    render(<MemoryRouter><RiskFactors /></MemoryRouter>);

    const yesRadio = screen.getAllByRole('radio', { name: /Yes/i })[1];
    const noRadio = screen.getAllByRole('radio', { name: /No/i })[1];

    fireEvent.click(yesRadio);
    expect(yesRadio).toBeChecked();

    fireEvent.click(noRadio);
    expect(noRadio).toBeChecked();
    expect(yesRadio).not.toBeChecked();
  });

  it('allows switching between Yes and No for claims', () => {
    render(<MemoryRouter><RiskFactors /></MemoryRouter>);

    const yesRadio = screen.getAllByRole('radio', { name: /Yes/i })[2];
    const noRadio = screen.getAllByRole('radio', { name: /No/i })[2];

    fireEvent.click(yesRadio);
    expect(yesRadio).toBeChecked();

    fireEvent.click(noRadio);
    expect(noRadio).toBeChecked();
    expect(yesRadio).not.toBeChecked();
  });

  it('renders all radio button labels correctly', () => {
    render(<MemoryRouter><RiskFactors /></MemoryRouter>);
    expect(screen.getByText('Teen drivers (under 20)')).toBeInTheDocument();
    expect(screen.getByText('No teen drivers')).toBeInTheDocument();
    expect(screen.getByText('Certain dog breeds, exotic animals')).toBeInTheDocument();
    expect(screen.getByText('No high-risk pets')).toBeInTheDocument();
    expect(screen.getByText('Previous liability claims')).toBeInTheDocument();
    expect(screen.getByText('Clean claims history')).toBeInTheDocument();
  });

  it('does not call onNext or onBack if not provided', () => {
    render(<MemoryRouter><RiskFactors /></MemoryRouter>);

    fireEvent.click(screen.getAllByRole('radio', { name: /Yes/i })[0]);
    fireEvent.click(screen.getAllByRole('radio', { name: /No/i })[1]);
    fireEvent.click(screen.getAllByRole('radio', { name: /Yes/i })[2]);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    const backButton = screen.getByRole('button', { name: /Back/i });

    expect(() => fireEvent.click(submitButton)).not.toThrow();
    expect(() => fireEvent.click(backButton)).not.toThrow();
  });

  it('handles form submission with preventDefault', () => {
    const onNext = jest.fn();
    render(<MemoryRouter><RiskFactors onNext={onNext} /></MemoryRouter>);

    fireEvent.click(screen.getAllByRole('radio', { name: /Yes/i })[0]);
    fireEvent.click(screen.getAllByRole('radio', { name: /No/i })[1]);
    fireEvent.click(screen.getAllByRole('radio', { name: /Yes/i })[2]);

    const form = screen.getByRole('button', { name: /Save & Continue/i }).closest('form');
    const submitEvent = new Event('submit', { bubbles: true, cancelable: true });
    const preventDefaultSpy = jest.spyOn(submitEvent, 'preventDefault');

    form?.dispatchEvent(submitEvent);

    expect(preventDefaultSpy).toHaveBeenCalled();
  });

  it('shows all three error messages simultaneously when form is empty', () => {
    render(<MemoryRouter><RiskFactors /></MemoryRouter>);
    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    const errorMessages = screen.getAllByText(/Please select/);
    expect(errorMessages).toHaveLength(3);
  });

  it('validates only remaining fields after partial completion', () => {
    render(<MemoryRouter><RiskFactors /></MemoryRouter>);

    fireEvent.click(screen.getAllByRole('radio', { name: /Yes/i })[0]);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.queryByText('Please select whether there are teen drivers in your home')).not.toBeInTheDocument();
    expect(screen.getByText('Please select whether you have high-risk pets')).toBeInTheDocument();
    expect(screen.getByText('Please select whether you have had liability claims')).toBeInTheDocument();
  });
});
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
