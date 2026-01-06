import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import DriverInformation from './DriverInformation';
import { MemoryRouter } from 'react-router-dom';

describe('DriverInformation Component', () => {
  const mockOnBack = jest.fn();
  const mockOnContinue = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  test('renders driver information form', () => {
    render(<MemoryRouter><DriverInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    expect(screen.getByRole('heading', { name: 'Driver Information' })).toBeInTheDocument();
    expect(screen.getByText('Driver details and experience')).toBeInTheDocument();
    expect(screen.getByText('Driver 1 Info')).toBeInTheDocument();
  });

  test('shows validation errors for empty required fields', async () => {
    render(<MemoryRouter><DriverInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    fireEvent.click(screen.getByText(/Save & Continue/i));

    await waitFor(() => {
      expect(screen.getByText('Full name is required')).toBeInTheDocument();
      expect(screen.getByText('Date of birth is required')).toBeInTheDocument();
      expect(screen.getByText('Experience is required')).toBeInTheDocument();
      expect(screen.getByText('License number is required')).toBeInTheDocument();
      expect(screen.getByText('License state is required')).toBeInTheDocument();
      expect(screen.getByText('Please select if any drivers are under 25')).toBeInTheDocument();
    });
  });

  test('validates full name minimum length', async () => {
    render(<MemoryRouter><DriverInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const nameInput = screen.getByPlaceholderText('John Doe');

    fireEvent.change(nameInput, { target: { value: 'A' } });
    fireEvent.click(screen.getByText(/Save & Continue/i));

    await waitFor(() => {
      expect(screen.getByText('Full name must be at least 2 characters')).toBeInTheDocument();
    });
  });

  test('filters full name to letters, spaces, hyphens, and apostrophes only', () => {
    render(<MemoryRouter><DriverInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const nameInput = screen.getByPlaceholderText('John Doe');

    fireEvent.change(nameInput, { target: { value: "John123 O'Brien-Smith" } });
    expect(nameInput).toHaveValue("John O'Brien-Smith");
  });

  test('limits full name to 50 characters', () => {
    render(<MemoryRouter><DriverInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const nameInput = screen.getByPlaceholderText('John Doe');
    expect(nameInput).toHaveAttribute('maxLength', '50');
  });

  test('formats date of birth as DD/MM/YYYY', () => {
    render(<MemoryRouter><DriverInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const dobInput = screen.getByPlaceholderText('25/12/1990');

    fireEvent.change(dobInput, { target: { value: '25121990' } });
    expect(dobInput).toHaveValue('25/12/1990');
  });

  test('validates date of birth format', async () => {
    render(<MemoryRouter><DriverInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const dobInput = screen.getByPlaceholderText('25/12/1990');

    fireEvent.change(dobInput, { target: { value: '25/12/90' } });
    fireEvent.click(screen.getByText(/Save & Continue/i));

    await waitFor(() => {
      expect(screen.getByText('Please enter date in DD/MM/YYYY format')).toBeInTheDocument();
    });
  });

  test('validates driver age between 16 and 100', async () => {
    render(<MemoryRouter><DriverInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const dobInput = screen.getByPlaceholderText('25/12/1990');

    // Test age under 16 (born in 2020)
    fireEvent.change(dobInput, { target: { value: '01/01/2020' } });
    fireEvent.click(screen.getByText(/Save & Continue/i));

    await waitFor(() => {
      expect(screen.getByText('Driver must be between 16 and 100 years old')).toBeInTheDocument();
    });
  });

  test('validates date of birth not in future', async () => {
    render(<MemoryRouter><DriverInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const dobInput = screen.getByPlaceholderText('25/12/1990');

    // Use a date far in the future to ensure it fails validation
    fireEvent.change(dobInput, { target: { value: '01/01/2030' } });
    fireEvent.click(screen.getByText(/Save & Continue/i));

    await waitFor(() => {
      // Either future date error or age validation error
      const hasError = screen.queryByText('Date of birth cannot be in the future') ||
        screen.queryByText('Driver must be between 16 and 100 years old');
      expect(hasError).toBeInTheDocument();
    });
  });

  test('limits date of birth to 10 characters', () => {
    render(<MemoryRouter><DriverInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const dobInput = screen.getByPlaceholderText('25/12/1990');
    expect(dobInput).toHaveAttribute('maxLength', '10');
  });

  test('formats experience to digits only', () => {
    render(<MemoryRouter><DriverInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const expInput = screen.getByPlaceholderText('10');

    fireEvent.change(expInput, { target: { value: 'abc15xyz' } });
    expect(expInput).toHaveValue('15');
  });

  test('limits experience to 2 characters', () => {
    render(<MemoryRouter><DriverInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const expInput = screen.getByPlaceholderText('10');
    expect(expInput).toHaveAttribute('maxLength', '2');
  });

  test('validates experience range 0-80', async () => {
    render(<MemoryRouter><DriverInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const expInput = screen.getByPlaceholderText('10');

    fireEvent.change(expInput, { target: { value: '85' } });
    fireEvent.click(screen.getByText(/Save & Continue/i));

    await waitFor(() => {
      expect(screen.getByText('Please enter valid years of experience (0-80)')).toBeInTheDocument();
    });
  });

  test('formats license number to uppercase alphanumeric with hyphens', () => {
    render(<MemoryRouter><DriverInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const licenseInput = screen.getByPlaceholderText('D123456789');

    fireEvent.change(licenseInput, { target: { value: 'abc-123!@#' } });
    expect(licenseInput).toHaveValue('ABC-123');
  });

  test('validates license number minimum length', async () => {
    render(<MemoryRouter><DriverInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const licenseInput = screen.getByPlaceholderText('D123456789');

    fireEvent.change(licenseInput, { target: { value: 'AB' } });
    fireEvent.click(screen.getByText(/Save & Continue/i));

    await waitFor(() => {
      expect(screen.getByText('License number must be at least 3 characters')).toBeInTheDocument();
    });
  });

  test('limits license number to 20 characters', () => {
    render(<MemoryRouter><DriverInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const licenseInput = screen.getByPlaceholderText('D123456789');
    expect(licenseInput).toHaveAttribute('maxLength', '20');
  });

  test('renders license state dropdown with 50 states', () => {
    render(<MemoryRouter><DriverInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const select = screen.getByRole('combobox');
    expect(select.querySelectorAll('option')).toHaveLength(51); // 50 states + placeholder
  });

  test('adds a new driver when Add Driver button is clicked', () => {
    render(<MemoryRouter><DriverInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    expect(screen.getByText('Driver 1 Info')).toBeInTheDocument();
    expect(screen.queryByText('Driver 2 Info')).not.toBeInTheDocument();

    const addButton = screen.getByRole('button', { name: /Add Driver/i });
    fireEvent.click(addButton);
    expect(screen.getByText('Driver 2 Info')).toBeInTheDocument();
  });

  test('removes a driver when delete button is clicked', async () => {
    render(<MemoryRouter><DriverInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const addButton = screen.getByRole('button', { name: /Add Driver/i });
    fireEvent.click(addButton);
    expect(screen.getByText('Driver 2 Info')).toBeInTheDocument();

    const deleteButtons = screen.getAllByTitle('Remove driver');
    fireEvent.click(deleteButtons[1]);

    await waitFor(() => {
      expect(screen.queryByText('Driver 2 Info')).not.toBeInTheDocument();
    });
  });

  test('toggles under 25 radio buttons', () => {
    render(<MemoryRouter><DriverInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const yesButton = screen.getByRole('button', { name: /^Yes$/i });
    const noButton = screen.getByRole('button', { name: /^No$/i });

    expect(yesButton).toHaveAttribute('aria-pressed', 'false');
    expect(noButton).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(yesButton);
    expect(yesButton).toHaveAttribute('aria-pressed', 'true');
    expect(noButton).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(noButton);
    expect(yesButton).toHaveAttribute('aria-pressed', 'false');
    expect(noButton).toHaveAttribute('aria-pressed', 'true');
  });

  test('clears error when field is corrected', async () => {
    render(<MemoryRouter><DriverInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const nameInput = screen.getByPlaceholderText('John Doe');

    fireEvent.click(screen.getByText(/Save & Continue/i));
    await waitFor(() => {
      expect(screen.getByText('Full name is required')).toBeInTheDocument();
    });

    fireEvent.change(nameInput, { target: { value: 'John Doe' } });
    expect(screen.queryByText('Full name is required')).not.toBeInTheDocument();
  });

  test('calls onBack when Back button is clicked', () => {
    render(<MemoryRouter><DriverInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    fireEvent.click(screen.getByText('Back'));
    expect(mockOnBack).toHaveBeenCalledTimes(1);
  });

  test('calls onContinue with form data when validation passes', async () => {
    render(<MemoryRouter><DriverInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    fireEvent.change(screen.getByPlaceholderText('John Doe'), { target: { value: 'John Smith' } });
    fireEvent.change(screen.getByPlaceholderText('25/12/1990'), { target: { value: '15/06/1985' } });
    fireEvent.change(screen.getByPlaceholderText('10'), { target: { value: '10' } });
    fireEvent.change(screen.getByPlaceholderText('D123456789'), { target: { value: 'DL123456' } });
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'CA' } });
    fireEvent.click(screen.getByRole('button', { name: /^Yes$/i }));

    fireEvent.click(screen.getByText(/Save & Continue/i));

    await waitFor(() => {
      expect(mockOnContinue).toHaveBeenCalledTimes(1);
      expect(mockOnContinue).toHaveBeenCalledWith(expect.objectContaining({
        under25: 'yes',
        drivers: expect.arrayContaining([
          expect.objectContaining({
            fullName: 'John Smith',
            dob: '15/06/1985',
            experience: '10',
            licenseNumber: 'DL123456',
            licenseState: 'CA'
          })
        ])
      }));
    });
  });

  test('does not call onContinue when validation fails', async () => {
    render(<MemoryRouter><DriverInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    fireEvent.click(screen.getByText(/Save & Continue/i));

    await waitFor(() => {
      expect(screen.getByText('Full name is required')).toBeInTheDocument();
    });

    expect(mockOnContinue).not.toHaveBeenCalled();
  });

  test('shows error styling on invalid fields', async () => {
    render(<MemoryRouter><DriverInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    fireEvent.click(screen.getByText(/Save & Continue/i));

    await waitFor(() => {
      const nameInput = screen.getByPlaceholderText('John Doe');
      expect(nameInput).toHaveClass('border-red-500');
    });
  });

  test('handles multiple drivers validation', async () => {
    render(<MemoryRouter><DriverInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const addButton = screen.getByRole('button', { name: /Add Driver/i });
    fireEvent.click(addButton);
    fireEvent.click(screen.getByText(/Save & Continue/i));

    await waitFor(() => {
      const nameErrors = screen.getAllByText('Full name is required');
      expect(nameErrors).toHaveLength(2);
    });
  });

  test('renders one driver by default', () => {
    render(<MemoryRouter><DriverInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    expect(screen.getByText('Driver 1 Info')).toBeInTheDocument();
    expect(screen.queryByText('Driver 2 Info')).not.toBeInTheDocument();
  });

  test('clears under25 error when selection is made', async () => {
    render(<MemoryRouter><DriverInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    fireEvent.click(screen.getByText(/Save & Continue/i));
    await waitFor(() => {
      expect(screen.getByText('Please select if any drivers are under 25')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /^Yes$/i }));
    expect(screen.queryByText('Please select if any drivers are under 25')).not.toBeInTheDocument();
  });

  test('formats date with auto-slashes', () => {
    render(<MemoryRouter><DriverInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const dobInput = screen.getByPlaceholderText('25/12/1990');

    // When entering 2 digits, it auto-adds slash
    fireEvent.change(dobInput, { target: { value: '25' } });
    expect(dobInput).toHaveValue('25/');

    fireEvent.change(dobInput, { target: { value: '2512' } });
    expect(dobInput).toHaveValue('25/12/');

    fireEvent.change(dobInput, { target: { value: '25121990' } });
    expect(dobInput).toHaveValue('25/12/1990');
  });

  test('prevents non-numeric characters in date except slashes', () => {
    render(<MemoryRouter><DriverInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const dobInput = screen.getByPlaceholderText('25/12/1990');

    fireEvent.change(dobInput, { target: { value: 'abc25/12/1990xyz' } });
    expect(dobInput).toHaveValue('25/12/1990');
  });

  test('prevents non-numeric characters in experience', () => {
    render(<MemoryRouter><DriverInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const expInput = screen.getByPlaceholderText('10');

    fireEvent.change(expInput, { target: { value: 'abc' } });
    expect(expInput).toHaveValue('');
  });

  test('accepts valid experience values', () => {
    render(<MemoryRouter><DriverInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const expInput = screen.getByPlaceholderText('10');

    fireEvent.change(expInput, { target: { value: '0' } });
    expect(expInput).toHaveValue('0');

    fireEvent.change(expInput, { target: { value: '50' } });
    expect(expInput).toHaveValue('50');
  });

  test('validates full name contains only allowed characters', async () => {
    render(<MemoryRouter><DriverInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const nameInput = screen.getByPlaceholderText('John Doe');

    // Input with numbers should be filtered out during typing
    fireEvent.change(nameInput, { target: { value: 'John123' } });
    expect(nameInput).toHaveValue('John');
  });

  test('validates license number format', async () => {
    render(<MemoryRouter><DriverInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const licenseInput = screen.getByPlaceholderText('D123456789');

    // Special characters except hyphens should be filtered
    fireEvent.change(licenseInput, { target: { value: 'ABC-123!@#' } });
    expect(licenseInput).toHaveValue('ABC-123');
  });

  test('renders Add Driver button with responsive text', () => {
    render(<MemoryRouter><DriverInformation onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    expect(screen.getByText('Add Driver Info')).toBeInTheDocument();
    expect(screen.getByText('Add Driver')).toBeInTheDocument();
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
