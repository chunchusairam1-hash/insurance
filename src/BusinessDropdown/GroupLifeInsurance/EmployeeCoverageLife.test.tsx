import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import EmployeeCoverageLife from './EmployeeCoverageLife';
import { MemoryRouter } from 'react-router-dom';

// Mock lucide-react icons
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}-icon`, ...props });
  }
}));

describe('EmployeeCoverageLife Component', () => {
  const mockOnBack = jest.fn();
  const mockOnContinue = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  // ===== Initial Rendering Tests =====
  describe('Initial Rendering', () => {
    it('should render the component with title and subtitle', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByText('Employee & Coverage Details')).toBeInTheDocument();
      expect(screen.getByText('Employee details and coverage requirements')).toBeInTheDocument();
    });

    it('should render all form fields', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByText('Number of Eligible Employees')).toBeInTheDocument();
      expect(screen.getByText('Number of Employees to be Insured')).toBeInTheDocument();
      expect(screen.getByText('Employee Location(s)')).toBeInTheDocument();
      expect(screen.getByText('Requested Effective Date')).toBeInTheDocument();
      expect(screen.getByText('Waiting Period for Eligibility')).toBeInTheDocument();
      expect(screen.getByText('Coverage Type Requested')).toBeInTheDocument();
    });

    it('should render with default locations (AL, NY, LA)', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByText('AL')).toBeInTheDocument();
      expect(screen.getByText('NY')).toBeInTheDocument();
      expect(screen.getByText('LA')).toBeInTheDocument();
    });

    it('should render Save & Continue and Back buttons', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByRole('button', { name: /save & continue/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /back/i })).toBeInTheDocument();
    });
  });

  // ===== Form Input Handling Tests =====
  describe('Form Input Handling', () => {
    it('should update numEligible field on input', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('# of employees');
      fireEvent.change(input, { target: { value: '50' } });
      expect(input).toHaveValue('50');
    });

    it('should update numInsured field on input', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('Enter number to be insured');
      fireEvent.change(input, { target: { value: '40' } });
      expect(input).toHaveValue('40');
    });

    it('should format effective date as DD/MM/YYYY', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(input, { target: { value: '15122024' } });
      expect(input).toHaveValue('15/12/2024');
    });

    it('should update waiting period on select', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const select = screen.getByDisplayValue('Select waiting period');
      fireEvent.change(select, { target: { value: '30 days' } });
      expect(select).toHaveValue('30 days');
    });

    it('should handle partial date input formatting', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(input, { target: { value: '15' } });
      expect(input).toHaveValue('15');
      fireEvent.change(input, { target: { value: '1512' } });
      expect(input).toHaveValue('15/12');
    });
  });

  // ===== Location Multi-Select Tests =====
  describe('Location Multi-Select', () => {
    it('should add a new location when selected', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const select = screen.getAllByRole('combobox')[0];
      fireEvent.change(select, { target: { value: 'CA' } });
      expect(screen.getByText('CA')).toBeInTheDocument();
    });

    it('should remove a location when X button is clicked', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByLabelText('Remove AL')).toBeInTheDocument();
      const removeButton = screen.getByLabelText('Remove AL');
      fireEvent.click(removeButton);
      expect(screen.queryByLabelText('Remove AL')).not.toBeInTheDocument();
    });

    it('should not add duplicate locations', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const select = screen.getAllByRole('combobox')[0];
      fireEvent.change(select, { target: { value: 'AL' } });
      const alElements = screen.getAllByText('AL');
      expect(alElements).toHaveLength(1);
    });

    it('should clear location error when location is added', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const removeAL = screen.getByLabelText('Remove AL');
      const removeNY = screen.getByLabelText('Remove NY');
      const removeLA = screen.getByLabelText('Remove LA');
      fireEvent.click(removeAL);
      fireEvent.click(removeNY);
      fireEvent.click(removeLA);

      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);
      expect(screen.getByText('At least one employee location is required')).toBeInTheDocument();

      const select = screen.getAllByRole('combobox')[0];
      fireEvent.change(select, { target: { value: 'TX' } });
      expect(screen.queryByText('At least one employee location is required')).not.toBeInTheDocument();
    });
  });

  // ===== Coverage Type Selection Tests =====
  describe('Coverage Type Selection', () => {
    it('should toggle coverage type when clicked', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const basicLifeButton = screen.getByRole('button', { name: /basic life insurance/i });
      fireEvent.click(basicLifeButton);
      expect(basicLifeButton).toHaveAttribute('aria-pressed', 'true');
      fireEvent.click(basicLifeButton);
      expect(basicLifeButton).toHaveAttribute('aria-pressed', 'false');
    });

    it('should allow multiple coverage types to be selected', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const basicLife = screen.getByRole('button', { name: /basic life insurance/i });
      const voluntaryLife = screen.getByRole('button', { name: /voluntary life insurance/i });
      fireEvent.click(basicLife);
      fireEvent.click(voluntaryLife);
      expect(basicLife).toHaveAttribute('aria-pressed', 'true');
      expect(voluntaryLife).toHaveAttribute('aria-pressed', 'true');
    });

    it('should clear coverage error when coverage is selected', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);
      expect(screen.getByText('At least one coverage type is required')).toBeInTheDocument();

      const basicLife = screen.getByRole('button', { name: /basic life insurance/i });
      fireEvent.click(basicLife);
      expect(screen.queryByText('At least one coverage type is required')).not.toBeInTheDocument();
    });
  });

  // ===== Form Validation Tests =====
  describe('Form Validation', () => {
    it('should show error when numEligible is empty', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);
      expect(screen.getByText('Number of eligible employees is required')).toBeInTheDocument();
    });

    it('should show error when numEligible is not a valid number', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('# of employees');
      fireEvent.change(input, { target: { value: 'abc' } });
      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);
      expect(screen.getByText('Must be a valid number')).toBeInTheDocument();
    });

    it('should show error when numEligible is less than 1', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('# of employees');
      fireEvent.change(input, { target: { value: '0' } });
      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);
      expect(screen.getByText('Must be at least 1 employee')).toBeInTheDocument();
    });

    it('should show error when numEligible exceeds 10000', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('# of employees');
      fireEvent.change(input, { target: { value: '10001' } });
      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);
      expect(screen.getByText('Number seems too large, please verify')).toBeInTheDocument();
    });

    it('should show error when numInsured is empty', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);
      expect(screen.getByText('Number of employees to be insured is required')).toBeInTheDocument();
    });

    it('should show error when numInsured exceeds numEligible', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const eligible = screen.getByPlaceholderText('# of employees');
      const insured = screen.getByPlaceholderText('Enter number to be insured');
      fireEvent.change(eligible, { target: { value: '50' } });
      fireEvent.change(insured, { target: { value: '60' } });
      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);
      expect(screen.getByText('Cannot exceed number of eligible employees')).toBeInTheDocument();
    });

    it('should show error when no locations are selected', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const removeAL = screen.getByLabelText('Remove AL');
      const removeNY = screen.getByLabelText('Remove NY');
      const removeLA = screen.getByLabelText('Remove LA');
      fireEvent.click(removeAL);
      fireEvent.click(removeNY);
      fireEvent.click(removeLA);
      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);
      expect(screen.getByText('At least one employee location is required')).toBeInTheDocument();
    });

    it('should show error when more than 20 locations are selected', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const select = screen.getAllByRole('combobox')[0];
      const states = ['AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'ME', 'MD'];
      states.forEach(state => {
        fireEvent.change(select, { target: { value: state } });
      });
      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);
      expect(screen.getByText('Too many locations selected, please limit to 20')).toBeInTheDocument();
    });

    it('should show error when effective date is empty', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);
      expect(screen.getByText('Effective date is required')).toBeInTheDocument();
    });

    it('should show error when effective date is invalid', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(input, { target: { value: '32/13/2024' } });
      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);
      expect(screen.getByText('Enter a valid date in DD/MM/YYYY format')).toBeInTheDocument();
    });

    it('should show error when effective date is in the past', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(input, { target: { value: '01/01/2020' } });
      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);
      expect(screen.getByText('Effective date cannot be in the past')).toBeInTheDocument();
    });

    it('should show error when effective date is more than 2 years in future', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('DD/MM/YYYY');
      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 3);
      const day = String(futureDate.getDate()).padStart(2, '0');
      const month = String(futureDate.getMonth() + 1).padStart(2, '0');
      const year = futureDate.getFullYear();
      fireEvent.change(input, { target: { value: `${day}${month}${year}` } });
      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);
      expect(screen.getByText('Effective date cannot be more than 2 years in the future')).toBeInTheDocument();
    });

    it('should show error when waiting period is not selected', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);
      expect(screen.getByText('Waiting period is required')).toBeInTheDocument();
    });

    it('should show error when no coverage types are selected', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);
      expect(screen.getByText('At least one coverage type is required')).toBeInTheDocument();
    });

    it('should show error when more than 8 coverage types are selected', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const coverages = [
        'Basic Life Insurance',
        'Voluntary Life Insurance',
        'Accidental Death',
        'Dependent Life Insurance',
        'Short-Term Disability',
        'Long-Term Disability',
        'Critical Illness',
        'Hospital Indemnity',
        'Cancer Insurance'
      ];
      coverages.forEach(coverage => {
        const button = screen.getByRole('button', { name: new RegExp(coverage, 'i') });
        fireEvent.click(button);
      });
      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);
      expect(screen.getByText('Too many coverage types selected, please limit to 8')).toBeInTheDocument();
    });

    it('should clear field error when user corrects the input', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);
      expect(screen.getByText('Number of eligible employees is required')).toBeInTheDocument();

      const input = screen.getByPlaceholderText('# of employees');
      fireEvent.change(input, { target: { value: '50' } });
      expect(screen.queryByText('Number of eligible employees is required')).not.toBeInTheDocument();
    });
  });

  // ===== Form Submission Tests =====
  describe('Form Submission', () => {
    it('should call onContinue with form data when validation passes', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

      const eligible = screen.getByPlaceholderText('# of employees');
      const insured = screen.getByPlaceholderText('Enter number to be insured');
      const effectiveDate = screen.getByPlaceholderText('DD/MM/YYYY');
      const waitingPeriod = screen.getByDisplayValue('Select waiting period');
      const basicLife = screen.getByRole('button', { name: /basic life insurance/i });

      const futureDate = new Date();
      futureDate.setMonth(futureDate.getMonth() + 1);
      const day = String(futureDate.getDate()).padStart(2, '0');
      const month = String(futureDate.getMonth() + 1).padStart(2, '0');
      const year = futureDate.getFullYear();

      fireEvent.change(eligible, { target: { value: '50' } });
      fireEvent.change(insured, { target: { value: '40' } });
      fireEvent.change(effectiveDate, { target: { value: `${day}${month}${year}` } });
      fireEvent.change(waitingPeriod, { target: { value: '30 days' } });
      fireEvent.click(basicLife);

      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);

      expect(mockOnContinue).toHaveBeenCalledWith({
        numEligible: '50',
        numInsured: '40',
        locations: ['AL', 'NY', 'LA'],
        effectiveDate: `${day}/${month}/${year}`,
        waitingPeriod: '30 days',
        coverages: ['Basic Life Insurance']
      });
    });

    it('should not call onContinue when validation fails', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);
      expect(mockOnContinue).not.toHaveBeenCalled();
    });
  });

  // ===== Navigation Tests =====
  describe('Navigation', () => {
    it('should call onBack when Back button is clicked', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const backButton = screen.getByRole('button', { name: /back/i });
      fireEvent.click(backButton);
      expect(mockOnBack).toHaveBeenCalledTimes(1);
    });

    it('should not crash when onBack is not provided', () => {
      render(<MemoryRouter><EmployeeCoverageLife onContinue={mockOnContinue} /></MemoryRouter>);
      const backButton = screen.getByRole('button', { name: /back/i });
      expect(() => fireEvent.click(backButton)).not.toThrow();
    });

    it('should not crash when onContinue is not provided', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} /></MemoryRouter>);
      const eligible = screen.getByPlaceholderText('# of employees');
      const insured = screen.getByPlaceholderText('Enter number to be insured');
      const effectiveDate = screen.getByPlaceholderText('DD/MM/YYYY');
      const waitingPeriod = screen.getByDisplayValue('Select waiting period');
      const basicLife = screen.getByRole('button', { name: /basic life insurance/i });

      const futureDate = new Date();
      futureDate.setMonth(futureDate.getMonth() + 1);
      const day = String(futureDate.getDate()).padStart(2, '0');
      const month = String(futureDate.getMonth() + 1).padStart(2, '0');
      const year = futureDate.getFullYear();

      fireEvent.change(eligible, { target: { value: '50' } });
      fireEvent.change(insured, { target: { value: '40' } });
      fireEvent.change(effectiveDate, { target: { value: `${day}${month}${year}` } });
      fireEvent.change(waitingPeriod, { target: { value: '30 days' } });
      fireEvent.click(basicLife);

      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      expect(() => fireEvent.click(submitButton)).not.toThrow();
    });
  });

  // ===== Helper Functions Tests =====
  describe('Helper Functions', () => {
    it('should format date correctly with formatDate', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(input, { target: { value: '15' } });
      expect(input).toHaveValue('15');
      fireEvent.change(input, { target: { value: '1512' } });
      expect(input).toHaveValue('15/12');
      fireEvent.change(input, { target: { value: '15122024' } });
      expect(input).toHaveValue('15/12/2024');
    });

    it('should validate date format correctly', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(input, { target: { value: '31/02/2024' } });
      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);
      expect(screen.getByText('Enter a valid date in DD/MM/YYYY format')).toBeInTheDocument();
    });
  });

  // ===== Edge Cases Tests =====
  describe('Edge Cases', () => {
    it('should handle empty string inputs gracefully', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const eligible = screen.getByPlaceholderText('# of employees');
      fireEvent.change(eligible, { target: { value: '50' } });
      fireEvent.change(eligible, { target: { value: '' } });
      expect(eligible).toHaveValue('');
    });

    it('should handle rapid location additions and removals', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const select = screen.getAllByRole('combobox')[0];
      fireEvent.change(select, { target: { value: 'CA' } });
      expect(screen.getByLabelText('Remove CA')).toBeInTheDocument();
      const removeCA = screen.getByLabelText('Remove CA');
      fireEvent.click(removeCA);
      expect(screen.queryByLabelText('Remove CA')).not.toBeInTheDocument();
    });

    it('should handle all waiting period options', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const select = screen.getByDisplayValue('Select waiting period');
      const options = ['Immediate', 'First of month after 30 days', '30 days', '60 days', '90 days'];
      options.forEach(option => {
        fireEvent.change(select, { target: { value: option } });
        expect(select).toHaveValue(option);
      });
    });

    it('should handle all coverage type options', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const coverages = [
        'Basic Life Insurance',
        'Voluntary Life Insurance',
        'Accidental Death',
        'Dependent Life Insurance',
        'Short-Term Disability',
        'Long-Term Disability',
        'Critical Illness',
        'Hospital Indemnity',
        'Cancer Insurance',
        'Dental Insurance',
        'Vision Insurance',
        'Other Voluntary Benefits'
      ];
      coverages.forEach(coverage => {
        const button = screen.getByRole('button', { name: new RegExp(coverage, 'i') });
        expect(button).toBeInTheDocument();
      });
    });
  });

  // ===== Accessibility Tests =====
  describe('Accessibility', () => {
    it('should have proper aria-pressed attributes on coverage checkboxes', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const basicLife = screen.getByRole('button', { name: /basic life insurance/i });
      expect(basicLife).toHaveAttribute('aria-pressed', 'false');
      fireEvent.click(basicLife);
      expect(basicLife).toHaveAttribute('aria-pressed', 'true');
    });

    it('should have proper aria-label on location remove buttons', () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByLabelText('Remove AL')).toBeInTheDocument();
      expect(screen.getByLabelText('Remove NY')).toBeInTheDocument();
      expect(screen.getByLabelText('Remove LA')).toBeInTheDocument();
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
