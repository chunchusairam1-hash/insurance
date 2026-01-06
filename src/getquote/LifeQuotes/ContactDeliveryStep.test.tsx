import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import ContactDeliveryStep from './ContactDeliveryStep';
import { MemoryRouter } from 'react-router-dom';

const mockOnBack = jest.fn();
const mockOnSubmit = jest.fn();

const defaultProps = {
  onBack: mockOnBack,
  onSubmit: mockOnSubmit,
};

describe('ContactDeliveryStep', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  describe('Rendering', () => {
    it('renders the component with default props', () => {
      render(<MemoryRouter><ContactDeliveryStep {...defaultProps} /></MemoryRouter>);

      expect(screen.getByText('Contact & delivery')).toBeInTheDocument();
      expect(screen.getByText('Please provide both email and mobile number, then choose your preferred way to receive quotes.')).toBeInTheDocument();
      expect(screen.getByLabelText('Email Address')).toBeInTheDocument();
      expect(screen.getByLabelText('Mobile Number')).toBeInTheDocument();
      expect(screen.getByText('Preferred Contact Method')).toBeInTheDocument();
    });

    it('renders with default values when provided', () => {
      render(<MemoryRouter>
        <ContactDeliveryStep
          {...defaultProps}
          defaultEmail="test@example.com"
          defaultPhone="+1 (555) 123-4567"
          defaultMethod="phone"
        /></MemoryRouter>);

      expect(screen.getByDisplayValue('test@example.com')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /phone/i })).toHaveClass('border-indigo-600');
    });

    it('renders all contact method options', () => {
      render(<MemoryRouter><ContactDeliveryStep {...defaultProps} /></MemoryRouter>);

      expect(screen.getByRole('button', { name: /email/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /phone/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /both/i })).toBeInTheDocument();
    });
  });

  describe('Form Validation', () => {
    it('shows validation errors when submitting empty form', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ContactDeliveryStep {...defaultProps} /></MemoryRouter>);

      const submitButton = screen.getByRole('button', { name: /review & submit/i });
      await user.click(submitButton);

      expect(screen.getByText('Email is required.')).toBeInTheDocument();
      expect(screen.getByText('Mobile number is required.')).toBeInTheDocument();
    });

    it('validates email format', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ContactDeliveryStep {...defaultProps} /></MemoryRouter>);

      const emailInput = screen.getByLabelText('Email Address');
      await user.type(emailInput, 'invalid-email');

      const submitButton = screen.getByRole('button', { name: /review & submit/i });
      await user.click(submitButton);

      expect(screen.getByText('Please enter a valid email address.')).toBeInTheDocument();
    });

    it('validates phone number length', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ContactDeliveryStep {...defaultProps} /></MemoryRouter>);

      const emailInput = screen.getByLabelText('Email Address');
      await user.type(emailInput, 'test@example.com');

      const phoneInput = screen.getByLabelText('Mobile Number');
      await user.type(phoneInput, '123');

      const submitButton = screen.getByRole('button', { name: /review & submit/i });
      await user.click(submitButton);

      expect(screen.getByText('Please enter a valid mobile number.')).toBeInTheDocument();
    });

    it('accepts valid email and phone', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ContactDeliveryStep {...defaultProps} /></MemoryRouter>);

      const emailInput = screen.getByLabelText('Email Address');
      await user.type(emailInput, 'test@example.com');

      const phoneInput = screen.getByLabelText('Mobile Number');
      await user.type(phoneInput, '5551234567');

      const submitButton = screen.getByRole('button', { name: /review & submit/i });
      await user.click(submitButton);

      expect(mockOnSubmit).toHaveBeenCalledWith({
        email: 'test@example.com',
        phone: expect.stringContaining('555'),
        method: 'email'
      });
    });
  });

  describe('Form Interactions', () => {
    it('updates email input value', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ContactDeliveryStep {...defaultProps} /></MemoryRouter>);

      const emailInput = screen.getByLabelText('Email Address');
      await user.type(emailInput, 'test@example.com');

      expect(emailInput).toHaveValue('test@example.com');
    });

    it('updates phone input value', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ContactDeliveryStep {...defaultProps} /></MemoryRouter>);

      const phoneInput = screen.getByLabelText('Mobile Number');
      await user.clear(phoneInput);
      await user.type(phoneInput, '5551234567');

      // PhoneInput formats the number, so we check for the formatted version
      expect((phoneInput as HTMLInputElement).value).toMatch(/555/);
    });

    it('changes contact method when pill is clicked', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ContactDeliveryStep {...defaultProps} /></MemoryRouter>);

      const phoneButton = screen.getByRole('button', { name: /phone/i });
      await user.click(phoneButton);

      expect(phoneButton).toHaveClass('border-indigo-600');
    });

    it('enables submit button when form is valid', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ContactDeliveryStep {...defaultProps} /></MemoryRouter>);

      const emailInput = screen.getByLabelText('Email Address');
      const phoneInput = screen.getByLabelText('Mobile Number');
      const submitButton = screen.getByRole('button', { name: /review & submit/i });

      // Initially disabled
      expect(submitButton).toHaveClass('bg-indigo-300');

      await user.type(emailInput, 'test@example.com');
      await user.type(phoneInput, '5551234567');

      // Should be enabled after valid input
      await waitFor(() => {
        expect(submitButton).toHaveClass('bg-indigo-600');
      });
    });
  });

  describe('Contact Method Selection', () => {
    it('selects email method by default', () => {
      render(<MemoryRouter><ContactDeliveryStep {...defaultProps} /></MemoryRouter>);

      const emailButton = screen.getByRole('button', { name: /^email$/i });
      expect(emailButton).toHaveClass('border-indigo-600');
    });

    it('can select phone method', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ContactDeliveryStep {...defaultProps} /></MemoryRouter>);

      const phoneButton = screen.getByRole('button', { name: /^phone$/i });
      await user.click(phoneButton);

      expect(phoneButton).toHaveClass('border-indigo-600');
    });

    it('can select both method', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ContactDeliveryStep {...defaultProps} /></MemoryRouter>);

      const bothButton = screen.getByRole('button', { name: /both/i });
      await user.click(bothButton);

      expect(bothButton).toHaveClass('border-indigo-600');
    });
  });

  describe('Form Submission', () => {
    it('calls onSubmit with correct data when form is valid', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ContactDeliveryStep {...defaultProps} /></MemoryRouter>);

      const emailInput = screen.getByLabelText('Email Address');
      const phoneInput = screen.getByLabelText('Mobile Number');
      const bothButton = screen.getByRole('button', { name: /both/i });
      const submitButton = screen.getByRole('button', { name: /review & submit/i });

      await user.type(emailInput, 'test@example.com');
      await user.type(phoneInput, '5551234567');
      await user.click(bothButton);
      await user.click(submitButton);

      expect(mockOnSubmit).toHaveBeenCalledWith({
        email: 'test@example.com',
        phone: expect.stringContaining('555'),
        method: 'both'
      });
    });

    it('does not call onSubmit when form is invalid', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ContactDeliveryStep {...defaultProps} /></MemoryRouter>);

      const submitButton = screen.getByRole('button', { name: /review & submit/i });
      await user.click(submitButton);

      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    it('calls onBack when back button is clicked', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ContactDeliveryStep {...defaultProps} /></MemoryRouter>);

      const backButton = screen.getByRole('button', { name: /back/i });
      await user.click(backButton);

      expect(mockOnBack).toHaveBeenCalled();
    });
  });

  describe('Error Display', () => {
    it('shows errors only after first submit attempt', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ContactDeliveryStep {...defaultProps} /></MemoryRouter>);

      // No errors initially
      expect(screen.queryByText('Email is required.')).not.toBeInTheDocument();

      const submitButton = screen.getByRole('button', { name: /review & submit/i });
      await user.click(submitButton);

      // Errors appear after submit
      expect(screen.getByText('Email is required.')).toBeInTheDocument();
    });

    it('clears errors when valid input is provided', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ContactDeliveryStep {...defaultProps} /></MemoryRouter>);

      // Trigger errors
      const submitButton = screen.getByRole('button', { name: /review & submit/i });
      await user.click(submitButton);

      expect(screen.getByText('Email is required.')).toBeInTheDocument();

      // Fix email error
      const emailInput = screen.getByLabelText('Email Address');
      await user.type(emailInput, 'test@example.com');

      // Email error should be gone, but phone error should remain
      expect(screen.queryByText('Email is required.')).not.toBeInTheDocument();
      expect(screen.getByText('Mobile number is required.')).toBeInTheDocument();
    });
  });

  describe('Focus Management', () => {
    it('focuses first invalid field on submit', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ContactDeliveryStep {...defaultProps} /></MemoryRouter>);

      const emailInput = screen.getByLabelText('Email Address');
      const submitButton = screen.getByRole('button', { name: /review & submit/i });

      await user.click(submitButton);

      expect(emailInput).toHaveFocus();
    });

    it('focuses phone field when email is valid but phone is invalid', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ContactDeliveryStep {...defaultProps} /></MemoryRouter>);

      const emailInput = screen.getByLabelText('Email Address');
      const phoneInput = screen.getByLabelText('Mobile Number');
      const submitButton = screen.getByRole('button', { name: /review & submit/i });

      await user.type(emailInput, 'test@example.com');
      await user.click(submitButton);

      expect(phoneInput).toHaveFocus();
    });
  });

  describe('Accessibility', () => {
    it('has proper aria-invalid attributes', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ContactDeliveryStep {...defaultProps} /></MemoryRouter>);

      const emailInput = screen.getByLabelText('Email Address');
      const phoneInput = screen.getByLabelText('Mobile Number');

      // Initially no aria-invalid
      expect(emailInput).toHaveAttribute('aria-invalid', 'false');

      const submitButton = screen.getByRole('button', { name: /review & submit/i });
      await user.click(submitButton);

      // After validation errors
      expect(emailInput).toHaveAttribute('aria-invalid', 'true');
      expect(phoneInput).toHaveAttribute('aria-invalid', 'true');
    });

    it('has proper labels associated with inputs', () => {
      render(<MemoryRouter><ContactDeliveryStep {...defaultProps} /></MemoryRouter>);

      expect(screen.getByLabelText('Email Address')).toBeInTheDocument();
      expect(screen.getByLabelText('Mobile Number')).toBeInTheDocument();
    });
  });
});
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));