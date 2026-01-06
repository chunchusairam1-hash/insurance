import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import BusinessInfo from './BusinessInfo';
import { MemoryRouter } from 'react-router-dom';

// Mock dependencies
jest.mock('../../components/HeadersBar', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "header-bar" }, 'HeaderBar'),
}));

jest.mock('../../components/StepBar', () => ({
  __esModule: true,
  default: ({ steps, active, progressLabel }: any) => (
    require('react').createElement('div', { "data-testid": "step-bar" },
      require('react').createElement('div', null, progressLabel),
      require('react').createElement('div', null, steps[active])
    )
  ),
}));

describe('BusinessInfo Component', () => {
  const mockOnSubmit = jest.fn();
  const mockOnNext = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  describe('Rendering', () => {
    it('should render the component with all form fields', () => {
      render(<MemoryRouter><BusinessInfo onSubmit={mockOnSubmit} onNext={mockOnNext} /></MemoryRouter>);

      expect(screen.getByText(/Who needs/i)).toBeInTheDocument();
      expect(screen.getByText(/Business Insurance/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Enter business name')).toBeInTheDocument();
      expect(screen.getByText('Business Type')).toBeInTheDocument();
      expect(screen.getByText('Industry')).toBeInTheDocument();
      expect(screen.getByText('Federal Tax ID(EIN)')).toBeInTheDocument();
      expect(screen.getByText('Year Established')).toBeInTheDocument();
      expect(screen.getByText('Number of Employees')).toBeInTheDocument();
      expect(screen.getByText('Annual Revenue')).toBeInTheDocument();
    });

    it('should render HeaderBar and StepBar', () => {
      render(<MemoryRouter><BusinessInfo onSubmit={mockOnSubmit} onNext={mockOnNext} /></MemoryRouter>);

      expect(screen.getByTestId('header-bar')).toBeInTheDocument();
      expect(screen.getByTestId('step-bar')).toBeInTheDocument();
    });

    it('should render contact person section', () => {
      render(<MemoryRouter><BusinessInfo onSubmit={mockOnSubmit} onNext={mockOnNext} /></MemoryRouter>);

      expect(screen.getByText('Contact Person Info')).toBeInTheDocument();
      expect(screen.getByText('Full Name')).toBeInTheDocument();
      expect(screen.getByText('Title/Position')).toBeInTheDocument();
      expect(screen.getByText('Phone Number')).toBeInTheDocument();
      expect(screen.getByText('Email')).toBeInTheDocument();
    });

    it('should render submit button', () => {
      render(<MemoryRouter><BusinessInfo onSubmit={mockOnSubmit} onNext={mockOnNext} /></MemoryRouter>);

      expect(screen.getByRole('button', { name: /Get Started/i })).toBeInTheDocument();
    });
  });

  describe('Form Input Handling', () => {
    it('should update business name field', () => {
      render(<MemoryRouter><BusinessInfo onSubmit={mockOnSubmit} onNext={mockOnNext} /></MemoryRouter>);

      const input = screen.getByPlaceholderText('Enter business name') as HTMLInputElement;
      fireEvent.change(input, { target: { value: 'Test Company' } });

      expect(input.value).toBe('Test Company');
    });

    it('should update business type select', () => {
      render(<MemoryRouter><BusinessInfo onSubmit={mockOnSubmit} onNext={mockOnNext} /></MemoryRouter>);

      const select = screen.getAllByRole('combobox')[0] as HTMLSelectElement;
      fireEvent.change(select, { target: { value: 'LLC' } });

      expect(select.value).toBe('LLC');
    });

    it('should update industry select', () => {
      render(<MemoryRouter><BusinessInfo onSubmit={mockOnSubmit} onNext={mockOnNext} /></MemoryRouter>);

      const selects = screen.getAllByRole('combobox');
      const industrySelect = selects[1] as HTMLSelectElement;
      fireEvent.change(industrySelect, { target: { value: 'Technology' } });

      expect(industrySelect.value).toBe('Technology');
    });

    it('should format EIN with hyphen', () => {
      render(<MemoryRouter><BusinessInfo onSubmit={mockOnSubmit} onNext={mockOnNext} /></MemoryRouter>);

      const input = screen.getByPlaceholderText('12-3456789') as HTMLInputElement;
      fireEvent.change(input, { target: { value: '123456789' } });

      expect(input.value).toBe('12-3456789');
    });

    it('should limit year to 4 digits', () => {
      render(<MemoryRouter><BusinessInfo onSubmit={mockOnSubmit} onNext={mockOnNext} /></MemoryRouter>);

      const input = screen.getByPlaceholderText('YYYY') as HTMLInputElement;
      fireEvent.change(input, { target: { value: '20231' } });

      expect(input.value).toBe('2023');
    });

    it('should format phone number', () => {
      render(<MemoryRouter><BusinessInfo onSubmit={mockOnSubmit} onNext={mockOnNext} /></MemoryRouter>);

      const input = screen.getByPlaceholderText('(555) 123-4567') as HTMLInputElement;
      fireEvent.change(input, { target: { value: '5551234567' } });

      expect(input.value).toBe('(555) 123-4567');
    });

    it('should update email field', () => {
      render(<MemoryRouter><BusinessInfo onSubmit={mockOnSubmit} onNext={mockOnNext} /></MemoryRouter>);

      const inputs = screen.getAllByRole('textbox');
      const emailInput = inputs.find(input => (input as HTMLInputElement).type === 'email') as HTMLInputElement;
      fireEvent.change(emailInput, { target: { value: 'test@example.com' } });

      expect(emailInput.value).toBe('test@example.com');
    });
  });

  describe('Validation', () => {
    it('should show validation errors when submitting empty form', async () => {
      render(<MemoryRouter><BusinessInfo onSubmit={mockOnSubmit} onNext={mockOnNext} /></MemoryRouter>);

      const submitButton = screen.getByRole('button', { name: /Get Started/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Business name is required')).toBeInTheDocument();
        expect(screen.getByText('Business type is required')).toBeInTheDocument();
        expect(screen.getByText('Industry is required')).toBeInTheDocument();
      });

      expect(mockOnSubmit).not.toHaveBeenCalled();
      expect(mockOnNext).not.toHaveBeenCalled();
    });

    it('should validate EIN format', async () => {
      render(<MemoryRouter><BusinessInfo onSubmit={mockOnSubmit} onNext={mockOnNext} /></MemoryRouter>);

      const einInput = screen.getByPlaceholderText('12-3456789');
      fireEvent.change(einInput, { target: { value: '123' } });

      const submitButton = screen.getByRole('button', { name: /Get Started/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('EIN must be 9 digits (XX-XXXXXXX)')).toBeInTheDocument();
      });
    });

    it('should validate year established range', async () => {
      render(<MemoryRouter><BusinessInfo onSubmit={mockOnSubmit} onNext={mockOnNext} /></MemoryRouter>);

      const yearInput = screen.getByPlaceholderText('YYYY');
      fireEvent.change(yearInput, { target: { value: '1700' } });

      const submitButton = screen.getByRole('button', { name: /Get Started/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/Year must be between 1800 and/i)).toBeInTheDocument();
      });
    });

    it('should validate email format', async () => {
      render(<MemoryRouter><BusinessInfo onSubmit={mockOnSubmit} onNext={mockOnNext} /></MemoryRouter>);

      const inputs = screen.getAllByRole('textbox');
      const emailInput = inputs.find(input => (input as HTMLInputElement).type === 'email') as HTMLInputElement;
      fireEvent.change(emailInput, { target: { value: 'invalid-email' } });

      const submitButton = screen.getByRole('button', { name: /Get Started/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Invalid email format')).toBeInTheDocument();
      });
    });

    it('should validate phone number length', async () => {
      render(<MemoryRouter><BusinessInfo onSubmit={mockOnSubmit} onNext={mockOnNext} /></MemoryRouter>);

      const phoneInput = screen.getByPlaceholderText('(555) 123-4567');
      fireEvent.change(phoneInput, { target: { value: '123' } });

      const submitButton = screen.getByRole('button', { name: /Get Started/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Phone number must be 10 digits')).toBeInTheDocument();
      });
    });

    it('should validate zip code format', async () => {
      render(<MemoryRouter><BusinessInfo onSubmit={mockOnSubmit} onNext={mockOnNext} /></MemoryRouter>);

      const zipInput = screen.getByPlaceholderText('Zip Code');
      fireEvent.change(zipInput, { target: { value: '123' } });

      const submitButton = screen.getByRole('button', { name: /Get Started/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Invalid zip code format')).toBeInTheDocument();
      });
    });

    it('should clear error when user types in field', async () => {
      render(<MemoryRouter><BusinessInfo onSubmit={mockOnSubmit} onNext={mockOnNext} /></MemoryRouter>);

      const submitButton = screen.getByRole('button', { name: /Get Started/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Business name is required')).toBeInTheDocument();
      });

      const input = screen.getByPlaceholderText('Enter business name');
      fireEvent.change(input, { target: { value: 'Test Company' } });

      await waitFor(() => {
        expect(screen.queryByText('Business name is required')).not.toBeInTheDocument();
      });
    });
  });

  describe('Form Submission', () => {
    const fillValidForm = async () => {
      // Business Name
      const businessNameInput = screen.getByPlaceholderText('Enter business name');
      fireEvent.change(businessNameInput, { target: { value: 'Test Company' } });

      // Business Type
      const businessTypeSelect = screen.getAllByRole('combobox')[0];
      fireEvent.change(businessTypeSelect, { target: { value: 'LLC' } });

      // Industry
      const industrySelect = screen.getAllByRole('combobox')[1];
      fireEvent.change(industrySelect, { target: { value: 'Technology' } });

      // EIN
      const einInput = screen.getByPlaceholderText('12-3456789');
      fireEvent.change(einInput, { target: { value: '123456789' } });

      // Year
      const yearInput = screen.getByPlaceholderText('YYYY');
      fireEvent.change(yearInput, { target: { value: '2020' } });

      // Employees
      const employeesSelect = screen.getAllByRole('combobox')[2];
      fireEvent.change(employeesSelect, { target: { value: '1–9 Employees' } });

      // Revenue
      const revenueInput = screen.getByPlaceholderText('250,000');
      fireEvent.change(revenueInput, { target: { value: '250000' } });

      // Street
      const streetInput = screen.getByPlaceholderText('Street Address');
      fireEvent.change(streetInput, { target: { value: '123 Main St' } });

      // City
      const cityInput = screen.getByPlaceholderText('City');
      fireEvent.change(cityInput, { target: { value: 'New York' } });

      // State
      const stateSelect = screen.getAllByRole('combobox')[3];
      fireEvent.change(stateSelect, { target: { value: 'NY' } });

      // Zip
      const zipInput = screen.getByPlaceholderText('Zip Code');
      fireEvent.change(zipInput, { target: { value: '10001' } });

      // Full Name
      const fullNameInput = screen.getByLabelText(/Full Name/i);
      fireEvent.change(fullNameInput, { target: { value: 'John Doe' } });

      // Phone
      const phoneInput = screen.getByPlaceholderText('(555) 123-4567');
      fireEvent.change(phoneInput, { target: { value: '5552234567' } });

      // Email
      const emailInput = screen.getByLabelText(/Email/i);
      fireEvent.change(emailInput, { target: { value: 'john@example.com' } });
    };

    it('should call callbacks when form is valid', async () => {
      render(<MemoryRouter><BusinessInfo onSubmit={mockOnSubmit} onNext={mockOnNext} /></MemoryRouter>);

      await fillValidForm();

      const submitButton = screen.getByRole('button', { name: /Get Started/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalled();
        expect(mockOnNext).toHaveBeenCalled();
      });
    });

    it('should validate all required fields before submission', async () => {
      render(<MemoryRouter><BusinessInfo onSubmit={mockOnSubmit} onNext={mockOnNext} /></MemoryRouter>);

      // Fill only some fields
      fireEvent.change(screen.getByPlaceholderText('Enter business name'), { target: { value: 'Test' } });
      fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: 'LLC' } });

      const submitButton = screen.getByRole('button', { name: /Get Started/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        // Should show validation errors for missing fields
        expect(screen.getByText('Industry is required')).toBeInTheDocument();
      });

      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    it('should not submit form with invalid data', async () => {
      render(<MemoryRouter><BusinessInfo onSubmit={mockOnSubmit} onNext={mockOnNext} /></MemoryRouter>);

      const submitButton = screen.getByRole('button', { name: /Get Started/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockOnSubmit).not.toHaveBeenCalled();
        expect(mockOnNext).not.toHaveBeenCalled();
      });
    });
  });

  describe('Input Formatting', () => {
    it('should only allow digits in year field', () => {
      render(<MemoryRouter><BusinessInfo onSubmit={mockOnSubmit} onNext={mockOnNext} /></MemoryRouter>);

      const input = screen.getByPlaceholderText('YYYY') as HTMLInputElement;
      fireEvent.change(input, { target: { value: 'abc2023' } });

      expect(input.value).toBe('2023');
    });

    it('should only allow digits in EIN field', () => {
      render(<MemoryRouter><BusinessInfo onSubmit={mockOnSubmit} onNext={mockOnNext} /></MemoryRouter>);

      const input = screen.getByPlaceholderText('12-3456789') as HTMLInputElement;
      fireEvent.change(input, { target: { value: 'abc123def456ghi789' } });

      expect(input.value).toBe('12-3456789');
    });

    it('should format revenue with commas allowed', () => {
      render(<MemoryRouter><BusinessInfo onSubmit={mockOnSubmit} onNext={mockOnNext} /></MemoryRouter>);

      const input = screen.getByPlaceholderText('250,000') as HTMLInputElement;
      fireEvent.change(input, { target: { value: '250,000' } });

      expect(input.value).toBe('250,000');
    });

    it('should handle partial phone number formatting', () => {
      render(<MemoryRouter><BusinessInfo onSubmit={mockOnSubmit} onNext={mockOnNext} /></MemoryRouter>);

      const input = screen.getByPlaceholderText('(555) 123-4567') as HTMLInputElement;

      fireEvent.change(input, { target: { value: '555' } });
      expect(input.value).toBe('(555');

      fireEvent.change(input, { target: { value: '5551234' } });
      expect(input.value).toBe('(555) 123-4');
    });
  });

  describe('Dropdown Options', () => {
    it('should render all business type options', () => {
      render(<MemoryRouter><BusinessInfo onSubmit={mockOnSubmit} onNext={mockOnNext} /></MemoryRouter>);

      const businessTypes = ['LLC', 'S-Corp', 'C-Corp', 'Sole Proprietor', 'Partnership', 'Non-Profit'];
      businessTypes.forEach(type => {
        expect(screen.getByText(type)).toBeInTheDocument();
      });
    });

    it('should render all industry options', () => {
      render(<MemoryRouter><BusinessInfo onSubmit={mockOnSubmit} onNext={mockOnNext} /></MemoryRouter>);

      const industries = ['Construction', 'Retail', 'Healthcare', 'Technology', 'Hospitality', 'Other'];
      industries.forEach(industry => {
        expect(screen.getByText(industry)).toBeInTheDocument();
      });
    });

    it('should render all employee range options', () => {
      render(<MemoryRouter><BusinessInfo onSubmit={mockOnSubmit} onNext={mockOnNext} /></MemoryRouter>);

      const employeeRanges = ['1–9 Employees', '10–50 Employees', '51–200 Employees', '200+ Employees'];
      employeeRanges.forEach(range => {
        expect(screen.getByText(range)).toBeInTheDocument();
      });
    });

    it('should render all state options', () => {
      render(<MemoryRouter><BusinessInfo onSubmit={mockOnSubmit} onNext={mockOnNext} /></MemoryRouter>);

      const states = ['CA', 'NY', 'TX', 'FL'];
      states.forEach(state => {
        expect(screen.getByText(state)).toBeInTheDocument();
      });
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty callbacks gracefully', async () => {
      render(<MemoryRouter><BusinessInfo /></MemoryRouter>);

      const submitButton = screen.getByRole('button', { name: /Get Started/i });

      expect(() => fireEvent.click(submitButton)).not.toThrow();
    });

    it('should handle custom className prop', () => {
      const { container } = render(<MemoryRouter><BusinessInfo className="custom-class" /></MemoryRouter>);

      const section = container.querySelector('section');
      expect(section).toHaveClass('custom-class');
    });

    it('should validate phone with invalid area code', async () => {
      render(<MemoryRouter><BusinessInfo onSubmit={mockOnSubmit} onNext={mockOnNext} /></MemoryRouter>);

      const phoneInput = screen.getByPlaceholderText('(555) 123-4567');
      fireEvent.change(phoneInput, { target: { value: '0551234567' } });

      const submitButton = screen.getByRole('button', { name: /Get Started/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Invalid area code')).toBeInTheDocument();
      });
    });

    it('should accept valid 5-digit zip code', async () => {
      render(<MemoryRouter><BusinessInfo onSubmit={mockOnSubmit} onNext={mockOnNext} /></MemoryRouter>);

      const zipInput = screen.getByPlaceholderText('Zip Code');
      fireEvent.change(zipInput, { target: { value: '12345' } });

      const submitButton = screen.getByRole('button', { name: /Get Started/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.queryByText('Invalid zip code format')).not.toBeInTheDocument();
      });
    });

    it('should accept valid 9-digit zip code', async () => {
      render(<MemoryRouter><BusinessInfo onSubmit={mockOnSubmit} onNext={mockOnNext} /></MemoryRouter>);

      const zipInput = screen.getByPlaceholderText('Zip Code');
      fireEvent.change(zipInput, { target: { value: '12345-6789' } });

      const submitButton = screen.getByRole('button', { name: /Get Started/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.queryByText('Invalid zip code format')).not.toBeInTheDocument();
      });
    });
  });

  describe('Accessibility', () => {
    it('should have proper form structure', () => {
      render(<MemoryRouter><BusinessInfo onSubmit={mockOnSubmit} onNext={mockOnNext} /></MemoryRouter>);

      const form = screen.getByRole('button', { name: /Get Started/i }).closest('form');
      expect(form).toBeInTheDocument();
      expect(form).toHaveAttribute('noValidate');
    });

    it('should associate labels with inputs', () => {
      render(<MemoryRouter><BusinessInfo onSubmit={mockOnSubmit} onNext={mockOnNext} /></MemoryRouter>);

      expect(screen.getByText('Business Name')).toBeInTheDocument();
      expect(screen.getByText('Email')).toBeInTheDocument();
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));