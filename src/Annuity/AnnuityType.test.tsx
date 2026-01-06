import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import AnnuityType, { type AnnuityOption } from './AnnuityType';
import { MemoryRouter } from 'react-router-dom';

// Mock lucide-react
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

describe('AnnuityType Component', () => {
  const mockOnChange = jest.fn();
  const mockOnContinue = jest.fn();
  const mockOnBack = jest.fn();

  const customOptions: AnnuityOption[] = [
    { id: 'test1', title: 'Test Option 1', note: 'Test note 1' },
    { id: 'test2', title: 'Test Option 2', note: 'Test note 2' },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  describe('Rendering', () => {
    test('renders with default options', () => {
      render(<MemoryRouter><AnnuityType /></MemoryRouter>);

      expect(screen.getByText('Select Annuity Type')).toBeInTheDocument();
      expect(screen.getByText('Deferred Annuity')).toBeInTheDocument();
      expect(screen.getByText('Immediate Annuity')).toBeInTheDocument();
      expect(screen.getByText('Fixed Annuity')).toBeInTheDocument();
      expect(screen.getByText('Variable Annuity')).toBeInTheDocument();
      expect(screen.getByText('Indexed Annuity')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /continue/i })).toBeInTheDocument();
    });

    test('renders with custom options', () => {
      render(<MemoryRouter><AnnuityType options={customOptions} /></MemoryRouter>);

      expect(screen.getByText('Test Option 1')).toBeInTheDocument();
      expect(screen.getByText('Test Option 2')).toBeInTheDocument();
      expect(screen.queryByText('Deferred Annuity')).not.toBeInTheDocument();
    });

    test('renders with custom className', () => {
      const { container } = render(<MemoryRouter><AnnuityType className="custom-class" /></MemoryRouter>);
      expect(container.firstChild).toHaveClass('custom-class');
    });

    test('renders back button when onBack is provided', () => {
      render(<MemoryRouter><AnnuityType onBack={mockOnBack} /></MemoryRouter>);
      expect(screen.getByRole('button', { name: /back/i })).toBeInTheDocument();
    });

    test('does not render back button when onBack is not provided', () => {
      render(<MemoryRouter><AnnuityType /></MemoryRouter>);
      expect(screen.queryByRole('button', { name: /back/i })).not.toBeInTheDocument();
    });

    test('renders with pre-selected value', () => {
      render(<MemoryRouter><AnnuityType value="deferred" /></MemoryRouter>);

      const deferredOption = screen.getByLabelText(/deferred annuity/i);
      expect(deferredOption).toBeChecked();
    });
  });

  describe('User Interactions', () => {
    test('selects option when clicked', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AnnuityType onChange={mockOnChange} /></MemoryRouter>);

      const deferredOption = screen.getByLabelText(/deferred annuity/i);
      await user.click(deferredOption);

      expect(mockOnChange).toHaveBeenCalledWith('deferred');
      expect(deferredOption).toBeChecked();
    });

    test('selects option when custom radio button is clicked', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AnnuityType onChange={mockOnChange} /></MemoryRouter>);

      const customRadioButtons = screen.getAllByRole('button', { hidden: true });
      const deferredRadioButton = customRadioButtons.find(button =>
        button.closest('label')?.textContent?.includes('Deferred Annuity')
      );

      await user.click(deferredRadioButton!);

      expect(mockOnChange).toHaveBeenCalledWith('deferred');
    });

    test('calls onContinue with selected value when continue button is clicked', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AnnuityType onContinue={mockOnContinue} /></MemoryRouter>);

      const deferredOption = screen.getByLabelText(/deferred annuity/i);
      await user.click(deferredOption);

      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      expect(mockOnContinue).toHaveBeenCalledWith('deferred');
    });

    test('shows error when continue is clicked without selection', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AnnuityType onContinue={mockOnContinue} /></MemoryRouter>);

      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      expect(screen.getByText('Please select an annuity type.')).toBeInTheDocument();
      expect(mockOnContinue).not.toHaveBeenCalled();
    });

    test('clears error when option is selected after error', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AnnuityType onContinue={mockOnContinue} /></MemoryRouter>);

      // First click continue without selection to show error
      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      expect(screen.getByText('Please select an annuity type.')).toBeInTheDocument();

      // Then select an option
      const deferredOption = screen.getByLabelText(/deferred annuity/i);
      await user.click(deferredOption);

      expect(screen.queryByText('Please select an annuity type.')).not.toBeInTheDocument();
    });

    test('calls onBack when back button is clicked', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AnnuityType onBack={mockOnBack} /></MemoryRouter>);

      const backButton = screen.getByRole('button', { name: /back/i });
      await user.click(backButton);

      expect(mockOnBack).toHaveBeenCalled();
    });
  });

  describe('Controlled vs Uncontrolled Behavior', () => {
    test('works as controlled component with value prop', async () => {
      const user = userEvent.setup();
      const { rerender } = render(<MemoryRouter>
        <AnnuityType value="deferred" onChange={mockOnChange} /></MemoryRouter>);

      expect(screen.getByLabelText(/deferred annuity/i)).toBeChecked();

      // Click another option
      const immediateOption = screen.getByLabelText(/immediate annuity/i);
      await user.click(immediateOption);

      expect(mockOnChange).toHaveBeenCalledWith('immediate');

      // Component should still show deferred as selected since value prop hasn't changed
      expect(screen.getByLabelText(/deferred annuity/i)).toBeChecked();

      // Update value prop
      rerender(<MemoryRouter><AnnuityType value="immediate" onChange={mockOnChange} /></MemoryRouter>);
      expect(screen.getByLabelText(/immediate annuity/i)).toBeChecked();
    });

    test('works as uncontrolled component without value prop', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AnnuityType onChange={mockOnChange} /></MemoryRouter>);

      const deferredOption = screen.getByLabelText(/deferred annuity/i);
      await user.click(deferredOption);

      expect(mockOnChange).toHaveBeenCalledWith('deferred');
      expect(deferredOption).toBeChecked();

      const immediateOption = screen.getByLabelText(/immediate annuity/i);
      await user.click(immediateOption);

      expect(mockOnChange).toHaveBeenCalledWith('immediate');
      expect(immediateOption).toBeChecked();
      expect(deferredOption).not.toBeChecked();
    });
  });

  describe('Accessibility', () => {
    test('has proper ARIA attributes', () => {
      render(<MemoryRouter><AnnuityType /></MemoryRouter>);

      const radioInputs = screen.getAllByRole('radio');
      radioInputs.forEach(radio => {
        expect(radio).toHaveAttribute('aria-checked');
      });
    });

    test('radio inputs are properly labeled', () => {
      render(<MemoryRouter><AnnuityType /></MemoryRouter>);

      expect(screen.getByLabelText(/deferred annuity/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/immediate annuity/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/fixed annuity/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/variable annuity/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/indexed annuity/i)).toBeInTheDocument();
    });

    test('custom radio buttons have aria-hidden attribute', () => {
      const { container } = render(<MemoryRouter><AnnuityType /></MemoryRouter>);

      const customRadioButtons = container.querySelectorAll('button[aria-hidden]');
      expect(customRadioButtons.length).toBeGreaterThan(0);
      customRadioButtons.forEach(button => {
        expect(button).toHaveAttribute('aria-hidden');
      });
    });
  });

  describe('Visual States', () => {
    test('applies correct styling for selected option', () => {
      render(<MemoryRouter><AnnuityType value="deferred" /></MemoryRouter>);

      const deferredLabel = screen.getByLabelText(/deferred annuity/i).closest('label');
      expect(deferredLabel).toHaveClass('ring-2', 'ring-[#3D5FD1]');
    });

    test('applies correct styling for unselected options', () => {
      render(<MemoryRouter><AnnuityType value="deferred" /></MemoryRouter>);

      const immediateLabel = screen.getByLabelText(/immediate annuity/i).closest('label');
      expect(immediateLabel).not.toHaveClass('ring-2', 'ring-[#3D5FD1]');
    });
  });

  describe('Edge Cases', () => {
    test('handles empty options array', () => {
      render(<MemoryRouter><AnnuityType options={[]} /></MemoryRouter>);

      expect(screen.getByText('Select Annuity Type')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /continue/i })).toBeInTheDocument();
    });

    test('handles undefined callbacks gracefully', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AnnuityType /></MemoryRouter>);

      const deferredOption = screen.getByLabelText(/deferred annuity/i);
      await user.click(deferredOption);

      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      // Should not throw errors
      expect(deferredOption).toBeChecked();
    });

    test('handles invalid value prop', () => {
      render(<MemoryRouter><AnnuityType value="invalid-option" /></MemoryRouter>);

      const radioInputs = screen.getAllByRole('radio');
      radioInputs.forEach(radio => {
        expect(radio).not.toBeChecked();
      });
    });

    test('maintains selection when options change', () => {
      const { rerender } = render(<MemoryRouter>
        <AnnuityType value="test1" options={customOptions} /></MemoryRouter>);

      expect(screen.getByLabelText(/test option 1/i)).toBeChecked();

      const newOptions = [
        { id: 'test1', title: 'Updated Test Option 1', note: 'Updated note 1' },
        { id: 'test3', title: 'Test Option 3', note: 'Test note 3' },
      ];

      rerender(<MemoryRouter><AnnuityType value="test1" options={newOptions} /></MemoryRouter>);

      expect(screen.getByLabelText(/updated test option 1/i)).toBeChecked();
    });
  });

  describe('Component Memoization', () => {
    test('RadioRow component is memoized', () => {
      const { rerender } = render(<MemoryRouter><AnnuityType /></MemoryRouter>);

      // Component should render without issues
      expect(screen.getByText('Select Annuity Type')).toBeInTheDocument();

      // Re-render with same props should not cause issues
      rerender(<MemoryRouter><AnnuityType /></MemoryRouter>);
      expect(screen.getByText('Select Annuity Type')).toBeInTheDocument();
    });

    test('AnnuityType component is memoized', () => {
      const { rerender } = render(<MemoryRouter><AnnuityType value="deferred" /></MemoryRouter>);

      expect(screen.getByLabelText(/deferred annuity/i)).toBeChecked();

      // Re-render with same props
      rerender(<MemoryRouter><AnnuityType value="deferred" /></MemoryRouter>);
      expect(screen.getByLabelText(/deferred annuity/i)).toBeChecked();
    });
  });

  describe('Default Options Content', () => {
    test('renders all default options with correct content', () => {
      render(<MemoryRouter><AnnuityType /></MemoryRouter>);

      expect(screen.getByText('Deferred Annuity')).toBeInTheDocument();
      expect(screen.getByText('Earns interest now; payout starts at a later date.')).toBeInTheDocument();

      expect(screen.getByText('Immediate Annuity')).toBeInTheDocument();
      expect(screen.getByText('Provides payouts right after you make an initial investment.')).toBeInTheDocument();

      expect(screen.getByText('Fixed Annuity')).toBeInTheDocument();
      expect(screen.getByText('Offers a guaranteed interest rate over a set period.')).toBeInTheDocument();

      expect(screen.getByText('Variable Annuity')).toBeInTheDocument();
      expect(screen.getByText('Returns vary based on the performance of underlying investments.')).toBeInTheDocument();

      expect(screen.getByText('Indexed Annuity')).toBeInTheDocument();
      expect(screen.getByText('Returns linked to the performance of a specific market index.')).toBeInTheDocument();
    });
  });
});
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
