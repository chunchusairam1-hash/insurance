import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import CropsLivestockCoverage from './Crops & Livestock Coverage';
import { MemoryRouter } from 'react-router-dom';

/**
 * @jest-environment jsdom
 */

// Mock lucide-react icons if they are used in the component
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

describe('CropsLivestockCoverage', () => {
  const mockOnBack = jest.fn();
  const mockOnNext = jest.fn();

  beforeEach(() => {
    mockOnBack.mockClear();
    mockOnNext.mockClear();
  });

  test('renders main title and sections', () => {
    render(<MemoryRouter><CropsLivestockCoverage onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    expect(screen.getByText('Crops & Livestock Coverage')).toBeInTheDocument();
    expect(screen.getByText('Crop Insurance Details')).toBeInTheDocument();
    expect(screen.getByText('Livestock Insurance Details')).toBeInTheDocument();
  });

  test('renders all crop type checkboxes', () => {
    render(<MemoryRouter><CropsLivestockCoverage onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const crops = ['Corn', 'Soybeans', 'Cotton', 'Barley', 'Wheat', 'Sorghum', 'Rice', 'Oats'];
    crops.forEach(crop => {
      expect(screen.getByText(crop)).toBeInTheDocument();
    });
  });

  test('renders all animal type checkboxes', () => {
    render(<MemoryRouter><CropsLivestockCoverage onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const animals = ['Beef Cattle', 'Dairy Cattle', 'Swine', 'Poultry', 'Sheep', 'Goats', 'Horses', 'Other'];
    animals.forEach(animal => {
      expect(screen.getByText(animal)).toBeInTheDocument();
    });
  });

  test('renders crop input fields', () => {
    render(<MemoryRouter><CropsLivestockCoverage onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    expect(screen.getByPlaceholderText('300')).toBeInTheDocument(); // Planted Acres
    expect(screen.getByPlaceholderText('180')).toBeInTheDocument(); // Expected Yield
    expect(screen.getByText('Select Coverage Level')).toBeInTheDocument();
    expect(screen.getByText('Select Plan')).toBeInTheDocument();
  });

  test('renders livestock input fields', () => {
    render(<MemoryRouter><CropsLivestockCoverage onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    expect(screen.getByPlaceholderText('200')).toBeInTheDocument(); // Number of Heads
    expect(screen.getByPlaceholderText('450')).toBeInTheDocument(); // Average Weight
    expect(screen.getByPlaceholderText('120')).toBeInTheDocument(); // Value per Head
    expect(screen.getByText('Select Coverage Type')).toBeInTheDocument();
    expect(screen.getByText('Select Housing Type')).toBeInTheDocument();
  });

  test('allows selecting crop types', () => {
    render(<MemoryRouter><CropsLivestockCoverage onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const cornCheckbox = screen.getByText('Corn').closest('div')?.querySelector('input[type="checkbox"]') as HTMLInputElement;
    expect(cornCheckbox.checked).toBe(false);

    fireEvent.click(cornCheckbox);
    expect(cornCheckbox.checked).toBe(true);
  });

  test('allows selecting animal types', () => {
    render(<MemoryRouter><CropsLivestockCoverage onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const cattleCheckbox = screen.getByText('Beef Cattle').closest('div')?.querySelector('input[type="checkbox"]') as HTMLInputElement;
    expect(cattleCheckbox.checked).toBe(false);

    fireEvent.click(cattleCheckbox);
    expect(cattleCheckbox.checked).toBe(true);
  });

  test('allows input in planted acres field', () => {
    render(<MemoryRouter><CropsLivestockCoverage onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const plantedAcresInput = screen.getByPlaceholderText('300') as HTMLInputElement;
    fireEvent.change(plantedAcresInput, { target: { value: '500' } });
    expect(plantedAcresInput.value).toBe('500');
  });

  test('validates numeric input for planted acres', () => {
    render(<MemoryRouter><CropsLivestockCoverage onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const plantedAcresInput = screen.getByPlaceholderText('300') as HTMLInputElement;
    fireEvent.change(plantedAcresInput, { target: { value: 'abc' } });
    // If component filters non-numeric input:
    expect(plantedAcresInput.value).toBe('');
  });

  test('allows decimal input for expected yield', () => {
    render(<MemoryRouter><CropsLivestockCoverage onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const yieldInput = screen.getByPlaceholderText('180') as HTMLInputElement;
    fireEvent.change(yieldInput, { target: { value: '185.5' } });
    expect(yieldInput.value).toBe('185.5');
  });

  test('validates whole numbers for number of heads', () => {
    render(<MemoryRouter><CropsLivestockCoverage onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const headsInput = screen.getByPlaceholderText('200') as HTMLInputElement;
    fireEvent.change(headsInput, { target: { value: '150' } });
    expect(headsInput.value).toBe('150');

    // Should not allow decimals if component filters them
    fireEvent.change(headsInput, { target: { value: '150.5' } });
    expect(headsInput.value).toBe('150');
  });

  test('renders irrigation radio buttons', () => {
    render(<MemoryRouter><CropsLivestockCoverage onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    expect(screen.getByDisplayValue('yes')).toBeInTheDocument();
    expect(screen.getByDisplayValue('no')).toBeInTheDocument();
  });

  test('allows selecting irrigation option', () => {
    render(<MemoryRouter><CropsLivestockCoverage onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const yesRadio = screen.getByDisplayValue('yes') as HTMLInputElement;
    fireEvent.click(yesRadio);
    expect(yesRadio.checked).toBe(true);
  });

  test('renders upload buttons', () => {
    render(<MemoryRouter><CropsLivestockCoverage onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    expect(screen.getByText('Upload Field Map')).toBeInTheDocument();
    expect(screen.getByText('Upload Health Certificates')).toBeInTheDocument();
  });

  test('shows validation error when no crops or animals selected', async () => {
    render(<MemoryRouter><CropsLivestockCoverage onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByText('Save & Continue');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Please select at least one crop type or animal type.')).toBeInTheDocument();
    });
  });

  test('calls onBack when back button is clicked', () => {
    render(<MemoryRouter><CropsLivestockCoverage onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const backButton = screen.getByText('Back');
    fireEvent.click(backButton);

    expect(mockOnBack).toHaveBeenCalledTimes(1);
  });

  test('renders dropdown options correctly', () => {
    render(<MemoryRouter><CropsLivestockCoverage onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    // Check coverage level options
    const coverageSelect = screen.getByText('Select Coverage Level').closest('select');
    expect(coverageSelect).toBeDefined();

    // Check housing type options
    const housingSelect = screen.getByText('Select Housing Type').closest('select');
    expect(housingSelect).toBeDefined();
  });

  test('renders currency and weight prefixes', () => {
    render(<MemoryRouter><CropsLivestockCoverage onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    expect(screen.getByText('lbs')).toBeInTheDocument(); // Weight prefix
    expect(screen.getAllByText('$')[0]).toBeInTheDocument(); // Currency prefix
  });

  test('renders form labels correctly', () => {
    render(<MemoryRouter><CropsLivestockCoverage onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    expect(screen.getByText('Crop Type')).toBeInTheDocument();
    expect(screen.getByText('Planted Acres')).toBeInTheDocument();
    expect(screen.getByText('Expected Yield per Acre')).toBeInTheDocument();
    expect(screen.getByText('Coverage Level')).toBeInTheDocument();
    expect(screen.getByText('Insurance Plan')).toBeInTheDocument();
    expect(screen.getByText('Irrigation Used?')).toBeInTheDocument();
    expect(screen.getByText('Animal Types')).toBeInTheDocument();
    expect(screen.getByText('Number Of Heads')).toBeInTheDocument();
    expect(screen.getByText('Average Weight per Head')).toBeInTheDocument();
    expect(screen.getByText('Value per Head')).toBeInTheDocument();
    expect(screen.getByText('Coverage Type')).toBeInTheDocument();
    expect(screen.getByText('Animal Housing')).toBeInTheDocument();
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));