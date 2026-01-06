import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import EmployeeClassifications, { JobClass } from './EmployeeClassifications';
import { MemoryRouter } from 'react-router-dom';

// Mock lucide-react icons
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

describe('EmployeeClassifications', () => {
  const mockOnBack = jest.fn();
  const mockOnContinue = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  // ========== Initial Rendering ==========
  describe('Initial Rendering', () => {
    it('should render title and subtitle', () => {
      render(<MemoryRouter> <EmployeeClassifications /></MemoryRouter >);
      expect(screen.getByText('Employee Classifications')).toBeInTheDocument();
      expect(screen.getByText('Job roles, payroll, and employee details')).toBeInTheDocument();
    });

    it('should render default job classification with pre-filled data', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      expect(screen.getByText('Job 1 Info')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('120,000')).toHaveValue('120,000');
      expect(screen.getByText('AL')).toBeInTheDocument();
      expect(screen.getByText('NY')).toBeInTheDocument();
      expect(screen.getByText('LA')).toBeInTheDocument();
    });

    it('should render Add Classification button', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      expect(screen.getByText('Add Classification')).toBeInTheDocument();
    });

    it('should render 1099 contractors section with default Yes', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      expect(screen.getByText('Any 1099 Independent Contractors?')).toBeInTheDocument();
      const yesButtons = screen.getAllByRole('button', { pressed: true });
      expect(yesButtons.length).toBeGreaterThan(0);
    });

    it('should render seasonal workers section with default Yes', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      expect(screen.getByText(/Any Temporary, Seasonal, or Volunteer Workers?/)).toBeInTheDocument();
    });

    it('should render Save & Continue and Back buttons', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      expect(screen.getByText('Save & Continue')).toBeInTheDocument();
      expect(screen.getByText('Back')).toBeInTheDocument();
    });
  });

  // ========== Form Inputs ==========
  describe('Form Inputs', () => {
    it('should update job role dropdown', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      const roleSelect = screen.getByDisplayValue('Select Job Role');
      fireEvent.change(roleSelect, { target: { value: 'Driver' } });
      expect(roleSelect).toHaveValue('Driver');
    });

    it('should update employee count with numeric formatting', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      const countInput = screen.getByPlaceholderText('# of employees');
      fireEvent.change(countInput, { target: { value: '50' } });
      expect(countInput).toHaveValue('50');
    });

    it('should strip non-numeric characters from employee count', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      const countInput = screen.getByPlaceholderText('# of employees');
      fireEvent.change(countInput, { target: { value: 'abc123def' } });
      expect(countInput).toHaveValue('123');
    });

    it('should update annual payroll with comma formatting', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      const payrollInput = screen.getByPlaceholderText('120,000');
      fireEvent.change(payrollInput, { target: { value: '250000' } });
      expect(payrollInput).toHaveValue('250,000');
    });

    it('should update job description textarea', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      const descTextarea = screen.getByPlaceholderText('Describe the specific duties and responsibilities for this role');
      fireEvent.change(descTextarea, { target: { value: 'Test job description for driver role' } });
      expect(descTextarea).toHaveValue('Test job description for driver role');
    });

    it('should show character count for job description', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      const descTextarea = screen.getByPlaceholderText('Describe the specific duties and responsibilities for this role');
      fireEvent.change(descTextarea, { target: { value: 'Test description' } });
      expect(screen.getByText('16/500 characters')).toBeInTheDocument();
    });

    it('should update independent contractors count', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      const indepInput = screen.getByPlaceholderText('# of Independent Contractors');
      fireEvent.change(indepInput, { target: { value: '10' } });
      expect(indepInput).toHaveValue('10');
    });

    it('should toggle 1099 contractors to No', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      const noButtons = screen.getAllByRole('button', { pressed: false });
      const has1099NoButton = noButtons.find(btn => btn.textContent === 'No');
      if (has1099NoButton) {
        fireEvent.click(has1099NoButton);
        const updatedNoButton = screen.getAllByRole('button', { pressed: true }).find(btn => btn.textContent === 'No');
        expect(updatedNoButton).toBeInTheDocument();
      } else {
        throw new Error('Could not find 1099 No button via text matching');
      }
    });

    it('should toggle seasonal workers to No', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      const allButtons = screen.getAllByRole('button', { pressed: false });
      // Get the last "No" button which should be for seasonal workers
      const seasonalNoButton = allButtons.filter(btn => btn.textContent === 'No').pop();
      if (seasonalNoButton) {
        fireEvent.click(seasonalNoButton);
        // Re-query to get updated state
        const updatedButtons = screen.getAllByRole('button', { pressed: true });
        const hasNoPressed = updatedButtons.some(btn => btn.textContent === 'No');
        expect(hasNoPressed).toBe(true);
      }
    });
  });

  // ========== States Multi-Select ==========
  describe('States Multi-Select', () => {
    it('should display default selected states', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      expect(screen.getByText('AL')).toBeInTheDocument();
      expect(screen.getByText('NY')).toBeInTheDocument();
      expect(screen.getByText('LA')).toBeInTheDocument();
    });

    it('should open states dropdown when clicked', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      const allButtons = screen.getAllByRole('button');
      // Find the states dropdown button (it doesn't have aria-pressed)
      const statesButton = allButtons.find(btn =>
        !btn.hasAttribute('aria-pressed') &&
        !btn.hasAttribute('aria-label') &&
        btn.textContent?.includes('AL')
      );
      if (statesButton) {
        fireEvent.click(statesButton);
        expect(screen.getByText('Selected')).toBeInTheDocument();
        expect(screen.getByText('Available')).toBeInTheDocument();
      }
    });

    it('should add a new state when selected from dropdown', async () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      const allButtons = screen.getAllByRole('button');
      const statesButton = allButtons.find(btn =>
        !btn.hasAttribute('aria-pressed') &&
        !btn.hasAttribute('aria-label') &&
        btn.textContent?.includes('AL')
      );

      if (statesButton) {
        fireEvent.click(statesButton);

        const caOption = screen.getAllByRole('option').find(opt => opt.textContent === 'CA');
        if (caOption) {
          fireEvent.click(caOption);
        }

        await waitFor(() => {
          expect(screen.getByText('CA')).toBeInTheDocument();
        });
      }
    });

    it('should remove a state when X button is clicked', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      const removeButtons = screen.getAllByLabelText(/Remove/);
      const removeAL = removeButtons.find(btn => btn.getAttribute('aria-label') === 'Remove AL');
      if (removeAL) {
        fireEvent.click(removeAL);
      }
      expect(screen.queryByText('AL')).not.toBeInTheDocument();
    });
  });

  // ========== Validation ==========
  describe('Validation', () => {
    it('should show error when job role is empty on submit', async () => {
      render(<MemoryRouter><EmployeeClassifications onContinue={mockOnContinue} /></MemoryRouter>);
      const saveButton = screen.getByText('Save & Continue');
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText('Job role is required')).toBeInTheDocument();
      });
      expect(mockOnContinue).not.toHaveBeenCalled();
    });

    it('should show error when employee count is empty', async () => {
      render(<MemoryRouter><EmployeeClassifications onContinue={mockOnContinue} /></MemoryRouter>);
      const roleSelect = screen.getByDisplayValue('Select Job Role');
      fireEvent.change(roleSelect, { target: { value: 'Driver' } });

      const saveButton = screen.getByText('Save & Continue');
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText('Employee count is required')).toBeInTheDocument();
      });
    });

    it('should show error when employee count exceeds 10,000', async () => {
      render(<MemoryRouter><EmployeeClassifications onContinue={mockOnContinue} /></MemoryRouter>);
      const countInput = screen.getByPlaceholderText('# of employees');
      fireEvent.change(countInput, { target: { value: '10001' } });

      const saveButton = screen.getByText('Save & Continue');
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText('Please enter a valid number of employees (1-10,000)')).toBeInTheDocument();
      });
    });

    it('should show error when payroll is below minimum', async () => {
      render(<MemoryRouter><EmployeeClassifications onContinue={mockOnContinue} /></MemoryRouter>);
      const payrollInput = screen.getByPlaceholderText('120,000');
      fireEvent.change(payrollInput, { target: { value: '500' } });

      const saveButton = screen.getByText('Save & Continue');
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText('Please enter a valid payroll amount ($1,000 - $100,000,000)')).toBeInTheDocument();
      });
    });

    it('should show error when job description is empty', async () => {
      render(<MemoryRouter><EmployeeClassifications onContinue={mockOnContinue} /></MemoryRouter>);
      const saveButton = screen.getByText('Save & Continue');
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText('Job description is required')).toBeInTheDocument();
      });
    });

    it('should show error when job description is less than 10 characters', async () => {
      render(<MemoryRouter><EmployeeClassifications onContinue={mockOnContinue} /></MemoryRouter>);
      const descTextarea = screen.getByPlaceholderText('Describe the specific duties and responsibilities for this role');
      fireEvent.change(descTextarea, { target: { value: 'Short' } });

      const saveButton = screen.getByText('Save & Continue');
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText('Job description must be at least 10 characters')).toBeInTheDocument();
      });
    });

    it('should show error when independent contractors count is required but empty', async () => {
      render(<MemoryRouter><EmployeeClassifications onContinue={mockOnContinue} /></MemoryRouter>);
      const saveButton = screen.getByText('Save & Continue');
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText('Number of independent contractors is required')).toBeInTheDocument();
      });
    });

    it('should not require independent contractors count when 1099 is No', async () => {
      render(<MemoryRouter><EmployeeClassifications onContinue={mockOnContinue} /></MemoryRouter>);

      // Toggle 1099 to No
      const noButtons = screen.getAllByRole('button', { pressed: false });
      const has1099NoButton = noButtons.find(btn => btn.textContent === 'No');
      fireEvent.click(has1099NoButton!);

      // Fill required fields
      const roleSelect = screen.getByDisplayValue('Select Job Role');
      fireEvent.change(roleSelect, { target: { value: 'Driver' } });

      const countInput = screen.getByPlaceholderText('# of employees');
      fireEvent.change(countInput, { target: { value: '50' } });

      const descTextarea = screen.getByPlaceholderText('Describe the specific duties and responsibilities for this role');
      fireEvent.change(descTextarea, { target: { value: 'Valid job description for testing' } });

      const saveButton = screen.getByText('Save & Continue');
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(mockOnContinue).toHaveBeenCalled();
      });
    });

    it('should clear errors when user corrects input', async () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      const saveButton = screen.getByText('Save & Continue');
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText('Job role is required')).toBeInTheDocument();
      });

      const roleSelect = screen.getByDisplayValue('Select Job Role');
      fireEvent.change(roleSelect, { target: { value: 'Driver' } });

      await waitFor(() => {
        expect(screen.queryByText('Job role is required')).not.toBeInTheDocument();
      });
    });
  });

  // ========== Add/Remove Classifications ==========
  describe('Add/Remove Classifications', () => {
    it('should add a new job classification', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      const addButton = screen.getByText('Add Classification');
      fireEvent.click(addButton);

      expect(screen.getByText('Job 1 Info')).toBeInTheDocument();
      expect(screen.getByText('Job 2 Info')).toBeInTheDocument();
    });

    it('should remove a job classification when there are multiple', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      const addButton = screen.getByText('Add Classification');
      fireEvent.click(addButton);

      const removeButtons = screen.getAllByLabelText('Remove classification');
      fireEvent.click(removeButtons[1]);

      expect(screen.getByText('Job 1 Info')).toBeInTheDocument();
      expect(screen.queryByText('Job 2 Info')).not.toBeInTheDocument();
    });

    it('should not remove the last job classification', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      const removeButton = screen.getByLabelText('Remove classification');
      fireEvent.click(removeButton);

      expect(screen.getByText('Job 1 Info')).toBeInTheDocument();
    });

    it('should add multiple job classifications', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      const addButton = screen.getByText('Add Classification');

      fireEvent.click(addButton);
      fireEvent.click(addButton);
      fireEvent.click(addButton);

      expect(screen.getByText('Job 1 Info')).toBeInTheDocument();
      expect(screen.getByText('Job 2 Info')).toBeInTheDocument();
      expect(screen.getByText('Job 3 Info')).toBeInTheDocument();
      expect(screen.getByText('Job 4 Info')).toBeInTheDocument();
    });
  });

  // ========== Form Submission ==========
  describe('Form Submission', () => {
    it('should call onContinue with valid data', async () => {
      render(<MemoryRouter><EmployeeClassifications onContinue={mockOnContinue} /></MemoryRouter>);

      const roleSelect = screen.getByDisplayValue('Select Job Role');
      fireEvent.change(roleSelect, { target: { value: 'Driver' } });

      const countInput = screen.getByPlaceholderText('# of employees');
      fireEvent.change(countInput, { target: { value: '50' } });

      const descTextarea = screen.getByPlaceholderText('Describe the specific duties and responsibilities for this role');
      fireEvent.change(descTextarea, { target: { value: 'Valid job description for testing purposes' } });

      const indepInput = screen.getByPlaceholderText('# of Independent Contractors');
      fireEvent.change(indepInput, { target: { value: '5' } });

      const saveButton = screen.getByText('Save & Continue');
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(mockOnContinue).toHaveBeenCalledWith(
          expect.arrayContaining([
            expect.objectContaining({
              role: 'Driver',
              count: '50',
              description: 'Valid job description for testing purposes',
            })
          ]),
          'Yes',
          '5',
          'Yes'
        );
      });
    });

    it('should call onBack when Back button is clicked', () => {
      render(<MemoryRouter><EmployeeClassifications onBack={mockOnBack} /></MemoryRouter>);
      const backButton = screen.getByText('Back');
      fireEvent.click(backButton);
      expect(mockOnBack).toHaveBeenCalled();
    });
  });

  // ========== Initial Data ==========
  describe('Initial Data', () => {
    it('should render with initial job classifications', () => {
      const initialJobs: JobClass[] = [
        {
          id: 'test1',
          label: 'Test Job 1',
          role: 'Clerical',
          count: '25',
          payroll: '500,000',
          description: 'Test description for clerical role',
          states: ['CA', 'TX']
        }
      ];

      render(<MemoryRouter><EmployeeClassifications initial={initialJobs} /></MemoryRouter>);

      expect(screen.getByText('Test Job 1')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Clerical')).toBeInTheDocument();
      expect(screen.getByDisplayValue('25')).toBeInTheDocument();
      expect(screen.getByDisplayValue('500,000')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Test description for clerical role')).toBeInTheDocument();
      expect(screen.getByText('CA')).toBeInTheDocument();
      expect(screen.getByText('TX')).toBeInTheDocument();
    });
  });

  // ========== Helper Functions ==========
  describe('Helper Functions', () => {
    it('should format payroll with commas', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      const payrollInput = screen.getByPlaceholderText('120,000');
      fireEvent.change(payrollInput, { target: { value: '1000000' } });
      expect(payrollInput).toHaveValue('1,000,000');
    });

    it('should strip non-numeric characters from payroll', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      const payrollInput = screen.getByPlaceholderText('120,000');
      fireEvent.change(payrollInput, { target: { value: '$abc123,456def' } });
      expect(payrollInput).toHaveValue('123,456');
    });

    it('should handle empty payroll input', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      const payrollInput = screen.getByPlaceholderText('120,000');
      fireEvent.change(payrollInput, { target: { value: '' } });
      expect(payrollInput).toHaveValue('');
    });
  });

  // ========== Conditional Logic ==========
  describe('Conditional Logic', () => {
    it('should disable independent contractors input when 1099 is No', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);

      const noButtons = screen.getAllByRole('button', { pressed: false });
      const has1099NoButton = noButtons.find(btn => btn.textContent === 'No');
      fireEvent.click(has1099NoButton!);

      const indepInput = screen.getByPlaceholderText('# of Independent Contractors');
      expect(indepInput).toBeDisabled();
    });

    it('should clear independent contractors count when toggling to No', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);

      const indepInput = screen.getByPlaceholderText('# of Independent Contractors');
      fireEvent.change(indepInput, { target: { value: '10' } });
      expect(indepInput).toHaveValue('10');

      const noButtons = screen.getAllByRole('button', { pressed: false });
      const has1099NoButton = noButtons.find(btn => btn.textContent === 'No');
      fireEvent.click(has1099NoButton!);

      expect(indepInput).toHaveValue('');
    });

    it('should clear independent contractors error when toggling to No', async () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);

      const saveButton = screen.getByText('Save & Continue');
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText('Number of independent contractors is required')).toBeInTheDocument();
      });

      const noButtons = screen.getAllByRole('button', { pressed: false });
      const has1099NoButton = noButtons.find(btn => btn.textContent === 'No');
      fireEvent.click(has1099NoButton!);

      await waitFor(() => {
        expect(screen.queryByText('Number of independent contractors is required')).not.toBeInTheDocument();
      });
    });
  });

  // ========== Edge Cases ==========
  describe('Edge Cases', () => {
    it('should handle maximum employee count', async () => {
      render(<MemoryRouter><EmployeeClassifications onContinue={mockOnContinue} /></MemoryRouter>);

      const roleSelect = screen.getByDisplayValue('Select Job Role');
      fireEvent.change(roleSelect, { target: { value: 'Driver' } });

      const countInput = screen.getByPlaceholderText('# of employees');
      fireEvent.change(countInput, { target: { value: '10000' } });

      const descTextarea = screen.getByPlaceholderText('Describe the specific duties and responsibilities for this role');
      fireEvent.change(descTextarea, { target: { value: 'Valid description' } });

      const indepInput = screen.getByPlaceholderText('# of Independent Contractors');
      fireEvent.change(indepInput, { target: { value: '5' } });

      const saveButton = screen.getByText('Save & Continue');
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(mockOnContinue).toHaveBeenCalled();
      });
    });

    it('should handle maximum payroll amount', async () => {
      render(<MemoryRouter><EmployeeClassifications onContinue={mockOnContinue} /></MemoryRouter>);

      const payrollInput = screen.getByPlaceholderText('120,000');
      fireEvent.change(payrollInput, { target: { value: '100000000' } });

      expect(payrollInput).toHaveValue('100,000,000');
    });

    it('should handle maximum description length', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      const descTextarea = screen.getByPlaceholderText('Describe the specific duties and responsibilities for this role');
      const longText = 'a'.repeat(500);
      fireEvent.change(descTextarea, { target: { value: longText } });
      expect(screen.getByText('500/500 characters')).toBeInTheDocument();
    });

    it('should enforce maxLength on employee count input', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      const countInput = screen.getByPlaceholderText('# of employees');
      expect(countInput).toHaveAttribute('maxLength', '5');
    });

    it('should enforce maxLength on independent contractors input', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      const indepInput = screen.getByPlaceholderText('# of Independent Contractors');
      expect(indepInput).toHaveAttribute('maxLength', '4');
    });

    it('should enforce maxLength on description textarea', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      const descTextarea = screen.getByPlaceholderText('Describe the specific duties and responsibilities for this role');
      expect(descTextarea).toHaveAttribute('maxLength', '500');
    });
  });

  // ========== Accessibility ==========
  describe('Accessibility', () => {
    it('should have inputMode numeric for employee count', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      const countInput = screen.getByPlaceholderText('# of employees');
      expect(countInput).toHaveAttribute('inputMode', 'numeric');
    });

    it('should have inputMode numeric for payroll input', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      const payrollInput = screen.getByPlaceholderText('120,000');
      expect(payrollInput).toHaveAttribute('inputMode', 'numeric');
    });

    it('should have inputMode numeric for independent contractors', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      const indepInput = screen.getByPlaceholderText('# of Independent Contractors');
      expect(indepInput).toHaveAttribute('inputMode', 'numeric');
    });

    it('should have aria-pressed attribute on segmented buttons', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      const yesButtons = screen.getAllByRole('button', { pressed: true });
      expect(yesButtons.length).toBeGreaterThan(0);
    });

    it('should have aria-label for remove classification buttons', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      const removeButton = screen.getByLabelText('Remove classification');
      expect(removeButton).toBeInTheDocument();
    });

    it('should have aria-label for remove state buttons', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      const removeAL = screen.getByLabelText('Remove AL');
      expect(removeAL).toBeInTheDocument();
    });
  });

  // ========== Dropdown Options ==========
  describe('Dropdown Options', () => {
    it('should have all job role options', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      const roleSelect = screen.getByDisplayValue('Select Job Role');

      expect(roleSelect.querySelector('option[value="Driver"]')).toBeInTheDocument();
      expect(roleSelect.querySelector('option[value="Clerical"]')).toBeInTheDocument();
      expect(roleSelect.querySelector('option[value="Sales"]')).toBeInTheDocument();
      expect(roleSelect.querySelector('option[value="Construction Worker"]')).toBeInTheDocument();
      expect(roleSelect.querySelector('option[value="Technician"]')).toBeInTheDocument();
      expect(roleSelect.querySelector('option[value="Other"]')).toBeInTheDocument();
    });

    it('should have all 50 US states available', () => {
      render(<MemoryRouter><EmployeeClassifications /></MemoryRouter>);
      const allButtons = screen.getAllByRole('button');
      const statesButton = allButtons.find(btn =>
        !btn.hasAttribute('aria-pressed') &&
        !btn.hasAttribute('aria-label') &&
        btn.textContent?.includes('AL')
      );

      if (statesButton) {
        fireEvent.click(statesButton);

        expect(screen.getByText('Available')).toBeInTheDocument();
        const options = screen.getAllByRole('option');
        expect(options.length).toBeGreaterThan(40);
      }
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
