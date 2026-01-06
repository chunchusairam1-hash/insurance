import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import ProfessionalLiabilityStart from './ProfessionalLiabilityStart';
import { MemoryRouter } from 'react-router-dom';

// Mock all external components
jest.mock('../../components/HeadersBar', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "header-bar" }, "Header Bar")
}));

jest.mock('../../components/StatsSatisfaction', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "stats-satisfaction" }, "Stats Satisfaction")
}));

jest.mock('../../components/StepProgressBarLiability', () => ({
  ProfessionalLiabilityStepBar: ({ step }: { step: number }) =>
    require('react').createElement('div', { "data-testid": "step-bar" }, `Step ${step}`),
}));

jest.mock('./CoverageRequirements', () => {
  return function MockCoverageRequirements({ onBack, onContinue }: { onBack: () => void; onContinue: (data: Record<string, unknown>) => void }) {
    return require('react').createElement('div', { "data-testid": "coverage-requirements" }, [
      require('react').createElement('button', { key: 'back', onClick: onBack }, "Back"),
      require('react').createElement('button', { key: 'continue', onClick: () => onContinue({}) }, "Continue")
    ]);
  };
});

jest.mock('./RiskAssessment', () => {
  return function MockRiskAssessment({ onBack, onContinue }: { onBack: () => void; onContinue: (data: Record<string, unknown>) => void }) {
    return require('react').createElement('div', { "data-testid": "risk-assessment" }, [
      require('react').createElement('button', { key: 'back', onClick: onBack }, "Back"),
      require('react').createElement('button', { key: 'continue', onClick: () => onContinue({}) }, "Continue")
    ]);
  };
});

jest.mock('./ConsentSubmit', () => {
  return function MockConsentSubmit({ onBack, onEditBusiness, onSubmit }: { onBack: () => void; onEditBusiness: () => void; onSubmit: () => void }) {
    return require('react').createElement('div', { "data-testid": "consent-submit" }, [
      require('react').createElement('button', { key: 'back', onClick: onBack }, "Back"),
      require('react').createElement('button', { key: 'edit', onClick: onEditBusiness }, "Edit Business"),
      require('react').createElement('button', { key: 'submit', onClick: onSubmit }, "Submit")
    ]);
  };
});

jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}-icon`, ...props });
  }
}));

describe('ProfessionalLiabilityStart Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  // ===== Initial Rendering Tests =====
  describe('Initial Rendering - Step 0', () => {
    it('should render the business information form', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      expect(screen.getByText(/Who needs/i)).toBeInTheDocument();
      expect(screen.getByText(/Professional Liability Insurance/i)).toBeInTheDocument();
    });

    it('should render all form fields', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      expect(screen.getByText('Business Name')).toBeInTheDocument();
      expect(screen.getByText('Contact Name')).toBeInTheDocument();
      expect(screen.getByText('Contact Email')).toBeInTheDocument();
      expect(screen.getByText('Contact Phone')).toBeInTheDocument();
      expect(screen.getByText('Business Address')).toBeInTheDocument();
      expect(screen.getByText('Type of Business/Profession')).toBeInTheDocument();
      expect(screen.getByText('Number of Employees')).toBeInTheDocument();
      expect(screen.getByText('Years in Business')).toBeInTheDocument();
      expect(screen.getByText('Annual Revenue')).toBeInTheDocument();
      expect(screen.getByText('Description of Services')).toBeInTheDocument();
      expect(screen.getByText('States of Operation')).toBeInTheDocument();
    });

    it('should render Get Started button', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      expect(screen.getByRole('button', { name: /get started/i })).toBeInTheDocument();
    });

    it('should render estimated time', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      expect(screen.getByText(/Est. 2 minutes/i)).toBeInTheDocument();
    });
  });

  // ===== Form Input Handling Tests =====
  describe('Form Input Handling', () => {
    it('should update business name field', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      const inputs = screen.getAllByRole('textbox');
      const input = inputs[0]; // Business Name is first textbox
      fireEvent.change(input, { target: { value: 'Acme Corp' } });
      expect(input).toHaveValue('Acme Corp');
    });

    it('should update contact name field', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      const inputs = screen.getAllByRole('textbox');
      const input = inputs[1]; // Contact Name is second textbox
      fireEvent.change(input, { target: { value: 'John Doe' } });
      expect(input).toHaveValue('John Doe');
    });

    it('should update contact email field', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      const inputs = screen.getAllByRole('textbox');
      const input = inputs[2]; // Contact Email is third textbox
      fireEvent.change(input, { target: { value: 'john@acme.com' } });
      expect(input).toHaveValue('john@acme.com');
    });

    it('should format phone number correctly', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      const input = screen.getByPlaceholderText('(555) 123-6565');
      fireEvent.change(input, { target: { value: '5551234567' } });
      expect(input).toHaveValue('(555) 123-4567');
    });

    it('should update street address', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      const input = screen.getByPlaceholderText('Street Address');
      fireEvent.change(input, { target: { value: '123 Main St' } });
      expect(input).toHaveValue('123 Main St');
    });

    it('should update city field', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      const input = screen.getByPlaceholderText('City');
      fireEvent.change(input, { target: { value: 'New York' } });
      expect(input).toHaveValue('New York');
    });

    it('should update state dropdown', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      const select = screen.getByDisplayValue('Select State');
      fireEvent.change(select, { target: { value: 'NY' } });
      expect(select).toHaveValue('NY');
    });

    it('should update zip code', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      const input = screen.getByPlaceholderText('Zip Code');
      fireEvent.change(input, { target: { value: '10001' } });
      expect(input).toHaveValue('10001');
    });

    it('should format annual revenue with commas', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      const input = screen.getByPlaceholderText('250,000');
      fireEvent.change(input, { target: { value: '1000000' } });
      expect(input).toHaveValue('1,000,000');
    });

    it('should only allow digits in years in business', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      const input = screen.getByPlaceholderText('Enter Years');
      fireEvent.change(input, { target: { value: 'abc123' } });
      expect(input).toHaveValue('123');
    });
  });

  // ===== Validation Tests =====
  describe('Form Validation', () => {
    it('should show error when business name is empty', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      const button = screen.getByRole('button', { name: /get started/i });
      fireEvent.click(button);
      expect(screen.getByText('Business name is required')).toBeInTheDocument();
    });

    it('should show error when business name is too short', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      const inputs = screen.getAllByRole('textbox');
      const input = inputs[0];
      fireEvent.change(input, { target: { value: 'A' } });
      const button = screen.getByRole('button', { name: /get started/i });
      fireEvent.click(button);
      expect(screen.getByText('Business name must be at least 2 characters')).toBeInTheDocument();
    });

    it('should show error when email is invalid', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      const inputs = screen.getAllByRole('textbox');
      const input = inputs[2];
      fireEvent.change(input, { target: { value: 'invalid-email' } });
      const button = screen.getByRole('button', { name: /get started/i });
      fireEvent.click(button);
      expect(screen.getByText('Please enter a valid email address')).toBeInTheDocument();
    });

    it('should show error when phone number is incomplete', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      const input = screen.getByPlaceholderText('(555) 123-6565');
      fireEvent.change(input, { target: { value: '555123' } });
      const button = screen.getByRole('button', { name: /get started/i });
      fireEvent.click(button);
      expect(screen.getByText('Please enter a valid 10-digit phone number')).toBeInTheDocument();
    });

    it('should show error when ZIP code is invalid', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      const input = screen.getByPlaceholderText('Zip Code');
      fireEvent.change(input, { target: { value: '123' } });
      const button = screen.getByRole('button', { name: /get started/i });
      fireEvent.click(button);
      expect(screen.getByText('Please enter a valid ZIP code (12345 or 12345-6789)')).toBeInTheDocument();
    });

    it('should show error when years in business exceeds 200', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      const input = screen.getByPlaceholderText('Enter Years');
      fireEvent.change(input, { target: { value: '201' } });
      const button = screen.getByRole('button', { name: /get started/i });
      fireEvent.click(button);
      expect(screen.getByText('Years in business cannot exceed 200')).toBeInTheDocument();
    });

    it('should show error when annual revenue is below minimum', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      const input = screen.getByPlaceholderText('250,000');
      fireEvent.change(input, { target: { value: '500' } });
      const button = screen.getByRole('button', { name: /get started/i });
      fireEvent.click(button);
      expect(screen.getByText('Annual revenue must be at least $1,000')).toBeInTheDocument();
    });

    it('should show error when description is too short', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      const textarea = screen.getByPlaceholderText(/Provide a detailed description/i);
      fireEvent.change(textarea, { target: { value: 'Short desc' } });
      const button = screen.getByRole('button', { name: /get started/i });
      fireEvent.click(button);
      expect(screen.getByText('Please provide a more detailed description (at least 20 characters)')).toBeInTheDocument();
    });

    it('should clear error when user corrects input', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      const button = screen.getByRole('button', { name: /get started/i });
      fireEvent.click(button);
      expect(screen.getByText('Business name is required')).toBeInTheDocument();

      const inputs = screen.getAllByRole('textbox');
      const input = inputs[0];
      fireEvent.change(input, { target: { value: 'Acme Corp' } });
      expect(screen.queryByText('Business name is required')).not.toBeInTheDocument();
    });
  });

  // ===== States Selection Tests =====
  describe('States of Operation Selection', () => {
    it('should open dropdown when states selector is clicked', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      const statesButton = screen.getByRole('button', { name: '' });
      fireEvent.click(statesButton);
      expect(screen.getByRole('listbox')).toBeInTheDocument();
    });

    it('should add state when selected from dropdown', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      const statesButton = screen.getByRole('button', { name: '' });
      fireEvent.click(statesButton);

      const caOptions = screen.getAllByRole('option', { name: 'CA' });
      fireEvent.click(caOptions[1]);

      expect(screen.getByLabelText('Remove CA')).toBeInTheDocument();
    });

    it('should remove state when X button is clicked', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      const statesButton = screen.getByRole('button', { name: '' });
      fireEvent.click(statesButton);

      const nyOptions = screen.getAllByRole('option', { name: 'NY' });
      fireEvent.click(nyOptions[1]);

      const removeButton = screen.getByLabelText('Remove NY');
      fireEvent.click(removeButton);

      expect(screen.queryByLabelText('Remove NY')).not.toBeInTheDocument();
    });

    it('should show error when no states are selected', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      const button = screen.getByRole('button', { name: /get started/i });
      fireEvent.click(button);
      expect(screen.getByText('At least one state of operation is required')).toBeInTheDocument();
    });
  });

  // ===== Multi-Step Navigation Tests =====
  describe('Multi-Step Navigation', () => {
    it('should navigate to step 1 when form is valid', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);

      // Fill all required fields
      const inputs = screen.getAllByRole('textbox');
      fireEvent.change(inputs[0], { target: { value: 'Acme Corp' } });
      fireEvent.change(inputs[1], { target: { value: 'John Doe' } });
      fireEvent.change(inputs[2], { target: { value: 'john@acme.com' } });
      fireEvent.change(screen.getByPlaceholderText('(555) 123-6565'), { target: { value: '5551234567' } });
      fireEvent.change(screen.getByPlaceholderText('Street Address'), { target: { value: '123 Main St' } });
      fireEvent.change(screen.getByPlaceholderText('City'), { target: { value: 'New York' } });
      fireEvent.change(screen.getByDisplayValue('Select State'), { target: { value: 'NY' } });
      fireEvent.change(screen.getByPlaceholderText('Zip Code'), { target: { value: '10001' } });
      fireEvent.change(screen.getByDisplayValue('Select Business Type'), { target: { value: 'Retail' } });
      fireEvent.change(screen.getByDisplayValue('Select Employees'), { target: { value: '1-9 Employees' } });
      fireEvent.change(screen.getByPlaceholderText('Enter Years'), { target: { value: '5' } });
      fireEvent.change(screen.getByPlaceholderText('250,000'), { target: { value: '100000' } });
      fireEvent.change(screen.getByPlaceholderText(/Provide a detailed description/i), {
        target: { value: 'We provide professional consulting services to businesses' }
      });

      // Add a state
      const statesButton = screen.getByRole('button', { name: '' });
      fireEvent.click(statesButton);
      const caOptions = screen.getAllByRole('option', { name: 'CA' });
      fireEvent.click(caOptions[1]);

      const button = screen.getByRole('button', { name: /get started/i });
      fireEvent.click(button);

      expect(screen.getByTestId('coverage-requirements')).toBeInTheDocument();
    });

    it('should navigate back to step 0 from step 1', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);

      // Navigate to step 1 (fill form and submit)
      const inputs = screen.getAllByRole('textbox');
      fireEvent.change(inputs[0], { target: { value: 'Acme Corp' } });
      fireEvent.change(inputs[1], { target: { value: 'John Doe' } });
      fireEvent.change(inputs[2], { target: { value: 'john@acme.com' } });
      fireEvent.change(screen.getByPlaceholderText('(555) 123-6565'), { target: { value: '5551234567' } });
      fireEvent.change(screen.getByPlaceholderText('Street Address'), { target: { value: '123 Main St' } });
      fireEvent.change(screen.getByPlaceholderText('City'), { target: { value: 'New York' } });
      fireEvent.change(screen.getByDisplayValue('Select State'), { target: { value: 'NY' } });
      fireEvent.change(screen.getByPlaceholderText('Zip Code'), { target: { value: '10001' } });
      fireEvent.change(screen.getByDisplayValue('Select Business Type'), { target: { value: 'Retail' } });
      fireEvent.change(screen.getByDisplayValue('Select Employees'), { target: { value: '1-9 Employees' } });
      fireEvent.change(screen.getByPlaceholderText('Enter Years'), { target: { value: '5' } });
      fireEvent.change(screen.getByPlaceholderText('250,000'), { target: { value: '100000' } });
      fireEvent.change(screen.getByPlaceholderText(/Provide a detailed description/i), {
        target: { value: 'We provide professional consulting services to businesses' }
      });

      const statesButton = screen.getByRole('button', { name: '' });
      fireEvent.click(statesButton);
      const caOptions = screen.getAllByRole('option', { name: 'CA' });
      fireEvent.click(caOptions[1]);

      fireEvent.click(screen.getByRole('button', { name: /get started/i }));

      // Now on step 1, click back
      const backButton = screen.getByRole('button', { name: /back/i });
      fireEvent.click(backButton);

      expect(screen.getByText(/Who needs/i)).toBeInTheDocument();
    });
  });

  // ===== Helper Function Tests =====
  describe('Helper Functions', () => {
    it('should format phone number progressively', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      const input = screen.getByPlaceholderText('(555) 123-6565');

      fireEvent.change(input, { target: { value: '555' } });
      expect(input).toHaveValue('555');

      fireEvent.change(input, { target: { value: '555123' } });
      expect(input).toHaveValue('(555) 123');

      fireEvent.change(input, { target: { value: '5551234567' } });
      expect(input).toHaveValue('(555) 123-4567');
    });

    it('should format currency with commas', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      const input = screen.getByPlaceholderText('250,000');

      fireEvent.change(input, { target: { value: '1000' } });
      expect(input).toHaveValue('1,000');

      fireEvent.change(input, { target: { value: '1000000' } });
      expect(input).toHaveValue('1,000,000');
    });
  });

  // ===== Edge Cases Tests =====
  describe('Edge Cases', () => {
    it('should handle empty form submission', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      const button = screen.getByRole('button', { name: /get started/i });
      fireEvent.click(button);

      // Should show multiple errors
      expect(screen.getByText('Business name is required')).toBeInTheDocument();
      expect(screen.getByText('Contact name is required')).toBeInTheDocument();
      expect(screen.getByText('Contact email is required')).toBeInTheDocument();
    });

    it('should accept valid ZIP+4 format', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      const input = screen.getByPlaceholderText('Zip Code');
      fireEvent.change(input, { target: { value: '10001-1234' } });
      const button = screen.getByRole('button', { name: /get started/i });
      fireEvent.click(button);

      expect(screen.queryByText(/Please enter a valid ZIP code/i)).not.toBeInTheDocument();
    });

    it('should handle description at maximum length', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      const textarea = screen.getByPlaceholderText(/Provide a detailed description/i);
      const longText = 'a'.repeat(1001);
      fireEvent.change(textarea, { target: { value: longText } });
      const button = screen.getByRole('button', { name: /get started/i });
      fireEvent.click(button);

      expect(screen.getByText('Description cannot exceed 1000 characters')).toBeInTheDocument();
    });
  });

  // ===== Accessibility Tests =====
  describe('Accessibility', () => {
    it('should have proper labels for all inputs', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      expect(screen.getByText('Business Name')).toBeInTheDocument();
      expect(screen.getByText('Contact Name')).toBeInTheDocument();
      expect(screen.getByText('Contact Email')).toBeInTheDocument();
    });

    it('should have aria-label on remove state buttons', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      const statesButton = screen.getByRole('button', { name: '' });
      fireEvent.click(statesButton);
      const nyOptions = screen.getAllByRole('option', { name: 'NY' });
      fireEvent.click(nyOptions[1]);

      expect(screen.getByLabelText('Remove NY')).toBeInTheDocument();
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
