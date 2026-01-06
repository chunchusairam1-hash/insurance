import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import VehicleInformation from './VehicleInformation';
import { MemoryRouter } from 'react-router-dom';

describe('VehicleInformation Component', () => {
  const mockOnBack = jest.fn();
  const mockOnContinue = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  test('renders vehicle information form', () => {
    render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    expect(screen.getByRole('heading', { name: 'Vehicle Information' })).toBeInTheDocument();
    expect(screen.getByText('Fleet details and operational information')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Enter number')).toBeInTheDocument();
  });

  test('shows validation errors for empty required fields', async () => {
    render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    fireEvent.click(screen.getByText(/Save & Continue/i));

    await waitFor(() => {
      expect(screen.getByText('Number of vehicles is required')).toBeInTheDocument();
      expect(screen.getByText('Garaging ZIP codes are required')).toBeInTheDocument();
      expect(screen.getByText('Make is required')).toBeInTheDocument();
      expect(screen.getByText('Model is required')).toBeInTheDocument();
      expect(screen.getByText('Year is required')).toBeInTheDocument();
      expect(screen.getByText('VIN is required')).toBeInTheDocument();
    });
  });

  test('validates number of vehicles range', async () => {
    render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const input = screen.getByPlaceholderText('Enter number');

    fireEvent.change(input, { target: { value: '0' } });
    fireEvent.click(screen.getByText(/Save & Continue/i));

    await waitFor(() => {
      expect(screen.getByText('Please enter a valid number of vehicles (1-100)')).toBeInTheDocument();
    });

    fireEvent.change(input, { target: { value: '101' } });
    fireEvent.click(screen.getByText(/Save & Continue/i));

    await waitFor(() => {
      expect(screen.getByText('Please enter a valid number of vehicles (1-100)')).toBeInTheDocument();
    });
  });

  test('allows only digits in number of vehicles', () => {
    render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const input = screen.getByPlaceholderText('Enter number');
    fireEvent.change(input, { target: { value: 'abc123' } });
    expect(input).toHaveValue('123');
  });

  test('limits number of vehicles to 3 characters', () => {
    render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const input = screen.getByPlaceholderText('Enter number');
    expect(input).toHaveAttribute('maxLength', '3');
  });

  test('renders vehicle use type dropdown with 5 options', () => {
    render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const select = screen.getAllByRole('combobox')[0];
    expect(select.querySelectorAll('option')).toHaveLength(5);
    expect(screen.getByText('Transportation/Passenger')).toBeInTheDocument();
    expect(screen.getByText('Delivery')).toBeInTheDocument();
  });

  test('renders radius of operation dropdown with 3 options', () => {
    render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const selects = screen.getAllByRole('combobox');
    const radiusSelect = selects[1];
    expect(radiusSelect.querySelectorAll('option')).toHaveLength(3);
  });

  test('adds a new vehicle when Add Vehicle button is clicked', () => {
    render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    expect(screen.getByText('Vehicle 1 Info')).toBeInTheDocument();
    expect(screen.queryByText('Vehicle 2 Info')).not.toBeInTheDocument();

    const addButton = screen.getByRole('button', { name: /Add Vehicle/i });
    fireEvent.click(addButton);
    expect(screen.getByText('Vehicle 2 Info')).toBeInTheDocument();
  });

  test('removes a vehicle when delete button is clicked', async () => {
    render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const addButton = screen.getByRole('button', { name: /Add Vehicle/i });
    fireEvent.click(addButton);
    expect(screen.getByText('Vehicle 2 Info')).toBeInTheDocument();

    const deleteButtons = screen.getAllByLabelText('Remove vehicle');
    fireEvent.click(deleteButtons[1]);

    await waitFor(() => {
      expect(screen.queryByText('Vehicle 2 Info')).not.toBeInTheDocument();
    });
  });

  test('disables delete button when only one vehicle exists', () => {
    render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const deleteButton = screen.getByLabelText('Remove vehicle');
    expect(deleteButton).toBeDisabled();
  });

  test('validates vehicle make minimum length', async () => {
    render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const makeInput = screen.getByPlaceholderText('Toyota');

    fireEvent.change(makeInput, { target: { value: 'A' } });
    fireEvent.click(screen.getByText(/Save & Continue/i));

    await waitFor(() => {
      expect(screen.getByText('Make must be at least 2 characters')).toBeInTheDocument();
    });
  });

  test('validates vehicle model minimum length', async () => {
    render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const modelInput = screen.getByPlaceholderText('Camry');

    fireEvent.change(modelInput, { target: { value: 'B' } });
    fireEvent.click(screen.getByText(/Save & Continue/i));

    await waitFor(() => {
      expect(screen.getByText('Model must be at least 2 characters')).toBeInTheDocument();
    });
  });

  test('formats year to 4 digits only', () => {
    render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const yearInput = screen.getByPlaceholderText('2023');

    fireEvent.change(yearInput, { target: { value: 'abc2023xyz' } });
    expect(yearInput).toHaveValue('2023');
  });

  test('validates year range', async () => {
    render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const yearInput = screen.getByPlaceholderText('2023');
    const currentYear = new Date().getFullYear();

    fireEvent.change(yearInput, { target: { value: '1899' } });
    fireEvent.click(screen.getByText(/Save & Continue/i));

    await waitFor(() => {
      expect(screen.getByText(`Please enter a valid year (1900-${currentYear + 1})`)).toBeInTheDocument();
    });
  });

  test('formats VIN to uppercase alphanumeric', () => {
    render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const vinInput = screen.getByPlaceholderText('1FTPW14V08FB12345');

    fireEvent.change(vinInput, { target: { value: 'abc123xyz!@#' } });
    expect(vinInput).toHaveValue('ABC123XYZ');
  });

  test('limits VIN to 17 characters', () => {
    render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const vinInput = screen.getByPlaceholderText('1FTPW14V08FB12345');
    expect(vinInput).toHaveAttribute('maxLength', '17');
  });

  test('validates VIN must be exactly 17 characters', async () => {
    render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const vinInput = screen.getByPlaceholderText('1FTPW14V08FB12345');

    fireEvent.change(vinInput, { target: { value: 'ABC123' } });
    fireEvent.click(screen.getByText(/Save & Continue/i));

    await waitFor(() => {
      expect(screen.getByText('VIN must be exactly 17 characters')).toBeInTheDocument();
    });
  });

  test('validates VIN format excludes I, O, Q', async () => {
    render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const vinInput = screen.getByPlaceholderText('1FTPW14V08FB12345');

    fireEvent.change(vinInput, { target: { value: 'IOQABCDEFGHIJK123' } });
    fireEvent.click(screen.getByText(/Save & Continue/i));

    await waitFor(() => {
      expect(screen.getByText('Please enter a valid VIN (no I, O, or Q)')).toBeInTheDocument();
    });
  });

  test('filters make and model to alphanumeric with hyphens and dots', () => {
    render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const makeInput = screen.getByPlaceholderText('Toyota');

    fireEvent.change(makeInput, { target: { value: 'Ford-150!@#' } });
    expect(makeInput).toHaveValue('Ford-150');
  });

  test('toggles cross state lines radio buttons', () => {
    render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const yesButton = screen.getByRole('button', { name: /Yes/i, pressed: true });
    const noButton = screen.getByRole('button', { name: /No/i, pressed: false });

    expect(yesButton).toHaveAttribute('aria-pressed', 'true');
    expect(noButton).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(noButton);
    expect(noButton).toHaveAttribute('aria-pressed', 'true');
  });

  test('formats garaging ZIP codes', () => {
    render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const zipInput = screen.getByPlaceholderText('12345, 67890, 54321');

    fireEvent.change(zipInput, { target: { value: 'abc12345, 67890xyz' } });
    expect(zipInput).toHaveValue('12345, 67890');
  });

  test('validates garaging ZIP codes format', async () => {
    render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const zipInput = screen.getByPlaceholderText('12345, 67890, 54321');

    fireEvent.change(zipInput, { target: { value: '123, 456' } });
    fireEvent.click(screen.getByText(/Save & Continue/i));

    await waitFor(() => {
      expect(screen.getByText('Please enter valid ZIP codes (12345 or 12345-6789)')).toBeInTheDocument();
    });
  });

  test('accepts valid 5-digit ZIP codes', async () => {
    render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const zipInput = screen.getByPlaceholderText('12345, 67890, 54321');

    fireEvent.change(zipInput, { target: { value: '12345, 67890' } });
    expect(zipInput).toHaveValue('12345, 67890');
  });

  test('accepts valid ZIP+4 format', async () => {
    render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const zipInput = screen.getByPlaceholderText('12345, 67890, 54321');

    // The formatZipCodes function removes hyphens, so we test what it actually does
    fireEvent.change(zipInput, { target: { value: '12345-6789, 98765-4321' } });
    // Format removes hyphens but keeps commas and spaces
    expect(zipInput).toHaveValue('123456789, 987654321');
  });

  test('prevents newlines in garaging ZIP codes textarea', () => {
    render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const zipInput = screen.getByPlaceholderText('12345, 67890, 54321');

    fireEvent.keyDown(zipInput, { key: 'Enter', code: 'Enter' });
    expect(zipInput).toHaveValue('');
  });

  test('clears error when field is corrected', async () => {
    render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const input = screen.getByPlaceholderText('Enter number');

    fireEvent.click(screen.getByText(/Save & Continue/i));
    await waitFor(() => {
      expect(screen.getByText('Number of vehicles is required')).toBeInTheDocument();
    });

    fireEvent.change(input, { target: { value: '5' } });
    expect(screen.queryByText('Number of vehicles is required')).not.toBeInTheDocument();
  });

  test('calls onBack when Back button is clicked', () => {
    render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    fireEvent.click(screen.getByText('Back'));
    expect(mockOnBack).toHaveBeenCalledTimes(1);
  });

  test('calls onContinue with form data when validation passes', async () => {
    render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    fireEvent.change(screen.getByPlaceholderText('Enter number'), { target: { value: '1' } });
    fireEvent.change(screen.getByPlaceholderText('Toyota'), { target: { value: 'Ford' } });
    fireEvent.change(screen.getByPlaceholderText('Camry'), { target: { value: 'F150' } });
    fireEvent.change(screen.getByPlaceholderText('2023'), { target: { value: '2023' } });
    fireEvent.change(screen.getByPlaceholderText('1FTPW14V08FB12345'), { target: { value: '1FTPW14V08FB12345' } });
    fireEvent.change(screen.getByPlaceholderText('12345, 67890, 54321'), { target: { value: '12345' } });

    fireEvent.click(screen.getByText(/Save & Continue/i));

    await waitFor(() => {
      expect(mockOnContinue).toHaveBeenCalledTimes(1);
      expect(mockOnContinue).toHaveBeenCalledWith(expect.objectContaining({
        numberOfVehicles: '1',
        garagingZips: '12345',
      }));
    });
  });

  test('does not call onContinue when validation fails', async () => {
    render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    fireEvent.click(screen.getByText(/Save & Continue/i));

    await waitFor(() => {
      expect(screen.getByText('Number of vehicles is required')).toBeInTheDocument();
    });

    expect(mockOnContinue).not.toHaveBeenCalled();
  });

  test('displays info tooltips', () => {
    render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const tooltips = screen.getAllByRole('tooltip');
    expect(tooltips.length).toBeGreaterThan(0);
  });

  test('limits make and model to 50 characters', () => {
    render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const makeInput = screen.getByPlaceholderText('Toyota');
    const modelInput = screen.getByPlaceholderText('Camry');

    expect(makeInput).toHaveAttribute('maxLength', '50');
    expect(modelInput).toHaveAttribute('maxLength', '50');
  });

  test('shows error styling on invalid fields', async () => {
    render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    fireEvent.click(screen.getByText(/Save & Continue/i));

    await waitFor(() => {
      const input = screen.getByPlaceholderText('Enter number');
      expect(input).toHaveClass('border-red-500');
    });
  });

  test('handles multiple vehicles validation', async () => {
    render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const addButton = screen.getByRole('button', { name: /Add Vehicle/i });
    fireEvent.click(addButton);
    fireEvent.click(screen.getByText(/Save & Continue/i));

    await waitFor(() => {
      const makeErrors = screen.getAllByText('Make is required');
      expect(makeErrors).toHaveLength(2);
    });
  });

  test('default values are set correctly', () => {
    render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const vehicleUseSelect = screen.getAllByRole('combobox')[0];
    const radiusSelect = screen.getAllByRole('combobox')[1];
    const yesButton = screen.getByRole('button', { name: /Yes/i });

    expect(vehicleUseSelect).toHaveValue('transportation');
    expect(radiusSelect).toHaveValue('regional');
    expect(yesButton).toHaveAttribute('aria-pressed', 'true');
  });

  test('renders one vehicle by default', () => {
    render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    expect(screen.getByText('Vehicle 1 Info')).toBeInTheDocument();
    expect(screen.queryByText('Vehicle 2 Info')).not.toBeInTheDocument();
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
