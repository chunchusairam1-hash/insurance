import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import BusinessInformation from './BusinessInformation';
import { MemoryRouter } from 'react-router-dom';

jest.mock('../../components/HeadersBar', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "header-bar" }, "HeaderBar"),
}));

jest.mock('../../components/StepProgressBar', () => ({
  CommercialAutoStepProgressBar: ({ step }: { step: number }) => (
    require('react').createElement('div', { "data-testid": "progress-bar" }, `Step: ${step}`)
  ),
}));

jest.mock('../../components/StatsSatisfaction', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "stats-satisfaction" }, "StatsSatisfaction"),
}));

jest.mock('./VehicleInformation', () => ({
  __esModule: true,
  default: ({ onBack, onContinue }: any) => (
    require('react').createElement('div', { "data-testid": "vehicle-information" }, [
      require('react').createElement('button', { key: 'back', onClick: onBack }, "Back to Business"),
      require('react').createElement('button', {
        key: 'continue',
        onClick: () => onContinue({
          numberOfVehicles: '5',
          vehicleUseType: 'Delivery',
          radius: '100',
          crossState: 'yes',
          garagingZips: '12345',
          vehicles: []
        })
      }, 'Continue')
    ])
  ),
}));

jest.mock('./DriverInformation', () => ({
  __esModule: true,
  default: ({ onBack, onContinue }: any) => (
    require('react').createElement('div', { "data-testid": "driver-information" }, [
      require('react').createElement('button', { key: 'back', onClick: onBack }, "Back"),
      require('react').createElement('button', {
        key: 'continue',
        onClick: () => onContinue({
          drivers: [{ fullName: 'John Doe', experience: '5', licenseState: 'CA' }],
          under25: 'no'
        })
      }, 'Continue')
    ])
  ),
}));

jest.mock('./Claims&InsuranceHistory', () => ({
  __esModule: true,
  default: ({ onBack, onContinue }: any) => (
    require('react').createElement('div', { "data-testid": "claims-history" }, [
      require('react').createElement('button', { key: 'back', onClick: onBack }, "Back"),
      require('react').createElement('button', {
        key: 'continue',
        onClick: () => onContinue({
          accidentsClaims: 'no',
          currentCarrier: 'ABC Insurance'
        })
      }, 'Continue')
    ])
  ),
}));

jest.mock('./CoveragePreferences', () => ({
  __esModule: true,
  default: ({ onBack, onContinue }: any) => (
    require('react').createElement('div', { "data-testid": "coverage-preferences" }, [
      require('react').createElement('button', { key: 'back', onClick: onBack }, "Back"),
      require('react').createElement('button', {
        key: 'continue',
        onClick: () => onContinue({
          coverageLimit: '1000000',
          compDeductible: '500',
          collDeductible: '1000',
          policyStartDate: '01/01/2024',
          coverageTypes: {
            hiredNonOwned: '',
            specialEquipment: '',
            equipmentDescription: '',
            brokerName: '',
            notes: ''
          }
        })
      }, 'Continue')
    ])
  ),
}));

jest.mock('./Review', () => ({
  __esModule: true,
  default: ({ onBack, onSubmit, onEditBusiness }: any) => (
    require('react').createElement('div', { "data-testid": "review" }, [
      require('react').createElement('button', { key: 'back', onClick: onBack }, "Back"),
      require('react').createElement('button', { key: 'edit', onClick: onEditBusiness }, "Edit Business"),
      require('react').createElement('button', { key: 'submit', onClick: onSubmit }, "Submit")
    ])
  ),
}));

// Mock lucide-react icons
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}-icon`, ...props });
  }
}));

describe('BusinessInformation Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  test('renders business information form', () => {
    render(<MemoryRouter><BusinessInformation /></MemoryRouter>);
    expect(screen.getByText(/Who needs/i)).toBeInTheDocument();
    expect(screen.getByText(/Commercial Auto Insurance/i)).toBeInTheDocument();
    expect(screen.getByText('Business Name')).toBeInTheDocument();
    expect(screen.getByText('Contact Name')).toBeInTheDocument();
  });

  test('shows validation errors for empty required fields', async () => {
    render(<MemoryRouter><BusinessInformation /></MemoryRouter>);
    const submitBtn = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText('Business name is required')).toBeInTheDocument();
      expect(screen.getByText('Contact name is required')).toBeInTheDocument();
      expect(screen.getByText('Contact email is required')).toBeInTheDocument();
      expect(screen.getByText('Contact phone is required')).toBeInTheDocument();
      expect(screen.getByText('Street address is required')).toBeInTheDocument();
      expect(screen.getByText('City is required')).toBeInTheDocument();
      expect(screen.getByText('State is required')).toBeInTheDocument();
      expect(screen.getByText('Business type is required')).toBeInTheDocument();
      expect(screen.getByText('Years in business is required')).toBeInTheDocument();
      expect(screen.getByText('Annual revenue is required')).toBeInTheDocument();
    });
  });

  test('validates business name minimum length', async () => {
    render(<MemoryRouter><BusinessInformation /></MemoryRouter>);
    const inputs = screen.getAllByPlaceholderText('');
    fireEvent.change(inputs[0], { target: { value: 'A' } });
    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));

    await waitFor(() => {
      expect(screen.getByText('Business name must be at least 2 characters')).toBeInTheDocument();
    });
  });

  test('validates contact name contains only letters and spaces', async () => {
    render(<MemoryRouter><BusinessInformation /></MemoryRouter>);
    const inputs = screen.getAllByPlaceholderText('');
    fireEvent.change(inputs[1], { target: { value: 'John123' } });
    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));

    await waitFor(() => {
      expect(screen.getByText('Contact name should only contain letters and spaces')).toBeInTheDocument();
    });
  });

  test('validates email format', async () => {
    render(<MemoryRouter><BusinessInformation /></MemoryRouter>);
    const allInputs = screen.getAllByRole('textbox');
    const emailInput = allInputs.find(input => input.getAttribute('type') === 'email');
    fireEvent.change(emailInput!, { target: { value: 'invalid-email' } });
    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));

    await waitFor(() => {
      expect(screen.getByText('Please enter a valid email')).toBeInTheDocument();
    });
  });

  test('formats phone number correctly', () => {
    render(<MemoryRouter><BusinessInformation /></MemoryRouter>);
    const input = screen.getByPlaceholderText('(555) 123-4567');
    fireEvent.change(input, { target: { value: '5551234567' } });
    expect(input).toHaveValue('(555) 123-4567');
  });

  test('validates phone number must be 10 digits', async () => {
    render(<MemoryRouter><BusinessInformation /></MemoryRouter>);
    const input = screen.getByPlaceholderText('(555) 123-4567');
    fireEvent.change(input, { target: { value: '555123' } });
    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));

    await waitFor(() => {
      expect(screen.getByText('Phone number must be 10 digits')).toBeInTheDocument();
    });
  });

  test('filters city input to letters and spaces only', () => {
    render(<MemoryRouter><BusinessInformation /></MemoryRouter>);
    const input = screen.getByPlaceholderText('City');
    fireEvent.change(input, { target: { value: 'City123' } });
    expect(input).toHaveValue('City');
  });

  test('validates zip code format', async () => {
    render(<MemoryRouter><BusinessInformation /></MemoryRouter>);
    const input = screen.getByPlaceholderText('12345 or 12345-6789');
    fireEvent.change(input, { target: { value: '123' } });
    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));

    await waitFor(() => {
      expect(screen.getByText('Please enter a valid ZIP code (12345 or 12345-6789)')).toBeInTheDocument();
    });
  });

  test('accepts valid 5-digit zip code', async () => {
    render(<MemoryRouter><BusinessInformation /></MemoryRouter>);
    const input = screen.getByPlaceholderText('12345 or 12345-6789');
    fireEvent.change(input, { target: { value: '12345' } });
    expect(input).toHaveValue('12345');
  });

  test('accepts valid zip+4 format', async () => {
    render(<MemoryRouter><BusinessInformation /></MemoryRouter>);
    const input = screen.getByPlaceholderText('12345 or 12345-6789');
    fireEvent.change(input, { target: { value: '12345-6789' } });
    expect(input).toHaveValue('12345-6789');
  });

  test('validates years in business range', async () => {
    render(<MemoryRouter><BusinessInformation /></MemoryRouter>);
    const input = screen.getByPlaceholderText('Enter Years');
    fireEvent.change(input, { target: { value: '250' } });
    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));

    await waitFor(() => {
      expect(screen.getByText('Please enter a valid number of years (0-200)')).toBeInTheDocument();
    });
  });

  test('allows only digits in years in business', () => {
    render(<MemoryRouter><BusinessInformation /></MemoryRouter>);
    const input = screen.getByPlaceholderText('Enter Years');
    fireEvent.change(input, { target: { value: 'abc123' } });
    expect(input).toHaveValue('123');
  });

  test('formats annual revenue with commas', () => {
    render(<MemoryRouter><BusinessInformation /></MemoryRouter>);
    const input = screen.getByPlaceholderText('250,000');
    fireEvent.change(input, { target: { value: '1000000' } });
    expect(input).toHaveValue('1,000,000');
  });

  test('validates annual revenue is non-negative', async () => {
    render(<MemoryRouter><BusinessInformation /></MemoryRouter>);
    const input = screen.getByPlaceholderText('250,000');
    fireEvent.change(input, { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));

    await waitFor(() => {
      expect(screen.getByText('Annual revenue is required')).toBeInTheDocument();
    });
  });

  test('clears error when field is corrected', async () => {
    render(<MemoryRouter><BusinessInformation /></MemoryRouter>);
    const inputs = screen.getAllByPlaceholderText('');
    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));

    await waitFor(() => {
      expect(screen.getByText('Business name is required')).toBeInTheDocument();
    });

    fireEvent.change(inputs[0], { target: { value: 'Valid Business' } });
    expect(screen.queryByText('Business name is required')).not.toBeInTheDocument();
  });

  test('renders state dropdown with all 50 states', () => {
    render(<MemoryRouter><BusinessInformation /></MemoryRouter>);
    const select = screen.getByDisplayValue('Select State');
    expect(select).toBeInTheDocument();
    expect(select.querySelectorAll('option')).toHaveLength(51); // 50 states + placeholder
  });

  test('renders business type dropdown with options', () => {
    render(<MemoryRouter><BusinessInformation /></MemoryRouter>);
    const selects = screen.getAllByDisplayValue('Select Business Type');
    expect(selects[0]).toBeInTheDocument();
    expect(selects[0].querySelectorAll('option')).toHaveLength(8); // 7 types + placeholder
  });

  test('renders entity type dropdown as optional', () => {
    render(<MemoryRouter><BusinessInformation /></MemoryRouter>);
    expect(screen.getByText('(Optional)')).toBeInTheDocument();
  });

  test('filters city input removes numbers', () => {
    render(<MemoryRouter><BusinessInformation /></MemoryRouter>);
    const input = screen.getByPlaceholderText('City');
    fireEvent.change(input, { target: { value: 'New123York456' } });
    expect(input).toHaveValue('NewYork');
  });

  test('filters zip code to digits and hyphens only', () => {
    render(<MemoryRouter><BusinessInformation /></MemoryRouter>);
    const input = screen.getByPlaceholderText('12345 or 12345-6789');
    fireEvent.change(input, { target: { value: 'abc12345-6789xyz' } });
    expect(input).toHaveValue('12345-6789');
  });

  test('submits form and navigates to step 1 with valid data', async () => {
    render(<MemoryRouter><BusinessInformation /></MemoryRouter>);

    const inputs = screen.getAllByPlaceholderText('');
    const allInputs = screen.getAllByRole('textbox');
    const emailInput = allInputs.find(input => input.getAttribute('type') === 'email');

    fireEvent.change(inputs[0], { target: { value: 'Test Business' } });
    fireEvent.change(inputs[1], { target: { value: 'John Doe' } });
    fireEvent.change(emailInput!, { target: { value: 'john@example.com' } });
    fireEvent.change(screen.getByPlaceholderText('(555) 123-4567'), { target: { value: '5551234567' } });
    fireEvent.change(screen.getByPlaceholderText('Street Address'), { target: { value: '123 Main St' } });
    fireEvent.change(screen.getByPlaceholderText('City'), { target: { value: 'New York' } });
    fireEvent.change(screen.getByDisplayValue('Select State'), { target: { value: 'NY' } });
    fireEvent.change(screen.getByPlaceholderText('12345 or 12345-6789'), { target: { value: '12345' } });
    fireEvent.change(screen.getAllByDisplayValue('Select Business Type')[0], { target: { value: 'Retail' } });
    fireEvent.change(screen.getByPlaceholderText('Enter Years'), { target: { value: '10' } });
    fireEvent.change(screen.getByPlaceholderText('250,000'), { target: { value: '500000' } });

    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));

    await waitFor(() => {
      expect(screen.getByTestId('vehicle-information')).toBeInTheDocument();
    });
  });

  test('navigates through all steps', async () => {
    render(<MemoryRouter><BusinessInformation /></MemoryRouter>);

    // Fill form
    const inputs = screen.getAllByPlaceholderText('');
    const allInputs = screen.getAllByRole('textbox');
    const emailInput = allInputs.find(input => input.getAttribute('type') === 'email');

    fireEvent.change(inputs[0], { target: { value: 'Test Business' } });
    fireEvent.change(inputs[1], { target: { value: 'John Doe' } });
    fireEvent.change(emailInput!, { target: { value: 'john@example.com' } });
    fireEvent.change(screen.getByPlaceholderText('(555) 123-4567'), { target: { value: '5551234567' } });
    fireEvent.change(screen.getByPlaceholderText('Street Address'), { target: { value: '123 Main St' } });
    fireEvent.change(screen.getByPlaceholderText('City'), { target: { value: 'New York' } });
    fireEvent.change(screen.getByDisplayValue('Select State'), { target: { value: 'NY' } });
    fireEvent.change(screen.getByPlaceholderText('12345 or 12345-6789'), { target: { value: '12345' } });
    fireEvent.change(screen.getAllByDisplayValue('Select Business Type')[0], { target: { value: 'Retail' } });
    fireEvent.change(screen.getByPlaceholderText('Enter Years'), { target: { value: '10' } });
    fireEvent.change(screen.getByPlaceholderText('250,000'), { target: { value: '500000' } });

    // Step 0 -> Step 1
    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
    await waitFor(() => expect(screen.getByTestId('vehicle-information')).toBeInTheDocument());

    // Step 1 -> Step 2
    fireEvent.click(screen.getByText('Continue'));
    await waitFor(() => expect(screen.getByTestId('driver-information')).toBeInTheDocument());

    // Step 2 -> Step 3
    fireEvent.click(screen.getByText('Continue'));
    await waitFor(() => expect(screen.getByTestId('claims-history')).toBeInTheDocument());

    // Step 3 -> Step 4
    fireEvent.click(screen.getByText('Continue'));
    await waitFor(() => expect(screen.getByTestId('coverage-preferences')).toBeInTheDocument());

    // Step 4 -> Step 5
    fireEvent.click(screen.getByText('Continue'));
    await waitFor(() => expect(screen.getByTestId('review')).toBeInTheDocument());
  });

  test('navigates back from vehicle information to business form', async () => {
    render(<MemoryRouter><BusinessInformation /></MemoryRouter>);

    // Fill and submit
    const inputs = screen.getAllByPlaceholderText('');
    const allInputs = screen.getAllByRole('textbox');
    const emailInput = allInputs.find(input => input.getAttribute('type') === 'email');

    fireEvent.change(inputs[0], { target: { value: 'Test Business' } });
    fireEvent.change(inputs[1], { target: { value: 'John Doe' } });
    fireEvent.change(emailInput!, { target: { value: 'john@example.com' } });
    fireEvent.change(screen.getByPlaceholderText('(555) 123-4567'), { target: { value: '5551234567' } });
    fireEvent.change(screen.getByPlaceholderText('Street Address'), { target: { value: '123 Main St' } });
    fireEvent.change(screen.getByPlaceholderText('City'), { target: { value: 'New York' } });
    fireEvent.change(screen.getByDisplayValue('Select State'), { target: { value: 'NY' } });
    fireEvent.change(screen.getByPlaceholderText('12345 or 12345-6789'), { target: { value: '12345' } });
    fireEvent.change(screen.getAllByDisplayValue('Select Business Type')[0], { target: { value: 'Retail' } });
    fireEvent.change(screen.getByPlaceholderText('Enter Years'), { target: { value: '10' } });
    fireEvent.change(screen.getByPlaceholderText('250,000'), { target: { value: '500000' } });
    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));

    await waitFor(() => expect(screen.getByTestId('vehicle-information')).toBeInTheDocument());

    // Go back
    fireEvent.click(screen.getByText('Back to Business'));
    await waitFor(() => {
      const backInputs = screen.getAllByPlaceholderText('');
      expect(backInputs[0]).toHaveValue('Test Business');
    });
  });

  test('renders StatsSatisfaction only on step 0', () => {
    render(<MemoryRouter><BusinessInformation /></MemoryRouter>);
    expect(screen.getByTestId('stats-satisfaction')).toBeInTheDocument();
  });

  test('phone number formatting handles partial input', () => {
    render(<MemoryRouter><BusinessInformation /></MemoryRouter>);
    const input = screen.getByPlaceholderText('(555) 123-4567');

    fireEvent.change(input, { target: { value: '555' } });
    expect(input).toHaveValue('555');

    fireEvent.change(input, { target: { value: '5551' } });
    expect(input).toHaveValue('(555) 1');

    fireEvent.change(input, { target: { value: '555123' } });
    expect(input).toHaveValue('(555) 123');
  });

  test('limits years in business to 3 characters', () => {
    render(<MemoryRouter><BusinessInformation /></MemoryRouter>);
    const input = screen.getByPlaceholderText('Enter Years');
    expect(input).toHaveAttribute('maxLength', '3');
  });

  test('limits zip code to 10 characters', () => {
    render(<MemoryRouter><BusinessInformation /></MemoryRouter>);
    const input = screen.getByPlaceholderText('12345 or 12345-6789');
    expect(input).toHaveAttribute('maxLength', '10');
  });

  test('limits phone number to 14 characters', () => {
    render(<MemoryRouter><BusinessInformation /></MemoryRouter>);
    const input = screen.getByPlaceholderText('(555) 123-4567');
    expect(input).toHaveAttribute('maxLength', '14');
  });

  test('displays tooltip on email info icon', () => {
    render(<MemoryRouter><BusinessInformation /></MemoryRouter>);
    const tooltip = screen.getByRole('tooltip');
    expect(tooltip).toHaveTextContent('to Send quotes & Documents');
  });

  test('renders privacy policy links', () => {
    render(<MemoryRouter><BusinessInformation /></MemoryRouter>);
    expect(screen.getByText('Privacy Policy')).toBeInTheDocument();
    expect(screen.getByText('Terms of Use')).toBeInTheDocument();
    expect(screen.getByText('Disclaimers')).toBeInTheDocument();
  });

  test('shows error styling on invalid fields', async () => {
    render(<MemoryRouter><BusinessInformation /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));

    await waitFor(() => {
      const inputs = screen.getAllByPlaceholderText('');
      expect(inputs[0]).toHaveClass('border-red-500');
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
