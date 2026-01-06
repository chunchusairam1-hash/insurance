import React from 'react';
/**
 * @jest-environment jsdom
 */
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import FarmAssetsHistory from './FarmAssetsHistory';
import { MemoryRouter } from 'react-router-dom';

describe('FarmAssetsHistory', () => {
  const mockOnContinue = jest.fn();
  const mockOnBack = jest.fn();

  beforeEach(() => {
    mockOnContinue.mockClear();
    mockOnBack.mockClear();
  });

  test('renders main title and sections', () => {
    render(<MemoryRouter><FarmAssetsHistory onContinue={mockOnContinue} onBack={mockOnBack} /></MemoryRouter>);

    expect(screen.getByText('Farm Assets & Claims History')).toBeTruthy();
    expect(screen.getByText('Asset coverage and previous claims information')).toBeTruthy();
    expect(screen.getByText('Farm Asset Coverage')).toBeTruthy();
  });

  test('renders all asset input fields', () => {
    render(<MemoryRouter><FarmAssetsHistory onContinue={mockOnContinue} onBack={mockOnBack} /></MemoryRouter>);

    expect(screen.getByText('Barns & Sheds Count')).toBeTruthy();
    expect(screen.getByText('Equipment Value')).toBeTruthy();
    expect(screen.getByText('Storage Units')).toBeTruthy();
    expect(screen.getByPlaceholderText('3')).toBeTruthy();
    expect(screen.getByPlaceholderText('270,000')).toBeTruthy();
    expect(screen.getByPlaceholderText('4')).toBeTruthy();
  });

  test('renders coverage checkboxes', () => {
    render(<MemoryRouter><FarmAssetsHistory onContinue={mockOnContinue} onBack={mockOnBack} /></MemoryRouter>);

    expect(screen.getByText('Liability Coverage Needed')).toBeTruthy();
    expect(screen.getByText('Business Interruption Insurance')).toBeTruthy();
  });

  test('renders all peril options', () => {
    render(<MemoryRouter><FarmAssetsHistory onContinue={mockOnContinue} onBack={mockOnBack} /></MemoryRouter>);

    const perils = ['Hail', 'Drought', 'Flood', 'Fire', 'Wind', 'Frost', 'Disease', 'Theft'];
    perils.forEach(peril => {
      expect(screen.getByText(peril)).toBeTruthy();
    });
  });

  test('renders claim history radio buttons', () => {
    render(<MemoryRouter><FarmAssetsHistory onContinue={mockOnContinue} onBack={mockOnBack} /></MemoryRouter>);

    expect(screen.getByText('Claim History on this Farm? (Last 5 years)')).toBeTruthy();
    expect(screen.getByDisplayValue('yes')).toBeTruthy();
    expect(screen.getByDisplayValue('no')).toBeTruthy();
  });

  test('allows input in barns and sheds field', () => {
    render(<MemoryRouter><FarmAssetsHistory onContinue={mockOnContinue} onBack={mockOnBack} /></MemoryRouter>);

    const barnsInput = screen.getByPlaceholderText('3') as HTMLInputElement;
    fireEvent.change(barnsInput, { target: { value: '5' } });
    expect(barnsInput.value).toBe('5');
  });

  test('validates numeric input for barns and sheds', () => {
    render(<MemoryRouter><FarmAssetsHistory onContinue={mockOnContinue} onBack={mockOnBack} /></MemoryRouter>);

    const barnsInput = screen.getByPlaceholderText('3') as HTMLInputElement;
    fireEvent.change(barnsInput, { target: { value: 'abc' } });
    expect(barnsInput.value).toBe('');
  });

  test('allows input in equipment value field with formatting', () => {
    render(<MemoryRouter><FarmAssetsHistory onContinue={mockOnContinue} onBack={mockOnBack} /></MemoryRouter>);

    const equipmentInput = screen.getByPlaceholderText('270,000') as HTMLInputElement;
    fireEvent.change(equipmentInput, { target: { value: '500000' } });
    expect(equipmentInput.value).toBe('500,000');
  });

  test('allows selecting liability coverage', () => {
    render(<MemoryRouter><FarmAssetsHistory onContinue={mockOnContinue} onBack={mockOnBack} /></MemoryRouter>);

    const liabilityCheckbox = screen.getByText('Liability Coverage Needed').closest('div')?.querySelector('input[type="checkbox"]') as HTMLInputElement;
    expect(liabilityCheckbox.checked).toBe(false);

    fireEvent.click(liabilityCheckbox);
    expect(liabilityCheckbox.checked).toBe(true);
  });

  test('allows selecting business interruption insurance', () => {
    render(<MemoryRouter><FarmAssetsHistory onContinue={mockOnContinue} onBack={mockOnBack} /></MemoryRouter>);

    const businessCheckbox = screen.getByText('Business Interruption Insurance').closest('div')?.querySelector('input[type="checkbox"]') as HTMLInputElement;
    expect(businessCheckbox.checked).toBe(false);

    fireEvent.click(businessCheckbox);
    expect(businessCheckbox.checked).toBe(true);
  });

  test('allows selecting peril options', () => {
    render(<MemoryRouter><FarmAssetsHistory onContinue={mockOnContinue} onBack={mockOnBack} /></MemoryRouter>);

    const hailCheckbox = screen.getByText('Hail').closest('div')?.querySelector('input[type="checkbox"]') as HTMLInputElement;
    expect(hailCheckbox.checked).toBe(false);

    fireEvent.click(hailCheckbox);
    expect(hailCheckbox.checked).toBe(true);
  });

  test('allows selecting claim history option', () => {
    render(<MemoryRouter><FarmAssetsHistory onContinue={mockOnContinue} onBack={mockOnBack} /></MemoryRouter>);

    const yesRadio = screen.getByDisplayValue('yes') as HTMLInputElement;
    fireEvent.click(yesRadio);
    expect(yesRadio.checked).toBe(true);
  });

  test('shows conditional fields when claim history is yes', async () => {
    render(<MemoryRouter><FarmAssetsHistory onContinue={mockOnContinue} onBack={mockOnBack} /></MemoryRouter>);

    const yesRadio = screen.getByDisplayValue('yes') as HTMLInputElement;
    fireEvent.click(yesRadio);

    await waitFor(() => {
      expect(screen.getByText('Previous Insurance Carrier')).toBeTruthy();
      expect(screen.getByText('Total Number of Claims')).toBeTruthy();
      expect(screen.getByText('Year of Most Recent Claim')).toBeTruthy();
      expect(screen.getByText('Type of Loss')).toBeTruthy();
    });
  });

  test('hides conditional fields when claim history is no', async () => {
    render(<MemoryRouter><FarmAssetsHistory onContinue={mockOnContinue} onBack={mockOnBack} /></MemoryRouter>);

    // First select yes to show fields
    const yesRadio = screen.getByDisplayValue('yes') as HTMLInputElement;
    fireEvent.click(yesRadio);

    await waitFor(() => {
      expect(screen.getByText('Previous Insurance Carrier')).toBeTruthy();
    });

    // Then select no to hide fields
    const noRadio = screen.getByDisplayValue('no') as HTMLInputElement;
    fireEvent.click(noRadio);

    await waitFor(() => {
      expect(screen.queryByText('Previous Insurance Carrier')).toBeFalsy();
    });
  });

  test('renders loss type options when claim history is yes', async () => {
    render(<MemoryRouter><FarmAssetsHistory onContinue={mockOnContinue} onBack={mockOnBack} /></MemoryRouter>);

    const yesRadio = screen.getByDisplayValue('yes') as HTMLInputElement;
    fireEvent.click(yesRadio);

    await waitFor(() => {
      const lossTypes = ['Weather', 'Equipment', 'Livestock', 'Crop', 'Fire', 'Theft', 'Liability', 'Other'];
      lossTypes.forEach(lossType => {
        const elements = screen.getAllByText(lossType);
        expect(elements.length).toBeGreaterThan(0);
      });
    });
  });

  test('calls onBack when back button is clicked', () => {
    render(<MemoryRouter><FarmAssetsHistory onContinue={mockOnContinue} onBack={mockOnBack} /></MemoryRouter>);

    const backButton = screen.getByText('Back');
    fireEvent.click(backButton);

    expect(mockOnBack).toHaveBeenCalledTimes(1);
  });

  test('renders with default values', () => {
    const defaultValues = {
      barnsSheds: '10',
      equipmentValue: '500,000',
      storageUnits: '8',
      liability: true,
      businessInterruption: true
    };
    render(<MemoryRouter><FarmAssetsHistory defaultValues={defaultValues} onContinue={mockOnContinue} onBack={mockOnBack} /></MemoryRouter>);

    expect(screen.getByDisplayValue('10')).toBeTruthy();
    expect(screen.getByDisplayValue('500,000')).toBeTruthy();
    expect(screen.getByDisplayValue('8')).toBeTruthy();

    const liabilityCheckbox = screen.getByText('Liability Coverage Needed').closest('div')?.querySelector('input[type="checkbox"]') as HTMLInputElement;
    expect(liabilityCheckbox.checked).toBe(true);
  });

  test('renders continue button', () => {
    render(<MemoryRouter><FarmAssetsHistory onContinue={mockOnContinue} onBack={mockOnBack} /></MemoryRouter>);

    expect(screen.getByText('Save & Continue')).toBeTruthy();
  });

  test('renders year dropdown with current and past years', async () => {
    render(<MemoryRouter><FarmAssetsHistory onContinue={mockOnContinue} onBack={mockOnBack} /></MemoryRouter>);

    const yesRadio = screen.getByDisplayValue('yes') as HTMLInputElement;
    fireEvent.click(yesRadio);

    await waitFor(() => {
      const yearSelect = screen.getByText('Select Year').closest('select');
      expect(yearSelect).toBeTruthy();
    });
  });

  test('validates whole numbers for storage units', () => {
    render(<MemoryRouter><FarmAssetsHistory onContinue={mockOnContinue} onBack={mockOnBack} /></MemoryRouter>);

    const storageInput = screen.getByPlaceholderText('4') as HTMLInputElement;
    fireEvent.change(storageInput, { target: { value: '6' } });
    expect(storageInput.value).toBe('6');

    // Should not allow decimals
    fireEvent.change(storageInput, { target: { value: '6.5' } });
    expect(storageInput.value).toBe('6');
  });

  test('renders currency prefix for equipment value', () => {
    render(<MemoryRouter><FarmAssetsHistory onContinue={mockOnContinue} onBack={mockOnBack} /></MemoryRouter>);

    expect(screen.getByText('$')).toBeTruthy();
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));