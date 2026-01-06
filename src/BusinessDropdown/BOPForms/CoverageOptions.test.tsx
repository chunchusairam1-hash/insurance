import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import CoverageOptions from './CoverageOptions';
import { MemoryRouter } from 'react-router-dom';

describe('CoverageOptions', () => {
  const mockOnBack = jest.fn();
  const mockOnContinue = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  // Test 1: Component renders correctly
  test('renders form with all fields', () => {
    render(<MemoryRouter><CoverageOptions onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    expect(screen.getByText('Coverage Options')).toBeInTheDocument();
    expect(screen.getByText('Coverage types and insurance history')).toBeInTheDocument();
  });

  // Test 2: Renders all coverage checkboxes
  test('renders all coverage option checkboxes', () => {
    render(<MemoryRouter><CoverageOptions onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    expect(screen.getByText('Business Interruption Coverage Needed?')).toBeInTheDocument();
    expect(screen.getByText('Cyber Liability Coverage Needed?')).toBeInTheDocument();
    expect(screen.getByText('Hired/Non-Owned Auto Coverage?')).toBeInTheDocument();
    expect(screen.getByText('Crime Coverage Needed?')).toBeInTheDocument();
  });

  // Test 3: Binary toggle for business insurance works
  test('toggles business insurance Yes/No', () => {
    render(<MemoryRouter><CoverageOptions onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const yesButtons = screen.getAllByRole('button', { name: /Yes/i });
    const noButtons = screen.getAllByRole('button', { name: /No/i });

    // First toggle is for business insurance
    fireEvent.click(noButtons[0]);
    expect(noButtons[0]).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(yesButtons[0]);
    expect(yesButtons[0]).toHaveAttribute('aria-pressed', 'true');
  });

  // Test 4: Current carrier validation when has insurance
  test('validates current carrier when has insurance', () => {
    render(<MemoryRouter><CoverageOptions onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Current carrier is required when you have insurance')).toBeInTheDocument();
  });

  // Test 5: Current carrier minimum length validation
  test('validates current carrier minimum length', () => {
    render(<MemoryRouter><CoverageOptions onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const carrierInput = screen.getByPlaceholderText('Current Insurance Provider');
    fireEvent.change(carrierInput, { target: { value: 'A' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Carrier name must be at least 2 characters')).toBeInTheDocument();
  });

  // Test 6: Policy expiration validation
  test('validates policy expiration is required', () => {
    render(<MemoryRouter><CoverageOptions onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const carrierInput = screen.getByPlaceholderText('Current Insurance Provider');
    fireEvent.change(carrierInput, { target: { value: 'State Farm' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Policy expiration date is required')).toBeInTheDocument();
  });

  // Test 7: Date formatting
  test('formats date input correctly', () => {
    render(<MemoryRouter><CoverageOptions onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const dateInput = screen.getByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(dateInput, { target: { value: '31122025' } });

    expect(dateInput).toHaveValue('31/12/2025');
  });

  // Test 8: Date format validation
  test('validates date format', () => {
    render(<MemoryRouter><CoverageOptions onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const carrierInput = screen.getByPlaceholderText('Current Insurance Provider');
    fireEvent.change(carrierInput, { target: { value: 'State Farm' } });

    const dateInput = screen.getByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(dateInput, { target: { value: '99/99/9999' } }); // Invalid date format

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please enter a valid date (DD/MM/YYYY or MM/DD/YYYY)')).toBeInTheDocument();
  });

  // Test 9: Claims description validation when had claims
  test('validates claims description when had claims', () => {
    render(<MemoryRouter><CoverageOptions onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Claims description is required when you have had claims')).toBeInTheDocument();
  });

  // Test 10: Claims description minimum length
  test('validates claims description minimum length', () => {
    render(<MemoryRouter><CoverageOptions onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const claimsInput = screen.getByPlaceholderText(/Describe your claims history/i);
    fireEvent.change(claimsInput, { target: { value: 'Short' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please provide more detailed information (minimum 10 characters)')).toBeInTheDocument();
  });

  // Test 11: Error clears when user types
  test('clears error when user starts typing', () => {
    render(<MemoryRouter><CoverageOptions onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Current carrier is required when you have insurance')).toBeInTheDocument();

    const carrierInput = screen.getByPlaceholderText('Current Insurance Provider');
    fireEvent.change(carrierInput, { target: { value: 'State Farm' } });

    expect(screen.queryByText('Current carrier is required when you have insurance')).not.toBeInTheDocument();
  });

  // Test 12: Back button calls onBack
  test('calls onBack when back button is clicked', () => {
    render(<MemoryRouter><CoverageOptions onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const backButton = screen.getByRole('button', { name: /Back/i });
    fireEvent.click(backButton);

    expect(mockOnBack).toHaveBeenCalledTimes(1);
  });

  // Test 13: Switching to No insurance clears related fields
  test('clears carrier and expiration when switching to No insurance', () => {
    render(<MemoryRouter><CoverageOptions onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const carrierInput = screen.getByPlaceholderText('Current Insurance Provider');
    const dateInput = screen.getByPlaceholderText('DD/MM/YYYY');

    fireEvent.change(carrierInput, { target: { value: 'State Farm' } });
    fireEvent.change(dateInput, { target: { value: '31/12/2025' } });

    const noButtons = screen.getAllByRole('button', { name: /No/i });
    fireEvent.click(noButtons[0]); // Click No for business insurance

    expect(carrierInput).toHaveValue('');
    expect(dateInput).toHaveValue('');
  });

  // Test 14: Switching to No claims clears description
  test('clears claims description when switching to No claims', () => {
    render(<MemoryRouter><CoverageOptions onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const claimsInput = screen.getByPlaceholderText(/Describe your claims history/i);
    fireEvent.change(claimsInput, { target: { value: 'Some claims description' } });

    const noButtons = screen.getAllByRole('button', { name: /No/i });
    fireEvent.click(noButtons[1]); // Click No for claims

    expect(claimsInput).toHaveValue('');
  });

  // Test 15: Successful form submission with No insurance
  test('submits form successfully when has no insurance', async () => {
    render(<MemoryRouter><CoverageOptions onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    // Switch to No insurance
    const noButtons = screen.getAllByRole('button', { name: /No/i });
    fireEvent.click(noButtons[0]);
    fireEvent.click(noButtons[1]); // Also No claims

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockOnContinue).toHaveBeenCalledTimes(1);
    });
  });

  // Test 16: Successful form submission with insurance
  test('submits form successfully with valid insurance data', async () => {
    render(<MemoryRouter><CoverageOptions onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const carrierInput = screen.getByPlaceholderText('Current Insurance Provider');
    fireEvent.change(carrierInput, { target: { value: 'State Farm Insurance' } });

    const dateInput = screen.getByPlaceholderText('DD/MM/YYYY');
    const futureDate = new Date();
    futureDate.setFullYear(futureDate.getFullYear() + 1);
    const day = String(futureDate.getDate()).padStart(2, '0');
    const month = String(futureDate.getMonth() + 1).padStart(2, '0');
    const year = futureDate.getFullYear();
    fireEvent.change(dateInput, { target: { value: `${day}${month}${year}` } });

    const claimsInput = screen.getByPlaceholderText(/Describe your claims history/i);
    fireEvent.change(claimsInput, { target: { value: 'Water damage claim in 2020 for $5000' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockOnContinue).toHaveBeenCalledTimes(1);
    });
  });

  // Test 17: Checkbox selection works
  test('checkboxes can be selected', () => {
    render(<MemoryRouter><CoverageOptions onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes.length).toBe(4);

    fireEvent.click(checkboxes[0]);
    expect(checkboxes[0]).toBeChecked();
  });

  // Test 18: Maximum carrier name length validation
  test('validates maximum carrier name length', () => {
    render(<MemoryRouter><CoverageOptions onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const carrierInput = screen.getByPlaceholderText('Current Insurance Provider');
    const longName = 'A'.repeat(101);
    fireEvent.change(carrierInput, { target: { value: longName } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Carrier name is too long (maximum 100 characters)')).toBeInTheDocument();
  });

  // Test 19: Maximum claims description length validation
  test('validates maximum claims description length', () => {
    render(<MemoryRouter><CoverageOptions onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const claimsInput = screen.getByPlaceholderText(/Describe your claims history/i);
    const longDescription = 'A'.repeat(1001);
    fireEvent.change(claimsInput, { target: { value: longDescription } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Description is too long (maximum 1000 characters)')).toBeInTheDocument();
  });

  // Test 20: Date must be in future validation
  test('validates policy expiration must be in future', () => {
    render(<MemoryRouter><CoverageOptions onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const carrierInput = screen.getByPlaceholderText('Current Insurance Provider');
    fireEvent.change(carrierInput, { target: { value: 'State Farm' } });

    const dateInput = screen.getByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(dateInput, { target: { value: '01/01/2020' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Policy expiration date must be in the future')).toBeInTheDocument();
  });

  // Test 21: Optional fields label
  test('displays optional labels correctly', () => {
    render(<MemoryRouter><CoverageOptions onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const optionalLabels = screen.getAllByText('(Optional)');
    expect(optionalLabels.length).toBeGreaterThan(0);
  });

  // Test 22: ArrowRight icon renders
  test('renders arrow icon in submit button', () => {
    render(<MemoryRouter><CoverageOptions onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    const svg = submitButton.querySelector('svg');
    expect(svg).toBeInTheDocument();
  });

  // Test 23: Back button icon renders
  test('renders back arrow icon', () => {
    render(<MemoryRouter><CoverageOptions onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const backButton = screen.getByRole('button', { name: /Back/i });
    const svg = backButton.querySelector('svg');
    expect(svg).toBeInTheDocument();
  });

  // Test 24: Form data is passed correctly on submit
  test('passes correct data structure on submit', async () => {
    render(<MemoryRouter><CoverageOptions onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    // Switch to No insurance and No claims
    const noButtons = screen.getAllByRole('button', { name: /No/i });
    fireEvent.click(noButtons[0]);
    fireEvent.click(noButtons[1]);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockOnContinue).toHaveBeenCalledWith(
        expect.objectContaining({
          hasBizInsurance: 'No',
          hadClaims: 'No',
          additionalCoverageOptions: expect.any(Array)
        })
      );
    });
  });

  // Test 25: Multiple checkboxes can be selected
  test('allows multiple coverage options to be selected', async () => {
    render(<MemoryRouter><CoverageOptions onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const checkboxes = screen.getAllByRole('checkbox');

    // Select first two checkboxes
    fireEvent.click(checkboxes[0]);
    fireEvent.click(checkboxes[1]);

    expect(checkboxes[0]).toBeChecked();
    expect(checkboxes[1]).toBeChecked();

    // Switch to No insurance and No claims for valid submission
    const noButtons = screen.getAllByRole('button', { name: /No/i });
    fireEvent.click(noButtons[0]);
    fireEvent.click(noButtons[1]);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockOnContinue).toHaveBeenCalled();
      const callData = mockOnContinue.mock.calls[0][0];
      expect(callData.additionalCoverageOptions.length).toBeGreaterThan(0);
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
