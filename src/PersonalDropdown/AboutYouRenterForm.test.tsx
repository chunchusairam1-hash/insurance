/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import AboutYouRenterForm from './AboutYouRenterForm';
import { MemoryRouter } from 'react-router-dom';

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

describe('AboutYouRenterForm', () => {
  const mockPropertyData = {
    propertyType: 'Apartment',
    personalPropertyValue: '250,000',
    liabilityCoverage: '450,000',
    street: '123 Main St',
    city: 'Tampa',
    state: 'Florida',
    zip: '33601'
  };

  const mockProps = {
    propertyData: mockPropertyData,
    onContinue: jest.fn(),
    onBack: jest.fn()
  };

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  test('renders main title', () => {
    render(<MemoryRouter><AboutYouRenterForm {...mockProps} /></MemoryRouter>);
    expect(screen.getByText('Tell us about yourself')).toBeTruthy();
  });

  test('renders summary card with property data', () => {
    render(<MemoryRouter><AboutYouRenterForm {...mockProps} /></MemoryRouter>);

    expect(screen.getByText('Your Rental Property Details')).toBeTruthy();
    expect(screen.getByText('Apartment')).toBeTruthy();
    expect(screen.getByText('$250,000')).toBeTruthy();
    expect(screen.getByText('$450,000')).toBeTruthy();
    expect(screen.getByText('123 Main St, Tampa, Florida - 33601')).toBeTruthy();
  });

  test('renders all form fields', () => {
    render(<MemoryRouter><AboutYouRenterForm {...mockProps} /></MemoryRouter>);

    expect(screen.getByPlaceholderText('Enter first name')).toBeTruthy();
    expect(screen.getByPlaceholderText('Enter last name')).toBeTruthy();
    expect(screen.getByPlaceholderText('DD/MM/YYYY')).toBeTruthy();
    expect(screen.getByText('Male')).toBeTruthy();
    expect(screen.getByText('Female')).toBeTruthy();
    expect(screen.getByPlaceholderText('XXXX-XX-XXXX')).toBeTruthy();
    expect(screen.getByPlaceholderText('(XXX) XXX-XXXX')).toBeTruthy();
    expect(screen.getByPlaceholderText('Enter email address')).toBeTruthy();
    expect(screen.getByPlaceholderText('Enter street address')).toBeTruthy();
    expect(screen.getByPlaceholderText('Enter city')).toBeTruthy();
    expect(screen.getByText('Select State')).toBeTruthy();
    expect(screen.getByPlaceholderText('12345 or 12345-6789')).toBeTruthy();
    expect(screen.getByText('Employed')).toBeTruthy();
    expect(screen.getByText('Self-Employed')).toBeTruthy();
    expect(screen.getByText('Unemployed')).toBeTruthy();
    expect(screen.getByText('Retired')).toBeTruthy();
    expect(screen.getByPlaceholderText('Enter occupation')).toBeTruthy();
    expect(screen.getByPlaceholderText('50,000')).toBeTruthy();
  });

  test('continue button is disabled initially', () => {
    render(<MemoryRouter><AboutYouRenterForm {...mockProps} /></MemoryRouter>);

    const continueButton = screen.getByText('Continue');
    expect(continueButton).toHaveProperty('disabled', true);
  });

  test('formats first name input correctly', () => {
    render(<MemoryRouter><AboutYouRenterForm {...mockProps} /></MemoryRouter>);

    const firstNameInput = screen.getByPlaceholderText('Enter first name');
    fireEvent.change(firstNameInput, { target: { value: 'John123' } });

    expect(firstNameInput).toHaveProperty('value', 'John');
  });

  test('formats last name input correctly', () => {
    render(<MemoryRouter><AboutYouRenterForm {...mockProps} /></MemoryRouter>);

    const lastNameInput = screen.getByPlaceholderText('Enter last name');
    fireEvent.change(lastNameInput, { target: { value: 'Doe456' } });

    expect(lastNameInput).toHaveProperty('value', 'Doe');
  });

  test('formats date of birth input correctly', () => {
    render(<MemoryRouter><AboutYouRenterForm {...mockProps} /></MemoryRouter>);

    const dobInput = screen.getByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(dobInput, { target: { value: '15121990' } });

    expect(dobInput).toHaveProperty('value', '15/12/1990');
  });

  test('formats SSN input correctly', () => {
    render(<MemoryRouter><AboutYouRenterForm {...mockProps} /></MemoryRouter>);

    const ssnInput = screen.getByPlaceholderText('XXXX-XX-XXXX');
    fireEvent.change(ssnInput, { target: { value: '123456789' } });

    expect(ssnInput).toHaveProperty('value', '123-45-6789');
  });

  test('formats phone input correctly', () => {
    render(<MemoryRouter><AboutYouRenterForm {...mockProps} /></MemoryRouter>);

    const phoneInput = screen.getByPlaceholderText('(XXX) XXX-XXXX');
    fireEvent.change(phoneInput, { target: { value: '1234567890' } });

    expect(phoneInput).toHaveProperty('value', '(123) 456-7890');
  });

  test('formats city input correctly', () => {
    render(<MemoryRouter><AboutYouRenterForm {...mockProps} /></MemoryRouter>);

    const cityInput = screen.getByPlaceholderText('Enter city');
    fireEvent.change(cityInput, { target: { value: 'New York123' } });

    expect(cityInput).toHaveProperty('value', 'New York');
  });

  test('formats zip code input correctly', () => {
    render(<MemoryRouter><AboutYouRenterForm {...mockProps} /></MemoryRouter>);

    const zipInput = screen.getByPlaceholderText('12345 or 12345-6789');
    fireEvent.change(zipInput, { target: { value: '12345abc' } });

    expect(zipInput).toHaveProperty('value', '12345');
  });

  test('formats income input correctly', () => {
    render(<MemoryRouter><AboutYouRenterForm {...mockProps} /></MemoryRouter>);

    const incomeInput = screen.getByPlaceholderText('50,000');
    fireEvent.change(incomeInput, { target: { value: '50000' } });

    expect(incomeInput).toHaveProperty('value', '50,000');
  });

  test('handles gender selection', () => {
    render(<MemoryRouter><AboutYouRenterForm {...mockProps} /></MemoryRouter>);

    const maleRadio = screen.getByLabelText('Male');
    fireEvent.click(maleRadio);

    expect(maleRadio).toHaveProperty('checked', true);
  });

  test('handles employment status selection', () => {
    render(<MemoryRouter><AboutYouRenterForm {...mockProps} /></MemoryRouter>);

    const employedRadio = screen.getByLabelText('Employed');
    fireEvent.click(employedRadio);

    expect(employedRadio).toHaveProperty('checked', true);
  });

  test('handles state selection', () => {
    render(<MemoryRouter><AboutYouRenterForm {...mockProps} /></MemoryRouter>);

    const stateSelect = screen.getByDisplayValue('Select State');
    fireEvent.change(stateSelect, { target: { value: 'Florida' } });

    expect(stateSelect).toHaveProperty('value', 'Florida');
  });

  test('does not call onContinue when required fields are empty', () => {
    render(<MemoryRouter><AboutYouRenterForm {...mockProps} /></MemoryRouter>);

    const continueButton = screen.getByText('Continue');
    fireEvent.click(continueButton);

    // onContinue should not be called when validation fails
    expect(mockProps.onContinue).not.toHaveBeenCalled();
  });

  test('shows validation errors when fields are touched', async () => {
    render(<MemoryRouter><AboutYouRenterForm {...mockProps} /></MemoryRouter>);

    // Touch a field and leave it empty
    const firstNameInput = screen.getByPlaceholderText('Enter first name');
    fireEvent.focus(firstNameInput);
    fireEvent.blur(firstNameInput);

    await waitFor(() => {
      expect(screen.getByText('First name is required.')).toBeTruthy();
    });
  });

  test('shows validation error for invalid email', async () => {
    render(<MemoryRouter><AboutYouRenterForm {...mockProps} /></MemoryRouter>);

    const emailInput = screen.getByPlaceholderText('Enter email address');
    fireEvent.change(emailInput, { target: { value: 'invalid-email' } });
    fireEvent.blur(emailInput);

    await waitFor(() => {
      expect(screen.getByText('Enter a valid email address.')).toBeTruthy();
    });
  });

  test('shows validation error for invalid phone number', async () => {
    render(<MemoryRouter><AboutYouRenterForm {...mockProps} /></MemoryRouter>);

    const phoneInput = screen.getByPlaceholderText('(XXX) XXX-XXXX');
    fireEvent.change(phoneInput, { target: { value: '123' } });
    fireEvent.blur(phoneInput);

    await waitFor(() => {
      expect(screen.getByText('Enter a valid phone number (XXX) XXX-XXXX.')).toBeTruthy();
    });
  });

  test('shows validation error for invalid date of birth', async () => {
    render(<MemoryRouter><AboutYouRenterForm {...mockProps} /></MemoryRouter>);

    const dobInput = screen.getByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(dobInput, { target: { value: '32/13/2020' } });
    fireEvent.blur(dobInput);

    await waitFor(() => {
      expect(screen.getByText('Use DD/MM/YYYY format.')).toBeTruthy();
    });
  });

  test('shows validation error for underage user', async () => {
    render(<MemoryRouter><AboutYouRenterForm {...mockProps} /></MemoryRouter>);

    const dobInput = screen.getByPlaceholderText('DD/MM/YYYY');
    const currentYear = new Date().getFullYear();
    const underageYear = currentYear - 10;
    fireEvent.change(dobInput, { target: { value: `15/12/${underageYear}` } });
    fireEvent.blur(dobInput);

    await waitFor(() => {
      expect(screen.getByText('You must be 18 or older.')).toBeTruthy();
    });
  });

  test('shows validation error for invalid SSN format', async () => {
    render(<MemoryRouter><AboutYouRenterForm {...mockProps} /></MemoryRouter>);

    const ssnInput = screen.getByPlaceholderText('XXXX-XX-XXXX');
    fireEvent.change(ssnInput, { target: { value: '123-45-678' } });
    fireEvent.blur(ssnInput);

    await waitFor(() => {
      expect(screen.getByText('Use SSN format 123-45-6789.')).toBeTruthy();
    });
  });

  test('shows validation error for invalid ZIP code', async () => {
    render(<MemoryRouter><AboutYouRenterForm {...mockProps} /></MemoryRouter>);

    const zipInput = screen.getByPlaceholderText('12345 or 12345-6789');
    fireEvent.change(zipInput, { target: { value: '123' } });
    fireEvent.blur(zipInput);

    await waitFor(() => {
      expect(screen.getByText('Enter a valid ZIP (12345 or 12345-6789).')).toBeTruthy();
    });
  });

  test('enables continue button when all required fields are valid', async () => {
    render(<MemoryRouter><AboutYouRenterForm {...mockProps} /></MemoryRouter>);

    // Fill all required fields
    fireEvent.change(screen.getByPlaceholderText('Enter first name'), { target: { value: 'John' } });
    fireEvent.change(screen.getByPlaceholderText('Enter last name'), { target: { value: 'Doe' } });
    fireEvent.change(screen.getByPlaceholderText('DD/MM/YYYY'), { target: { value: '15/12/1990' } });
    fireEvent.click(screen.getByLabelText('Male'));
    fireEvent.change(screen.getByPlaceholderText('(XXX) XXX-XXXX'), { target: { value: '1234567890' } });
    fireEvent.change(screen.getByPlaceholderText('Enter email address'), { target: { value: 'john@example.com' } });
    fireEvent.change(screen.getByPlaceholderText('Enter street address'), { target: { value: '123 Main Street' } });
    fireEvent.change(screen.getByPlaceholderText('Enter city'), { target: { value: 'Tampa' } });
    fireEvent.change(screen.getByDisplayValue('Select State'), { target: { value: 'Florida' } });
    fireEvent.change(screen.getByPlaceholderText('12345 or 12345-6789'), { target: { value: '33601' } });
    fireEvent.click(screen.getByLabelText('Employed'));

    await waitFor(() => {
      const continueButton = screen.getByText('Continue');
      expect(continueButton).toHaveProperty('disabled', false);
    });
  });

  test('calls onContinue with form data when continue button is clicked', async () => {
    render(<MemoryRouter><AboutYouRenterForm {...mockProps} /></MemoryRouter>);

    // Fill all required fields
    fireEvent.change(screen.getByPlaceholderText('Enter first name'), { target: { value: 'John' } });
    fireEvent.change(screen.getByPlaceholderText('Enter last name'), { target: { value: 'Doe' } });
    fireEvent.change(screen.getByPlaceholderText('DD/MM/YYYY'), { target: { value: '15/12/1990' } });
    fireEvent.click(screen.getByLabelText('Male'));
    fireEvent.change(screen.getByPlaceholderText('(XXX) XXX-XXXX'), { target: { value: '1234567890' } });
    fireEvent.change(screen.getByPlaceholderText('Enter email address'), { target: { value: 'john@example.com' } });
    fireEvent.change(screen.getByPlaceholderText('Enter street address'), { target: { value: '123 Main Street' } });
    fireEvent.change(screen.getByPlaceholderText('Enter city'), { target: { value: 'Tampa' } });
    fireEvent.change(screen.getByDisplayValue('Select State'), { target: { value: 'Florida' } });
    fireEvent.change(screen.getByPlaceholderText('12345 or 12345-6789'), { target: { value: '33601' } });
    fireEvent.click(screen.getByLabelText('Employed'));

    await waitFor(() => {
      const continueButton = screen.getByText('Continue');
      fireEvent.click(continueButton);

      expect(mockProps.onContinue).toHaveBeenCalledWith({
        firstName: 'John',
        lastName: 'Doe',
        dob: '15/12/1990',
        gender: 'male',
        ssn: '',
        phone: '(123) 456-7890',
        email: 'john@example.com',
        street: '123 Main Street',
        city: 'Tampa',
        state: 'Florida',
        zip: '33601',
        employment: 'employed',
        occupation: '',
        income: ''
      });
    });
  });

  test('calls onBack when back button is clicked', () => {
    render(<MemoryRouter><AboutYouRenterForm {...mockProps} /></MemoryRouter>);

    const backButton = screen.getByText('Back');
    fireEvent.click(backButton);

    expect(mockProps.onBack).toHaveBeenCalledTimes(1);
  });

  test('calls onEdit when edit button in summary card is clicked', () => {
    render(<MemoryRouter><AboutYouRenterForm {...mockProps} /></MemoryRouter>);

    const editButton = screen.getByLabelText('Edit');
    fireEvent.click(editButton);

    expect(mockProps.onBack).toHaveBeenCalledTimes(1);
  });

  test('renders with custom className', () => {
    const { container } = render(<MemoryRouter><AboutYouRenterForm {...mockProps} className="custom-class" /></MemoryRouter>);

    const element = container.firstChild as HTMLElement;
    expect(element.className).toContain('custom-class');
  });

  test('handles optional fields correctly', async () => {
    render(<MemoryRouter><AboutYouRenterForm {...mockProps} /></MemoryRouter>);

    // Fill optional fields
    fireEvent.change(screen.getByPlaceholderText('XXXX-XX-XXXX'), { target: { value: '123456789' } });
    fireEvent.change(screen.getByPlaceholderText('Enter occupation'), { target: { value: 'Software Engineer' } });
    fireEvent.change(screen.getByPlaceholderText('50,000'), { target: { value: '75000' } });

    expect(screen.getByPlaceholderText('XXXX-XX-XXXX')).toHaveProperty('value', '123-45-6789');
    expect(screen.getByPlaceholderText('Enter occupation')).toHaveProperty('value', 'Software Engineer');
    expect(screen.getByPlaceholderText('50,000')).toHaveProperty('value', '75,000');
  });

  test('shows validation error for excessive income', async () => {
    render(<MemoryRouter><AboutYouRenterForm {...mockProps} /></MemoryRouter>);

    const incomeInput = screen.getByPlaceholderText('50,000');
    fireEvent.change(incomeInput, { target: { value: '99999999999' } });
    fireEvent.blur(incomeInput);

    await waitFor(() => {
      expect(screen.getByText('Income amount seems too high.')).toBeTruthy();
    });
  });

  test('limits input lengths correctly', () => {
    render(<MemoryRouter><AboutYouRenterForm {...mockProps} /></MemoryRouter>);

    // Test maxLength constraints
    const firstNameInput = screen.getByPlaceholderText('Enter first name') as HTMLInputElement;
    const longName = 'A'.repeat(60);
    fireEvent.change(firstNameInput, { target: { value: longName } });
    expect(firstNameInput.value.length).toBeLessThanOrEqual(50);

    const streetInput = screen.getByPlaceholderText('Enter street address') as HTMLInputElement;
    const longStreet = 'A'.repeat(120);
    fireEvent.change(streetInput, { target: { value: longStreet } });
    expect(streetInput.value.length).toBeLessThanOrEqual(100);
  });

  test('renders default property data when none provided', () => {
    render(<MemoryRouter><AboutYouRenterForm onContinue={mockProps.onContinue} onBack={mockProps.onBack} /></MemoryRouter>);

    expect(screen.getByText('Apartment')).toBeTruthy();
    expect(screen.getByText('$250,000')).toBeTruthy();
    expect(screen.getByText('$450,000')).toBeTruthy();
    expect(screen.getByText('123 Street, Tampa, Florida - 500091')).toBeTruthy();
  });
});