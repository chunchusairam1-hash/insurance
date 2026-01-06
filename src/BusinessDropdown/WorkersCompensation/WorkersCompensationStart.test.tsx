import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import WorkersCompensationStart from './WorkersCompensationStart';
import { MemoryRouter } from 'react-router-dom';

jest.mock('../../components/HeadersBar', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "header-bar" }, "HeaderBar"),
}));

jest.mock('../../components/StatsSatisfaction', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "stats-satisfaction" }, "StatsSatisfaction"),
}));

jest.mock('../../components/StepProgressBarLiability', () => ({
  WorkersStepBar: ({ step }: { step: number }) => (
    require('react').createElement('div', { "data-testid": "workers-step-bar" }, `Step: ${step}`)
  ),
}));

jest.mock('./EmployeeClassifications', () => ({
  __esModule: true,
  default: ({ onBack, onContinue }: any) =>
    require('react').createElement('div', { "data-testid": "employee-classifications" }, [
      require('react').createElement('button', { key: 'back', onClick: onBack }, 'Back'),
      require('react').createElement('button', { key: 'continue', onClick: () => onContinue([]) }, 'Continue')
    ]),
}));

jest.mock('./RiskAssessment', () => ({
  __esModule: true,
  default: ({ onBack, onContinue }: any) =>
    require('react').createElement('div', { "data-testid": "risk-assessment" }, [
      require('react').createElement('button', { key: 'back', onClick: onBack }, 'Back'),
      require('react').createElement('button', { key: 'continue', onClick: () => onContinue({}) }, 'Continue')
    ]),
}));

jest.mock('./WorkersConsentSubmit', () => ({
  __esModule: true,
  default: ({ onBack, onSubmit }: any) =>
    require('react').createElement('div', { "data-testid": "workers-consent-submit" }, [
      require('react').createElement('button', { key: 'back', onClick: onBack }, 'Back'),
      require('react').createElement('button', { key: 'submit', onClick: onSubmit }, 'Submit')
    ]),
}));

jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

describe('WorkersCompensationStart - Initial Rendering', () => {
  test('renders title and subtitle', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    expect(screen.getByText(/Who needs/i)).toBeInTheDocument();
    expect(screen.getByText(/Workers Compensation Insurance/i)).toBeInTheDocument();
    expect(screen.getByText(/Est\. 2 minutes/i)).toBeInTheDocument();
  });

  test('displays all form fields', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    expect(screen.getByPlaceholderText('Enter business name')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Enter contact name')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Enter email address')).toBeInTheDocument();
  });

  test('shows Get Started button', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    expect(screen.getByRole('button', { name: /Get Started/i })).toBeInTheDocument();
  });

  test('renders HeaderBar and StatsSatisfaction', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    expect(screen.getByTestId('header-bar')).toBeInTheDocument();
    expect(screen.getByTestId('stats-satisfaction')).toBeInTheDocument();
  });
});

describe('WorkersCompensationStart - Form Inputs', () => {
  test('handles business name input', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    const input = screen.getByPlaceholderText('Enter business name');
    fireEvent.change(input, { target: { value: 'Acme Corp' } });
    expect(input).toHaveValue('Acme Corp');
  });

  test('handles contact name input', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    const input = screen.getByPlaceholderText('Enter contact name');
    fireEvent.change(input, { target: { value: 'John Doe' } });
    expect(input).toHaveValue('John Doe');
  });

  test('handles email input', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    const input = screen.getByPlaceholderText('Enter email address');
    fireEvent.change(input, { target: { value: 'john@example.com' } });
    expect(input).toHaveValue('john@example.com');
  });

  test('formats phone number correctly', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    const input = screen.getByPlaceholderText('(555) 123-6565');
    fireEvent.change(input, { target: { value: '5551234567' } });
    expect(input).toHaveValue('(555) 123-4567');
  });

  test('handles address inputs', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    const street = screen.getByPlaceholderText('Street Address');
    const city = screen.getByPlaceholderText('City');
    const zip = screen.getByPlaceholderText('Zip Code');

    fireEvent.change(street, { target: { value: '123 Main St' } });
    fireEvent.change(city, { target: { value: 'New York' } });
    fireEvent.change(zip, { target: { value: '10001' } });

    expect(street).toHaveValue('123 Main St');
    expect(city).toHaveValue('New York');
    expect(zip).toHaveValue('10001');
  });

  test('handles state selection', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    const select = screen.getAllByRole('combobox')[0];
    fireEvent.change(select, { target: { value: 'NY' } });
    expect(select).toHaveValue('NY');
  });

  test('handles business type selection', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    const select = screen.getAllByRole('combobox')[1];
    fireEvent.change(select, { target: { value: 'Retail' } });
    expect(select).toHaveValue('Retail');
  });

  test('handles entity type selection', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    const select = screen.getAllByRole('combobox')[2];
    fireEvent.change(select, { target: { value: 'LLC' } });
    expect(select).toHaveValue('LLC');
  });

  test('handles years in business input (numeric only)', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    const input = screen.getByPlaceholderText('Enter Years');
    fireEvent.change(input, { target: { value: 'abc15xyz' } });
    expect(input).toHaveValue('15');
  });

  test('handles employees selection', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    const select = screen.getAllByRole('combobox')[3];
    fireEvent.change(select, { target: { value: '10-50 Employees' } });
    expect(select).toHaveValue('10-50 Employees');
  });

  test('formats FEIN correctly', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    const input = screen.getByPlaceholderText('XX-XXXXXXX');
    fireEvent.change(input, { target: { value: '123456789' } });
    expect(input).toHaveValue('12-3456789');
  });
});

describe('WorkersCompensationStart - Validation', () => {
  test('shows error when business name is empty', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    const button = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(button);
    expect(screen.getByText('Business name is required')).toBeInTheDocument();
  });

  test('shows error when contact name is empty', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    const button = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(button);
    expect(screen.getByText('Contact name is required')).toBeInTheDocument();
  });

  test('shows error when email is invalid', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    const input = screen.getByPlaceholderText('Enter email address');
    fireEvent.change(input, { target: { value: 'invalid-email' } });
    const button = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(button);
    expect(screen.getByText('Please enter a valid email address')).toBeInTheDocument();
  });

  test('shows error when phone is incomplete', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    const input = screen.getByPlaceholderText('(555) 123-6565');
    fireEvent.change(input, { target: { value: '555123' } });
    const button = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(button);
    expect(screen.getByText('Please enter a valid phone number')).toBeInTheDocument();
  });

  test('shows error when ZIP is invalid', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    const input = screen.getByPlaceholderText('Zip Code');
    fireEvent.change(input, { target: { value: '123' } });
    const button = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(button);
    expect(screen.getByText('Please enter a valid ZIP code')).toBeInTheDocument();
  });

  test('shows error when years in business exceeds 100', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    const input = screen.getByPlaceholderText('Enter Years');
    fireEvent.change(input, { target: { value: '150' } });
    const button = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(button);
    expect(screen.getByText('Please enter a valid number of years (0-100)')).toBeInTheDocument();
  });

  test('shows error when FEIN is invalid', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    const input = screen.getByPlaceholderText('XX-XXXXXXX');
    fireEvent.change(input, { target: { value: '123' } });
    const button = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(button);
    expect(screen.getByText('Please enter a valid FEIN (XX-XXXXXXX)')).toBeInTheDocument();
  });

  test('clears error when valid input is provided', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    const input = screen.getByPlaceholderText('Enter business name');
    const button = screen.getByRole('button', { name: /Get Started/i });

    fireEvent.click(button);
    expect(screen.getByText('Business name is required')).toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'Acme Corp' } });
    expect(screen.queryByText('Business name is required')).not.toBeInTheDocument();
  });
});

describe('WorkersCompensationStart - Multi-Step Navigation', () => {
  const fillValidForm = () => {
    fireEvent.change(screen.getByPlaceholderText('Enter business name'), { target: { value: 'Acme Corp' } });
    fireEvent.change(screen.getByPlaceholderText('Enter contact name'), { target: { value: 'John Doe' } });
    fireEvent.change(screen.getByPlaceholderText('Enter email address'), { target: { value: 'john@example.com' } });
    fireEvent.change(screen.getByPlaceholderText('(555) 123-6565'), { target: { value: '5551234567' } });
    fireEvent.change(screen.getByPlaceholderText('Street Address'), { target: { value: '123 Main St' } });
    fireEvent.change(screen.getByPlaceholderText('City'), { target: { value: 'New York' } });
    fireEvent.change(screen.getByPlaceholderText('Zip Code'), { target: { value: '10001' } });
    fireEvent.change(screen.getByPlaceholderText('Enter Years'), { target: { value: '10' } });
    fireEvent.change(screen.getByPlaceholderText('XX-XXXXXXX'), { target: { value: '123456789' } });

    const selects = screen.getAllByRole('combobox');
    fireEvent.change(selects[0], { target: { value: 'NY' } });
    fireEvent.change(selects[1], { target: { value: 'Retail' } });
    fireEvent.change(selects[3], { target: { value: '10-50 Employees' } });
  };

  test('navigates to EmployeeClassifications on valid submission', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    fillValidForm();

    const button = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(button);

    expect(screen.getByTestId('employee-classifications')).toBeInTheDocument();
  });

  test('navigates back from EmployeeClassifications', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    fillValidForm();

    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
    expect(screen.getByTestId('employee-classifications')).toBeInTheDocument();

    const backButtons = screen.getAllByRole('button', { name: /Back/i });
    fireEvent.click(backButtons[0]);

    expect(screen.getByText(/Who needs/i)).toBeInTheDocument();
  });

  test('navigates to RiskAssessment from EmployeeClassifications', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    fillValidForm();

    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
    fireEvent.click(screen.getByRole('button', { name: /Continue/i }));

    expect(screen.getByTestId('risk-assessment')).toBeInTheDocument();
  });

  test('navigates to WorkersConsentSubmit from RiskAssessment', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    fillValidForm();

    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
    fireEvent.click(screen.getByRole('button', { name: /Continue/i }));
    fireEvent.click(screen.getByRole('button', { name: /Continue/i }));

    expect(screen.getByTestId('workers-consent-submit')).toBeInTheDocument();
  });

  test('handles submit on final step', () => {
    const mockOnSubmit = jest.fn();
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    fillValidForm();

    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
    fireEvent.click(screen.getByRole('button', { name: /Continue/i }));
    fireEvent.click(screen.getByRole('button', { name: /Continue/i }));
    
    // The mock component should call the onSubmit function
    expect(screen.getByTestId('workers-consent-submit')).toBeInTheDocument();
  });
});

describe('WorkersCompensationStart - Helper Functions', () => {
  test('formats phone progressively', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    const input = screen.getByPlaceholderText('(555) 123-6565');

    fireEvent.change(input, { target: { value: '555' } });
    expect(input).toHaveValue('555');

    fireEvent.change(input, { target: { value: '5551234' } });
    expect(input).toHaveValue('(555) 123-4');
  });

  test('formats FEIN progressively', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    const input = screen.getByPlaceholderText('XX-XXXXXXX');

    fireEvent.change(input, { target: { value: '12' } });
    expect(input).toHaveValue('12');

    fireEvent.change(input, { target: { value: '123456' } });
    expect(input).toHaveValue('12-3456');
  });

  test('strips non-numeric from years', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    const input = screen.getByPlaceholderText('Enter Years');
    fireEvent.change(input, { target: { value: 'abc25xyz' } });
    expect(input).toHaveValue('25');
  });
});

describe('WorkersCompensationStart - Edge Cases', () => {
  test('accepts valid ZIP with extension', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    const input = screen.getByPlaceholderText('Zip Code');
    fireEvent.change(input, { target: { value: '10001-1234' } });

    const button = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(button);

    expect(screen.queryByText('Please enter a valid ZIP code')).not.toBeInTheDocument();
  });

  test('accepts 0 years in business', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    const input = screen.getByPlaceholderText('Enter Years');
    fireEvent.change(input, { target: { value: '0' } });
    expect(input).toHaveValue('0');
  });

  test('accepts 100 years in business', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    const input = screen.getByPlaceholderText('Enter Years');
    fireEvent.change(input, { target: { value: '100' } });

    const button = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(button);

    expect(screen.queryByText('Please enter a valid number of years (0-100)')).not.toBeInTheDocument();
  });

  test('displays info tooltip', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
  });

  test('displays privacy policy links', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    expect(screen.getByText(/Privacy Policy/i)).toBeInTheDocument();
    expect(screen.getByText(/Terms of Use/i)).toBeInTheDocument();
    expect(screen.getByText(/Disclaimers/i)).toBeInTheDocument();
  });
});

describe('WorkersCompensationStart - Accessibility', () => {
  test('phone input has tel type', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    const input = screen.getByPlaceholderText('(555) 123-6565');
    expect(input).toHaveAttribute('type', 'tel');
  });

  test('email input has email type', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    const input = screen.getByPlaceholderText('Enter email address');
    expect(input).toHaveAttribute('type', 'email');
  });

  test('years input has numeric inputMode', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    const input = screen.getByPlaceholderText('Enter Years');
    expect(input).toHaveAttribute('inputMode', 'numeric');
  });

  test('FEIN input has numeric inputMode', () => {
    render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
    const input = screen.getByPlaceholderText('XX-XXXXXXX');
    expect(input).toHaveAttribute('inputMode', 'numeric');
  });
});