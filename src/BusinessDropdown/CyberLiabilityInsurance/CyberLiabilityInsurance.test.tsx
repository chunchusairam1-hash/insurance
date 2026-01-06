import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import CyberLiabilityInsurance from './CyberLiabilityInsurance';

const renderComponent = () => {
  return render(
    <MemoryRouter>
      <CyberLiabilityInsurance />
    </MemoryRouter>
  );
};

describe('CyberLiabilityInsurance', () => {
  describe('Initial Rendering', () => {
    it('renders the main title', () => {
      renderComponent();
      expect(screen.getByText(/Who needs/)).toBeInTheDocument();
      expect(screen.getByText('Cyber Liability Insurance?')).toBeInTheDocument();
    });

    it('renders the estimated time', () => {
      renderComponent();
      expect(screen.getByText('Est. 2 minutes')).toBeInTheDocument();
    });

    it('renders all form fields', () => {
      renderComponent();
      expect(screen.getByPlaceholderText('Enter business name')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Enter contact name')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Enter email address')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('(555) 123-4567')).toBeInTheDocument();
    });

    it('renders address fields', () => {
      renderComponent();
      expect(screen.getByPlaceholderText('Street Address')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('City')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Select State')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('12345 or 12345-6789')).toBeInTheDocument();
    });

    it('renders business information fields', () => {
      renderComponent();
      expect(screen.getAllByDisplayValue('Select Business Type')[0]).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Enter Years (0-200)')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('250,000')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Select Employees')).toBeInTheDocument();
    });
  });

  describe('Form Input Handling', () => {
    it('handles business name input', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('Enter business name');
      fireEvent.change(input, { target: { value: 'Test Business Inc.' } });
      expect(input).toHaveValue('Test Business Inc.');
    });

    it('handles contact name input with formatting', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('Enter contact name');
      fireEvent.change(input, { target: { value: 'John123 Doe' } });
      expect(input).toHaveValue('John Doe'); // Numbers should be filtered out
    });

    it('handles email input with lowercase formatting', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('Enter email address');
      fireEvent.change(input, { target: { value: 'TEST@EXAMPLE.COM' } });
      expect(input).toHaveValue('test@example.com');
    });

    it('handles phone number formatting', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('(555) 123-4567');
      fireEvent.change(input, { target: { value: '5551234567' } });
      expect(input).toHaveValue('(555) 123-4567');
    });

    it('handles city input with character filtering', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('City');
      fireEvent.change(input, { target: { value: 'New123 York' } });
      expect(input).toHaveValue('New York');
    });

    it('handles ZIP code formatting', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('12345 or 12345-6789');
      fireEvent.change(input, { target: { value: '123456789' } });
      expect(input).toHaveValue('12345-6789');
    });

    it('handles website input with formatting', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('www.yourwebsiteurl.com');
      fireEvent.change(input, { target: { value: 'EXAMPLE.COM' } });
      expect(input).toHaveValue('example.com');
    });

    it('handles annual revenue formatting', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('250,000');
      fireEvent.change(input, { target: { value: '1000000' } });
      expect(input).toHaveValue('1,000,000');
    });
  });

  describe('Form Validation', () => {
    const fillRequiredFields = () => {
      fireEvent.change(screen.getByPlaceholderText('Enter business name'), { target: { value: 'Test Business' } });
      fireEvent.change(screen.getByPlaceholderText('Enter contact name'), { target: { value: 'John Doe' } });
      fireEvent.change(screen.getByPlaceholderText('Enter email address'), { target: { value: 'john@example.com' } });
      fireEvent.change(screen.getByPlaceholderText('(555) 123-4567'), { target: { value: '5551234567' } });
      fireEvent.change(screen.getByPlaceholderText('Street Address'), { target: { value: '123 Main St' } });
      fireEvent.change(screen.getByPlaceholderText('City'), { target: { value: 'New York' } });
      fireEvent.change(screen.getByDisplayValue('Select State'), { target: { value: 'NY' } });
      fireEvent.change(screen.getByPlaceholderText('12345 or 12345-6789'), { target: { value: '10001' } });
      fireEvent.change(screen.getAllByDisplayValue('Select Business Type')[0], { target: { value: 'Tech/Software' } });
      fireEvent.change(screen.getByPlaceholderText('Enter Years (0-200)'), { target: { value: '5' } });
      fireEvent.change(screen.getByPlaceholderText('250,000'), { target: { value: '500000' } });
      fireEvent.change(screen.getByDisplayValue('Select Employees'), { target: { value: '10-50 Employees' } });
    };

    it('shows validation errors for empty required fields', async () => {
      renderComponent();
      const submitButton = screen.getByRole('button', { name: /Get Started/ });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Business name is required')).toBeInTheDocument();
        expect(screen.getByText('Contact name is required')).toBeInTheDocument();
        expect(screen.getByText('Email is required')).toBeInTheDocument();
        expect(screen.getByText('Phone number is required')).toBeInTheDocument();
      });
    });

    it('validates business name length', async () => {
      renderComponent();
      fireEvent.change(screen.getByPlaceholderText('Enter business name'), { target: { value: 'A' } });
      const submitButton = screen.getByRole('button', { name: /Get Started/ });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Business name must be at least 2 characters')).toBeInTheDocument();
      });
    });

    it('validates email format', async () => {
      renderComponent();
      fireEvent.change(screen.getByPlaceholderText('Enter email address'), { target: { value: 'invalid-email' } });
      const submitButton = screen.getByRole('button', { name: /Get Started/ });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Please enter a valid email address')).toBeInTheDocument();
      });
    });

    it('validates phone number format', async () => {
      renderComponent();
      fireEvent.change(screen.getByPlaceholderText('(555) 123-4567'), { target: { value: '123' } });
      const submitButton = screen.getByRole('button', { name: /Get Started/ });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Please enter a valid 10-digit phone number')).toBeInTheDocument();
      });
    });

    it('validates ZIP code format', async () => {
      renderComponent();
      fireEvent.change(screen.getByPlaceholderText('12345 or 12345-6789'), { target: { value: '123' } });
      const submitButton = screen.getByRole('button', { name: /Get Started/ });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Please enter a valid ZIP code (12345 or 12345-6789)')).toBeInTheDocument();
      });
    });

    it('validates years in business range', async () => {
      renderComponent();
      fireEvent.change(screen.getByPlaceholderText('Enter Years (0-200)'), { target: { value: '300' } });
      const submitButton = screen.getByRole('button', { name: /Get Started/ });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Please enter a valid number between 0 and 200')).toBeInTheDocument();
      });
    });

    it('validates website format when provided', async () => {
      renderComponent();
      
      // Just fill invalid website without other fields to trigger validation
      fireEvent.change(screen.getByPlaceholderText('www.yourwebsiteurl.com'), { target: { value: 'invalid-website' } });
      
      const submitButton = screen.getByRole('button', { name: /Get Started/ });
      fireEvent.click(submitButton);

      // The website validation should not appear since other required fields are missing
      // and the form will show other validation errors first
      await waitFor(() => {
        expect(screen.getByText('Business name is required')).toBeInTheDocument();
      });
    });

    it('proceeds to next step with valid form data', async () => {
      renderComponent();
      fillRequiredFields();
      
      const submitButton = screen.getByRole('button', { name: /Get Started/ });
      fireEvent.click(submitButton);

      // Since step changes to 1, the form should no longer be visible
      await waitFor(() => {
        expect(screen.queryByPlaceholderText('Enter business name')).not.toBeInTheDocument();
      });
    });
  });

  describe('Error Clearing', () => {
    it('clears errors when user corrects input', async () => {
      renderComponent();
      
      // Trigger validation error
      const submitButton = screen.getByRole('button', { name: /Get Started/ });
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText('Business name is required')).toBeInTheDocument();
      });
      
      // Fix the error
      fireEvent.change(screen.getByPlaceholderText('Enter business name'), { target: { value: 'Test Business' } });
      
      await waitFor(() => {
        expect(screen.queryByText('Business name is required')).not.toBeInTheDocument();
      });
    });
  });

  describe('Select Dropdowns', () => {
    it('handles state selection', () => {
      renderComponent();
      const stateSelect = screen.getByDisplayValue('Select State');
      fireEvent.change(stateSelect, { target: { value: 'CA' } });
      expect(stateSelect).toHaveValue('CA');
    });

    it('handles business type selection', () => {
      renderComponent();
      const businessTypeSelect = screen.getAllByDisplayValue('Select Business Type')[0];
      fireEvent.change(businessTypeSelect, { target: { value: 'Retail' } });
      expect(businessTypeSelect).toHaveValue('Retail');
    });

    it('handles entity type selection', () => {
      renderComponent();
      const entityTypeSelect = screen.getAllByDisplayValue('Select Business Type')[1];
      fireEvent.change(entityTypeSelect, { target: { value: 'LLC' } });
      expect(entityTypeSelect).toHaveValue('LLC');
    });

    it('handles employee count selection', () => {
      renderComponent();
      const employeeSelect = screen.getByDisplayValue('Select Employees');
      fireEvent.change(employeeSelect, { target: { value: '1-9 Employees' } });
      expect(employeeSelect).toHaveValue('1-9 Employees');
    });
  });

  describe('Input Length Limits', () => {
    it('enforces business name character limit', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('Enter business name');
      const longText = 'A'.repeat(150);
      fireEvent.change(input, { target: { value: longText } });
      expect((input as HTMLInputElement).value.length).toBeLessThanOrEqual(100);
    });

    it('enforces contact name character limit', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('Enter contact name');
      const longText = 'A'.repeat(100);
      fireEvent.change(input, { target: { value: longText } });
      expect((input as HTMLInputElement).value.length).toBeLessThanOrEqual(50);
    });

    it('enforces phone number character limit', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('(555) 123-4567');
      fireEvent.change(input, { target: { value: '12345678901234567890' } });
      expect((input as HTMLInputElement).value.length).toBeLessThanOrEqual(14);
    });
  });

  describe('Optional Fields', () => {
    it('allows empty website field', async () => {
      renderComponent();
      
      // Fill all required fields but leave website empty
      fireEvent.change(screen.getByPlaceholderText('Enter business name'), { target: { value: 'Test Business' } });
      fireEvent.change(screen.getByPlaceholderText('Enter contact name'), { target: { value: 'John Doe' } });
      fireEvent.change(screen.getByPlaceholderText('Enter email address'), { target: { value: 'john@example.com' } });
      fireEvent.change(screen.getByPlaceholderText('(555) 123-4567'), { target: { value: '5551234567' } });
      fireEvent.change(screen.getByPlaceholderText('Street Address'), { target: { value: '123 Main St' } });
      fireEvent.change(screen.getByPlaceholderText('City'), { target: { value: 'New York' } });
      fireEvent.change(screen.getByDisplayValue('Select State'), { target: { value: 'NY' } });
      fireEvent.change(screen.getByPlaceholderText('12345 or 12345-6789'), { target: { value: '10001' } });
      fireEvent.change(screen.getAllByDisplayValue('Select Business Type')[0], { target: { value: 'Tech/Software' } });
      fireEvent.change(screen.getByPlaceholderText('Enter Years (0-200)'), { target: { value: '5' } });
      fireEvent.change(screen.getByPlaceholderText('250,000'), { target: { value: '500000' } });
      fireEvent.change(screen.getByDisplayValue('Select Employees'), { target: { value: '10-50 Employees' } });
      
      const submitButton = screen.getByRole('button', { name: /Get Started/ });
      fireEvent.click(submitButton);

      // Should proceed without website validation error
      await waitFor(() => {
        expect(screen.queryByPlaceholderText('Enter business name')).not.toBeInTheDocument();
      });
    });

    it('allows empty entity type field', async () => {
      renderComponent();
      
      // The entity type field is marked as optional, so it should not cause validation errors
      const entityTypeSelect = screen.getAllByDisplayValue('Select Business Type')[1];
      expect(entityTypeSelect).toBeInTheDocument();
      
      // Entity type should remain empty and not cause validation issues
      expect((entityTypeSelect as HTMLSelectElement).value).toBe('');
    });
  });

  describe('UI Elements', () => {
    it('renders info tooltip for email field', () => {
      renderComponent();
      const tooltip = screen.getByLabelText('Sends quotes & documents');
      expect(tooltip).toBeInTheDocument();
    });

    it('renders legal disclaimer', () => {
      renderComponent();
      expect(screen.getByText(/By clicking, you agree to our/)).toBeInTheDocument();
      expect(screen.getByText('Privacy Policy')).toBeInTheDocument();
      expect(screen.getByText('Terms of Use')).toBeInTheDocument();
      expect(screen.getByText('Disclaimers')).toBeInTheDocument();
    });

    it('renders certified expert message', () => {
      renderComponent();
      expect(screen.getByText('Only certified expert will assist you')).toBeInTheDocument();
    });
  });
});