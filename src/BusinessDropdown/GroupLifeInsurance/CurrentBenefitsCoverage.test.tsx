import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import CurrentBenefitsCoverage from './CurrentBenefitsCoverage';
import { MemoryRouter } from 'react-router-dom';

// Mock lucide-react icons
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}-icon`, ...props });
  }
}));

describe('CurrentBenefitsCoverage Component', () => {
  const mockOnBack = jest.fn();
  const mockOnContinue = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  // ===== Initial Rendering Tests =====
  describe('Initial Rendering', () => {
    it('should render the component with title and subtitle', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByText('Current Benefits & Coverage')).toBeInTheDocument();
      expect(screen.getByText('Existing coverage and benefit design preferences')).toBeInTheDocument();
    });

    it('should render all form fields', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByText('Current Group Life Carrier')).toBeInTheDocument();
      expect(screen.getByText('Current Monthly Premium')).toBeInTheDocument();
      expect(screen.getByText('Employer Contribution %')).toBeInTheDocument();
      expect(screen.getByText('Renewal Month')).toBeInTheDocument();
      expect(screen.getByText('Current Benefit Design')).toBeInTheDocument();
      expect(screen.getByText('Desired Benefit Design')).toBeInTheDocument();
      expect(screen.getByText('Class Structure (if different benefits)')).toBeInTheDocument();
      expect(screen.getByText('Union / Non-Union Mix')).toBeInTheDocument();
      expect(screen.getByText('Broker/Consultant Name')).toBeInTheDocument();
      expect(screen.getByText('Additional Notes or Requests')).toBeInTheDocument();
      expect(screen.getByText('Employee Census File')).toBeInTheDocument();
    });

    it('should render Save & Continue and Back buttons', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByRole('button', { name: /save & continue/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /back/i })).toBeInTheDocument();
    });

    it('should show all fields as optional', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const optionalLabels = screen.getAllByText('(Optional)');
      expect(optionalLabels.length).toBeGreaterThan(0);
    });
  });

  // ===== Form Input Handling Tests =====
  describe('Form Input Handling', () => {
    it('should update life carrier field on input', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('Enter current carrier name (if any)');
      fireEvent.change(input, { target: { value: 'MetLife' } });
      expect(input).toHaveValue('MetLife');
    });

    it('should format monthly premium as currency', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('$0.00');
      fireEvent.change(input, { target: { value: '1234.56' } });
      expect(input).toHaveValue('1,234.56');
    });

    it('should format employer contribution as percentage', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('0-100%');
      fireEvent.change(input, { target: { value: '75.5' } });
      expect(input).toHaveValue('75.5');
    });

    it('should update renewal month on select', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const select = screen.getByDisplayValue('Select renewal month');
      fireEvent.change(select, { target: { value: 'January' } });
      expect(select).toHaveValue('January');
    });

    it('should update current benefit design textarea', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const textarea = screen.getByPlaceholderText(/Describe your current benefit design/i);
      fireEvent.change(textarea, { target: { value: 'Basic life insurance coverage' } });
      expect(textarea).toHaveValue('Basic life insurance coverage');
    });

    it('should update desired benefit design textarea', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const textarea = screen.getByPlaceholderText(/Describe your desired benefit design/i);
      fireEvent.change(textarea, { target: { value: 'Enhanced coverage with AD&D' } });
      expect(textarea).toHaveValue('Enhanced coverage with AD&D');
    });

    it('should update class structure textarea', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const textarea = screen.getByPlaceholderText(/Describe any class structure/i);
      fireEvent.change(textarea, { target: { value: 'Executive and hourly classes' } });
      expect(textarea).toHaveValue('Executive and hourly classes');
    });

    it('should update union mix on select', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const select = screen.getByDisplayValue('Select union mix');
      fireEvent.change(select, { target: { value: 'All Non-Union' } });
      expect(select).toHaveValue('All Non-Union');
    });

    it('should update broker name field', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('Enter broker or consultant name (if any)');
      fireEvent.change(input, { target: { value: 'ABC Insurance Brokers' } });
      expect(input).toHaveValue('ABC Insurance Brokers');
    });

    it('should update notes textarea', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const textarea = screen.getByPlaceholderText(/Any additional information/i);
      fireEvent.change(textarea, { target: { value: 'Need competitive rates' } });
      expect(textarea).toHaveValue('Need competitive rates');
    });
  });

  // ===== Currency Formatting Tests =====
  describe('Currency Formatting', () => {
    it('should format large currency amounts with commas', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('$0.00');
      fireEvent.change(input, { target: { value: '123456.78' } });
      expect(input).toHaveValue('123,456.78');
    });

    it('should limit decimal places to 2 for currency', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('$0.00');
      fireEvent.change(input, { target: { value: '100.999' } });
      expect(input).toHaveValue('100.99');
    });

    it('should limit decimal places to 2 for percentage', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('0-100%');
      fireEvent.change(input, { target: { value: '50.999' } });
      expect(input).toHaveValue('50.99');
    });
  });

  // ===== File Upload Tests =====
  describe('File Upload', () => {
    it('should display file name when CSV file is uploaded', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const file = new File(['test'], 'census.csv', { type: 'text/csv' });
      const input = screen.getByTitle('Upload employee census file').querySelector('input[type="file"]') as HTMLInputElement;
      fireEvent.change(input, { target: { files: [file] } });
      expect(screen.getByText('census.csv')).toBeInTheDocument();
    });

    it('should display file name when Excel file is uploaded', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const file = new File(['test'], 'census.xlsx', { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const input = screen.getByTitle('Upload employee census file').querySelector('input[type="file"]') as HTMLInputElement;
      fireEvent.change(input, { target: { files: [file] } });
      expect(screen.getByText('census.xlsx')).toBeInTheDocument();
    });
  });

  // ===== Form Validation Tests =====
  describe('Form Validation', () => {
    it('should show error when life carrier is too short', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('Enter current carrier name (if any)');
      fireEvent.change(input, { target: { value: 'A' } });
      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);
      expect(screen.getByText('Carrier name must be at least 2 characters')).toBeInTheDocument();
    });

    it('should not show error when monthly premium is empty after formatting', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('$0.00');
      fireEvent.change(input, { target: { value: 'abc' } });
      expect(input).toHaveValue('');
    });

    it('should show error when monthly premium exceeds limit', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('$0.00');
      fireEvent.change(input, { target: { value: '1000001' } });
      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);
      expect(screen.getByText('Amount seems too large, please verify')).toBeInTheDocument();
    });

    it('should strip negative sign from employer contribution', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('0-100%');
      fireEvent.change(input, { target: { value: '-5' } });
      expect(input).toHaveValue('5');
    });

    it('should show error when employer contribution exceeds 100', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('0-100%');
      fireEvent.change(input, { target: { value: '101' } });
      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);
      expect(screen.getByText('Must be a percentage between 0 and 100')).toBeInTheDocument();
    });

    it('should show error when current design is too short', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const textarea = screen.getByPlaceholderText(/Describe your current benefit design/i);
      fireEvent.change(textarea, { target: { value: 'Short' } });
      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);
      expect(screen.getByText('Please provide more detailed information (minimum 10 characters)')).toBeInTheDocument();
    });

    it('should show error when desired design is too short', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const textarea = screen.getByPlaceholderText(/Describe your desired benefit design/i);
      fireEvent.change(textarea, { target: { value: 'Short' } });
      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);
      expect(screen.getByText('Please provide more detailed information (minimum 10 characters)')).toBeInTheDocument();
    });

    it('should show error when class structure is too short', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const textarea = screen.getByPlaceholderText(/Describe any class structure/i);
      fireEvent.change(textarea, { target: { value: 'Abc' } });
      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);
      expect(screen.getByText('Please provide more detailed information (minimum 5 characters)')).toBeInTheDocument();
    });

    it('should show error when broker name is too short', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('Enter broker or consultant name (if any)');
      fireEvent.change(input, { target: { value: 'A' } });
      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);
      expect(screen.getByText('Broker name must be at least 2 characters')).toBeInTheDocument();
    });

    it('should show error when notes are too short', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const textarea = screen.getByPlaceholderText(/Any additional information/i);
      fireEvent.change(textarea, { target: { value: 'Hi' } });
      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);
      expect(screen.getByText('Please provide more detailed information (minimum 5 characters)')).toBeInTheDocument();
    });

    it('should show error when file size exceeds 10MB', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const largeFile = new File([new ArrayBuffer(11 * 1024 * 1024)], 'large.csv', { type: 'text/csv' });
      const input = screen.getByTitle('Upload employee census file').querySelector('input[type="file"]') as HTMLInputElement;
      fireEvent.change(input, { target: { files: [largeFile] } });
      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);
      expect(screen.getByText('File size must be less than 10MB')).toBeInTheDocument();
    });

    it('should show error when file format is invalid', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const invalidFile = new File(['test'], 'document.pdf', { type: 'application/pdf' });
      const input = screen.getByTitle('Upload employee census file').querySelector('input[type="file"]') as HTMLInputElement;
      fireEvent.change(input, { target: { files: [invalidFile] } });
      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);
      expect(screen.getByText('File must be CSV or Excel format')).toBeInTheDocument();
    });

    it('should clear field error when user corrects the input', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('Enter current carrier name (if any)');
      fireEvent.change(input, { target: { value: 'A' } });
      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);
      expect(screen.getByText('Carrier name must be at least 2 characters')).toBeInTheDocument();

      fireEvent.change(input, { target: { value: 'MetLife' } });
      expect(screen.queryByText('Carrier name must be at least 2 characters')).not.toBeInTheDocument();
    });
  });

  // ===== Form Submission Tests =====
  describe('Form Submission', () => {
    it('should call onContinue with form data when all fields are valid', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

      const lifeCarrier = screen.getByPlaceholderText('Enter current carrier name (if any)');
      const monthlyPremium = screen.getByPlaceholderText('$0.00');
      const employerContribution = screen.getByPlaceholderText('0-100%');
      const renewalMonth = screen.getByDisplayValue('Select renewal month');
      const currentDesign = screen.getByPlaceholderText(/Describe your current benefit design/i);
      const desiredDesign = screen.getByPlaceholderText(/Describe your desired benefit design/i);
      const classStructure = screen.getByPlaceholderText(/Describe any class structure/i);
      const unionMix = screen.getByDisplayValue('Select union mix');
      const brokerName = screen.getByPlaceholderText('Enter broker or consultant name (if any)');
      const notes = screen.getByPlaceholderText(/Any additional information/i);

      fireEvent.change(lifeCarrier, { target: { value: 'MetLife' } });
      fireEvent.change(monthlyPremium, { target: { value: '5000' } });
      fireEvent.change(employerContribution, { target: { value: '75' } });
      fireEvent.change(renewalMonth, { target: { value: 'January' } });
      fireEvent.change(currentDesign, { target: { value: 'Basic life insurance with AD&D coverage' } });
      fireEvent.change(desiredDesign, { target: { value: 'Enhanced coverage with voluntary options' } });
      fireEvent.change(classStructure, { target: { value: 'Executive and hourly classes' } });
      fireEvent.change(unionMix, { target: { value: 'All Non-Union' } });
      fireEvent.change(brokerName, { target: { value: 'ABC Brokers' } });
      fireEvent.change(notes, { target: { value: 'Looking for competitive rates' } });

      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);

      expect(mockOnContinue).toHaveBeenCalledWith({
        lifeCarrier: 'MetLife',
        monthlyPremium: '5,000',
        employerContribution: '75',
        renewalMonth: 'January',
        currentDesign: 'Basic life insurance with AD&D coverage',
        desiredDesign: 'Enhanced coverage with voluntary options',
        classStructure: 'Executive and hourly classes',
        unionMix: 'All Non-Union',
        brokerName: 'ABC Brokers',
        notes: 'Looking for competitive rates',
        censusFile: null
      });
    });

    it('should call onContinue with empty form data when no fields are filled', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);
      expect(mockOnContinue).toHaveBeenCalledWith({
        lifeCarrier: '',
        monthlyPremium: '',
        employerContribution: '',
        renewalMonth: '',
        currentDesign: '',
        desiredDesign: '',
        classStructure: '',
        unionMix: '',
        brokerName: '',
        notes: '',
        censusFile: null
      });
    });

    it('should not call onContinue when validation fails', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('Enter current carrier name (if any)');
      fireEvent.change(input, { target: { value: 'A' } });
      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);
      expect(mockOnContinue).not.toHaveBeenCalled();
    });
  });

  // ===== Navigation Tests =====
  describe('Navigation', () => {
    it('should call onBack when Back button is clicked', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const backButton = screen.getByRole('button', { name: /back/i });
      fireEvent.click(backButton);
      expect(mockOnBack).toHaveBeenCalledTimes(1);
    });

    it('should not crash when onBack is not provided', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onContinue={mockOnContinue} /></MemoryRouter>);
      const backButton = screen.getByRole('button', { name: /back/i });
      expect(() => fireEvent.click(backButton)).not.toThrow();
    });

    it('should not crash when onContinue is not provided', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} /></MemoryRouter>);
      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      expect(() => fireEvent.click(submitButton)).not.toThrow();
    });
  });

  // ===== Helper Functions Tests =====
  describe('Helper Functions', () => {
    it('should format currency correctly with formatCurrency', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('$0.00');
      fireEvent.change(input, { target: { value: '1234567.89' } });
      expect(input).toHaveValue('1,234,567.89');
    });

    it('should format percentage correctly with formatPercentage', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('0-100%');
      fireEvent.change(input, { target: { value: '99.99' } });
      expect(input).toHaveValue('99.99');
    });
  });

  // ===== Edge Cases Tests =====
  describe('Edge Cases', () => {
    it('should handle empty string inputs gracefully', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('Enter current carrier name (if any)');
      fireEvent.change(input, { target: { value: 'MetLife' } });
      fireEvent.change(input, { target: { value: '' } });
      expect(input).toHaveValue('');
    });

    it('should handle all renewal month options', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const select = screen.getByDisplayValue('Select renewal month');
      const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      months.forEach(month => {
        fireEvent.change(select, { target: { value: month } });
        expect(select).toHaveValue(month);
      });
    });

    it('should handle all union mix options', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const select = screen.getByDisplayValue('Select union mix');
      const options = ['All Union', 'All Non-Union', 'Mixed (Mostly Union)', 'Mixed (Mostly Non-Union)'];
      options.forEach(option => {
        fireEvent.change(select, { target: { value: option } });
        expect(select).toHaveValue(option);
      });
    });

    it('should accept valid CSV file with .csv extension', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const file = new File(['test'], 'census.csv', { type: 'text/csv' });
      const input = screen.getByTitle('Upload employee census file').querySelector('input[type="file"]') as HTMLInputElement;
      fireEvent.change(input, { target: { files: [file] } });
      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);
      expect(screen.queryByText('File must be CSV or Excel format')).not.toBeInTheDocument();
    });

    it('should accept valid Excel file with .xlsx extension', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const file = new File(['test'], 'census.xlsx', { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const input = screen.getByTitle('Upload employee census file').querySelector('input[type="file"]') as HTMLInputElement;
      fireEvent.change(input, { target: { files: [file] } });
      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(submitButton);
      expect(screen.queryByText('File must be CSV or Excel format')).not.toBeInTheDocument();
    });
  });

  // ===== Accessibility Tests =====
  describe('Accessibility', () => {
    it('should have proper aria-label on info icons', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const infoLabels = screen.getAllByLabelText('Info');
      expect(infoLabels.length).toBeGreaterThan(0);
    });

    it('should have proper title on file upload dropzone', () => {
      render(<MemoryRouter><CurrentBenefitsCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByTitle('Upload employee census file')).toBeInTheDocument();
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
