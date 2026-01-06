import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import CoveragePreferences from './CoveragePreferences';
import { MemoryRouter } from 'react-router-dom';

describe('CoveragePreferences Component', () => {
  // Test 1: Component renders successfully
  it('should render the component with all form fields', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);

    expect(screen.getByText('Coverage Preferences')).toBeInTheDocument();
    expect(screen.getByText('Desired coverage and final details')).toBeInTheDocument();
    expect(screen.getByText('Select Desired Coverage Types')).toBeInTheDocument();
    expect(screen.getByText('Desired Coverage Limits')).toBeInTheDocument();
    expect(screen.getByText('Desired Policy Start Date')).toBeInTheDocument();
  });

  // Test 2: Validation - No coverage type selected
  it('should show error when no coverage type is selected', async () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);

    const continueButton = screen.getByRole('button', { name: /continue|save & continue/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(screen.getByText('Please select at least one coverage type')).toBeInTheDocument();
    });
  });

  // Test 3: Validation - Coverage limit not selected
  it('should show error when coverage limit is not selected', async () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);

    const liabilityCheckbox = screen.getByText('Liability Coverage').closest('label');
    fireEvent.click(liabilityCheckbox!);

    const continueButton = screen.getByRole('button', { name: /continue|save & continue/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(screen.getByText('Please select desired coverage limits')).toBeInTheDocument();
    });
  });

  // Test 4: Validation - Policy start date required
  it('should show error when policy start date is empty', async () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);

    const liabilityCheckbox = screen.getByText('Liability Coverage').closest('label');
    fireEvent.click(liabilityCheckbox!);

    const continueButton = screen.getByRole('button', { name: /continue|save & continue/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(screen.getByText('Please enter policy start date')).toBeInTheDocument();
    });
  });

  // Test 5: Date format validation - Invalid format
  it('should validate policy start date format', async () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);

    const liabilityCheckbox = screen.getByText('Liability Coverage').closest('label');
    fireEvent.click(liabilityCheckbox!);

    const limitSelect = screen.getAllByRole('combobox')[0];
    fireEvent.change(limitSelect, { target: { value: '$1,000,000 Combined Single Limit' } });

    const dateInput = screen.getByPlaceholderText('25/12/2024');
    fireEvent.change(dateInput, { target: { value: '202' } });

    const continueButton = screen.getByRole('button', { name: /continue|save & continue/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(screen.getByText('Please enter date in DD/MM/YYYY format')).toBeInTheDocument();
    });
  });

  // Test 6: Date validation - Past date
  it('should reject past dates for policy start date', async () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);

    const dateInput = screen.getByPlaceholderText('25/12/2024');
    fireEvent.change(dateInput, { target: { value: '01/01/2020' } });

    const continueButton = screen.getByRole('button', { name: /continue|save & continue/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(screen.getByText('Policy start date cannot be in the past')).toBeInTheDocument();
    });
  });

  // Test 7: Date validation - Invalid date
  it('should reject invalid dates like 32/13/2024', async () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);

    const dateInput = screen.getByPlaceholderText('25/12/2024');
    fireEvent.change(dateInput, { target: { value: '32/13/2024' } });

    const continueButton = screen.getByRole('button', { name: /continue|save & continue/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(screen.getByText('Please enter a valid date')).toBeInTheDocument();
    });
  });

  // Test 8: Date formatting - Auto-format
  it('should auto-format date input as DD/MM/YYYY', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);

    const dateInput = screen.getByPlaceholderText('25/12/2024') as HTMLInputElement;
    fireEvent.change(dateInput, { target: { value: '25122024' } });

    expect(dateInput.value).toBe('25/12/2024');
  });

  // Test 9: Broker name validation - Minimum length
  it('should validate broker name minimum length', async () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);

    const liabilityCheckbox = screen.getByText('Liability Coverage').closest('label');
    fireEvent.click(liabilityCheckbox!);

    const brokerInput = screen.getByPlaceholderText('John Smith Insurance');
    fireEvent.change(brokerInput, { target: { value: 'A' } });

    const continueButton = screen.getByRole('button', { name: /continue|save & continue/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(screen.getByText('Broker name must be at least 2 characters')).toBeInTheDocument();
    });
  });

  // Test 10: Broker name formatting - Only letters allowed
  it('should only allow letters, spaces, hyphens, apostrophes in broker name', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);

    const brokerInput = screen.getByPlaceholderText('John Smith Insurance') as HTMLInputElement;
    fireEvent.change(brokerInput, { target: { value: 'John123 Smith@#$' } });

    expect(brokerInput.value).toBe('John Smith');
  });

  // Test 11: Equipment description required when special equipment is Yes
  it('should require equipment description when special equipment is Yes', async () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);

    const liabilityCheckbox = screen.getByText('Liability Coverage').closest('label');
    fireEvent.click(liabilityCheckbox!);

    const specialEquipmentYes = screen.getAllByRole('radio', { name: /yes/i }).find(
      btn => btn.getAttribute('name') === 'specialEquipment'
    );
    fireEvent.click(specialEquipmentYes!);

    const continueButton = screen.getByRole('button', { name: /continue|save & continue/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(screen.getByText('Please describe the special equipment')).toBeInTheDocument();
    });
  });

  // Test 12: Notes character limit
  it('should validate notes character limit', async () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);

    const notesTextarea = screen.getByPlaceholderText(/Any special coverage needs/i);
    const longText = 'a'.repeat(1001);
    fireEvent.change(notesTextarea, { target: { value: longText } });

    const continueButton = screen.getByRole('button', { name: /continue|save & continue/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(screen.getByText('Notes cannot exceed 1000 characters')).toBeInTheDocument();
    });
  });

  // Test 13: Multiple coverage types selection
  it('should allow selecting multiple coverage types', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);

    const liabilityCheckbox = screen.getByText('Liability Coverage').closest('label')!;
    const medicalCheckbox = screen.getByText('Medical Payments').closest('label')!;
    const pipCheckbox = screen.getByText('PIP').closest('label')!;

    fireEvent.click(liabilityCheckbox);
    fireEvent.click(medicalCheckbox);
    fireEvent.click(pipCheckbox);

    const liabilityInput = liabilityCheckbox.querySelector('input') as HTMLInputElement;
    const medicalInput = medicalCheckbox.querySelector('input') as HTMLInputElement;
    const pipInput = pipCheckbox.querySelector('input') as HTMLInputElement;

    expect(liabilityInput.checked).toBe(true);
    expect(medicalInput.checked).toBe(true);
    expect(pipInput.checked).toBe(true);
  });

  // Test 14: Coverage type toggle
  it('should toggle coverage type on/off', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);

    const liabilityCheckbox = screen.getByText('Liability Coverage').closest('label')!;
    const liabilityInput = liabilityCheckbox.querySelector('input') as HTMLInputElement;

    fireEvent.click(liabilityCheckbox);
    expect(liabilityInput.checked).toBe(true);

    fireEvent.click(liabilityCheckbox);
    expect(liabilityInput.checked).toBe(false);
  });

  // Test 15: Select coverage limit
  it('should allow selecting coverage limit', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);

    const limitSelect = screen.getAllByRole('combobox')[0] as HTMLSelectElement;
    fireEvent.change(limitSelect, { target: { value: '$1,000,000 Combined Single Limit' } });

    expect(limitSelect.value).toBe('$1,000,000 Combined Single Limit');
  });

  // Test 16: Select deductibles
  it('should allow selecting comprehensive and collision deductibles', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);

    const selects = screen.getAllByRole('combobox');
    // First select is coverage limit, second is comprehensive, third is collision
    const compSelect = selects[1] as HTMLSelectElement;
    const collSelect = selects[2] as HTMLSelectElement;

    fireEvent.change(compSelect, { target: { value: '$500' } });
    fireEvent.change(collSelect, { target: { value: '$1,000' } });

    expect(compSelect.value).toBe('$500');
    expect(collSelect.value).toBe('$1,000');
  });

  // Test 17: Yes/No toggle for hired/non-owned
  it('should toggle hired/non-owned coverage', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);

    const hiredYes = screen.getAllByRole('radio', { name: /yes/i }).find(
      btn => btn.getAttribute('name') === 'hiredNonOwned'
    );

    fireEvent.click(hiredYes!);
    expect(hiredYes).toBeChecked();
  });

  // Test 18: Complete form submission
  it('should submit successfully with all required fields filled', async () => {
    const onContinue = jest.fn();
    render(<MemoryRouter><CoveragePreferences onContinue={onContinue} /></MemoryRouter>);

    // Select coverage type
    const liabilityCheckbox = screen.getByText('Liability Coverage').closest('label');
    fireEvent.click(liabilityCheckbox!);

    // Select coverage limit
    const limitSelect = screen.getAllByRole('combobox')[0];
    fireEvent.change(limitSelect, { target: { value: '$1,000,000 Combined Single Limit' } });

    // Enter future date
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const day = String(tomorrow.getDate()).padStart(2, '0');
    const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const year = tomorrow.getFullYear();

    const dateInput = screen.getByPlaceholderText('25/12/2024');
    fireEvent.change(dateInput, { target: { value: `${day}/${month}/${year}` } });

    const continueButton = screen.getByRole('button', { name: /continue|save & continue/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(onContinue).toHaveBeenCalled();
    });
  });

  // Test 19: Back button functionality
  it('should call onBack when back button is clicked', () => {
    const onBack = jest.fn();
    render(<MemoryRouter><CoveragePreferences onBack={onBack} /></MemoryRouter>);

    const backButton = screen.getByRole('button', { name: /back/i });
    fireEvent.click(backButton);

    expect(onBack).toHaveBeenCalledTimes(1);
  });

  // Test 20: Error clearing on field update
  it('should clear error when coverage type is selected', async () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);

    const continueButton = screen.getByRole('button', { name: /continue|save & continue/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(screen.getByText('Please select at least one coverage type')).toBeInTheDocument();
    });

    const liabilityCheckbox = screen.getByText('Liability Coverage').closest('label');
    fireEvent.click(liabilityCheckbox!);

    await waitFor(() => {
      expect(screen.queryByText('Please select at least one coverage type')).not.toBeInTheDocument();
    });
  });

  // Test 21: TextArea character counter
  it('should display character counter for textareas', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);

    const equipmentTextarea = screen.getByPlaceholderText(/Describe special equipment/i);
    fireEvent.change(equipmentTextarea, { target: { value: 'Test equipment' } });

    expect(screen.getByText('14/500')).toBeInTheDocument();
  });

  // Test 22: Optional fields can be empty
  it('should allow submission with optional fields empty', async () => {
    const onContinue = jest.fn();
    render(<MemoryRouter><CoveragePreferences onContinue={onContinue} /></MemoryRouter>);

    // Fill only required fields
    const liabilityCheckbox = screen.getByText('Liability Coverage').closest('label');
    fireEvent.click(liabilityCheckbox!);

    const limitSelect = screen.getAllByRole('combobox')[0];
    fireEvent.change(limitSelect, { target: { value: '$1,000,000 Combined Single Limit' } });

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const day = String(tomorrow.getDate()).padStart(2, '0');
    const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const year = tomorrow.getFullYear();

    const dateInput = screen.getByPlaceholderText('25/12/2024');
    fireEvent.change(dateInput, { target: { value: `${day}/${month}/${year}` } });

    const continueButton = screen.getByRole('button', { name: /continue|save & continue/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(onContinue).toHaveBeenCalled();
    });
  });

  // Test 23: All coverage types render
  it('should render all 9 coverage type options', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);

    expect(screen.getByText('Liability Coverage')).toBeInTheDocument();
    expect(screen.getByText('Medical Payments')).toBeInTheDocument();
    expect(screen.getByText('PIP')).toBeInTheDocument();
    expect(screen.getByText('Motor Truck Cargo')).toBeInTheDocument();
    expect(screen.getByText("Garageman's Liability")).toBeInTheDocument();
    expect(screen.getByText('Physical Damage')).toBeInTheDocument();
    expect(screen.getByText('Uninsured Motorist')).toBeInTheDocument();
    expect(screen.getByText('Cargo Coverage')).toBeInTheDocument();
    expect(screen.getByText('Garage Keepers Liability')).toBeInTheDocument();
  });

  // Test 24: Date input max length
  it('should limit date input to 10 characters', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);

    const dateInput = screen.getByPlaceholderText('25/12/2024') as HTMLInputElement;
    fireEvent.change(dateInput, { target: { value: '25/12/202412345' } });

    expect(dateInput.value.length).toBeLessThanOrEqual(10);
  });

  // Test 25: Broker name max length
  it('should limit broker name to 50 characters', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);

    const brokerInput = screen.getByPlaceholderText('John Smith Insurance') as HTMLInputElement;
    expect(brokerInput.maxLength).toBe(50);
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
