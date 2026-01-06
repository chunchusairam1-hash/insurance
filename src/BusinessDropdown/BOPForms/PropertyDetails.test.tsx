import React from 'react';

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import PropertyDetailsForm from './PropertyDetails';
import { MemoryRouter } from 'react-router-dom';

describe('PropertyDetailsForm', () => {
  const mockOnBack = jest.fn();
  const mockOnContinue = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  // Test 1: Component renders correctly
  test('renders form with all fields', () => {
    render(<MemoryRouter><PropertyDetailsForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    expect(screen.getByText('Property Details')).toBeInTheDocument();
    expect(screen.getByText('Property information and construction details')).toBeInTheDocument();
    expect(screen.getByText('Property Owned or Leased?')).toBeInTheDocument();
  });

  // Test 2: Ownership toggle works
  test('toggles between Owned and Leased', () => {
    render(<MemoryRouter><PropertyDetailsForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const ownedButton = screen.getByRole('button', { name: /Owned/i });
    const leasedButton = screen.getByRole('button', { name: /Leased/i });

    expect(ownedButton).toBeInTheDocument();
    expect(leasedButton).toBeInTheDocument();

    fireEvent.click(leasedButton);
    fireEvent.click(ownedButton);
  });

  // Test 3: Building value validation for owned property
  test('validates building value for owned property', () => {
    render(<MemoryRouter><PropertyDetailsForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Building value is required for owned properties')).toBeInTheDocument();
  });

  // Test 4: Building value minimum validation
  test('validates minimum building value', () => {
    render(<MemoryRouter><PropertyDetailsForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const currencyInputs = screen.getAllByPlaceholderText('$ 350,000');
    const buildingValueInput = currencyInputs[0]; // First is building value
    fireEvent.change(buildingValueInput, { target: { value: '5000' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Building value must be at least $10,000')).toBeInTheDocument();
  });

  // Test 5: Property address validation
  test('validates property address is required', () => {
    render(<MemoryRouter><PropertyDetailsForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Property address is required')).toBeInTheDocument();
  });

  // Test 6: Property address minimum length
  test('validates property address minimum length', () => {
    render(<MemoryRouter><PropertyDetailsForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const addressInput = screen.getByPlaceholderText('Enter property address(es)');
    fireEvent.change(addressInput, { target: { value: 'Short' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please provide a complete address (minimum 10 characters)')).toBeInTheDocument();
  });

  // Test 7: Square footage validation
  test('validates square footage is required', () => {
    render(<MemoryRouter><PropertyDetailsForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Square footage is required')).toBeInTheDocument();
  });

  // Test 8: Square footage minimum validation
  test('validates minimum square footage', () => {
    render(<MemoryRouter><PropertyDetailsForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const sqftInput = screen.getByPlaceholderText('e.g. 3500');
    fireEvent.change(sqftInput, { target: { value: '50' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Square footage must be at least 100 sq ft')).toBeInTheDocument();
  });

  // Test 9: Year built validation
  test('validates year built is required', () => {
    render(<MemoryRouter><PropertyDetailsForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Year built is required')).toBeInTheDocument();
  });

  // Test 10: Year built format validation
  test('validates year built format', () => {
    render(<MemoryRouter><PropertyDetailsForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const yearInput = screen.getByPlaceholderText('YYYY');
    fireEvent.change(yearInput, { target: { value: '20' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please enter a valid 4-digit year')).toBeInTheDocument();
  });

  // Test 11: Year built range validation
  test('validates year built cannot be in future', () => {
    render(<MemoryRouter><PropertyDetailsForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const yearInput = screen.getByPlaceholderText('YYYY');
    const futureYear = new Date().getFullYear() + 1;
    fireEvent.change(yearInput, { target: { value: futureYear.toString() } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Year built cannot be in the future')).toBeInTheDocument();
  });

  // Test 12: Business property value validation
  test('validates business property value is required', () => {
    render(<MemoryRouter><PropertyDetailsForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Business property value is required')).toBeInTheDocument();
  });

  // Test 13: Currency formatting
  test('formats currency values with commas', () => {
    render(<MemoryRouter><PropertyDetailsForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const currencyInputs = screen.getAllByPlaceholderText('$ 350,000');
    const buildingValueInput = currencyInputs[0];
    fireEvent.change(buildingValueInput, { target: { value: '1000000' } });

    expect(buildingValueInput).toHaveValue('$1,000,000');
  });

  // Test 14: Square footage formatting
  test('formats square footage with commas', () => {
    render(<MemoryRouter><PropertyDetailsForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const sqftInput = screen.getByPlaceholderText('e.g. 3500');
    fireEvent.change(sqftInput, { target: { value: '10000' } });

    expect(sqftInput).toHaveValue('10,000');
  });

  // Test 15: Year formatting limits to 4 digits
  test('limits year input to 4 digits', () => {
    render(<MemoryRouter><PropertyDetailsForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const yearInput = screen.getByPlaceholderText('YYYY');
    fireEvent.change(yearInput, { target: { value: '20251234' } });

    expect(yearInput).toHaveValue('2025');
  });

  // Test 16: Error clears when user types
  test('clears error when user starts typing', () => {
    render(<MemoryRouter><PropertyDetailsForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Property address is required')).toBeInTheDocument();

    const addressInput = screen.getByPlaceholderText('Enter property address(es)');
    fireEvent.change(addressInput, { target: { value: '123 Main Street, City' } });

    expect(screen.queryByText('Property address is required')).not.toBeInTheDocument();
  });

  // Test 17: Back button calls onBack
  test('calls onBack when back button is clicked', () => {
    render(<MemoryRouter><PropertyDetailsForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const backButton = screen.getByRole('button', { name: /Back/i });
    fireEvent.click(backButton);

    expect(mockOnBack).toHaveBeenCalledTimes(1);
  });

  // Test 18: Successful form submission
  test('submits form with valid data', async () => {
    render(<MemoryRouter><PropertyDetailsForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    // Fill all required fields
    const currencyInputs = screen.getAllByPlaceholderText('$ 350,000');
    fireEvent.change(currencyInputs[0], { target: { value: '500000' } }); // Building value

    const addressInput = screen.getByPlaceholderText('Enter property address(es)');
    fireEvent.change(addressInput, { target: { value: '123 Main Street, New York, NY 10001' } });

    const sqftInput = screen.getByPlaceholderText('e.g. 3500');
    fireEvent.change(sqftInput, { target: { value: '5000' } });

    const yearInput = screen.getByPlaceholderText('YYYY');
    fireEvent.change(yearInput, { target: { value: '2000' } });

    fireEvent.change(currencyInputs[1], { target: { value: '100000' } }); // Business property value

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockOnContinue).toHaveBeenCalledTimes(1);
    });
  });

  // Test 19: Building construction type dropdown
  test('renders building construction type dropdown with options', () => {
    render(<MemoryRouter><PropertyDetailsForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const select = screen.getByDisplayValue('Frame');
    expect(select).toBeInTheDocument();
  });

  // Test 20: Leased property does not require building value
  test('does not require building value for leased property', async () => {
    render(<MemoryRouter><PropertyDetailsForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    // Switch to Leased
    const leasedButton = screen.getByRole('button', { name: /Leased/i });
    fireEvent.click(leasedButton);

    // Fill other required fields
    const addressInput = screen.getByPlaceholderText('Enter property address(es)');
    fireEvent.change(addressInput, { target: { value: '123 Main Street, New York, NY 10001' } });

    const sqftInput = screen.getByPlaceholderText('e.g. 3500');
    fireEvent.change(sqftInput, { target: { value: '5000' } });

    const yearInput = screen.getByPlaceholderText('YYYY');
    fireEvent.change(yearInput, { target: { value: '2000' } });

    const businessValueInputs = screen.getAllByPlaceholderText('$ 350,000');
    fireEvent.change(businessValueInputs[1], { target: { value: '100000' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockOnContinue).toHaveBeenCalledTimes(1);
    });
  });

  // Test 21: InfoTip tooltips are present
  test('renders info tooltips', () => {
    render(<MemoryRouter><PropertyDetailsForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const infoIcons = screen.getAllByLabelText('Info');
    expect(infoIcons.length).toBeGreaterThan(0);
  });

  // Test 22: Maximum building value validation
  test('validates maximum building value', () => {
    render(<MemoryRouter><PropertyDetailsForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const currencyInputs = screen.getAllByPlaceholderText('$ 350,000');
    const buildingValueInput = currencyInputs[0];
    fireEvent.change(buildingValueInput, { target: { value: '60000000' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Building value cannot exceed $50,000,000')).toBeInTheDocument();
  });

  // Test 23: Maximum square footage validation
  test('validates maximum square footage', () => {
    render(<MemoryRouter><PropertyDetailsForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const sqftInput = screen.getByPlaceholderText('e.g. 3500');
    fireEvent.change(sqftInput, { target: { value: '2000000' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Square footage cannot exceed 1,000,000 sq ft')).toBeInTheDocument();
  });

  // Test 24: Year built minimum validation
  test('validates year built cannot be before 1800', () => {
    render(<MemoryRouter><PropertyDetailsForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const yearInput = screen.getByPlaceholderText('YYYY');
    fireEvent.change(yearInput, { target: { value: '1700' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Year built cannot be before 1800')).toBeInTheDocument();
  });

  // Test 25: Business property value minimum validation
  test('validates minimum business property value', () => {
    render(<MemoryRouter><PropertyDetailsForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const businessValueInputs = screen.getAllByPlaceholderText('$ 350,000');
    fireEvent.change(businessValueInputs[1], { target: { value: '500' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Business property value must be at least $1,000')).toBeInTheDocument();
  });
});
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
