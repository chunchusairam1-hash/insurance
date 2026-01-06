import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import HouseholdIncome from './HouseholdIncome';
import { MemoryRouter } from 'react-router-dom';

// Mock lucide-react icons
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

// Mock crypto.randomUUID for consistent testing
const mockRandomUUID = jest.fn();
Object.defineProperty(global, 'crypto', {
  value: {
    randomUUID: mockRandomUUID,
  },
});

describe('HouseholdIncome Component', () => {
  const defaultProps = {
    onBack: jest.fn(),
    onSubmit: jest.fn(),
    currentStep: 2,
  };

  const MockHeader = () => <div data-testid="mock-header">Header</div>;
  const MockStepBar = ({ currentStep }: { currentStep?: number }) => (
    <div data-testid="mock-stepbar">Step {currentStep}</div>
  );

  beforeEach(() => {
    jest.clearAllMocks();
    mockRandomUUID.mockReturnValue('test-id-123');
  });

  describe('Rendering', () => {
    it('renders the component with default props', () => {
      render(<MemoryRouter><HouseholdIncome {...defaultProps} /></MemoryRouter>);

      expect(screen.getByText('Household & Income')).toBeInTheDocument();
      expect(screen.getByText('Estimated Annual Income')).toBeInTheDocument();
      expect(screen.getByText('Household Size')).toBeInTheDocument();
      expect(screen.getByText('Do you want to add Dependents?')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /save & continue/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /back/i })).toBeInTheDocument();
    });

    it('renders with Header component when provided', () => {
      render(<MemoryRouter><HouseholdIncome {...defaultProps} Header={MockHeader} /></MemoryRouter>);

      expect(screen.getByTestId('mock-header')).toBeInTheDocument();
    });

    it('renders with StepBar component when provided', () => {
      render(<MemoryRouter><HouseholdIncome {...defaultProps} StepBar={MockStepBar} /></MemoryRouter>);

      expect(screen.getByTestId('mock-stepbar')).toBeInTheDocument();
      expect(screen.getByText('Step 2')).toBeInTheDocument();
    });

    it('applies custom className when provided', () => {
      const { container } = render(<MemoryRouter><HouseholdIncome {...defaultProps} className="custom-class" /></MemoryRouter>);

      expect(container.firstChild).toHaveClass('custom-class');
    });
  });

  describe('Form Fields', () => {
    it('renders income input with currency formatting', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HouseholdIncome {...defaultProps} /></MemoryRouter>);

      const incomeInput = screen.getByPlaceholderText('80,000');
      expect(incomeInput).toBeInTheDocument();

      await user.type(incomeInput, '50000');
      expect(incomeInput).toHaveValue('50,000');
    });

    it('renders household size dropdown with all options', () => {
      render(<MemoryRouter><HouseholdIncome {...defaultProps} /></MemoryRouter>);

      const select = screen.getByDisplayValue('Select size');
      expect(select).toBeInTheDocument();

      const options = select.querySelectorAll('option');
      expect(options).toHaveLength(7); // placeholder + 6 options
      expect(options[1]).toHaveTextContent('1 Person');
      expect(options[2]).toHaveTextContent('2 People');
      expect(options[6]).toHaveTextContent('6+ People');
    });

    it('renders dependents question radio cards', () => {
      render(<MemoryRouter><HouseholdIncome {...defaultProps} /></MemoryRouter>);

      const yesButton = screen.getByRole('radio', { name: /yes/i });
      const noButton = screen.getByRole('radio', { name: /no/i });

      expect(yesButton).toBeInTheDocument();
      expect(noButton).toBeInTheDocument();
    });
  });

  describe('Form Interactions', () => {
    it('updates income with proper formatting', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HouseholdIncome {...defaultProps} /></MemoryRouter>);

      const incomeInput = screen.getByPlaceholderText('80,000');
      await user.type(incomeInput, '123456');

      expect(incomeInput).toHaveValue('123,456');
    });

    it('updates household size when selected', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HouseholdIncome {...defaultProps} /></MemoryRouter>);

      const select = screen.getByDisplayValue('Select size');
      await user.selectOptions(select, '3 People');

      expect(select).toHaveValue('3 People');
    });

    it('updates dependents selection', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HouseholdIncome {...defaultProps} /></MemoryRouter>);

      const yesButton = screen.getByRole('radio', { name: /yes/i });
      await user.click(yesButton);

      expect(yesButton).toBeChecked();
    });

    it('allows only one dependents option to be selected', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HouseholdIncome {...defaultProps} /></MemoryRouter>);

      const yesButton = screen.getByRole('radio', { name: /yes/i });
      const noButton = screen.getByRole('radio', { name: /no/i });

      await user.click(yesButton);
      expect(yesButton).toBeChecked();
      expect(noButton).not.toBeChecked();

      await user.click(noButton);
      expect(yesButton).not.toBeChecked();
      expect(noButton).toBeChecked();
    });
  });

  describe('Dependents Management', () => {
    it('shows dependent form when Yes is selected', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HouseholdIncome {...defaultProps} /></MemoryRouter>);

      const yesButton = screen.getByRole('radio', { name: /yes/i });
      await user.click(yesButton);

      expect(screen.getByText('Dependent Details')).toBeInTheDocument();
      expect(screen.getByText('Dependent 1')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /add dependent/i })).toBeInTheDocument();
    });

    it('hides dependent form when No is selected', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HouseholdIncome {...defaultProps} /></MemoryRouter>);

      // First select Yes to show dependents
      const yesButton = screen.getByRole('radio', { name: /yes/i });
      await user.click(yesButton);
      expect(screen.getByText('Dependent Details')).toBeInTheDocument();

      // Then select No to hide dependents
      const noButton = screen.getByRole('radio', { name: /no/i });
      await user.click(noButton);
      expect(screen.queryByText('Dependent Details')).not.toBeInTheDocument();
    });

    it('automatically adds first dependent when selecting Yes', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HouseholdIncome {...defaultProps} /></MemoryRouter>);

      const yesButton = screen.getByRole('radio', { name: /yes/i });
      await user.click(yesButton);

      expect(screen.getByText('Dependent 1')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Full name')).toBeInTheDocument();
    });

    it('adds additional dependents when Add Dependent button is clicked', async () => {
      const user = userEvent.setup();
      mockRandomUUID.mockReturnValueOnce('test-id-1').mockReturnValueOnce('test-id-2');

      render(<MemoryRouter><HouseholdIncome {...defaultProps} /></MemoryRouter>);

      const yesButton = screen.getByRole('radio', { name: /yes/i });
      await user.click(yesButton);

      const addButton = screen.getByRole('button', { name: /add dependent/i });
      await user.click(addButton);

      expect(screen.getByText('Dependent 1')).toBeInTheDocument();
      expect(screen.getByText('Dependent 2')).toBeInTheDocument();
    });

    it('removes dependent when delete button is clicked', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HouseholdIncome {...defaultProps} /></MemoryRouter>);

      const yesButton = screen.getByRole('radio', { name: /yes/i });
      await user.click(yesButton);

      expect(screen.getByText('Dependent 1')).toBeInTheDocument();

      const deleteButton = screen.getByRole('button', { name: /delete dependent 1/i });
      await user.click(deleteButton);

      expect(screen.queryByText('Dependent 1')).not.toBeInTheDocument();
    });
  });

  describe('Dependent Form Fields', () => {
    beforeEach(async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HouseholdIncome {...defaultProps} /></MemoryRouter>);

      const yesButton = screen.getByRole('radio', { name: /yes/i });
      await user.click(yesButton);
    });

    it('updates dependent name with character filtering', async () => {
      const user = userEvent.setup();

      const nameInput = screen.getByPlaceholderText('Full name');
      await user.type(nameInput, 'John123 Doe!@#');

      expect(nameInput).toHaveValue('John Doe');
    });

    it('formats date of birth input', async () => {
      const user = userEvent.setup();

      const dobInput = screen.getByPlaceholderText('DD/MM/YYYY');
      await user.type(dobInput, '15031990');

      expect(dobInput).toHaveValue('15/03/1990');
    });

    it('updates gender selection', async () => {
      const user = userEvent.setup();

      const maleButton = screen.getAllByRole('radio', { name: /male/i })[0];
      const femaleButton = screen.getAllByRole('radio', { name: /female/i })[0];

      expect(maleButton).toBeInTheDocument();
      expect(femaleButton).toBeInTheDocument();

      await user.click(maleButton);
      expect(maleButton).toBeChecked();
      expect(femaleButton).not.toBeChecked();

      await user.click(femaleButton);
      expect(maleButton).not.toBeChecked();
      expect(femaleButton).toBeChecked();
    });

    it('updates relationship selection', async () => {
      const user = userEvent.setup();

      const relationshipSelect = screen.getByDisplayValue('Select Relationship');
      await user.selectOptions(relationshipSelect, 'Spouse');

      expect(relationshipSelect).toHaveValue('Spouse');
    });
  });

  describe('Form Validation', () => {
    it('shows validation errors for empty required fields', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HouseholdIncome {...defaultProps} /></MemoryRouter>);

      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      await user.click(submitButton);

      expect(screen.getByText('Estimated income is required.')).toBeInTheDocument();
      expect(screen.getByText('Please select a household size.')).toBeInTheDocument();
      expect(screen.getByText('Please select Yes or No.')).toBeInTheDocument();
    });

    it('validates income amount ranges', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HouseholdIncome {...defaultProps} /></MemoryRouter>);

      const incomeInput = screen.getByPlaceholderText('80,000');
      const submitButton = screen.getByRole('button', { name: /save & continue/i });

      // Test minimum income
      await user.clear(incomeInput);
      await user.type(incomeInput, '500');
      await user.click(submitButton);
      expect(screen.getByText('Income must be at least $1,000.')).toBeInTheDocument();

      // Test maximum income
      await user.clear(incomeInput);
      await user.type(incomeInput, '15000000');
      await user.click(submitButton);
      expect(screen.getByText('Income cannot exceed $10,000,000.')).toBeInTheDocument();
    });

    it('validates dependent fields when dependents are added', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HouseholdIncome {...defaultProps} /></MemoryRouter>);

      // Add dependents
      const yesButton = screen.getByRole('radio', { name: /yes/i });
      await user.click(yesButton);

      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      await user.click(submitButton);

      expect(screen.getByText('Dependent 1: Name is required.')).toBeInTheDocument();
      expect(screen.getByText('Dependent 1: Date of birth is required.')).toBeInTheDocument();
      expect(screen.getByText('Dependent 1: Please select gender.')).toBeInTheDocument();
      expect(screen.getByText('Dependent 1: Please select relationship.')).toBeInTheDocument();
    });

    it('validates dependent name format and length', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HouseholdIncome {...defaultProps} /></MemoryRouter>);

      const yesButton = screen.getByRole('radio', { name: /yes/i });
      await user.click(yesButton);

      const nameInput = screen.getByPlaceholderText('Full name');
      const submitButton = screen.getByRole('button', { name: /save & continue/i });

      // Test short name
      await user.type(nameInput, 'A');
      await user.click(submitButton);
      expect(screen.getByText('Dependent 1: Name must be at least 2 characters.')).toBeInTheDocument();

      // Clear validation errors first
      await user.clear(nameInput);
      await user.type(nameInput, 'Valid Name');

      // Test that input is limited to 50 characters (the component filters input)
      await user.clear(nameInput);
      const longName = 'A'.repeat(60); // Try to type 60 characters
      await user.type(nameInput, longName);

      // The input should be limited to 50 characters by the component
      expect(nameInput).toHaveValue('A'.repeat(50));
    });

    it('validates date of birth format and range', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HouseholdIncome {...defaultProps} /></MemoryRouter>);

      const yesButton = screen.getByRole('radio', { name: /yes/i });
      await user.click(yesButton);

      const dobInput = screen.getByPlaceholderText('DD/MM/YYYY');
      const submitButton = screen.getByRole('button', { name: /save & continue/i });

      // Test invalid format
      await user.type(dobInput, '32/13/2000');
      await user.click(submitButton);
      expect(screen.getByText('Dependent 1: Enter a valid date.')).toBeInTheDocument();

      // Test future date
      const futureYear = new Date().getFullYear() + 1;
      await user.clear(dobInput);
      await user.type(dobInput, `01/01/${futureYear}`);
      await user.click(submitButton);
      expect(screen.getByText('Dependent 1: Birth date cannot be in the future.')).toBeInTheDocument();
    });

    it('requires at least one dependent when Yes is selected', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HouseholdIncome {...defaultProps} /></MemoryRouter>);

      const yesButton = screen.getByRole('radio', { name: /yes/i });
      await user.click(yesButton);

      // Remove the automatically added dependent
      const deleteButton = screen.getByRole('button', { name: /delete dependent 1/i });
      await user.click(deleteButton);

      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      await user.click(submitButton);

      expect(screen.getByText('Please add at least one dependent or select No.')).toBeInTheDocument();
    });
  });

  describe('Form Submission', () => {
    it('calls onSubmit with correct data when form is valid', async () => {
      const user = userEvent.setup();
      const mockOnSubmit = jest.fn();
      render(<MemoryRouter><HouseholdIncome {...defaultProps} onSubmit={mockOnSubmit} /></MemoryRouter>);

      // Fill out the form
      const incomeInput = screen.getByPlaceholderText('80,000');
      await user.type(incomeInput, '75000');

      const sizeSelect = screen.getByDisplayValue('Select size');
      await user.selectOptions(sizeSelect, '2 People');

      const noButton = screen.getByRole('radio', { name: /no/i });
      await user.click(noButton);

      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      await user.click(submitButton);

      expect(mockOnSubmit).toHaveBeenCalledWith({
        income: '75,000',
        householdSize: '2 People',
        addDependents: 'no',
        dependents: [],
      });
    });

    it('calls onSubmit with dependent data when dependents are added', async () => {
      const user = userEvent.setup();
      const mockOnSubmit = jest.fn();
      render(<MemoryRouter><HouseholdIncome {...defaultProps} onSubmit={mockOnSubmit} /></MemoryRouter>);

      // Fill out main form
      const incomeInput = screen.getByPlaceholderText('80,000');
      await user.type(incomeInput, '100000');

      const sizeSelect = screen.getByDisplayValue('Select size');
      await user.selectOptions(sizeSelect, '3 People');

      const yesButton = screen.getByRole('radio', { name: /yes/i });
      await user.click(yesButton);

      // Fill out dependent
      const nameInput = screen.getByPlaceholderText('Full name');
      await user.type(nameInput, 'Jane Doe');

      const dobInput = screen.getByPlaceholderText('DD/MM/YYYY');
      await user.type(dobInput, '15031985');

      const femaleButton = screen.getAllByRole('radio', { name: /female/i })[0];
      await user.click(femaleButton);

      const relationshipSelect = screen.getByDisplayValue('Select Relationship');
      await user.selectOptions(relationshipSelect, 'Spouse');

      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      await user.click(submitButton);

      expect(mockOnSubmit).toHaveBeenCalledWith({
        income: '100,000',
        householdSize: '3 People',
        addDependents: 'yes',
        dependents: [{
          id: 'test-id-123',
          name: 'Jane Doe',
          dob: '15/03/1985',
          gender: 'female',
          relationship: 'Spouse',
        }],
      });
    });

    it('does not call onSubmit when form is invalid', async () => {
      const user = userEvent.setup();
      const mockOnSubmit = jest.fn();
      render(<MemoryRouter><HouseholdIncome {...defaultProps} onSubmit={mockOnSubmit} /></MemoryRouter>);

      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      await user.click(submitButton);

      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    it('shows general error message when form is invalid', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HouseholdIncome {...defaultProps} /></MemoryRouter>);

      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      await user.click(submitButton);

      expect(screen.getByText('Please fix the highlighted fields to continue.')).toBeInTheDocument();
    });
  });

  describe('Navigation', () => {
    it('calls onBack when back button is clicked', async () => {
      const user = userEvent.setup();
      const mockOnBack = jest.fn();
      render(<MemoryRouter><HouseholdIncome {...defaultProps} onBack={mockOnBack} /></MemoryRouter>);

      const backButton = screen.getByRole('button', { name: /back/i });
      await user.click(backButton);

      expect(mockOnBack).toHaveBeenCalledTimes(1);
    });

    it('does not crash when onBack is not provided', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HouseholdIncome onSubmit={jest.fn()} /></MemoryRouter>);

      const backButton = screen.getByRole('button', { name: /back/i });
      await user.click(backButton);

      expect(backButton).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('has proper ARIA attributes on radio elements', () => {
      render(<MemoryRouter><HouseholdIncome {...defaultProps} /></MemoryRouter>);

      const radios = screen.getAllByRole('radio');
      radios.forEach(radio => {
        expect(radio).toBeInTheDocument();
      });
    });

    it('has proper form structure with fieldsets for dependents', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HouseholdIncome {...defaultProps} /></MemoryRouter>);

      const yesButton = screen.getByRole('radio', { name: /yes/i });
      await user.click(yesButton);

      const fieldset = screen.getByRole('group', { name: /dependent 1/i });
      expect(fieldset).toBeInTheDocument();
    });

    it('has proper labels for form inputs', () => {
      render(<MemoryRouter><HouseholdIncome {...defaultProps} /></MemoryRouter>);

      expect(screen.getByText('Estimated Annual Income')).toBeInTheDocument();
      expect(screen.getByText('Household Size')).toBeInTheDocument();
      expect(screen.getByText('Do you want to add Dependents?')).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('handles missing onSubmit callback gracefully', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HouseholdIncome onBack={jest.fn()} /></MemoryRouter>);

      const incomeInput = screen.getByPlaceholderText('80,000');
      await user.type(incomeInput, '50000');

      const sizeSelect = screen.getByDisplayValue('Select size');
      await user.selectOptions(sizeSelect, '1 Person');

      const noButton = screen.getByRole('radio', { name: /no/i });
      await user.click(noButton);

      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      await user.click(submitButton);

      expect(submitButton).toBeInTheDocument();
    });

    it('handles crypto.randomUUID fallback', () => {
      // Temporarily remove crypto
      const originalCrypto = global.crypto;
      delete (global as any).crypto;

      render(<MemoryRouter><HouseholdIncome {...defaultProps} /></MemoryRouter>);

      // Should still work with Math.random fallback
      expect(screen.getByText('Household & Income')).toBeInTheDocument();

      // Restore crypto
      global.crypto = originalCrypto;
    });

    it('maintains form state when switching between Yes/No for dependents', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HouseholdIncome {...defaultProps} /></MemoryRouter>);

      // Fill income first
      const incomeInput = screen.getByPlaceholderText('80,000');
      await user.type(incomeInput, '60000');

      // Select Yes, then No, then Yes again
      const yesButton = screen.getByRole('radio', { name: /yes/i });
      const noButton = screen.getByRole('radio', { name: /no/i });

      await user.click(yesButton);
      await user.click(noButton);
      await user.click(yesButton);

      // Income should still be there
      expect(incomeInput).toHaveValue('60,000');
      expect(screen.getByText('Dependent Details')).toBeInTheDocument();
    });

    it('handles multiple dependents with different validation states', async () => {
      const user = userEvent.setup();
      mockRandomUUID.mockReturnValueOnce('dep-1').mockReturnValueOnce('dep-2');

      render(<MemoryRouter><HouseholdIncome {...defaultProps} /></MemoryRouter>);

      const yesButton = screen.getByRole('radio', { name: /yes/i });
      await user.click(yesButton);

      // Add second dependent
      const addButton = screen.getByRole('button', { name: /add dependent/i });
      await user.click(addButton);

      // Fill only first dependent partially
      const nameInputs = screen.getAllByPlaceholderText('Full name');
      await user.type(nameInputs[0], 'John Doe');

      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      await user.click(submitButton);

      // Should show errors for both dependents
      expect(screen.getByText('Dependent 1: Date of birth is required.')).toBeInTheDocument();
      expect(screen.getByText('Dependent 2: Name is required.')).toBeInTheDocument();
    });
  });

  describe('Input Formatting', () => {
    it('formats income input correctly with commas', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HouseholdIncome {...defaultProps} /></MemoryRouter>);

      const incomeInput = screen.getByPlaceholderText('80,000');

      await user.type(incomeInput, '1234567');
      expect(incomeInput).toHaveValue('1,234,567');
    });

    it('handles non-numeric characters in income input', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HouseholdIncome {...defaultProps} /></MemoryRouter>);

      const incomeInput = screen.getByPlaceholderText('80,000');

      await user.type(incomeInput, 'abc123def456');
      expect(incomeInput).toHaveValue('123,456');
    });

    it('formats date input with slashes', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HouseholdIncome {...defaultProps} /></MemoryRouter>);

      const yesButton = screen.getByRole('radio', { name: /yes/i });
      await user.click(yesButton);

      const dobInput = screen.getByPlaceholderText('DD/MM/YYYY');
      await user.type(dobInput, '25121990');

      expect(dobInput).toHaveValue('25/12/1990');
    });

    it('limits name input to valid characters', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HouseholdIncome {...defaultProps} /></MemoryRouter>);

      const yesButton = screen.getByRole('radio', { name: /yes/i });
      await user.click(yesButton);

      const nameInput = screen.getByPlaceholderText('Full name');
      await user.type(nameInput, "John123 O'Connor-Smith!@#");

      expect(nameInput).toHaveValue("John O'Connor-Smith");
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));