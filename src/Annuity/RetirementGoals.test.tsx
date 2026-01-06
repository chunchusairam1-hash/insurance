import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import RetirementGoals, { Goal } from './RetirementGoals';
import { MemoryRouter } from 'react-router-dom';

// Mock lucide-react
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', {
      'data-testid': `${String(prop).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}-icon`,
      ...props
    });
  }
}));

describe('RetirementGoals', () => {
  // Basic Rendering Tests
  describe('Rendering', () => {
    it('renders with default retirement goal options', () => {
      render(<MemoryRouter><RetirementGoals /></MemoryRouter>);

      expect(screen.getByRole('heading', { name: 'Retirement & Financial Goals' })).toBeInTheDocument();
      expect(screen.getByText('Income Protection')).toBeInTheDocument();
      expect(screen.getByText('Wealth Accumulation')).toBeInTheDocument();
      expect(screen.getByText('Legacy Planning')).toBeInTheDocument();
      expect(screen.getByText('Inflation Protection')).toBeInTheDocument();
      expect(screen.getAllByText('Secure regular income in retirement')).toHaveLength(3);
      expect(screen.getByText('Protect against rising living costs')).toBeInTheDocument();
    });

    it('renders continue button with arrow icon', () => {
      render(<MemoryRouter><RetirementGoals /></MemoryRouter>);

      expect(screen.getByRole('button', { name: /continue/i })).toBeInTheDocument();
      expect(screen.getByTestId('arrow-right-icon')).toBeInTheDocument();
    });

    it('renders back button when onBack is provided', () => {
      const onBack = jest.fn();
      render(<MemoryRouter><RetirementGoals onBack={onBack} /></MemoryRouter>);

      expect(screen.getByRole('button', { name: /back/i })).toBeInTheDocument();
    });

    it('does not render back button when onBack is not provided', () => {
      render(<MemoryRouter><RetirementGoals /></MemoryRouter>);

      expect(screen.queryByRole('button', { name: /back/i })).not.toBeInTheDocument();
    });

    it('applies custom className', () => {
      const { container } = render(<MemoryRouter><RetirementGoals className="custom-class" /></MemoryRouter>);

      expect(container.firstChild).toHaveClass('custom-class');
    });

    it('renders proper heading structure', () => {
      render(<MemoryRouter><RetirementGoals /></MemoryRouter>);

      const heading = screen.getByRole('heading', { level: 1 });
      expect(heading).toHaveTextContent('Retirement & Financial Goals');
    });
  });

  // Selection Tests
  describe('Goal Selection', () => {
    it('allows selecting income protection goal', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><RetirementGoals /></MemoryRouter>);

      const incomeLabel = screen.getByLabelText(/income protection/i);
      await user.click(incomeLabel);

      const radioInput = screen.getByRole('radio', { checked: true });
      expect(radioInput).toBeChecked();
    });

    it('calls onChange when goal is selected', async () => {
      const user = userEvent.setup();
      const onChange = jest.fn();
      render(<MemoryRouter><RetirementGoals onChange={onChange} /></MemoryRouter>);

      const wealthLabel = screen.getByLabelText(/wealth accumulation/i);
      await user.click(wealthLabel);

      expect(onChange).toHaveBeenCalledWith('wealth_accumulation');
    });

    it('allows changing selection', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><RetirementGoals /></MemoryRouter>);

      // Select income
      const incomeLabel = screen.getByLabelText(/income protection/i);
      await user.click(incomeLabel);

      // Select legacy
      const legacyLabel = screen.getByLabelText(/legacy planning/i);
      await user.click(legacyLabel);

      const checkedRadios = screen.getAllByRole('radio', { checked: true });
      expect(checkedRadios).toHaveLength(1);
      expect(checkedRadios[0]).toHaveAttribute('aria-checked', 'true');
    });

    it('works with controlled value prop', () => {
      render(<MemoryRouter><RetirementGoals value="wealth_accumulation" /></MemoryRouter>);

      const wealthRadio = screen.getByRole('radio', { checked: true });
      expect(wealthRadio).toBeChecked();
    });

    it('updates controlled value when changed', async () => {
      const user = userEvent.setup();
      const onChange = jest.fn();
      const { rerender } = render(<MemoryRouter><RetirementGoals value="income_protection" onChange={onChange} /></MemoryRouter>);

      const legacyLabel = screen.getByLabelText(/legacy planning/i);
      await user.click(legacyLabel);

      expect(onChange).toHaveBeenCalledWith('legacy_planning');

      // Simulate parent component updating the value
      rerender(<MemoryRouter><RetirementGoals value="legacy_planning" onChange={onChange} /></MemoryRouter>);

      const legacyRadio = screen.getByRole('radio', { checked: true });
      expect(legacyRadio).toBeChecked();
    });
  });

  // Continue Button Tests
  describe('Continue Button', () => {
    it('shows error when continue is clicked without selection', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><RetirementGoals /></MemoryRouter>);

      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      expect(screen.getByText('Please select your primary retirement goal before continuing.')).toBeInTheDocument();
    });

    it('calls onContinue when goal is selected and continue is clicked', async () => {
      const user = userEvent.setup();
      const onContinue = jest.fn();
      render(<MemoryRouter><RetirementGoals onContinue={onContinue} /></MemoryRouter>);

      const incomeLabel = screen.getByLabelText(/income protection/i);
      await user.click(incomeLabel);

      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      expect(onContinue).toHaveBeenCalledWith('income_protection');
    });

    it('does not call onContinue when no goal is selected', async () => {
      const user = userEvent.setup();
      const onContinue = jest.fn();
      render(<MemoryRouter><RetirementGoals onContinue={onContinue} /></MemoryRouter>);

      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      expect(onContinue).not.toHaveBeenCalled();
    });

    it('clears error when goal is selected after error', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><RetirementGoals /></MemoryRouter>);

      // Trigger error
      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      expect(screen.getByText('Please select your primary retirement goal before continuing.')).toBeInTheDocument();

      // Select goal
      const incomeLabel = screen.getByLabelText(/income protection/i);
      await user.click(incomeLabel);

      expect(screen.queryByText('Please select your primary retirement goal before continuing.')).not.toBeInTheDocument();
    });
  });

  // Back Button Tests
  describe('Back Button', () => {
    it('calls onBack when back button is clicked', async () => {
      const user = userEvent.setup();
      const onBack = jest.fn();
      render(<MemoryRouter><RetirementGoals onBack={onBack} /></MemoryRouter>);

      const backButton = screen.getByRole('button', { name: /back/i });
      await user.click(backButton);

      expect(onBack).toHaveBeenCalled();
    });
  });

  // RadioRow Component Tests
  describe('RadioRow Component', () => {
    it('renders radio button with correct styling when checked', () => {
      render(<MemoryRouter><RetirementGoals value="income_protection" /></MemoryRouter>);

      const checkedRadio = screen.getByRole('radio', { checked: true });
      expect(checkedRadio).toHaveAttribute('aria-checked', 'true');
    });

    it('renders radio button with correct styling when unchecked', () => {
      render(<MemoryRouter><RetirementGoals /></MemoryRouter>);

      const uncheckedRadios = screen.getAllByRole('radio', { checked: false });
      expect(uncheckedRadios.length).toBe(5);
      uncheckedRadios.forEach(radio => {
        expect(radio).toHaveAttribute('aria-checked', 'false');
      });
    });

    it('handles click on custom radio button', async () => {
      const user = userEvent.setup();
      const onChange = jest.fn();
      render(<MemoryRouter><RetirementGoals onChange={onChange} /></MemoryRouter>);

      // Click on the custom radio button (not the hidden input)
      const customRadioButton = screen.getAllByRole('button', { hidden: true })[0];
      await user.click(customRadioButton);

      expect(onChange).toHaveBeenCalledWith('income_protection');
    });
  });

  // Accessibility Tests
  describe('Accessibility', () => {
    it('has proper radio group behavior', () => {
      render(<MemoryRouter><RetirementGoals /></MemoryRouter>);

      const radios = screen.getAllByRole('radio');
      expect(radios).toHaveLength(5);

      radios.forEach(radio => {
        expect(radio).toHaveAttribute('type', 'radio');
      });
    });

    it('has proper aria-checked attributes', () => {
      render(<MemoryRouter><RetirementGoals value="wealth_accumulation" /></MemoryRouter>);

      const checkedRadio = screen.getByRole('radio', { checked: true });
      expect(checkedRadio).toHaveAttribute('aria-checked', 'true');

      const uncheckedRadios = screen.getAllByRole('radio', { checked: false });
      uncheckedRadios.forEach(radio => {
        expect(radio).toHaveAttribute('aria-checked', 'false');
      });
    });

    it('has proper button types', () => {
      render(<MemoryRouter><RetirementGoals onBack={jest.fn()} /></MemoryRouter>);

      const continueButton = screen.getByRole('button', { name: /continue/i });
      const backButton = screen.getByRole('button', { name: /back/i });

      expect(continueButton).toHaveAttribute('type', 'button');
      expect(backButton).toHaveAttribute('type', 'button');
    });

    it('has proper SVG accessibility attributes', () => {
      render(<MemoryRouter><RetirementGoals onBack={jest.fn()} /></MemoryRouter>);

      const svg = screen.getByRole('button', { name: /back/i }).querySelector('svg');
      expect(svg).toHaveAttribute('aria-hidden', 'true');
    });
  });

  // Type Safety Tests
  describe('Type Safety', () => {
    it('handles all valid goal option IDs', async () => {
      const user = userEvent.setup();
      const onChange = jest.fn();
      render(<MemoryRouter><RetirementGoals onChange={onChange} /></MemoryRouter>);

      const labels = [
        screen.getByLabelText(/income protection/i),
        screen.getByLabelText(/wealth accumulation/i),
        screen.getByLabelText(/legacy planning/i),
        screen.getByLabelText(/inflation protection/i),
        screen.getByLabelText(/other/i),
      ];

      const expectedIds = ['income_protection', 'wealth_accumulation', 'legacy_planning', 'inflation_protection', 'other'];

      for (let i = 0; i < labels.length; i++) {
        await user.click(labels[i]);
        expect(onChange).toHaveBeenCalledWith(expectedIds[i]);
      }
    });

    it('works with all valid controlled values', () => {
      const expectedIds = ['income_protection', 'wealth_accumulation', 'legacy_planning', 'inflation_protection', 'other'];

      expectedIds.forEach(id => {
        const { unmount } = render(<MemoryRouter><RetirementGoals value={id} /></MemoryRouter>);
        expect(screen.getByRole('radio', { checked: true })).toBeChecked();
        unmount();
      });
    });
  });

  // Edge Cases
  describe('Edge Cases', () => {
    it('handles undefined callbacks gracefully', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><RetirementGoals /></MemoryRouter>);

      const incomeLabel = screen.getByLabelText(/income protection/i);
      await user.click(incomeLabel);

      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      // Should not throw errors
      expect(screen.getByRole('heading', { name: 'Retirement & Financial Goals' })).toBeInTheDocument();
    });

    it('handles rapid selection changes', async () => {
      const user = userEvent.setup();
      const onChange = jest.fn();
      render(<MemoryRouter><RetirementGoals onChange={onChange} /></MemoryRouter>);

      const labels = [
        screen.getByLabelText(/income protection/i),
        screen.getByLabelText(/wealth accumulation/i),
      ];

      for (const label of labels) {
        await user.click(label);
      }

      expect(onChange).toHaveBeenCalledTimes(2);
      expect(onChange).toHaveBeenLastCalledWith('wealth_accumulation');
    });

    it('handles null initial state correctly', () => {
      render(<MemoryRouter><RetirementGoals /></MemoryRouter>);

      const radios = screen.getAllByRole('radio');
      radios.forEach(radio => {
        expect(radio).not.toBeChecked();
      });
    });
  });

  // Component Memoization
  describe('Component Memoization', () => {
    it('is memoized', () => {
      expect(typeof RetirementGoals).toBe('object'); // memo returns an object, not a function
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
