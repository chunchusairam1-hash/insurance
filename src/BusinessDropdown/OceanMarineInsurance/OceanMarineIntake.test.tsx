import React from 'react';
import '@testing-library/jest-dom';

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter, MemoryRouter } from 'react-router-dom';
import OceanMarineIntake from './OceanMarineIntake';

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

jest.mock('../../components/HeadersBar', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "header-bar" }, 'Header Bar Component')
}));

jest.mock('../../components/StatsSatisfaction', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "stats-satisfaction" }, 'Stats Satisfaction Component')
}));

jest.mock('../../components/StepProgressBarLiability', () => ({
  __esModule: true,
  MarineStepProgressBar: ({ step }: { step: number }) =>
    require('react').createElement('div', { "data-testid": "progress-bar" }, `Step ${step}`)
}));

jest.mock('./CargoShipping', () => ({
  __esModule: true,
  default: ({ onBack, onContinue }: any) =>
    require('react').createElement('div', { "data-testid": "cargo-shipping" },
      'Cargo Shipping Component',
      require('react').createElement('button', { onClick: onBack }, 'Back to Step 0'),
      require('react').createElement('button', { onClick: () => onContinue({ /* Empty block */ }) }, 'Continue to Step 2')
    )
}));

jest.mock('./CoverageClaims', () => ({
  __esModule: true,
  default: ({ onBack, onContinue }: any) =>
    require('react').createElement('div', { "data-testid": "coverage-claims" },
      'Coverage Claims Component',
      require('react').createElement('button', { onClick: onBack }, 'Back to Step 1'),
      require('react').createElement('button', { onClick: () => onContinue({ /* Empty block */ }) }, 'Continue to Step 3')
    )
}));

jest.mock('./ConfirmAndSubmit', () => ({
  __esModule: true,
  default: ({ onBack, onSubmit, onEditBusiness, onEditCargo, onEditCoverage }: any) =>
    require('react').createElement('div', { "data-testid": "confirm-submit" },
      'Confirm Submit Component',
      require('react').createElement('button', { onClick: onBack }, 'Back to Step 2'),
      require('react').createElement('button', { onClick: onSubmit }, 'Submit'),
      require('react').createElement('button', { onClick: onEditBusiness }, 'Edit Business'),
      require('react').createElement('button', { onClick: onEditCargo }, 'Edit Cargo'),
      require('react').createElement('button', { onClick: onEditCoverage }, 'Edit Coverage')
    )
}));

const renderComponent = () => {
  return render(
    <MemoryRouter>
      <OceanMarineIntake />
    </MemoryRouter>
  );
};

describe('OceanMarineIntake Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  const fillValidForm = () => {
    fireEvent.change(screen.getByPlaceholderText('Enter business name'), {
      target: { value: 'Test Marine Co' },
    });
    fireEvent.change(screen.getByPlaceholderText('Enter contact name'), {
      target: { value: 'John Doe' },
    });
    fireEvent.change(screen.getByPlaceholderText('Enter email address'), {
      target: { value: 'john@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText('(555) 123-6565'), {
      target: { value: '5551234567' },
    });
    fireEvent.change(screen.getByPlaceholderText('Street Address'), {
      target: { value: '123 Main Street' },
    });
    fireEvent.change(screen.getByPlaceholderText('City'), {
      target: { value: 'New York' },
    });
    fireEvent.change(screen.getByDisplayValue('Select State'), {
      target: { value: 'NY' },
    });
    fireEvent.change(screen.getByPlaceholderText('Zip Code'), {
      target: { value: '10001' },
    });
    fireEvent.change(screen.getByDisplayValue('Select Operation Type'), {
      target: { value: 'Cargo Owner/Shipper' },
    });
  };

  describe('Initial Render - Step 0', () => {
    it('renders the initial form with all fields', () => {
      renderComponent();
      expect(screen.getByPlaceholderText('Enter business name')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Enter contact name')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Enter email address')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('(555) 123-6565')).toBeInTheDocument();
    });

    it('displays the title and subtitle', () => {
      renderComponent();
      expect(screen.getByText(/Who needs/)).toBeInTheDocument();
      expect(screen.getByText(/Ocean Marine Insurance/)).toBeInTheDocument();
      expect(screen.getByText(/Est. 2 minutes/)).toBeInTheDocument();
    });

    it('renders HeaderBar and StatsSatisfaction', () => {
      renderComponent();
      expect(screen.getByTestId('header-bar')).toBeInTheDocument();
      expect(screen.getByTestId('stats-satisfaction')).toBeInTheDocument();
    });

    it('renders progress bar with step 0', () => {
      renderComponent();
      expect(screen.getByTestId('progress-bar')).toHaveTextContent('Step 0');
    });

    it('displays Get Started button', () => {
      renderComponent();
      expect(screen.getByRole('button', { name: /Get Started/i })).toBeInTheDocument();
    });
  });

  describe('Form Input Handling', () => {
    it('updates business name field', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('Enter business name');
      fireEvent.change(input, { target: { value: 'Test Marine Co' } });
      expect(input).toHaveValue('Test Marine Co');
    });

    it('updates contact name field', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('Enter contact name');
      fireEvent.change(input, { target: { value: 'John Doe' } });
      expect(input).toHaveValue('John Doe');
    });

    it('updates email field', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('Enter email address');
      fireEvent.change(input, { target: { value: 'test@example.com' } });
      expect(input).toHaveValue('test@example.com');
    });

    it('formats phone number correctly', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('(555) 123-6565');
      fireEvent.change(input, { target: { value: '5551234567' } });
      expect(input).toHaveValue('(555) 123-4567');
    });

    it('updates address fields', () => {
      renderComponent();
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

    it('updates state dropdown', () => {
      renderComponent();
      const select = screen.getByDisplayValue('Select State');
      fireEvent.change(select, { target: { value: 'NY' } });
      expect(select).toHaveValue('NY');
    });

    it('updates operation type dropdown', () => {
      renderComponent();
      const select = screen.getByDisplayValue('Select Operation Type');
      fireEvent.change(select, { target: { value: 'Cargo Owner/Shipper' } });
      expect(select).toHaveValue('Cargo Owner/Shipper');
    });
  });

  describe('Form Validation', () => {
    it('shows error when business name is empty', () => {
      renderComponent();
      const button = screen.getByRole('button', { name: /Get Started/i });
      fireEvent.click(button);
      expect(screen.getByText('Business name is required')).toBeInTheDocument();
    });

    it('shows error when business name is too short', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('Enter business name');
      fireEvent.change(input, { target: { value: 'A' } });
      fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      expect(screen.getByText('Business name must be at least 2 characters')).toBeInTheDocument();
    });

    it('shows error when contact name is empty', () => {
      renderComponent();
      fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      expect(screen.getByText('Contact name is required')).toBeInTheDocument();
    });

    it('shows error for invalid contact name with numbers', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('Enter contact name');
      fireEvent.change(input, { target: { value: 'John123' } });
      fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      expect(screen.getByText(/can only contain letters/)).toBeInTheDocument();
    });

    it('shows error when email is empty', () => {
      renderComponent();
      fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      expect(screen.getByText('Contact email is required')).toBeInTheDocument();
    });

    it('shows error for invalid email format', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('Enter email address');
      fireEvent.change(input, { target: { value: 'invalid-email' } });
      fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      expect(screen.getByText('Please enter a valid email address')).toBeInTheDocument();
    });

    it('shows error when phone is empty', () => {
      renderComponent();
      fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      expect(screen.getByText('Contact phone is required')).toBeInTheDocument();
    });

    it('shows error for invalid phone number length', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('(555) 123-6565');
      fireEvent.change(input, { target: { value: '123' } });
      fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      expect(screen.getByText('Phone number must be 10 digits')).toBeInTheDocument();
    });

    it('shows error when street address is empty', () => {
      renderComponent();
      fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      expect(screen.getByText('Street address is required')).toBeInTheDocument();
    });

    it('shows error when city is empty', () => {
      renderComponent();
      fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      expect(screen.getByText('City is required')).toBeInTheDocument();
    });

    it('shows error when state is not selected', () => {
      renderComponent();
      fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      expect(screen.getByText('State selection is required')).toBeInTheDocument();
    });

    it('shows error when zip code is empty', () => {
      renderComponent();
      fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      expect(screen.getByText('ZIP code is required')).toBeInTheDocument();
    });

    it('shows error for invalid zip code format', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('Zip Code');
      fireEvent.change(input, { target: { value: '123' } });
      fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      expect(screen.getByText(/ZIP code must be 5 digits/)).toBeInTheDocument();
    });

    it('shows error when operation type is not selected', () => {
      renderComponent();
      fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      expect(screen.getByText('Operation type selection is required')).toBeInTheDocument();
    });

    it('clears error when field is corrected', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('Enter business name');
      fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      expect(screen.getByText('Business name is required')).toBeInTheDocument();

      fireEvent.change(input, { target: { value: 'Valid Business' } });
      expect(screen.queryByText('Business name is required')).not.toBeInTheDocument();
    });
  });

  describe('Step Navigation', () => {


    it('proceeds to step 1 when form is valid', () => {
      renderComponent();
      fillValidForm();
      fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      expect(screen.getByTestId('cargo-shipping')).toBeInTheDocument();
    });

    it('navigates back from step 1 to step 0', () => {
      renderComponent();
      fillValidForm();
      fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      fireEvent.click(screen.getByText('Back to Step 0'));
      expect(screen.getByPlaceholderText('Enter business name')).toBeInTheDocument();
    });

    it('proceeds from step 1 to step 2', () => {
      renderComponent();
      fillValidForm();
      fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      fireEvent.click(screen.getByText('Continue to Step 2'));
      expect(screen.getByTestId('coverage-claims')).toBeInTheDocument();
    });

    it('navigates back from step 2 to step 1', () => {
      renderComponent();
      fillValidForm();
      fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      fireEvent.click(screen.getByText('Continue to Step 2'));
      fireEvent.click(screen.getByText('Back to Step 1'));
      expect(screen.getByTestId('cargo-shipping')).toBeInTheDocument();
    });

    it('proceeds from step 2 to step 3', () => {
      renderComponent();
      fillValidForm();
      fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      fireEvent.click(screen.getByText('Continue to Step 2'));
      fireEvent.click(screen.getByText('Continue to Step 3'));
      expect(screen.getByTestId('confirm-submit')).toBeInTheDocument();
    });

    it('navigates back from step 3 to step 2', () => {
      renderComponent();
      fillValidForm();
      fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      fireEvent.click(screen.getByText('Continue to Step 2'));
      fireEvent.click(screen.getByText('Continue to Step 3'));
      fireEvent.click(screen.getByText('Back to Step 2'));
      expect(screen.getByTestId('coverage-claims')).toBeInTheDocument();
    });
  });

  describe('Edit Functionality from Step 3', () => {
    const navigateToStep3 = () => {
      fillValidForm();
      fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      fireEvent.click(screen.getByText('Continue to Step 2'));
      fireEvent.click(screen.getByText('Continue to Step 3'));
    };

    it('navigates to step 0 when Edit Business is clicked', () => {
      renderComponent();
      navigateToStep3();
      fireEvent.click(screen.getByText('Edit Business'));
      expect(screen.getByPlaceholderText('Enter business name')).toBeInTheDocument();
    });

    it('navigates to step 1 when Edit Cargo is clicked', () => {
      renderComponent();
      navigateToStep3();
      fireEvent.click(screen.getByText('Edit Cargo'));
      expect(screen.getByTestId('cargo-shipping')).toBeInTheDocument();
    });

    it('navigates to step 2 when Edit Coverage is clicked', () => {
      renderComponent();
      navigateToStep3();
      fireEvent.click(screen.getByText('Edit Coverage'));
      expect(screen.getByTestId('coverage-claims')).toBeInTheDocument();
    });
  });

  describe('Form Submission', () => {
    it('submits form and navigates with transaction number', async () => {
      renderComponent();

      // Fill and navigate to step 3
      fillValidForm();

      fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
      fireEvent.click(screen.getByText('Continue to Step 2'));
      fireEvent.click(screen.getByText('Continue to Step 3'));
      fireEvent.click(screen.getByText('Submit'));

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalled();
      });
    });
  });

  describe('Phone Formatting', () => {
    it('formats 3 digits correctly', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('(555) 123-6565');
      fireEvent.change(input, { target: { value: '555' } });
      expect(input).toHaveValue('555');
    });

    it('formats 6 digits correctly', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('(555) 123-6565');
      fireEvent.change(input, { target: { value: '555123' } });
      expect(input).toHaveValue('(555) 123');
    });

    it('formats 10 digits correctly', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('(555) 123-6565');
      fireEvent.change(input, { target: { value: '5551234567' } });
      expect(input).toHaveValue('(555) 123-4567');
    });
  });

  describe('Validation Edge Cases', () => {
    it('accepts valid 5-digit zip code', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('Zip Code');
      fireEvent.change(input, { target: { value: '12345' } });
      expect(input).toHaveValue('12345');
    });

    it('accepts valid 5+4 zip code format', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('Zip Code');
      fireEvent.change(input, { target: { value: '12345-6789' } });
      expect(input).toHaveValue('12345-6789');
    });

    it('accepts contact name with apostrophe', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('Enter contact name');
      fireEvent.change(input, { target: { value: "O'Brien" } });
      expect(input).toHaveValue("O'Brien");
    });

    it('accepts city name with hyphen', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('City');
      fireEvent.change(input, { target: { value: 'Winston-Salem' } });
      expect(input).toHaveValue('Winston-Salem');
    });
  });
});
