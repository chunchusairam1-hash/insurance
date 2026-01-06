import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import RiskTolerance, { RiskOption } from './RiskTolerance';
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

describe('RiskTolerance', () => {
  // Basic Rendering Tests
  describe('Rendering', () => {
    it('renders with default risk options', () => {
      render(<MemoryRouter><RiskTolerance /></MemoryRouter>);

      expect(screen.getByRole('heading', { name: 'Risk Tolerance' })).toBeInTheDocument();
      expect(screen.getByText('Conservative')).toBeInTheDocument();
      expect(screen.getByText('Moderate')).toBeInTheDocument();
      expect(screen.getByText('Aggressive')).toBeInTheDocument();
      expect(screen.getByText('Minimal risk, steady but lower returns')).toBeInTheDocument();
      expect(screen.getByText('Balanced growth and income with moderate risk')).toBeInTheDocument();
      expect(screen.getByText('Higher risk, potential for greater returns')).toBeInTheDocument();
    });

    it('renders continue button with arrow icon', () => {
      render(<MemoryRouter><RiskTolerance /></MemoryRouter>);

      expect(screen.getByRole('button', { name: /continue/i })).toBeInTheDocument();
      expect(screen.getByTestId('arrow-right-icon')).toBeInTheDocument();
    });

    it('renders back button when onBack is provided', () => {
      const onBack = jest.fn();
      render(<MemoryRouter><RiskTolerance onBack={onBack} /></MemoryRouter>);

      expect(screen.getByRole('button', { name: /back/i })).toBeInTheDocument();
    });

    it('does not render back button when onBack is not provided', () => {
      render(<MemoryRouter><RiskTolerance /></MemoryRouter>);

      expect(screen.queryByRole('button', { name: /back/i })).not.toBeInTheDocument();
    });

    it('applies custom className', () => {
      const { container } = render(<MemoryRouter><RiskTolerance className="custom-class" /></MemoryRouter>);

      expect(container.firstChild).toHaveClass('custom-class');
    });

    it('renders proper heading structure', () => {
      render(<MemoryRouter><RiskTolerance /></MemoryRouter>);

      const heading = screen.getByRole('heading', { level: 1 });
      expect(heading).toHaveTextContent('Risk Tolerance');
    });
  });

  // Selection Tests
  describe('Risk Selection', () => {
    it('allows selecting conservative risk', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><RiskTolerance /></MemoryRouter>);

      const conservativeLabel = screen.getByLabelText(/conservative/i);
      await user.click(conservativeLabel);

      const radioInput = screen.getByRole('radio', { checked: true });
      expect(radioInput).toBeChecked();
    });

    it('calls onChange when risk is selected', async () => {
      const user = userEvent.setup();
      const onChange = jest.fn();
      render(<MemoryRouter><RiskTolerance onChange={onChange} /></MemoryRouter>);

      const moderateLabel = screen.getByLabelText(/moderate/i);
      await user.click(moderateLabel);

      expect(onChange).toHaveBeenCalledWith('moderate');
    });

    it('allows changing selection', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><RiskTolerance /></MemoryRouter>);

      // Select conservative
      const conservativeLabel = screen.getByLabelText(/conservative/i);
      await user.click(conservativeLabel);

      // Select aggressive
      const aggressiveLabel = screen.getByLabelText(/aggressive/i);
      await user.click(aggressiveLabel);

      const checkedRadios = screen.getAllByRole('radio', { checked: true });
      expect(checkedRadios).toHaveLength(1);
      expect(checkedRadios[0]).toHaveAttribute('aria-checked', 'true');
    });

    it('works with controlled value prop', () => {
      render(<MemoryRouter><RiskTolerance value="moderate" /></MemoryRouter>);

      const moderateRadio = screen.getByRole('radio', { checked: true });
      expect(moderateRadio).toBeChecked();
    });

    it('updates controlled value when changed', async () => {
      const user = userEvent.setup();
      const onChange = jest.fn();
      const { rerender } = render(<MemoryRouter><RiskTolerance value="conservative" onChange={onChange} /></MemoryRouter>);

      const aggressiveLabel = screen.getByLabelText(/aggressive/i);
      await user.click(aggressiveLabel);

      expect(onChange).toHaveBeenCalledWith('aggressive');

      // Simulate parent component updating the value
      rerender(<MemoryRouter><RiskTolerance value="aggressive" onChange={onChange} /></MemoryRouter>);

      const aggressiveRadio = screen.getByRole('radio', { checked: true });
      expect(aggressiveRadio).toBeChecked();
    });
  });

  // Continue Button Tests
  describe('Continue Button', () => {
    it('shows error when continue is clicked without selection', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><RiskTolerance /></MemoryRouter>);

      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      expect(screen.getByText('Please select your risk tolerance before continuing.')).toBeInTheDocument();
    });

    it('calls onContinue when risk is selected and continue is clicked', async () => {
      const user = userEvent.setup();
      const onContinue = jest.fn();
      render(<MemoryRouter><RiskTolerance onContinue={onContinue} /></MemoryRouter>);

      const conservativeLabel = screen.getByLabelText(/conservative/i);
      await user.click(conservativeLabel);

      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      expect(onContinue).toHaveBeenCalledWith('conservative');
    });

    it('does not call onContinue when no risk is selected', async () => {
      const user = userEvent.setup();
      const onContinue = jest.fn();
      render(<MemoryRouter><RiskTolerance onContinue={onContinue} /></MemoryRouter>);

      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      expect(onContinue).not.toHaveBeenCalled();
    });

    it('clears error when risk is selected after error', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><RiskTolerance /></MemoryRouter>);

      // Trigger error
      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      expect(screen.getByText('Please select your risk tolerance before continuing.')).toBeInTheDocument();

      // Select risk
      const conservativeLabel = screen.getByLabelText(/conservative/i);
      await user.click(conservativeLabel);

      expect(screen.queryByText('Please select your risk tolerance before continuing.')).not.toBeInTheDocument();
    });
  });

  // Back Button Tests
  describe('Back Button', () => {
    it('calls onBack when back button is clicked', async () => {
      const user = userEvent.setup();
      const onBack = jest.fn();
      render(<MemoryRouter><RiskTolerance onBack={onBack} /></MemoryRouter>);

      const backButton = screen.getByRole('button', { name: /back/i });
      await user.click(backButton);

      expect(onBack).toHaveBeenCalled();
    });
  });

  // RadioRow Component Tests
  describe('RadioRow Component', () => {
    it('renders radio button with correct styling when checked', () => {
      render(<MemoryRouter><RiskTolerance value="conservative" /></MemoryRouter>);

      const checkedRadio = screen.getByRole('radio', { checked: true });
      expect(checkedRadio).toHaveAttribute('aria-checked', 'true');
    });

    it('renders radio button with correct styling when unchecked', () => {
      render(<MemoryRouter><RiskTolerance /></MemoryRouter>);

      const uncheckedRadios = screen.getAllByRole('radio', { checked: false });
      expect(uncheckedRadios.length).toBe(3);
      uncheckedRadios.forEach(radio => {
        expect(radio).toHaveAttribute('aria-checked', 'false');
      });
    });

    it('handles click on custom radio button', async () => {
      const user = userEvent.setup();
      const onChange = jest.fn();
      render(<MemoryRouter><RiskTolerance onChange={onChange} /></MemoryRouter>);

      // Click on the custom radio button (not the hidden input)
      const customRadioButton = screen.getAllByRole('button', { hidden: true })[0];
      await user.click(customRadioButton);

      expect(onChange).toHaveBeenCalledWith('conservative');
    });
  });

  // Accessibility Tests
  describe('Accessibility', () => {
    it('has proper radio group behavior', () => {
      render(<MemoryRouter><RiskTolerance /></MemoryRouter>);

      const radios = screen.getAllByRole('radio');
      expect(radios).toHaveLength(3);

      radios.forEach(radio => {
        expect(radio).toHaveAttribute('type', 'radio');
      });
    });

    it('has proper aria-checked attributes', () => {
      render(<MemoryRouter><RiskTolerance value="moderate" /></MemoryRouter>);

      const checkedRadio = screen.getByRole('radio', { checked: true });
      expect(checkedRadio).toHaveAttribute('aria-checked', 'true');

      const uncheckedRadios = screen.getAllByRole('radio', { checked: false });
      uncheckedRadios.forEach(radio => {
        expect(radio).toHaveAttribute('aria-checked', 'false');
      });
    });

    it('has proper button types', () => {
      render(<MemoryRouter><RiskTolerance onBack={jest.fn()} /></MemoryRouter>);

      const continueButton = screen.getByRole('button', { name: /continue/i });
      const backButton = screen.getByRole('button', { name: /back/i });

      expect(continueButton).toHaveAttribute('type', 'button');
      expect(backButton).toHaveAttribute('type', 'button');
    });

    it('has proper SVG accessibility attributes', () => {
      render(<MemoryRouter><RiskTolerance onBack={jest.fn()} /></MemoryRouter>);

      const svg = screen.getByRole('button', { name: /back/i }).querySelector('svg');
      expect(svg).toHaveAttribute('aria-hidden', 'true');
    });
  });

  // Type Safety Tests
  describe('Type Safety', () => {
    it('handles all valid risk option IDs', async () => {
      const user = userEvent.setup();
      const onChange = jest.fn();
      render(<MemoryRouter><RiskTolerance onChange={onChange} /></MemoryRouter>);

      const conservativeLabel = screen.getByLabelText(/conservative/i);
      const moderateLabel = screen.getByLabelText(/moderate/i);
      const aggressiveLabel = screen.getByLabelText(/aggressive/i);

      await user.click(conservativeLabel);
      expect(onChange).toHaveBeenCalledWith('conservative');

      await user.click(moderateLabel);
      expect(onChange).toHaveBeenCalledWith('moderate');

      await user.click(aggressiveLabel);
      expect(onChange).toHaveBeenCalledWith('aggressive');
    });

    it('works with all valid controlled values', () => {
      const { rerender } = render(<MemoryRouter><RiskTolerance value="conservative" /></MemoryRouter>);
      expect(screen.getByRole('radio', { checked: true })).toBeChecked();

      rerender(<MemoryRouter><RiskTolerance value="moderate" /></MemoryRouter>);
      expect(screen.getByRole('radio', { checked: true })).toBeChecked();

      rerender(<MemoryRouter><RiskTolerance value="aggressive" /></MemoryRouter>);
      expect(screen.getByRole('radio', { checked: true })).toBeChecked();
    });
  });

  // Edge Cases
  describe('Edge Cases', () => {
    it('handles undefined callbacks gracefully', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><RiskTolerance /></MemoryRouter>);

      const conservativeLabel = screen.getByLabelText(/conservative/i);
      await user.click(conservativeLabel);

      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      // Should not throw errors
      expect(screen.getByRole('heading', { name: 'Risk Tolerance' })).toBeInTheDocument();
    });

    it('handles rapid selection changes', async () => {
      const user = userEvent.setup();
      const onChange = jest.fn();
      render(<MemoryRouter><RiskTolerance onChange={onChange} /></MemoryRouter>);

      const labels = [
        screen.getByLabelText(/conservative/i),
        screen.getByLabelText(/moderate/i),
        screen.getByLabelText(/aggressive/i),
      ];

      for (const label of labels) {
        await user.click(label);
      }

      expect(onChange).toHaveBeenCalledTimes(3);
      expect(onChange).toHaveBeenLastCalledWith('aggressive');
    });

    it('handles null initial state correctly', () => {
      render(<MemoryRouter><RiskTolerance /></MemoryRouter>);

      const radios = screen.getAllByRole('radio');
      radios.forEach(radio => {
        expect(radio).not.toBeChecked();
      });
    });
  });

  // Component Memoization
  describe('Component Memoization', () => {
    it('is memoized', () => {
      expect(typeof RiskTolerance).toBe('object'); // memo returns an object, not a function
    });
  });

  // Visual States
  describe('Visual States', () => {
    it('shows error message with proper styling', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><RiskTolerance /></MemoryRouter>);

      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      const errorMessage = screen.getByText('Please select your risk tolerance before continuing.');
      expect(errorMessage).toHaveClass('text-red-500');
    });

    it('applies correct CSS classes to main elements', () => {
      const { container } = render(<MemoryRouter><RiskTolerance /></MemoryRouter>);

      const mainDiv = container.firstChild as HTMLElement;
      expect(mainDiv).toHaveClass('w-full');

      const title = screen.getByRole('heading', { level: 1 });
      expect(title).toHaveClass('text-center');

      const section = container.querySelector('section');
      expect(section).toBeInTheDocument();
    });

    it('applies hover and focus styles correctly', () => {
      render(<MemoryRouter><RiskTolerance /></MemoryRouter>);

      const labels = screen.getAllByRole('radio').map(radio => radio.closest('label'));
      labels.forEach(label => {
        expect(label).toHaveClass('cursor-pointer');
        expect(label).toHaveClass('transition-shadow');
      });
    });
  });

  // Options Memoization
  describe('Options Memoization', () => {
    it('uses memoized options consistently', () => {
      const { rerender } = render(<MemoryRouter><RiskTolerance /></MemoryRouter>);

      expect(screen.getByText('Conservative')).toBeInTheDocument();
      expect(screen.getByText('Moderate')).toBeInTheDocument();
      expect(screen.getByText('Aggressive')).toBeInTheDocument();

      rerender(<MemoryRouter><RiskTolerance /></MemoryRouter>);

      expect(screen.getByText('Conservative')).toBeInTheDocument();
      expect(screen.getByText('Moderate')).toBeInTheDocument();
      expect(screen.getByText('Aggressive')).toBeInTheDocument();
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
