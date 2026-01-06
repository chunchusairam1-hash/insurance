import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import BusinessUmbrellaStart from './BusinessUmbrellaStart';
import { MemoryRouter } from 'react-router-dom';

// Mock child components
jest.mock('../../components/HeadersBar', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "header-bar" }, "HeaderBar"),
}));

jest.mock('../../components/StatsSatisfaction', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "stats-satisfaction" }, "StatsSatisfaction"),
}));

jest.mock('../../components/StepProgressBarLiability', () => ({
  UmbrellaStepBar: ({ step }: { step: number }) => (
    require('react').createElement('div', { "data-testid": "umbrella-step-bar" }, `Step: ${step}`)
  ),
}));

jest.mock('./UmbrellaRiskAssessment', () => ({
  __esModule: true,
  default: ({ onBack, onContinue }: { onBack: () => void; onContinue: (data: Record<string, unknown>) => void }) => (
    require('react').createElement('div', { "data-testid": "umbrella-risk-assessment" }, [
      require('react').createElement('button', { key: 'back', onClick: onBack }, "Back to Business"),
      require('react').createElement('button', { key: 'continue', onClick: () => onContinue({}) }, "Continue to Claims")
    ])
  ),
}));

jest.mock('./UmbrellaClaimsHistory', () => ({
  __esModule: true,
  default: ({ onBack, onContinue }: { onBack: () => void; onContinue: (data: Record<string, unknown>) => void }) => (
    require('react').createElement('div', { "data-testid": "umbrella-claims-history" }, [
      require('react').createElement('button', { key: 'back', onClick: onBack }, "Back to Risk"),
      require('react').createElement('button', { key: 'continue', onClick: () => onContinue({}) }, "Continue to Policy")
    ])
  ),
}));

jest.mock('./PolicyDetails', () => ({
  __esModule: true,
  default: ({ onBack, onContinue }: { onBack: () => void; onContinue: (data: Record<string, unknown>) => void }) => (
    require('react').createElement('div', { "data-testid": "policy-details" }, [
      require('react').createElement('button', { key: 'back', onClick: onBack }, "Back to Claims"),
      require('react').createElement('button', { key: 'continue', onClick: () => onContinue({}) }, "Continue to Review")
    ])
  ),
}));

jest.mock('./UmbrellaReviewSubmit', () => ({
  __esModule: true,
  default: ({ onBack, onSubmit }: { onBack: () => void; onSubmit: () => void }) => (
    require('react').createElement('div', { "data-testid": "umbrella-review-submit" }, [
      require('react').createElement('button', { key: 'back', onClick: onBack }, "Back to Policy"),
      require('react').createElement('button', { key: 'submit', onClick: onSubmit }, "Submit")
    ])
  ),
}));

jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

describe('BusinessUmbrellaStart - Initial Rendering', () => {
  test('renders business information form on initial load', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    expect(screen.getByText(/Who needs/i)).toBeInTheDocument();
    expect(screen.getByText(/Business Umbrella Insurance/i)).toBeInTheDocument();
  });

  test('displays all required form fields', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const textboxes = screen.getAllByRole('textbox');
    expect(textboxes.length).toBeGreaterThan(0);
  });

  test('shows Get Started button', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    expect(screen.getByRole('button', { name: /Get Started/i })).toBeInTheDocument();
  });

  test('displays estimated time', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    expect(screen.getByText(/Est\. 2 minutes/i)).toBeInTheDocument();
  });

  test('renders HeaderBar and StatsSatisfaction components', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    expect(screen.getByTestId('header-bar')).toBeInTheDocument();
    expect(screen.getByTestId('stats-satisfaction')).toBeInTheDocument();
  });
});

describe('BusinessUmbrellaStart - Form Inputs', () => {
  test('handles business name input', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const input = screen.getAllByRole('textbox')[0];
    fireEvent.change(input, { target: { value: 'Acme Corp' } });
    expect(input).toHaveValue('Acme Corp');
  });

  test('handles contact name input', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const input = screen.getAllByRole('textbox')[1];
    fireEvent.change(input, { target: { value: 'John Doe' } });
    expect(input).toHaveValue('John Doe');
  });

  test('handles contact email input', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const input = screen.getAllByRole('textbox')[2];
    fireEvent.change(input, { target: { value: 'john@example.com' } });
    expect(input).toHaveValue('john@example.com');
  });

  test('formats phone number correctly', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const input = screen.getAllByRole('textbox')[3];
    fireEvent.change(input, { target: { value: '5551234567' } });
    expect(input).toHaveValue('(555) 123-4567');
  });

  test('handles street address input', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const input = screen.getByPlaceholderText('Street Address');
    fireEvent.change(input, { target: { value: '123 Main St' } });
    expect(input).toHaveValue('123 Main St');
  });

  test('handles city input', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const input = screen.getByPlaceholderText('City');
    fireEvent.change(input, { target: { value: 'New York' } });
    expect(input).toHaveValue('New York');
  });

  test('handles state selection', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const select = screen.getAllByRole('combobox')[0];
    fireEvent.change(select, { target: { value: 'NY' } });
    expect(select).toHaveValue('NY');
  });

  test('handles zip code input', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const input = screen.getByPlaceholderText('Zip Code');
    fireEvent.change(input, { target: { value: '10001' } });
    expect(input).toHaveValue('10001');
  });

  test('handles business type selection', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const select = screen.getAllByRole('combobox')[1];
    fireEvent.change(select, { target: { value: 'Retail' } });
    expect(select).toHaveValue('Retail');
  });

  test('handles entity type selection (optional)', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const select = screen.getAllByRole('combobox')[2];
    fireEvent.change(select, { target: { value: 'LLC' } });
    expect(select).toHaveValue('LLC');
  });

  test('handles years in operation input (numeric only)', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const input = screen.getByPlaceholderText('Enter Years');
    fireEvent.change(input, { target: { value: 'abc123' } });
    expect(input).toHaveValue('123');
  });

  test('handles number of employees selection', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const select = screen.getAllByRole('combobox')[3];
    fireEvent.change(select, { target: { value: '10-50 Employees' } });
    expect(select).toHaveValue('10-50 Employees');
  });

  test('formats annual revenue with currency formatting', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const inputs = screen.getAllByRole('textbox');
    const revenueInput = inputs[inputs.length - 3];
    fireEvent.change(revenueInput, { target: { value: '1000000' } });
    expect(revenueInput).toHaveValue('1,000,000');
  });

  test('formats annual payroll with currency formatting', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const inputs = screen.getAllByRole('textbox');
    const payrollInput = inputs[inputs.length - 2];
    fireEvent.change(payrollInput, { target: { value: '500000' } });
    expect(payrollInput).toHaveValue('500,000');
  });

  test('formats total assets with currency formatting', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const inputs = screen.getAllByRole('textbox');
    const assetsInput = inputs[inputs.length - 1];
    fireEvent.change(assetsInput, { target: { value: '2000000' } });
    expect(assetsInput).toHaveValue('2,000,000');
  });
});

describe('BusinessUmbrellaStart - Form Validation', () => {
  const fillValidForm = () => {
    const inputs = screen.getAllByRole('textbox');
    const selects = screen.getAllByRole('combobox');
    
    fireEvent.change(inputs[0], { target: { value: 'Acme Corp' } });
    fireEvent.change(inputs[1], { target: { value: 'John Doe' } });
    fireEvent.change(inputs[2], { target: { value: 'john@example.com' } });
    fireEvent.change(inputs[3], { target: { value: '5551234567' } });
    fireEvent.change(screen.getByPlaceholderText('Street Address'), { target: { value: '123 Main St' } });
    fireEvent.change(screen.getByPlaceholderText('City'), { target: { value: 'New York' } });
    fireEvent.change(selects[0], { target: { value: 'NY' } });
    fireEvent.change(screen.getByPlaceholderText('Zip Code'), { target: { value: '10001' } });
    fireEvent.change(selects[1], { target: { value: 'Retail' } });
    fireEvent.change(screen.getByPlaceholderText('Enter Years'), { target: { value: '5' } });
    fireEvent.change(selects[3], { target: { value: '10-50 Employees' } });
    fireEvent.change(inputs[inputs.length - 3], { target: { value: '1000000' } });
    fireEvent.change(inputs[inputs.length - 2], { target: { value: '500000' } });
    fireEvent.change(inputs[inputs.length - 1], { target: { value: '2000000' } });
  };

  test('enables Get Started button when form is valid', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    fillValidForm();
    const button = screen.getByRole('button', { name: /Get Started/i });
    expect(button).not.toBeDisabled();
  });

  test('proceeds to risk assessment step when form is submitted', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    fillValidForm();
    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
    expect(screen.getByTestId('umbrella-risk-assessment')).toBeInTheDocument();
  });

  test('shows step 2 in progress bar after proceeding to claims', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    fillValidForm();
    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
    fireEvent.click(screen.getByText('Continue to Claims'));
    expect(screen.getByText('Step: 2')).toBeInTheDocument();
  });

  test('can navigate back to business form from risk assessment', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    fillValidForm();
    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
    fireEvent.click(screen.getByText('Back to Business'));
    expect(screen.getByText(/Who needs/i)).toBeInTheDocument();
  });

  test('proceeds through all steps in sequence', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    fillValidForm();
    
    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
    expect(screen.getByTestId('umbrella-risk-assessment')).toBeInTheDocument();
    
    fireEvent.click(screen.getByText('Continue to Claims'));
    expect(screen.getByTestId('umbrella-claims-history')).toBeInTheDocument();
    
    fireEvent.click(screen.getByText('Continue to Policy'));
    expect(screen.getByTestId('policy-details')).toBeInTheDocument();
    
    fireEvent.click(screen.getByText('Continue to Review'));
    expect(screen.getByTestId('umbrella-review-submit')).toBeInTheDocument();
  });

  test('can navigate backwards through all steps', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    fillValidForm();
    
    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
    fireEvent.click(screen.getByText('Continue to Claims'));
    fireEvent.click(screen.getByText('Continue to Policy'));
    fireEvent.click(screen.getByText('Continue to Review'));
    
    fireEvent.click(screen.getByText('Back to Policy'));
    expect(screen.getByTestId('policy-details')).toBeInTheDocument();
    
    fireEvent.click(screen.getByText('Back to Claims'));
    expect(screen.getByTestId('umbrella-claims-history')).toBeInTheDocument();
    
    fireEvent.click(screen.getByText('Back to Risk'));
    expect(screen.getByTestId('umbrella-risk-assessment')).toBeInTheDocument();
    
    fireEvent.click(screen.getByText('Back to Business'));
    expect(screen.getByText(/Who needs/i)).toBeInTheDocument();
  });
});

describe('BusinessUmbrellaStart - Validation', () => {
  test('shows error when business name is empty', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const button = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(button);
    expect(screen.getByText('Business name is required')).toBeInTheDocument();
  });

  test('shows error when business name is too short', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const input = screen.getAllByRole('textbox')[0];
    fireEvent.change(input, { target: { value: 'A' } });
    const button = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(button);
    expect(screen.getByText('Business name must be at least 2 characters')).toBeInTheDocument();
  });

  test('shows error when contact name is empty', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const button = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(button);
    expect(screen.getByText('Contact name is required')).toBeInTheDocument();
  });

  test('shows error when email is invalid', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const input = screen.getAllByRole('textbox')[2];
    fireEvent.change(input, { target: { value: 'invalid-email' } });
    const button = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(button);
    expect(screen.getByText('Please enter a valid email address')).toBeInTheDocument();
  });

  test('shows error when phone number is incomplete', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const input = screen.getAllByRole('textbox')[3];
    fireEvent.change(input, { target: { value: '555123' } });
    const button = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(button);
    expect(screen.getByText('Please enter a valid 10-digit phone number')).toBeInTheDocument();
  });

  test('shows error when street address is empty', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const button = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(button);
    expect(screen.getByText('Street address is required')).toBeInTheDocument();
  });

  test('shows error when city is empty', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const button = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(button);
    expect(screen.getByText('City is required')).toBeInTheDocument();
  });

  test('shows error when state is not selected', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const button = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(button);
    expect(screen.getByText('State is required')).toBeInTheDocument();
  });

  test('shows error when zip code is invalid', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const input = screen.getByPlaceholderText('Zip Code');
    fireEvent.change(input, { target: { value: '123' } });
    const button = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(button);
    expect(screen.getByText(/Please enter a valid ZIP code/i)).toBeInTheDocument();
  });

  test('shows error when business type is not selected', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const button = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(button);
    expect(screen.getByText('Business type is required')).toBeInTheDocument();
  });

  test('shows error when employees is not selected', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const button = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(button);
    expect(screen.getByText('Number of employees is required')).toBeInTheDocument();
  });

  test('shows error when years in operation is empty', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const button = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(button);
    expect(screen.getByText('Years in operation is required')).toBeInTheDocument();
  });

  test('shows error when years in operation exceeds 200', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const input = screen.getByPlaceholderText('Enter Years');
    fireEvent.change(input, { target: { value: '250' } });
    const button = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(button);
    expect(screen.getByText('Years in operation cannot exceed 200')).toBeInTheDocument();
  });

  test('shows error when annual revenue is empty', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const inputs = screen.getAllByRole('textbox');
    const revenueInput = inputs[inputs.length - 3];
    fireEvent.change(revenueInput, { target: { value: '' } });
    const button = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(button);
    expect(screen.getByText('Annual revenue is required')).toBeInTheDocument();
  });

  test('shows error when annual revenue is below minimum', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const inputs = screen.getAllByRole('textbox');
    const revenueInput = inputs[inputs.length - 3];
    fireEvent.change(revenueInput, { target: { value: '500' } });
    const button = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(button);
    expect(screen.getByText('Annual revenue must be at least $1,000')).toBeInTheDocument();
  });

  test('clears error when valid input is provided', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const input = screen.getAllByRole('textbox')[0];
    const button = screen.getByRole('button', { name: /Get Started/i });

    fireEvent.click(button);
    expect(screen.getByText('Business name is required')).toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'Acme Corp' } });
    expect(screen.queryByText('Business name is required')).not.toBeInTheDocument();
  });
});

describe('BusinessUmbrellaStart - Multi-Step Navigation', () => {
  const fillValidForm = () => {
    const textboxes = screen.getAllByRole('textbox');
    fireEvent.change(textboxes[0], { target: { value: 'Acme Corp' } });
    fireEvent.change(textboxes[1], { target: { value: 'John Doe' } });
    fireEvent.change(textboxes[2], { target: { value: 'john@example.com' } });
    fireEvent.change(textboxes[3], { target: { value: '5551234567' } });
    fireEvent.change(screen.getByPlaceholderText('Street Address'), { target: { value: '123 Main St' } });
    fireEvent.change(screen.getByPlaceholderText('City'), { target: { value: 'New York' } });
    fireEvent.change(screen.getByPlaceholderText('Zip Code'), { target: { value: '10001' } });
    fireEvent.change(screen.getByPlaceholderText('Enter Years'), { target: { value: '10' } });

    const comboboxes = screen.getAllByRole('combobox');
    fireEvent.change(comboboxes[0], { target: { value: 'NY' } });
    fireEvent.change(comboboxes[1], { target: { value: 'Retail' } });
    fireEvent.change(comboboxes[3], { target: { value: '10-50 Employees' } });

    const inputs = screen.getAllByRole('textbox');
    fireEvent.change(inputs[inputs.length - 3], { target: { value: '250000' } });
  };

  test('navigates to UmbrellaRiskAssessment on valid form submission', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    fillValidForm();

    const button = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(button);

    expect(screen.getByTestId('umbrella-risk-assessment')).toBeInTheDocument();
  });

  test('navigates back from UmbrellaRiskAssessment to BusinessScreen', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    fillValidForm();

    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
    expect(screen.getByTestId('umbrella-risk-assessment')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Back to Business/i }));
    expect(screen.getByText(/Who needs/i)).toBeInTheDocument();
  });

  test('navigates to UmbrellaClaimsHistory from UmbrellaRiskAssessment', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    fillValidForm();

    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
    fireEvent.click(screen.getByRole('button', { name: /Continue to Claims/i }));

    expect(screen.getByTestId('umbrella-claims-history')).toBeInTheDocument();
  });

  test('navigates to PolicyDetails from UmbrellaClaimsHistory', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    fillValidForm();

    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
    fireEvent.click(screen.getByRole('button', { name: /Continue to Claims/i }));
    fireEvent.click(screen.getByRole('button', { name: /Continue to Policy/i }));

    expect(screen.getByTestId('policy-details')).toBeInTheDocument();
  });

  test('navigates to UmbrellaReviewSubmit from PolicyDetails', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    fillValidForm();

    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
    fireEvent.click(screen.getByRole('button', { name: /Continue to Claims/i }));
    fireEvent.click(screen.getByRole('button', { name: /Continue to Policy/i }));
    fireEvent.click(screen.getByRole('button', { name: /Continue to Review/i }));

    expect(screen.getByTestId('umbrella-review-submit')).toBeInTheDocument();
  });

  test('handles submit action on final step', () => {
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    fillValidForm();

    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
    fireEvent.click(screen.getByRole('button', { name: /Continue to Claims/i }));
    fireEvent.click(screen.getByRole('button', { name: /Continue to Policy/i }));
    fireEvent.click(screen.getByRole('button', { name: /Continue to Review/i }));
    fireEvent.click(screen.getByRole('button', { name: /Submit/i }));

    expect(consoleSpy).toHaveBeenCalledWith('Form submitted:', expect.any(Object));
    consoleSpy.mockRestore();
  });
});

describe('BusinessUmbrellaStart - Helper Functions', () => {
  test('formats phone number progressively', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const input = screen.getAllByRole('textbox')[3];

    fireEvent.change(input, { target: { value: '555' } });
    expect(input).toHaveValue('555');

    fireEvent.change(input, { target: { value: '5551234' } });
    expect(input).toHaveValue('(555) 123-4');

    fireEvent.change(input, { target: { value: '5551234567' } });
    expect(input).toHaveValue('(555) 123-4567');
  });

  test('strips non-numeric characters from phone input', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const input = screen.getAllByRole('textbox')[3];
    fireEvent.change(input, { target: { value: 'abc555def123ghi4567' } });
    expect(input).toHaveValue('(555) 123-4567');
  });

  test('strips non-numeric characters from years in operation', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const input = screen.getByPlaceholderText('Enter Years');
    fireEvent.change(input, { target: { value: 'abc15xyz' } });
    expect(input).toHaveValue('15');
  });

  test('formats currency with commas', () => {
    render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
    const inputs = screen.getAllByRole('textbox');
    const revenueInput = inputs[inputs.length - 3];
    fireEvent.change(revenueInput, { target: { value: '1000000' } });
    expect(revenueInput).toHaveValue('1,000,000');
  });
});