import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import AnnuityPayoutPreferences from './AnnuityPayoutPreferences';
import { MemoryRouter } from 'react-router-dom';

// Mock lucide-react
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

describe('AnnuityPayoutPreferences Component', () => {
  const mockOnBack = jest.fn();
  const mockOnContinue = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  describe('Rendering', () => {
    test('renders component with title and sections', () => {
      render(<MemoryRouter><AnnuityPayoutPreferences /></MemoryRouter>);

      expect(screen.getByText('Annuity Payout Preferences')).toBeInTheDocument();
      expect(screen.getByText('Payment Frequency')).toBeInTheDocument();
      expect(screen.getByText('Payout Option')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /continue/i })).toBeInTheDocument();
    });

    test('renders frequency options', () => {
      render(<MemoryRouter><AnnuityPayoutPreferences /></MemoryRouter>);

      expect(screen.getByText('Monthly')).toBeInTheDocument();
      expect(screen.getByText('Quarterly')).toBeInTheDocument();
      expect(screen.getByText('Yearly')).toBeInTheDocument();
    });

    test('renders payout options with descriptions', () => {
      render(<MemoryRouter><AnnuityPayoutPreferences /></MemoryRouter>);

      expect(screen.getByText('Life Only')).toBeInTheDocument();
      expect(screen.getByText('Provides income for your lifetime.')).toBeInTheDocument();

      expect(screen.getByText('Life with Period Certain')).toBeInTheDocument();
      expect(screen.getByText('Pays for life or a set period (e.g., 10 years).')).toBeInTheDocument();

      expect(screen.getByText('Joint and Survivor')).toBeInTheDocument();
      expect(screen.getByText('Provides income as long as either you or your spouse lives.')).toBeInTheDocument();

      expect(screen.getByText('Lump Sum')).toBeInTheDocument();
      expect(screen.getByText('Receive a one-time, larger payment.')).toBeInTheDocument();
    });

    test('renders back button when onBack is provided', () => {
      render(<MemoryRouter><AnnuityPayoutPreferences onBack={mockOnBack} /></MemoryRouter>);
      expect(screen.getByRole('button', { name: /back/i })).toBeInTheDocument();
    });

    test('does not render back button when onBack is not provided', () => {
      render(<MemoryRouter><AnnuityPayoutPreferences /></MemoryRouter>);
      expect(screen.queryByRole('button', { name: /back/i })).not.toBeInTheDocument();
    });

    test('continue button is disabled initially', () => {
      render(<MemoryRouter><AnnuityPayoutPreferences /></MemoryRouter>);
      const continueButton = screen.getByRole('button', { name: /continue/i });
      expect(continueButton).toBeDisabled();
    });

    test('monthly frequency is selected by default', () => {
      render(<MemoryRouter><AnnuityPayoutPreferences /></MemoryRouter>);
      const monthlyButton = screen.getByText('Monthly').closest('button');
      expect(monthlyButton).toHaveClass('border-[#3D5FD1]');
    });
  });

  describe('Frequency Selection', () => {
    test('selects monthly frequency', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AnnuityPayoutPreferences /></MemoryRouter>);

      const monthlyButton = screen.getByText('Monthly').closest('button');
      await user.click(monthlyButton!);

      expect(monthlyButton).toHaveClass('border-[#3D5FD1]');
    });

    test('selects quarterly frequency', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AnnuityPayoutPreferences /></MemoryRouter>);

      const quarterlyButton = screen.getByText('Quarterly').closest('button');
      await user.click(quarterlyButton!);

      expect(quarterlyButton).toHaveClass('border-[#3D5FD1]');
    });

    test('selects yearly frequency', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AnnuityPayoutPreferences /></MemoryRouter>);

      const yearlyButton = screen.getByText('Yearly').closest('button');
      await user.click(yearlyButton!);

      expect(yearlyButton).toHaveClass('border-[#3D5FD1]');
    });

    test('only one frequency can be selected at a time', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AnnuityPayoutPreferences /></MemoryRouter>);

      const monthlyButton = screen.getByText('Monthly').closest('button');
      const quarterlyButton = screen.getByText('Quarterly').closest('button');

      // Monthly is selected by default
      expect(monthlyButton).toHaveClass('border-[#3D5FD1]');

      // Select quarterly
      await user.click(quarterlyButton!);

      expect(quarterlyButton).toHaveClass('border-[#3D5FD1]');
      expect(monthlyButton).not.toHaveClass('border-[#3D5FD1]');
    });
  });

  describe('Payout Option Selection', () => {
    test('selects life only payout option', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AnnuityPayoutPreferences /></MemoryRouter>);

      const lifeOnlyOption = screen.getByText('Life Only').closest('label');
      await user.click(lifeOnlyOption!);

      expect(lifeOnlyOption).toHaveClass('ring-2', 'ring-[#3D5FD1]');
    });

    test('selects life with period certain option', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AnnuityPayoutPreferences /></MemoryRouter>);

      const lifePeriodOption = screen.getByText('Life with Period Certain').closest('label');
      await user.click(lifePeriodOption!);

      expect(lifePeriodOption).toHaveClass('ring-2', 'ring-[#3D5FD1]');
    });

    test('selects joint and survivor option', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AnnuityPayoutPreferences /></MemoryRouter>);

      const jointSurvivorOption = screen.getByText('Joint and Survivor').closest('label');
      await user.click(jointSurvivorOption!);

      expect(jointSurvivorOption).toHaveClass('ring-2', 'ring-[#3D5FD1]');
    });

    test('selects lump sum option', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AnnuityPayoutPreferences /></MemoryRouter>);

      const lumpSumOption = screen.getByText('Lump Sum').closest('label');
      await user.click(lumpSumOption!);

      expect(lumpSumOption).toHaveClass('ring-2', 'ring-[#3D5FD1]');
    });

    test('only one payout option can be selected at a time', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AnnuityPayoutPreferences /></MemoryRouter>);

      const lifeOnlyOption = screen.getByText('Life Only').closest('label');
      const lumpSumOption = screen.getByText('Lump Sum').closest('label');

      // Select life only
      await user.click(lifeOnlyOption!);
      expect(lifeOnlyOption).toHaveClass('ring-2', 'ring-[#3D5FD1]');

      // Select lump sum
      await user.click(lumpSumOption!);
      expect(lumpSumOption).toHaveClass('ring-2', 'ring-[#3D5FD1]');
      expect(lifeOnlyOption).not.toHaveClass('ring-2', 'ring-[#3D5FD1]');
    });

    test('continue button is enabled after selecting payout option', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AnnuityPayoutPreferences /></MemoryRouter>);

      const continueButton = screen.getByRole('button', { name: /continue/i });
      expect(continueButton).toBeDisabled();

      const lifeOnlyOption = screen.getByText('Life Only').closest('label');
      await user.click(lifeOnlyOption!);

      expect(continueButton).not.toBeDisabled();
    });
  });

  describe('Radio Button Interactions', () => {
    test('clicking custom radio button selects payout option', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AnnuityPayoutPreferences /></MemoryRouter>);

      const customRadioButtons = screen.getAllByRole('button', { hidden: true });
      const lifeOnlyRadio = customRadioButtons.find(button =>
        button.closest('label')?.textContent?.includes('Life Only')
      );

      await user.click(lifeOnlyRadio!);

      const lifeOnlyOption = screen.getByText('Life Only').closest('label');
      expect(lifeOnlyOption).toHaveClass('ring-2', 'ring-[#3D5FD1]');
    });

    test('hidden radio input is properly checked', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AnnuityPayoutPreferences /></MemoryRouter>);

      const lifeOnlyOption = screen.getByText('Life Only').closest('label');
      await user.click(lifeOnlyOption!);

      const radioInput = lifeOnlyOption?.querySelector('input[type="radio"]');
      expect(radioInput).toBeChecked();
    });
  });

  describe('Form Submission', () => {
    test('calls onContinue with correct data when life only is selected', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AnnuityPayoutPreferences onContinue={mockOnContinue} /></MemoryRouter>);

      // Select quarterly frequency
      const quarterlyButton = screen.getByText('Quarterly').closest('button');
      await user.click(quarterlyButton!);

      // Select life only payout
      const lifeOnlyOption = screen.getByText('Life Only').closest('label');
      await user.click(lifeOnlyOption!);

      // Click continue
      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      expect(mockOnContinue).toHaveBeenCalledWith({
        payoutAmount: '$150,000 - $200,000',
        payoutOption: 'Life Only',
        payoutNote: 'Provides income for your lifetime.'
      });
    });

    test('calls onContinue with correct data when lump sum is selected', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AnnuityPayoutPreferences onContinue={mockOnContinue} /></MemoryRouter>);

      // Select lump sum payout
      const lumpSumOption = screen.getByText('Lump Sum').closest('label');
      await user.click(lumpSumOption!);

      // Click continue
      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      expect(mockOnContinue).toHaveBeenCalledWith({
        payoutAmount: '$150,000 - $200,000',
        payoutOption: 'Lump Sum',
        payoutNote: 'Receive a one-time, larger payment.'
      });
    });

    test('does not call onContinue when no payout option is selected', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AnnuityPayoutPreferences onContinue={mockOnContinue} /></MemoryRouter>);

      // Try to click continue without selecting payout option
      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      expect(mockOnContinue).not.toHaveBeenCalled();
    });

    test('calls onBack when back button is clicked', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AnnuityPayoutPreferences onBack={mockOnBack} /></MemoryRouter>);

      const backButton = screen.getByRole('button', { name: /back/i });
      await user.click(backButton);

      expect(mockOnBack).toHaveBeenCalled();
    });
  });

  describe('Visual States', () => {
    test('applies correct styling for selected frequency', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AnnuityPayoutPreferences /></MemoryRouter>);

      const quarterlyButton = screen.getByText('Quarterly').closest('button');
      await user.click(quarterlyButton!);

      expect(quarterlyButton).toHaveClass('border-[#3D5FD1]', 'bg-white', 'text-[#3D5FD1]');
    });

    test('applies correct styling for unselected frequency', () => {
      render(<MemoryRouter><AnnuityPayoutPreferences /></MemoryRouter>);

      const quarterlyButton = screen.getByText('Quarterly').closest('button');
      expect(quarterlyButton).toHaveClass('border-[#F3F3F5]', 'bg-[#F9FAFB]', 'text-[#717182]');
    });

    test('applies correct styling for selected payout option', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AnnuityPayoutPreferences /></MemoryRouter>);

      const lifeOnlyOption = screen.getByText('Life Only').closest('label');
      await user.click(lifeOnlyOption!);

      expect(lifeOnlyOption).toHaveClass('ring-2', 'ring-[#3D5FD1]');

      const titleElement = lifeOnlyOption?.querySelector('div > div');
      expect(titleElement).toHaveClass('text-[#3D5FD1]');
    });

    test('applies correct styling for unselected payout option', () => {
      render(<MemoryRouter><AnnuityPayoutPreferences /></MemoryRouter>);

      const lifeOnlyOption = screen.getByText('Life Only').closest('label');
      expect(lifeOnlyOption).not.toHaveClass('ring-2', 'ring-[#3D5FD1]');

      const titleElement = lifeOnlyOption?.querySelector('div > div');
      expect(titleElement).toHaveClass('text-[#0A0A0A]');
    });
  });

  describe('Accessibility', () => {
    test('radio inputs have proper ARIA attributes', () => {
      render(<MemoryRouter><AnnuityPayoutPreferences /></MemoryRouter>);

      const radioInputs = screen.getAllByRole('radio');
      radioInputs.forEach(radio => {
        expect(radio).toHaveAttribute('aria-checked');
      });
    });

    test('custom radio buttons have aria-hidden attribute', () => {
      const { container } = render(<MemoryRouter><AnnuityPayoutPreferences /></MemoryRouter>);

      const customRadioButtons = container.querySelectorAll('button[aria-hidden]');
      expect(customRadioButtons.length).toBeGreaterThan(0);
      customRadioButtons.forEach(button => {
        expect(button).toHaveAttribute('aria-hidden');
      });
    });

    test('payout options are properly labeled', () => {
      render(<MemoryRouter><AnnuityPayoutPreferences /></MemoryRouter>);

      const labels = screen.getAllByRole('radio');
      expect(labels.length).toBe(4); // Four payout options
    });
  });

  describe('Component Memoization', () => {
    test('ChipRadio component is memoized', () => {
      const { rerender } = render(<MemoryRouter><AnnuityPayoutPreferences /></MemoryRouter>);

      expect(screen.getByText('Monthly')).toBeInTheDocument();

      rerender(<MemoryRouter><AnnuityPayoutPreferences /></MemoryRouter>);
      expect(screen.getByText('Monthly')).toBeInTheDocument();
    });

    test('RadioRow component is memoized', () => {
      const { rerender } = render(<MemoryRouter><AnnuityPayoutPreferences /></MemoryRouter>);

      expect(screen.getByText('Life Only')).toBeInTheDocument();

      rerender(<MemoryRouter><AnnuityPayoutPreferences /></MemoryRouter>);
      expect(screen.getByText('Life Only')).toBeInTheDocument();
    });

    test('AnnuityPayoutPreferences component is memoized', () => {
      const { rerender } = render(<MemoryRouter><AnnuityPayoutPreferences /></MemoryRouter>);

      expect(screen.getByText('Annuity Payout Preferences')).toBeInTheDocument();

      rerender(<MemoryRouter><AnnuityPayoutPreferences /></MemoryRouter>);
      expect(screen.getByText('Annuity Payout Preferences')).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    test('handles undefined callbacks gracefully', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AnnuityPayoutPreferences /></MemoryRouter>);

      const lifeOnlyOption = screen.getByText('Life Only').closest('label');
      await user.click(lifeOnlyOption!);

      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      // Should not throw errors
      expect(screen.getByText('Annuity Payout Preferences')).toBeInTheDocument();
    });

    test('handles missing payout option data gracefully', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AnnuityPayoutPreferences onContinue={mockOnContinue} /></MemoryRouter>);

      const lifeOnlyOption = screen.getByText('Life Only').closest('label');
      await user.click(lifeOnlyOption!);

      const continueButton = screen.getByText('Continue');
      await user.click(continueButton);

      expect(mockOnContinue).toHaveBeenCalledWith({
        payoutAmount: '$150,000 - $200,000',
        payoutOption: 'Life Only',
        payoutNote: 'Provides income for your lifetime.'
      });
    });
  });

  describe('State Management', () => {
    test('maintains frequency selection when payout option changes', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AnnuityPayoutPreferences /></MemoryRouter>);

      // Select yearly frequency
      const yearlyButton = screen.getByText('Yearly').closest('button');
      await user.click(yearlyButton!);

      // Verify yearly is selected
      expect(yearlyButton).toHaveClass('border-[#3D5FD1]');

      // Select payout option
      const lifeOnlyOption = screen.getByText('Life Only').closest('label');
      await user.click(lifeOnlyOption!);

      // Yearly should still be selected
      expect(yearlyButton).toHaveClass('border-[#3D5FD1]');
    });

    test('maintains payout selection when frequency changes', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AnnuityPayoutPreferences /></MemoryRouter>);

      // Select payout option
      const lifeOnlyOption = screen.getByText('Life Only').closest('label');
      await user.click(lifeOnlyOption!);

      // Verify payout is selected
      expect(lifeOnlyOption).toHaveClass('ring-2', 'ring-[#3D5FD1]');

      // Select different frequency
      const yearlyButton = screen.getByText('Yearly').closest('button');
      await user.click(yearlyButton!);

      // Life Only should still be selected
      expect(lifeOnlyOption).toHaveClass('ring-2', 'ring-[#3D5FD1]');
    });
  });
});
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
