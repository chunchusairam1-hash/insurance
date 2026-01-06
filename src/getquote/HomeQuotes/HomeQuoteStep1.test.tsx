import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import { HomeQuoteStep1 } from './HomeQuoteStep1';

const renderComponent = (props = {}) => {
  return render(
    <MemoryRouter>
      <HomeQuoteStep1 {...props} />
    </MemoryRouter>
  );
};

describe('HomeQuoteStep1', () => {
  describe('Initial Rendering', () => {
    it('renders the main title and subtitle', () => {
      renderComponent();
      expect(screen.getByText('Tell us about your home')).toBeInTheDocument();
      expect(screen.getByText(/We just need your address/)).toBeInTheDocument();
    });

    it('renders all form sections', () => {
      renderComponent();
      expect(screen.getByText('Property Type')).toBeInTheDocument();
      expect(screen.getByText('Year Built')).toBeInTheDocument();
      expect(screen.getByText('Home Value')).toBeInTheDocument();
      expect(screen.getByText('Square Footage')).toBeInTheDocument();
      expect(screen.getByText('Property Address')).toBeInTheDocument();
      expect(screen.getByText('Security Features')).toBeInTheDocument();
    });

    it('has default property type selected', () => {
      renderComponent();
      const singleFamilyButton = screen.getByRole('button', { name: 'Single Family' });
      expect(singleFamilyButton).toHaveAttribute('aria-pressed', 'true');
    });
  });

  describe('Property Type Selection', () => {
    it('allows selecting different property types', () => {
      renderComponent();
      
      const condoButton = screen.getByRole('button', { name: 'Condo' });
      fireEvent.click(condoButton);
      
      expect(condoButton).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByRole('button', { name: 'Single Family' })).toHaveAttribute('aria-pressed', 'false');
    });

    it('switches between all property types', () => {
      renderComponent();
      
      const multiFamilyButton = screen.getByRole('button', { name: 'Multi-Family' });
      fireEvent.click(multiFamilyButton);
      expect(multiFamilyButton).toHaveAttribute('aria-pressed', 'true');
    });
  });

  describe('Form Input Validation', () => {
    it('validates year built field', async () => {
      renderComponent();
      
      const submitButton = screen.getByRole('button', { name: /Get Started/ });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText('Year built is required')).toBeInTheDocument();
      });
    });

    it('validates home value field', async () => {
      renderComponent();
      
      // Clear the default value first
      const homeValueInput = screen.getByPlaceholderText('$ 450,000');
      fireEvent.change(homeValueInput, { target: { value: '' } });
      
      const submitButton = screen.getByRole('button', { name: /Get Started/ });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText('Home value is required')).toBeInTheDocument();
      });
    });

    it('validates square footage field', async () => {
      renderComponent();
      
      const submitButton = screen.getByRole('button', { name: /Get Started/ });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText('Square footage is required')).toBeInTheDocument();
      });
    });

    it('validates address fields', async () => {
      renderComponent();
      
      const submitButton = screen.getByRole('button', { name: /Get Started/ });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText('Street address is required')).toBeInTheDocument();
        expect(screen.getByText('City is required')).toBeInTheDocument();
        expect(screen.getByText('State is required')).toBeInTheDocument();
        expect(screen.getByText('ZIP code is required')).toBeInTheDocument();
      });
    });
  });

  describe('Form Input Formatting', () => {
    it('formats home value with currency', () => {
      renderComponent();
      
      const homeValueInput = screen.getByPlaceholderText('$ 450,000');
      fireEvent.change(homeValueInput, { target: { value: '500000' } });
      
      expect((homeValueInput as HTMLInputElement).value).toBe('$ 500,000');
    });

    it('formats square footage with commas', () => {
      renderComponent();
      
      const sqftInput = screen.getByPlaceholderText('e.g., 1,800');
      fireEvent.change(sqftInput, { target: { value: '2500' } });
      
      expect((sqftInput as HTMLInputElement).value).toBe('2,500');
    });

    it('limits ZIP code to 5 digits', () => {
      renderComponent();
      
      const zipInput = screen.getByPlaceholderText('90001');
      fireEvent.change(zipInput, { target: { value: '123456789' } });
      
      expect((zipInput as HTMLInputElement).value).toBe('12345');
    });

    it('filters city input to only allow valid characters', () => {
      renderComponent();
      
      const cityInput = screen.getByPlaceholderText('City');
      fireEvent.change(cityInput, { target: { value: 'Los Angeles123' } });
      
      expect((cityInput as HTMLInputElement).value).toBe('Los Angeles');
    });
  });

  describe('Security Features', () => {
    it('renders all security feature options', () => {
      renderComponent();
      
      expect(screen.getByText('Security System')).toBeInTheDocument();
      expect(screen.getByText('Burglar Alarm')).toBeInTheDocument();
      expect(screen.getByText('Smoke Detectors')).toBeInTheDocument();
      expect(screen.getByText('Security Cameras')).toBeInTheDocument();
    });

    it('allows selecting multiple security features', () => {
      renderComponent();
      
      const securitySystemLabel = screen.getByText('Security System').closest('label');
      const burgerAlarmLabel = screen.getByText('Burglar Alarm').closest('label');
      
      fireEvent.click(securitySystemLabel!);
      fireEvent.click(burgerAlarmLabel!);
      
      const securityCheckbox = securitySystemLabel!.querySelector('input');
      const alarmCheckbox = burgerAlarmLabel!.querySelector('input');
      
      expect(securityCheckbox).toBeChecked();
      expect(alarmCheckbox).toBeChecked();
    });
  });

  describe('Form Submission', () => {
    const fillValidForm = () => {
      // Select year
      const yearSelect = screen.getByDisplayValue('Select Year');
      fireEvent.change(yearSelect, { target: { value: '2020' } });
      
      // Fill home value
      const homeValueInput = screen.getByPlaceholderText('$ 450,000');
      fireEvent.change(homeValueInput, { target: { value: '500000' } });
      
      // Fill square footage
      const sqftInput = screen.getByPlaceholderText('e.g., 1,800');
      fireEvent.change(sqftInput, { target: { value: '2000' } });
      
      // Fill address
      const streetInput = screen.getByPlaceholderText('Enter street address');
      fireEvent.change(streetInput, { target: { value: '123 Main Street' } });
      
      const cityInput = screen.getByPlaceholderText('City');
      fireEvent.change(cityInput, { target: { value: 'Los Angeles' } });
      
      const stateSelect = screen.getByDisplayValue('Select State');
      fireEvent.change(stateSelect, { target: { value: 'CA' } });
      
      const zipInput = screen.getByPlaceholderText('90001');
      fireEvent.change(zipInput, { target: { value: '90210' } });
    };

    it('calls onNext with form data when valid form is submitted', async () => {
      const mockOnNext = jest.fn();
      renderComponent({ onNext: mockOnNext });
      
      fillValidForm();
      
      const submitButton = screen.getByRole('button', { name: /Get Started/ });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(mockOnNext).toHaveBeenCalledWith({
          propertyType: 'Single Family',
          yearBuilt: '2020',
          homeValue: '$ 500,000',
          squareFootage: '2,000',
          currentProvider: '',
          address: {
            street: '123 Main Street',
            city: 'Los Angeles',
            state: 'CA',
            zip: '90210'
          },
          securityFeatures: []
        });
      });
    });

    it('includes security features in submission data', async () => {
      const mockOnNext = jest.fn();
      renderComponent({ onNext: mockOnNext });
      
      fillValidForm();
      
      // Select security features
      const securitySystemLabel = screen.getByText('Security System').closest('label');
      fireEvent.click(securitySystemLabel!);
      
      const submitButton = screen.getByRole('button', { name: /Get Started/ });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(mockOnNext).toHaveBeenCalledWith(
          expect.objectContaining({
            securityFeatures: ['Security System']
          })
        );
      });
    });
  });

  describe('Input Validation Edge Cases', () => {
    it('validates year range', async () => {
      renderComponent();
      
      const currentYear = new Date().getFullYear();
      const yearSelect = screen.getByDisplayValue('Select Year');
      
      // The component generates years from current year back 120 years
      // Current year: 2026, oldest available: 1907
      // Since all years in dropdown are valid (>= 1800), we can't test invalid year selection
      // Instead, let's test that a valid year doesn't show validation errors
      
      const oldestYear = currentYear - 119; // This should be 1907 for 2026
      fireEvent.change(yearSelect, { target: { value: String(oldestYear) } });
      
      const submitButton = screen.getByRole('button', { name: /Get Started/ });
      fireEvent.click(submitButton);
      
      // Should not show year validation error for the oldest available year (which is valid)
      await waitFor(() => {
        expect(screen.queryByText(`Year must be between 1800 and ${currentYear}`)).not.toBeInTheDocument();
      });
      
      // Also test that the year error is not among the displayed errors
      // (other fields will still have validation errors)
      expect(screen.queryByText(/Year must be between/)).not.toBeInTheDocument();
    });

    it('validates year range with invalid year (edge case)', async () => {
      renderComponent();
      
      const currentYear = new Date().getFullYear();
      const yearSelect = screen.getByDisplayValue('Select Year');
      
      // To test the validation logic for invalid years, we need to simulate
      // setting an invalid year that bypasses the dropdown restrictions
      // We can do this by directly changing the value to something invalid
      
      // First set a valid year to avoid the "required" error
      fireEvent.change(yearSelect, { target: { value: '2020' } });
      
      // Now manually set an invalid year by directly modifying the select element
      // This simulates what would happen if someone manipulated the DOM
      Object.defineProperty(yearSelect, 'value', {
        writable: true,
        value: '1700'
      });
      
      // Trigger a change event to update the component state
      fireEvent.change(yearSelect, { target: { value: '1700' } });
      
      const submitButton = screen.getByRole('button', { name: /Get Started/ });
      fireEvent.click(submitButton);
      
      // Should show year validation error for invalid year
      await waitFor(() => {
        expect(screen.getByText(`Year must be between 1800 and ${currentYear}`)).toBeInTheDocument();
      });
    });

    it('validates minimum home value', async () => {
      renderComponent();
      
      const homeValueInput = screen.getByPlaceholderText('$ 450,000');
      fireEvent.change(homeValueInput, { target: { value: '5000' } });
      
      const submitButton = screen.getByRole('button', { name: /Get Started/ });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText('Home value must be at least $10,000')).toBeInTheDocument();
      });
    });

    it('validates maximum home value', async () => {
      renderComponent();
      
      const homeValueInput = screen.getByPlaceholderText('$ 450,000');
      fireEvent.change(homeValueInput, { target: { value: '60000000' } });
      
      const submitButton = screen.getByRole('button', { name: /Get Started/ });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText('Home value cannot exceed $50,000,000')).toBeInTheDocument();
      });
    });

    it('validates street address length', async () => {
      renderComponent();
      
      const streetInput = screen.getByPlaceholderText('Enter street address');
      fireEvent.change(streetInput, { target: { value: '123' } });
      
      const submitButton = screen.getByRole('button', { name: /Get Started/ });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText('Street address must be at least 5 characters')).toBeInTheDocument();
      });
    });
  });

  describe('Error Clearing', () => {
    it('clears errors when user corrects input', async () => {
      renderComponent();
      
      // Trigger validation errors
      const submitButton = screen.getByRole('button', { name: /Get Started/ });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText('Year built is required')).toBeInTheDocument();
      });
      
      // Fix the error
      const yearSelect = screen.getByDisplayValue('Select Year');
      fireEvent.change(yearSelect, { target: { value: '2020' } });
      
      await waitFor(() => {
        expect(screen.queryByText('Year built is required')).not.toBeInTheDocument();
      });
    });
  });

  describe('Optional Fields', () => {
    const fillValidForm = () => {
      // Select year
      const yearSelect = screen.getByDisplayValue('Select Year');
      fireEvent.change(yearSelect, { target: { value: '2020' } });
      
      // Fill home value
      const homeValueInput = screen.getByPlaceholderText('$ 450,000');
      fireEvent.change(homeValueInput, { target: { value: '500000' } });
      
      // Fill square footage
      const sqftInput = screen.getByPlaceholderText('e.g., 1,800');
      fireEvent.change(sqftInput, { target: { value: '2000' } });
      
      // Fill address
      const streetInput = screen.getByPlaceholderText('Enter street address');
      fireEvent.change(streetInput, { target: { value: '123 Main Street' } });
      
      const cityInput = screen.getByPlaceholderText('City');
      fireEvent.change(cityInput, { target: { value: 'Los Angeles' } });
      
      const stateSelect = screen.getByDisplayValue('Select State');
      fireEvent.change(stateSelect, { target: { value: 'CA' } });
      
      const zipInput = screen.getByPlaceholderText('90001');
      fireEvent.change(zipInput, { target: { value: '90210' } });
    };

    it('allows empty current provider field', async () => {
      const mockOnNext = jest.fn();
      renderComponent({ onNext: mockOnNext });
      
      fillValidForm();
      
      const submitButton = screen.getByRole('button', { name: /Get Started/ });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(mockOnNext).toHaveBeenCalledWith(
          expect.objectContaining({
            currentProvider: ''
          })
        );
      });
    });

    it('includes current provider when filled', async () => {
      const mockOnNext = jest.fn();
      renderComponent({ onNext: mockOnNext });
      
      fillValidForm();
      
      const providerInput = screen.getByPlaceholderText('Type your provider');
      fireEvent.change(providerInput, { target: { value: 'State Farm' } });
      
      const submitButton = screen.getByRole('button', { name: /Get Started/ });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(mockOnNext).toHaveBeenCalledWith(
          expect.objectContaining({
            currentProvider: 'State Farm'
          })
        );
      });
    });
  });
});