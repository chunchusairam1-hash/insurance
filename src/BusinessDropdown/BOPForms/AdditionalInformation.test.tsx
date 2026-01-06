import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import AdditionalInformation from './AdditionalInformation';
import { MemoryRouter } from 'react-router-dom';

describe('AdditionalInformation', () => {
  const mockOnBack = jest.fn();
  const mockOnContinue = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  // Test 1: Component renders correctly
  test('renders form with all fields', () => {
    render(<MemoryRouter><AdditionalInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    expect(screen.getByText('Additional Information')).toBeInTheDocument();
    expect(screen.getByText('Coverage limits and additional requirements')).toBeInTheDocument();
  });

  // Test 2: Coverage start date validation
  test('validates coverage start date is required', () => {
    render(<MemoryRouter><AdditionalInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Coverage start date is required')).toBeInTheDocument();
  });

  // Test 3: Date formatting
  test('formats date input correctly', () => {
    render(<MemoryRouter><AdditionalInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const dateInput = screen.getByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(dateInput, { target: { value: '31122025' } });

    expect(dateInput).toHaveValue('31/12/2025');
  });

  // Test 4: Date format validation
  test('validates date format', () => {
    render(<MemoryRouter><AdditionalInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const dateInput = screen.getByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(dateInput, { target: { value: '99/99/9999' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please enter a valid date (DD/MM/YYYY)')).toBeInTheDocument();
  });

  // Test 5: Date must be in future
  test('validates coverage start date must be in future', () => {
    render(<MemoryRouter><AdditionalInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const dateInput = screen.getByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(dateInput, { target: { value: '01/01/2020' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Coverage start date must be in the future')).toBeInTheDocument();
  });

  // Test 6: Property coverage limit validation
  test('validates property coverage limit is required', () => {
    render(<MemoryRouter><AdditionalInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Property coverage limit is required')).toBeInTheDocument();
  });

  // Test 7: General liability coverage limit validation
  test('validates general liability coverage limit is required', () => {
    render(<MemoryRouter><AdditionalInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('General liability coverage limit is required')).toBeInTheDocument();
  });

  // Test 8: Error clears when user types
  test('clears error when user starts typing', () => {
    render(<MemoryRouter><AdditionalInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Coverage start date is required')).toBeInTheDocument();

    const dateInput = screen.getByPlaceholderText('DD/MM/YYYY');
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 30);
    const day = String(futureDate.getDate()).padStart(2, '0');
    const month = String(futureDate.getMonth() + 1).padStart(2, '0');
    const year = futureDate.getFullYear();
    fireEvent.change(dateInput, { target: { value: `${day}${month}${year}` } });

    expect(screen.queryByText('Coverage start date is required')).not.toBeInTheDocument();
  });

  // Test 9: Back button calls onBack
  test('calls onBack when back button is clicked', () => {
    render(<MemoryRouter><AdditionalInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const backButton = screen.getByRole('button', { name: /Back/i });
    fireEvent.click(backButton);

    expect(mockOnBack).toHaveBeenCalledTimes(1);
  });

  // Test 10: Security features can be selected
  test('allows security features to be selected', () => {
    render(<MemoryRouter><AdditionalInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const alarmCheckbox = screen.getByLabelText('Burglar/Fire Alarm');
    expect(alarmCheckbox).not.toBeChecked();

    fireEvent.click(alarmCheckbox);
    expect(alarmCheckbox).toBeChecked();
  });

  // Test 11: Multiple security features can be selected
  test('allows multiple security features to be selected', () => {
    render(<MemoryRouter><AdditionalInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const alarmCheckbox = screen.getByLabelText('Burglar/Fire Alarm');
    const cameraCheckbox = screen.getByLabelText('Security Cameras');

    fireEvent.click(alarmCheckbox);
    fireEvent.click(cameraCheckbox);

    expect(alarmCheckbox).toBeChecked();
    expect(cameraCheckbox).toBeChecked();
  });

  // Test 12: Security features can be deselected
  test('allows security features to be deselected', () => {
    render(<MemoryRouter><AdditionalInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const alarmCheckbox = screen.getByLabelText('Burglar/Fire Alarm');

    fireEvent.click(alarmCheckbox);
    expect(alarmCheckbox).toBeChecked();

    fireEvent.click(alarmCheckbox);
    expect(alarmCheckbox).not.toBeChecked();
  });

  // Test 13: Additional insured character counter
  test('displays character counter for additional insured', () => {
    render(<MemoryRouter><AdditionalInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const textarea = screen.getByPlaceholderText('List any additional insured parties');
    fireEvent.change(textarea, { target: { value: 'Test party' } });

    expect(screen.getByText('10/500')).toBeInTheDocument();
  });

  // Test 14: Special notes character counter
  test('displays character counter for special notes', () => {
    render(<MemoryRouter><AdditionalInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const textarea = screen.getByPlaceholderText('Describe any special coverage needs or notes');
    fireEvent.change(textarea, { target: { value: 'Special note' } });

    expect(screen.getByText('12/1000')).toBeInTheDocument();
  });

  // Test 15: Additional insured maximum length validation
  test('validates maximum length for additional insured', () => {
    render(<MemoryRouter><AdditionalInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const textarea = screen.getByPlaceholderText('List any additional insured parties');
    const longText = 'A'.repeat(501);
    fireEvent.change(textarea, { target: { value: longText } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Additional insured information is too long (maximum 500 characters)')).toBeInTheDocument();
  });

  // Test 16: Special notes maximum length validation
  test('validates maximum length for special notes', () => {
    render(<MemoryRouter><AdditionalInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const textarea = screen.getByPlaceholderText('Describe any special coverage needs or notes');
    const longText = 'A'.repeat(1001);
    fireEvent.change(textarea, { target: { value: longText } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Special notes are too long (maximum 1000 characters)')).toBeInTheDocument();
  });

  // Test 17: Successful form submission
  test('submits form with valid data', async () => {
    render(<MemoryRouter><AdditionalInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    // Fill date
    const dateInput = screen.getByPlaceholderText('DD/MM/YYYY');
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 30);
    const day = String(futureDate.getDate()).padStart(2, '0');
    const month = String(futureDate.getMonth() + 1).padStart(2, '0');
    const year = futureDate.getFullYear();
    fireEvent.change(dateInput, { target: { value: `${day}${month}${year}` } });

    // Select property limit
    const selects = screen.getAllByRole('combobox');
    fireEvent.change(selects[0], { target: { value: '$2,000,000' } });

    // Select GL limit
    fireEvent.change(selects[1], { target: { value: '$1,000,000' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockOnContinue).toHaveBeenCalledTimes(1);
    });
  });

  // Test 18: Renders all security feature options
  test('renders all 9 security feature options', () => {
    render(<MemoryRouter><AdditionalInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    expect(screen.getByLabelText('Burglar/Fire Alarm')).toBeInTheDocument();
    expect(screen.getByLabelText('Sprinkler System')).toBeInTheDocument();
    expect(screen.getByLabelText('Security Cameras')).toBeInTheDocument();
    expect(screen.getByLabelText('Security Guards')).toBeInTheDocument();
    expect(screen.getByLabelText('Fire Extinguishers')).toBeInTheDocument();
    expect(screen.getByLabelText('Smoke Detectors')).toBeInTheDocument();
    expect(screen.getByLabelText('Perimeter Fencing')).toBeInTheDocument();
    expect(screen.getByLabelText('Motion Detectors')).toBeInTheDocument();
    expect(screen.getByLabelText('Access Control System')).toBeInTheDocument();
  });

  // Test 19: Optional fields label
  test('displays optional labels correctly', () => {
    render(<MemoryRouter><AdditionalInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const optionalLabels = screen.getAllByText('(Optional)');
    expect(optionalLabels.length).toBeGreaterThan(0);
  });

  // Test 20: Property coverage limit dropdown options
  test('renders property coverage limit options', () => {
    render(<MemoryRouter><AdditionalInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    expect(screen.getByDisplayValue('$2,000,000')).toBeInTheDocument();
  });

  // Test 21: General liability limit dropdown options
  test('renders general liability limit options', () => {
    render(<MemoryRouter><AdditionalInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const selects = screen.getAllByRole('combobox');
    expect(selects.length).toBeGreaterThan(1);
  });

  // Test 22: Deductible dropdown is optional
  test('deductible field is optional', async () => {
    render(<MemoryRouter><AdditionalInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    // Fill required fields only
    const dateInput = screen.getByPlaceholderText('DD/MM/YYYY');
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 30);
    const day = String(futureDate.getDate()).padStart(2, '0');
    const month = String(futureDate.getMonth() + 1).padStart(2, '0');
    const year = futureDate.getFullYear();
    fireEvent.change(dateInput, { target: { value: `${day}${month}${year}` } });

    const selects = screen.getAllByRole('combobox');
    fireEvent.change(selects[0], { target: { value: '$2,000,000' } });
    fireEvent.change(selects[1], { target: { value: '$1,000,000' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockOnContinue).toHaveBeenCalled();
    });
  });

  // Test 23: Form data structure on submit
  test('passes correct data structure on submit', async () => {
    render(<MemoryRouter><AdditionalInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const dateInput = screen.getByPlaceholderText('DD/MM/YYYY');
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 30);
    const day = String(futureDate.getDate()).padStart(2, '0');
    const month = String(futureDate.getMonth() + 1).padStart(2, '0');
    const year = futureDate.getFullYear();
    fireEvent.change(dateInput, { target: { value: `${day}${month}${year}` } });

    const selects = screen.getAllByRole('combobox');
    fireEvent.change(selects[0], { target: { value: '$2,000,000' } });
    fireEvent.change(selects[1], { target: { value: '$1,000,000' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockOnContinue).toHaveBeenCalledWith(
        expect.objectContaining({
          coverageStartDate: expect.any(String),
          propertyLimit: '$2,000,000',
          liabilityLimit: '$1,000,000',
          securityFeatures: expect.any(Array)
        })
      );
    });
  });

  // Test 24: ArrowRight icon renders
  test('renders arrow icon in submit button', () => {
    render(<MemoryRouter><AdditionalInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    const svg = submitButton.querySelector('svg');
    expect(svg).toBeInTheDocument();
  });

  // Test 25: Back button icon renders
  test('renders back arrow icon', () => {
    render(<MemoryRouter><AdditionalInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const backButton = screen.getByRole('button', { name: /Back/i });
    const svg = backButton.querySelector('svg');
    expect(svg).toBeInTheDocument();
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
