import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import FinancialOverview from './FinancialOverview';
import { MemoryRouter } from 'react-router-dom';

// Mock lucide-react
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

describe('FinancialOverview Component', () => {
  const defaultProps = {
    onBack: jest.fn(),
    onContinue: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  describe('Rendering', () => {
    test('renders main heading', () => {
      render(<MemoryRouter><FinancialOverview {...defaultProps} /></MemoryRouter>);
      expect(screen.getByText('Financial Overview')).toBeInTheDocument();
    });

    test('renders help card with net worth calculation info', () => {
      render(<MemoryRouter><FinancialOverview {...defaultProps} /></MemoryRouter>);
      expect(screen.getByText('Net Worth Calculation Help')).toBeInTheDocument();
      expect(screen.getByText('Assets (+)')).toBeInTheDocument();
      expect(screen.getByText('Debts (-)')).toBeInTheDocument();
    });

    test('renders all form fields', () => {
      render(<MemoryRouter><FinancialOverview {...defaultProps} /></MemoryRouter>);
      expect(screen.getByLabelText(/Annual Household Income/)).toBeInTheDocument();
      expect(screen.getByLabelText(/Total Net Worth/)).toBeInTheDocument();
      expect(screen.getByLabelText(/Desired Umbrella Coverage Amount/)).toBeInTheDocument();
    });

    test('renders action buttons', () => {
      render(<MemoryRouter><FinancialOverview {...defaultProps} /></MemoryRouter>);
      expect(screen.getByRole('button', { name: /Save & Continue/ })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Back/ })).toBeInTheDocument();
    });
  });

  describe('Default Values', () => {
    test('renders with default values when provided', () => {
      const defaultValues = {
        annualIncome: '75,000',
        netWorth: '250,000',
        umbrellaAmount: '$2 Million',
      };

      render(<MemoryRouter><FinancialOverview {...defaultProps} defaultValues={defaultValues} /></MemoryRouter>);

      expect(screen.getByDisplayValue('75,000')).toBeInTheDocument();
      expect(screen.getByDisplayValue('250,000')).toBeInTheDocument();
      expect(screen.getByDisplayValue('$2 Million')).toBeInTheDocument();
    });
  });

  describe('Currency Formatting', () => {
    test('formats annual income input correctly', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><FinancialOverview {...defaultProps} /></MemoryRouter>);

      const incomeInput = screen.getByLabelText(/Annual Household Income/);
      await user.type(incomeInput, '75000');

      expect(incomeInput).toHaveValue('75,000');
    });

    test('formats net worth input correctly', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><FinancialOverview {...defaultProps} /></MemoryRouter>);

      const netWorthInput = screen.getByLabelText(/Total Net Worth/);
      await user.type(netWorthInput, '250000');

      expect(netWorthInput).toHaveValue('250,000');
    });

    test('handles non-numeric characters in currency fields', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><FinancialOverview {...defaultProps} /></MemoryRouter>);

      const incomeInput = screen.getByLabelText(/Annual Household Income/);
      await user.type(incomeInput, 'abc123def456');

      expect(incomeInput).toHaveValue('123,456');
    });
  });

  describe('Validation - Annual Income', () => {
    test('shows no error for empty annual income (optional field)', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><FinancialOverview {...defaultProps} /></MemoryRouter>);

      const incomeInput = screen.getByLabelText(/Annual Household Income/);
      await user.click(incomeInput);
      await user.tab();

      expect(screen.queryByText(/Enter a valid income amount/)).not.toBeInTheDocument();
    });

    test('handles invalid annual income format by filtering out non-numeric characters', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><FinancialOverview {...defaultProps} /></MemoryRouter>);

      const incomeInput = screen.getByLabelText(/Annual Household Income/);
      await user.type(incomeInput, 'invalid');

      // Non-numeric characters are filtered out, so input becomes empty
      expect(incomeInput).toHaveValue('');

      await user.tab();
      // Empty optional field should not show error
      expect(screen.queryByText(/Enter a valid income amount/)).not.toBeInTheDocument();
    });

    test('handles negative sign in annual income by filtering it out', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><FinancialOverview {...defaultProps} /></MemoryRouter>);

      const incomeInput = screen.getByLabelText(/Annual Household Income/);
      await user.type(incomeInput, '-50000');

      // Negative sign is filtered out, only numbers remain
      expect(incomeInput).toHaveValue('50,000');

      await user.tab();
      // Should not show negative error since negative sign was filtered
      expect(screen.queryByText(/Income cannot be negative/)).not.toBeInTheDocument();
    });

    test('shows error for extremely high annual income', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><FinancialOverview {...defaultProps} /></MemoryRouter>);

      const incomeInput = screen.getByLabelText(/Annual Household Income/);
      await user.type(incomeInput, '60000000');
      await user.tab();

      expect(screen.getByText('Income amount seems too high.')).toBeInTheDocument();
    });
  });

  describe('Validation - Net Worth', () => {
    test('shows error for empty net worth (required field)', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><FinancialOverview {...defaultProps} /></MemoryRouter>);

      const netWorthInput = screen.getByLabelText(/Total Net Worth/);
      await user.click(netWorthInput);
      await user.tab();

      expect(screen.getByText('Net worth is required.')).toBeInTheDocument();
    });

    test('shows error for empty net worth after invalid characters are filtered', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><FinancialOverview {...defaultProps} /></MemoryRouter>);

      const netWorthInput = screen.getByLabelText(/Total Net Worth/);
      await user.type(netWorthInput, 'invalid');

      // Non-numeric characters are filtered out, input becomes empty
      expect(netWorthInput).toHaveValue('');

      await user.tab();
      // Empty required field should show required error
      expect(screen.getByText('Net worth is required.')).toBeInTheDocument();
    });

    test('handles extremely low net worth by filtering negative sign', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><FinancialOverview {...defaultProps} /></MemoryRouter>);

      const netWorthInput = screen.getByLabelText(/Total Net Worth/);
      await user.type(netWorthInput, '-15000000');

      // Negative sign is filtered out, only numbers remain
      expect(netWorthInput).toHaveValue('15,000,000');

      await user.tab();
      // Should not show low error since negative was filtered
      expect(screen.queryByText(/Net worth seems too low/)).not.toBeInTheDocument();
    });

    test('shows error for extremely high net worth', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><FinancialOverview {...defaultProps} /></MemoryRouter>);

      const netWorthInput = screen.getByLabelText(/Total Net Worth/);
      await user.type(netWorthInput, '1500000000');
      await user.tab();

      expect(screen.getByText('Net worth amount seems too high.')).toBeInTheDocument();
    });

    test('accepts negative net worth within reasonable range', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><FinancialOverview {...defaultProps} /></MemoryRouter>);

      const netWorthInput = screen.getByLabelText(/Total Net Worth/);
      await user.type(netWorthInput, '-5000000');
      await user.tab();

      expect(screen.queryByText(/Net worth seems too low/)).not.toBeInTheDocument();
    });
  });

  describe('Umbrella Coverage Selection', () => {
    test('renders umbrella coverage options', () => {
      render(<MemoryRouter><FinancialOverview {...defaultProps} /></MemoryRouter>);

      const select = screen.getByLabelText(/Desired Umbrella Coverage Amount/);
      fireEvent.click(select);

      expect(screen.getByText('$1 Million')).toBeInTheDocument();
      expect(screen.getByText('$2 Million')).toBeInTheDocument();
      expect(screen.getByText('$3 Million')).toBeInTheDocument();
      expect(screen.getByText('$4 Million')).toBeInTheDocument();
      expect(screen.getByText('$5 Million')).toBeInTheDocument();
      expect(screen.getByText('$10 Million')).toBeInTheDocument();
    });

    test('allows selecting umbrella coverage amount', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><FinancialOverview {...defaultProps} /></MemoryRouter>);

      const select = screen.getByLabelText(/Desired Umbrella Coverage Amount/);
      await user.selectOptions(select, '$3 Million');

      expect(select).toHaveValue('$3 Million');
    });
  });

  describe('Form Submission', () => {
    test('prevents submission with validation errors', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><FinancialOverview {...defaultProps} /></MemoryRouter>);

      const submitButton = screen.getByRole('button', { name: /Save & Continue/ });
      await user.click(submitButton);

      expect(defaultProps.onContinue).not.toHaveBeenCalled();
      expect(screen.getByText('Net worth is required.')).toBeInTheDocument();
    });

    test('submits form with valid data', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><FinancialOverview {...defaultProps} /></MemoryRouter>);

      const incomeInput = screen.getByLabelText(/Annual Household Income/);
      const netWorthInput = screen.getByLabelText(/Total Net Worth/);
      const umbrellaSelect = screen.getByLabelText(/Desired Umbrella Coverage Amount/);

      await user.type(incomeInput, '75000');
      await user.type(netWorthInput, '250000');
      await user.selectOptions(umbrellaSelect, '$2 Million');

      const submitButton = screen.getByRole('button', { name: /Save & Continue/ });
      await user.click(submitButton);

      expect(defaultProps.onContinue).toHaveBeenCalledWith({
        annualIncome: '75,000',
        netWorth: '250,000',
        umbrellaAmount: '$2 Million',
      });
    });

    test('submits form with only required field filled', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><FinancialOverview {...defaultProps} /></MemoryRouter>);

      const netWorthInput = screen.getByLabelText(/Total Net Worth/);
      await user.type(netWorthInput, '250000');

      const submitButton = screen.getByRole('button', { name: /Save & Continue/ });
      await user.click(submitButton);

      expect(defaultProps.onContinue).toHaveBeenCalledWith({
        annualIncome: '',
        netWorth: '250,000',
        umbrellaAmount: '',
      });
    });
  });

  describe('Navigation', () => {
    test('calls onBack when back button is clicked', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><FinancialOverview {...defaultProps} /></MemoryRouter>);

      const backButton = screen.getByRole('button', { name: /Back/ });
      await user.click(backButton);

      expect(defaultProps.onBack).toHaveBeenCalled();
    });
  });

  describe('Input Styling', () => {
    test('applies error styling to invalid fields', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><FinancialOverview {...defaultProps} /></MemoryRouter>);

      const netWorthInput = screen.getByLabelText(/Total Net Worth/);
      await user.type(netWorthInput, 'invalid');
      await user.tab();

      expect(netWorthInput).toHaveClass('border-[#D92D20]');
    });

    test('applies normal styling to valid fields', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><FinancialOverview {...defaultProps} /></MemoryRouter>);

      const netWorthInput = screen.getByLabelText(/Total Net Worth/);
      await user.type(netWorthInput, '250000');
      await user.tab();

      expect(netWorthInput).toHaveClass('border-[#E5E7EB]');
    });
  });

  describe('Accessibility', () => {
    test('has proper labels for all inputs', () => {
      render(<MemoryRouter><FinancialOverview {...defaultProps} /></MemoryRouter>);

      expect(screen.getByLabelText(/Annual Household Income/)).toBeInTheDocument();
      expect(screen.getByLabelText(/Total Net Worth/)).toBeInTheDocument();
      expect(screen.getByLabelText(/Desired Umbrella Coverage Amount/)).toBeInTheDocument();
    });

    test('has proper form structure', () => {
      render(<MemoryRouter><FinancialOverview {...defaultProps} /></MemoryRouter>);

      const inputs = screen.getAllByRole('textbox');
      const select = screen.getByRole('combobox');
      const buttons = screen.getAllByRole('button');

      expect(inputs).toHaveLength(2);
      expect(select).toBeInTheDocument();
      expect(buttons).toHaveLength(2);
    });
  });

  describe('Edge Cases', () => {
    test('handles empty string inputs gracefully', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><FinancialOverview {...defaultProps} /></MemoryRouter>);

      const incomeInput = screen.getByLabelText(/Annual Household Income/);
      await user.type(incomeInput, '123');
      await user.clear(incomeInput);

      expect(incomeInput).toHaveValue('');
    });

    test('handles rapid input changes', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><FinancialOverview {...defaultProps} /></MemoryRouter>);

      const netWorthInput = screen.getByLabelText(/Total Net Worth/);

      await user.type(netWorthInput, '123');
      await user.clear(netWorthInput);
      await user.type(netWorthInput, '456789');

      expect(netWorthInput).toHaveValue('456,789');
    });

    test('maintains state consistency during validation', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><FinancialOverview {...defaultProps} /></MemoryRouter>);

      const netWorthInput = screen.getByLabelText(/Total Net Worth/);

      // Type invalid value (gets filtered to empty)
      await user.type(netWorthInput, 'abc');
      expect(netWorthInput).toHaveValue('');
      await user.tab();
      expect(screen.getByText('Net worth is required.')).toBeInTheDocument();

      // Type valid value
      await user.type(netWorthInput, '250000');
      expect(netWorthInput).toHaveValue('250,000');
      await user.tab();
      expect(screen.queryByText('Net worth is required.')).not.toBeInTheDocument();
    });
  });

  describe('Component Props', () => {
    test('works without optional props', () => {
      render(<MemoryRouter><FinancialOverview /></MemoryRouter>);
      expect(screen.getByText('Financial Overview')).toBeInTheDocument();
    });

    test('handles missing callback functions gracefully', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><FinancialOverview /></MemoryRouter>);

      const backButton = screen.getByRole('button', { name: /Back/ });
      const submitButton = screen.getByRole('button', { name: /Save & Continue/ });

      // Should not throw errors
      await user.click(backButton);

      const netWorthInput = screen.getByLabelText(/Total Net Worth/);
      await user.type(netWorthInput, '250000');
      await user.click(submitButton);
    });
  });

  describe('Additional Edge Cases', () => {
    test('handles very large numbers correctly', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><FinancialOverview {...defaultProps} /></MemoryRouter>);

      const netWorthInput = screen.getByLabelText(/Total Net Worth/);
      await user.type(netWorthInput, '999999999');

      expect(netWorthInput).toHaveValue('999,999,999');
    });

    test('handles decimal points by filtering them out', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><FinancialOverview {...defaultProps} /></MemoryRouter>);

      const incomeInput = screen.getByLabelText(/Annual Household Income/);
      await user.type(incomeInput, '75000.50');

      expect(incomeInput).toHaveValue('7,500,050');
    });

    test('handles mixed valid and invalid characters', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><FinancialOverview {...defaultProps} /></MemoryRouter>);

      const netWorthInput = screen.getByLabelText(/Total Net Worth/);
      await user.type(netWorthInput, 'abc123def456ghi');

      expect(netWorthInput).toHaveValue('123,456');
    });

    test('handles form submission with partial data', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><FinancialOverview {...defaultProps} /></MemoryRouter>);

      const incomeInput = screen.getByLabelText(/Annual Household Income/);
      const netWorthInput = screen.getByLabelText(/Total Net Worth/);

      await user.type(incomeInput, '75000');
      await user.type(netWorthInput, '250000');
      // Don't select umbrella coverage

      const submitButton = screen.getByRole('button', { name: /Save & Continue/ });
      await user.click(submitButton);

      expect(defaultProps.onContinue).toHaveBeenCalledWith({
        annualIncome: '75,000',
        netWorth: '250,000',
        umbrellaAmount: '',
      });
    });

    test('validates on blur after initial interaction', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><FinancialOverview {...defaultProps} /></MemoryRouter>);

      const netWorthInput = screen.getByLabelText(/Total Net Worth/);

      // Focus and blur without typing
      await user.click(netWorthInput);
      await user.tab();

      expect(screen.getByText('Net worth is required.')).toBeInTheDocument();
    });

    test('clears errors when valid input is provided', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><FinancialOverview {...defaultProps} /></MemoryRouter>);

      const netWorthInput = screen.getByLabelText(/Total Net Worth/);

      // Trigger error
      await user.click(netWorthInput);
      await user.tab();
      expect(screen.getByText('Net worth is required.')).toBeInTheDocument();

      // Fix error
      await user.type(netWorthInput, '250000');
      await user.tab();
      expect(screen.queryByText('Net worth is required.')).not.toBeInTheDocument();
    });
  });
});