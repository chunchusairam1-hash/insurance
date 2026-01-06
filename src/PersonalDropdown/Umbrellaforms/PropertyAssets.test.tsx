import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import PropertyAssets from './PropertyAssets';
import { MemoryRouter } from 'react-router-dom';

// Mock lucide-react icons
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

describe('PropertyAssets Component', () => {
  const mockOnBack = jest.fn();
  const mockOnContinue = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  describe('Rendering', () => {
    it('renders the component with correct title', () => {
      render(<MemoryRouter><PropertyAssets /></MemoryRouter>);
      expect(screen.getByText('Property & Assets')).toBeInTheDocument();
    });

    it('renders all sections with icons', () => {
      render(<MemoryRouter><PropertyAssets /></MemoryRouter>);
      expect(screen.getByTestId('Home-icon')).toBeInTheDocument();
      expect(screen.getByTestId('Car-icon')).toBeInTheDocument();
      expect(screen.getByText('Real Estate')).toBeInTheDocument();
      expect(screen.getByText('Vehicles & Recreation')).toBeInTheDocument();
    });

    it('renders all form fields', () => {
      render(<MemoryRouter><PropertyAssets /></MemoryRouter>);

      // Real Estate fields
      expect(screen.getByText('Do you own or rent your home')).toBeInTheDocument();
      expect(screen.getByText('I own my home')).toBeInTheDocument();
      expect(screen.getByText('I rent')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Provider name')).toBeInTheDocument();
      expect(screen.getByText('Do you own rental/investment property?')).toBeInTheDocument();

      // Vehicle fields
      expect(screen.getByText('Number of Vehicles Owned')).toBeInTheDocument();
      expect(screen.getByText('Auto Insurance Provider')).toBeInTheDocument();
      expect(screen.getByText('Do you own a boat, ATV, or RV?')).toBeInTheDocument();
    });

    it('renders action buttons', () => {
      render(<MemoryRouter><PropertyAssets onBack={mockOnBack} /></MemoryRouter>);
      expect(screen.getByText('Save & Continue')).toBeInTheDocument();
      expect(screen.getByText('Back')).toBeInTheDocument();
    });
  });

  describe('Form Interactions', () => {
    it('allows selecting home ownership status', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><PropertyAssets /></MemoryRouter>);

      const ownRadio = screen.getByLabelText(/I own my home/);
      await user.click(ownRadio);
      expect(ownRadio).toBeChecked();

      const rentRadio = screen.getByLabelText(/I rent/);
      await user.click(rentRadio);
      expect(rentRadio).toBeChecked();
      expect(ownRadio).not.toBeChecked();
    });

    it('allows entering home insurance provider', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><PropertyAssets /></MemoryRouter>);

      const providerInput = screen.getByPlaceholderText('Provider name');
      await user.type(providerInput, 'State Farm');
      expect(providerInput).toHaveValue('State Farm');
    });

    it('allows selecting rental property ownership', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><PropertyAssets /></MemoryRouter>);

      const yesRadio = screen.getByLabelText(/Yes.*Additional liability risk/);
      await user.click(yesRadio);
      expect(yesRadio).toBeChecked();

      const noRadio = screen.getByLabelText(/No.*No rental properties/);
      await user.click(noRadio);
      expect(noRadio).toBeChecked();
      expect(yesRadio).not.toBeChecked();
    });

    it('allows selecting number of vehicles', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><PropertyAssets /></MemoryRouter>);

      const vehicleSelect = screen.getByRole('combobox');
      await user.selectOptions(vehicleSelect, '2');
      expect(vehicleSelect).toHaveValue('2');
    });

    it('allows entering auto insurance provider', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><PropertyAssets /></MemoryRouter>);

      const autoProviderInput = screen.getByPlaceholderText('GEICO, Progressive, etc.');
      await user.type(autoProviderInput, 'GEICO');
      expect(autoProviderInput).toHaveValue('GEICO');
    });

    it('allows selecting recreational vehicle ownership', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><PropertyAssets /></MemoryRouter>);

      const yesRecRadio = screen.getByLabelText(/Yes.*Additional recreation vehicles/);
      await user.click(yesRecRadio);
      expect(yesRecRadio).toBeChecked();

      const noRecRadio = screen.getByLabelText(/No.*Standard vehicles only/);
      await user.click(noRecRadio);
      expect(noRecRadio).toBeChecked();
      expect(yesRecRadio).not.toBeChecked();
    });
  });

  describe('Validation', () => {
    it('shows error when trying to continue without selecting vehicle count', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><PropertyAssets onContinue={mockOnContinue} /></MemoryRouter>);

      const continueButton = screen.getByText('Save & Continue');
      await user.click(continueButton);

      expect(screen.getByText('Please select the number of vehicles.')).toBeInTheDocument();
      expect(mockOnContinue).not.toHaveBeenCalled();
    });

    it('clears error when vehicle count is selected', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><PropertyAssets onContinue={mockOnContinue} /></MemoryRouter>);

      // First trigger error
      const continueButton = screen.getByText('Save & Continue');
      await user.click(continueButton);
      expect(screen.getByText('Please select the number of vehicles.')).toBeInTheDocument();

      // Then select vehicle count
      const vehicleSelect = screen.getByRole('combobox');
      await user.selectOptions(vehicleSelect, '2');

      // Error should be cleared
      expect(screen.queryByText('Please select the number of vehicles.')).not.toBeInTheDocument();
    });

    it('allows continuation when vehicle count is selected', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><PropertyAssets onContinue={mockOnContinue} /></MemoryRouter>);

      // Select required field
      const vehicleSelect = screen.getByRole('combobox');
      await user.selectOptions(vehicleSelect, '3');

      // Click continue
      const continueButton = screen.getByText('Save & Continue');
      await user.click(continueButton);

      expect(mockOnContinue).toHaveBeenCalledWith({
        homeStatus: '',
        homeProvider: '',
        rentalOwns: '',
        vehiclesCount: '3',
        autoProvider: '',
        recVehicles: ''
      });
    });
  });

  describe('Callback Functions', () => {
    it('calls onBack when back button is clicked', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><PropertyAssets onBack={mockOnBack} /></MemoryRouter>);

      const backButton = screen.getByText('Back');
      await user.click(backButton);

      expect(mockOnBack).toHaveBeenCalledTimes(1);
    });

    it('calls onContinue with complete form data', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><PropertyAssets onContinue={mockOnContinue} /></MemoryRouter>);

      // Fill out all fields
      const ownRadio = screen.getByLabelText(/I own my home/);
      await user.click(ownRadio);

      const providerInput = screen.getByPlaceholderText('Provider name');
      await user.type(providerInput, 'State Farm');

      const yesRentalRadio = screen.getByLabelText(/Yes.*Additional liability risk/);
      await user.click(yesRentalRadio);

      const vehicleSelect = screen.getByRole('combobox');
      await user.selectOptions(vehicleSelect, '2');

      const autoProviderInput = screen.getByPlaceholderText('GEICO, Progressive, etc.');
      await user.type(autoProviderInput, 'Progressive');

      const yesRecRadio = screen.getByLabelText(/Yes.*Additional recreation vehicles/);
      await user.click(yesRecRadio);

      // Submit form
      const continueButton = screen.getByText('Save & Continue');
      await user.click(continueButton);

      expect(mockOnContinue).toHaveBeenCalledWith({
        homeStatus: 'own',
        homeProvider: 'State Farm',
        rentalOwns: 'yes',
        vehiclesCount: '2',
        autoProvider: 'Progressive',
        recVehicles: 'yes'
      });
    });

    it('works without callback props', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><PropertyAssets /></MemoryRouter>);

      // Should not throw error when clicking buttons without callbacks
      const vehicleSelect = screen.getByRole('combobox');
      await user.selectOptions(vehicleSelect, '1');

      const continueButton = screen.getByText('Save & Continue');
      await user.click(continueButton);

      const backButton = screen.getByText('Back');
      await user.click(backButton);

      // No errors should be thrown
      expect(true).toBe(true);
    });
  });

  describe('Accessibility', () => {
    it('has proper ARIA attributes for radio buttons', () => {
      render(<MemoryRouter><PropertyAssets /></MemoryRouter>);

      const ownRadio = screen.getByLabelText(/I own my home/);
      expect(ownRadio.closest('label')).toHaveAttribute('role', 'radio');
      expect(ownRadio.closest('label')).toHaveAttribute('aria-checked', 'false');
    });

    it('updates aria-checked when radio is selected', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><PropertyAssets /></MemoryRouter>);

      const ownRadio = screen.getByLabelText(/I own my home/);
      await user.click(ownRadio);

      expect(ownRadio.closest('label')).toHaveAttribute('aria-checked', 'true');
    });

    it('has proper labels for form inputs', () => {
      render(<MemoryRouter><PropertyAssets /></MemoryRouter>);

      expect(screen.getByText('Do you own or rent your home')).toBeInTheDocument();
      expect(screen.getByText('Homeowner / Renters Insurance Provider')).toBeInTheDocument();
      expect(screen.getByText('Number of Vehicles Owned')).toBeInTheDocument();
      expect(screen.getByText('Auto Insurance Provider')).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('handles rapid clicking of radio buttons', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><PropertyAssets /></MemoryRouter>);

      const ownRadio = screen.getByLabelText(/I own my home/);
      const rentRadio = screen.getByLabelText(/I rent/);

      // Rapid clicking
      await user.click(ownRadio);
      await user.click(rentRadio);
      await user.click(ownRadio);

      expect(ownRadio).toBeChecked();
      expect(rentRadio).not.toBeChecked();
    });

    it('handles empty string values correctly', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><PropertyAssets onContinue={mockOnContinue} /></MemoryRouter>);

      // Select vehicle count (required)
      const vehicleSelect = screen.getByRole('combobox');
      await user.selectOptions(vehicleSelect, '1');

      // Submit with empty optional fields
      const continueButton = screen.getByText('Save & Continue');
      await user.click(continueButton);

      expect(mockOnContinue).toHaveBeenCalledWith({
        homeStatus: '',
        homeProvider: '',
        rentalOwns: '',
        vehiclesCount: '1',
        autoProvider: '',
        recVehicles: ''
      });
    });

    it('maintains form state after validation error', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><PropertyAssets onContinue={mockOnContinue} /></MemoryRouter>);

      // Fill some fields
      const providerInput = screen.getByPlaceholderText('Provider name');
      await user.type(providerInput, 'Test Provider');

      // Try to submit without required field
      const continueButton = screen.getByText('Save & Continue');
      await user.click(continueButton);

      // Check that filled fields are still there
      expect(providerInput).toHaveValue('Test Provider');
      expect(screen.getByText('Please select the number of vehicles.')).toBeInTheDocument();
    });
  });
});
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));