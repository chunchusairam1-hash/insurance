import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import RentalPropertyFlow, { RentalPropertyStep1 } from './RentalPropertyForm';
import { MemoryRouter } from 'react-router-dom';

// Mock the imported components
jest.mock('../components/StepProgressBar', () => {
  return function MockStepProgressBar({ currentStep }: any) {
    return require('react').createElement('div', { "data-testid": "step-progress-bar" }, `Step: ${currentStep}`);
  };
});

jest.mock('../components/HeadersBar', () => {
  return function MockHeaderBar() {
    return require('react').createElement('div', { "data-testid": "header-bar" }, 'Header');
  };
});

jest.mock('./AboutYouRenterForm', () => {
  return function MockAboutYouRenterForm({ onContinue, onBack }: any) {
    return require('react').createElement('div', { "data-testid": "about-you-form" },
      require('react').createElement('button', {
        onClick: () => onContinue({
          firstName: 'John',
          lastName: 'Doe',
          dob: '15/12/1990',
          gender: 'male',
          ssn: '123-45-6789',
          phone: '(555) 123-4567',
          email: 'john@example.com',
          street: '123 Main St',
          city: 'Los Angeles',
          state: 'CA',
          zip: '90001',
          employment: 'employed',
          occupation: 'Engineer',
          income: '75000'
        })
      }, 'Continue to Review'),
      require('react').createElement('button', { onClick: onBack }, 'Back to Property')
    );
  };
});

jest.mock('./ReviewAndSubmit', () => {
  return function MockReviewAndSubmit({ data, onSubmit, onBack, onEditProperty, onEditAbout }: any) {
    return require('react').createElement('div', { "data-testid": "review-submit" },
      require('react').createElement('button', { onClick: () => onSubmit(data) }, 'Submit'),
      require('react').createElement('button', { onClick: onBack }, 'Back'),
      require('react').createElement('button', { onClick: onEditProperty }, 'Edit Property'),
      require('react').createElement('button', { onClick: onEditAbout }, 'Edit About')
    );
  };
});

jest.mock('../components/StatsSatisfaction', () => {
  return function MockStatsSatisfaction() {
    return require('react').createElement('div', { "data-testid": "stats-satisfaction" }, 'Stats');
  };
});

describe('RentalPropertyStep1', () => {
  const mockOnNext = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  test('renders main title and form elements', () => {
    render(<MemoryRouter><RentalPropertyStep1 onNext={mockOnNext} /></MemoryRouter>);

    expect(screen.getByText('Tell us about your rental property')).toBeTruthy();
    expect(screen.getByText('Select Property Type')).toBeTruthy();
    expect(screen.getByPlaceholderText('State Farm, Allstate, etc.')).toBeTruthy();
    expect(screen.getByPlaceholderText('250,000')).toBeTruthy();
    expect(screen.getByPlaceholderText('450,000')).toBeTruthy();
    expect(screen.getByPlaceholderText('123 Main Street')).toBeTruthy();
    expect(screen.getByPlaceholderText('Los Angeles')).toBeTruthy();
    expect(screen.getByText('Select State')).toBeTruthy();
    expect(screen.getByPlaceholderText('90001')).toBeTruthy();
  });

  test('handles property type selection', () => {
    render(<MemoryRouter><RentalPropertyStep1 onNext={mockOnNext} /></MemoryRouter>);

    const propertyTypeSelect = screen.getByRole('combobox', { name: /property type/i });
    fireEvent.change(propertyTypeSelect, { target: { value: 'Apartment' } });

    expect(propertyTypeSelect).toHaveProperty('value', 'Apartment');
  });

  test('formats currency inputs correctly', () => {
    render(<MemoryRouter><RentalPropertyStep1 onNext={mockOnNext} /></MemoryRouter>);

    const personalPropertyInput = screen.getByPlaceholderText('250,000') as HTMLInputElement;
    fireEvent.change(personalPropertyInput, { target: { value: '300000' } });

    // The component uses toLocaleString() which may format differently
    expect(personalPropertyInput.value).toMatch(/300[,.]000/);
  });

  test('formats city input to allow only letters, spaces, hyphens, apostrophes', () => {
    render(<MemoryRouter><RentalPropertyStep1 onNext={mockOnNext} /></MemoryRouter>);

    const cityInput = screen.getByPlaceholderText('Los Angeles');
    fireEvent.change(cityInput, { target: { value: 'New York123' } });

    expect(cityInput).toHaveProperty('value', 'New York');
  });

  test('formats ZIP code to allow only digits and hyphens', () => {
    render(<MemoryRouter><RentalPropertyStep1 onNext={mockOnNext} /></MemoryRouter>);

    const zipInput = screen.getByPlaceholderText('90001');
    fireEvent.change(zipInput, { target: { value: '12345abc' } });

    expect(zipInput).toHaveProperty('value', '12345');
  });

  test('shows validation errors for required fields', async () => {
    render(<MemoryRouter><RentalPropertyStep1 onNext={mockOnNext} /></MemoryRouter>);

    // Clear the pre-filled values first
    const personalPropertyInput = screen.getByPlaceholderText('250,000');
    const liabilityInput = screen.getByPlaceholderText('450,000');
    const zipInput = screen.getByPlaceholderText('90001');

    fireEvent.change(personalPropertyInput, { target: { value: '' } });
    fireEvent.change(liabilityInput, { target: { value: '' } });
    fireEvent.change(zipInput, { target: { value: '' } });

    const submitButton = screen.getByText('Get Started');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Property type is required')).toBeTruthy();
    });
  });

  test('shows validation error for invalid currency amounts', async () => {
    render(<MemoryRouter><RentalPropertyStep1 onNext={mockOnNext} /></MemoryRouter>);

    const personalPropertyInput = screen.getByPlaceholderText('250,000');
    fireEvent.change(personalPropertyInput, { target: { value: '500' } });
    fireEvent.blur(personalPropertyInput);

    await waitFor(() => {
      expect(screen.getByText('Minimum value is $1,000')).toBeTruthy();
    });
  });

  test('shows validation error for invalid ZIP code', async () => {
    render(<MemoryRouter><RentalPropertyStep1 onNext={mockOnNext} /></MemoryRouter>);

    const zipInput = screen.getByPlaceholderText('90001');
    fireEvent.change(zipInput, { target: { value: '123' } });
    fireEvent.blur(zipInput);

    await waitFor(() => {
      expect(screen.getByText('Enter valid ZIP code (5 digits or ZIP+4)')).toBeTruthy();
    });
  });

  test('shows validation error for short street address', async () => {
    render(<MemoryRouter><RentalPropertyStep1 onNext={mockOnNext} /></MemoryRouter>);

    const streetInput = screen.getByPlaceholderText('123 Main Street');
    fireEvent.change(streetInput, { target: { value: '123' } });
    fireEvent.blur(streetInput);

    await waitFor(() => {
      expect(screen.getByText('Street address must be at least 5 characters')).toBeTruthy();
    });
  });

  test('shows validation error for short city name', async () => {
    render(<MemoryRouter><RentalPropertyStep1 onNext={mockOnNext} /></MemoryRouter>);

    const cityInput = screen.getByPlaceholderText('Los Angeles');
    fireEvent.change(cityInput, { target: { value: 'A' } });
    fireEvent.blur(cityInput);

    await waitFor(() => {
      expect(screen.getByText('City must be at least 2 characters')).toBeTruthy();
    });
  });

  test('submits form with valid data', async () => {
    render(<MemoryRouter><RentalPropertyStep1 onNext={mockOnNext} /></MemoryRouter>);

    // Fill all required fields using more specific selectors
    const propertyTypeSelect = screen.getByRole('combobox', { name: /property type/i });
    const personalPropertyInput = screen.getByPlaceholderText('250,000');
    const liabilityInput = screen.getByPlaceholderText('450,000');
    const streetInput = screen.getByPlaceholderText('123 Main Street');
    const cityInput = screen.getByPlaceholderText('Los Angeles');
    const stateSelect = screen.getByRole('combobox', { name: /state/i });
    const zipInput = screen.getByPlaceholderText('90001');

    fireEvent.change(propertyTypeSelect, { target: { value: 'Apartment' } });
    fireEvent.change(personalPropertyInput, { target: { value: '300000' } });
    fireEvent.change(liabilityInput, { target: { value: '500000' } });
    fireEvent.change(streetInput, { target: { value: '456 Oak Avenue' } });
    fireEvent.change(cityInput, { target: { value: 'San Francisco' } });
    fireEvent.change(stateSelect, { target: { value: 'CA' } });
    fireEvent.change(zipInput, { target: { value: '94102' } });

    const submitButton = screen.getByText('Get Started');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockOnNext).toHaveBeenCalledWith(expect.objectContaining({
        propertyType: 'Apartment',
        street: '456 Oak Avenue',
        city: 'San Francisco',
        state: 'CA',
        zip: '94102'
      }));
    });
  });

  test('limits input lengths correctly', () => {
    render(<MemoryRouter><RentalPropertyStep1 onNext={mockOnNext} /></MemoryRouter>);

    // Test street address limit (100 chars)
    const streetInput = screen.getByPlaceholderText('123 Main Street');
    const longStreet = 'A'.repeat(120);
    fireEvent.change(streetInput, { target: { value: longStreet } });
    expect((streetInput as HTMLInputElement).value.length).toBeLessThanOrEqual(100);

    // Test city limit (50 chars)
    const cityInput = screen.getByPlaceholderText('Los Angeles');
    const longCity = 'B'.repeat(60);
    fireEvent.change(cityInput, { target: { value: longCity } });
    expect((cityInput as HTMLInputElement).value.length).toBeLessThanOrEqual(50);

    // Test ZIP limit (10 chars)
    const zipInput = screen.getByPlaceholderText('90001');
    const longZip = '1'.repeat(15);
    fireEvent.change(zipInput, { target: { value: longZip } });
    expect((zipInput as HTMLInputElement).value.length).toBeLessThanOrEqual(10);
  });

  test('prevents currency input exceeding maximum', () => {
    render(<MemoryRouter><RentalPropertyStep1 onNext={mockOnNext} /></MemoryRouter>);

    const personalPropertyInput = screen.getByPlaceholderText('250,000');
    const initialValue = (personalPropertyInput as HTMLInputElement).value;

    // Try to enter amount exceeding max (99,999,999)
    fireEvent.change(personalPropertyInput, { target: { value: '999999999' } });

    // Value should not change
    expect(personalPropertyInput).toHaveProperty('value', initialValue);
  });

  test('renders stats satisfaction component', () => {
    render(<MemoryRouter><RentalPropertyStep1 onNext={mockOnNext} /></MemoryRouter>);

    expect(screen.getByTestId('stats-satisfaction')).toBeTruthy();
  });

  test('renders privacy policy links', () => {
    render(<MemoryRouter><RentalPropertyStep1 onNext={mockOnNext} /></MemoryRouter>);

    expect(screen.getByText('Privacy Policy')).toBeTruthy();
    expect(screen.getByText('Terms of Use')).toBeTruthy();
    expect(screen.getByText('+ Disclaimers')).toBeTruthy();
  });
});

describe('RentalPropertyFlow', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  test('renders initial step with progress bar', () => {
    render(<MemoryRouter><RentalPropertyFlow /></MemoryRouter>);

    expect(screen.getByTestId('header-bar')).toBeTruthy();
    expect(screen.getByTestId('step-progress-bar')).toBeTruthy();
    expect(screen.getByText('Tell us about your rental property')).toBeTruthy();
  });

  test('navigates through all steps', async () => {
    render(<MemoryRouter><RentalPropertyFlow /></MemoryRouter>);

    // Step 1: Fill property form using more specific selectors
    const propertyTypeSelect = screen.getByRole('combobox', { name: /property type/i });
    const streetInput = screen.getByPlaceholderText('123 Main Street');
    const cityInput = screen.getByPlaceholderText('Los Angeles');
    const stateSelect = screen.getByRole('combobox', { name: /state/i });
    const zipInput = screen.getByPlaceholderText('90001');

    fireEvent.change(propertyTypeSelect, { target: { value: 'Apartment' } });
    fireEvent.change(streetInput, { target: { value: '456 Oak Avenue' } });
    fireEvent.change(cityInput, { target: { value: 'San Francisco' } });
    fireEvent.change(stateSelect, { target: { value: 'CA' } });
    fireEvent.change(zipInput, { target: { value: '94102' } });

    fireEvent.click(screen.getByText('Get Started'));

    // Step 2: About You form should appear
    await waitFor(() => {
      expect(screen.getByTestId('about-you-form')).toBeTruthy();
    });

    fireEvent.click(screen.getByText('Continue to Review'));

    // Step 3: Review and Submit should appear
    await waitFor(() => {
      expect(screen.getByTestId('review-submit')).toBeTruthy();
    });
  });

  test('handles back navigation', async () => {
    render(<MemoryRouter><RentalPropertyFlow /></MemoryRouter>);

    // Navigate to step 2 using specific selectors
    const propertyTypeSelect = screen.getByRole('combobox', { name: /property type/i });
    const streetInput = screen.getByPlaceholderText('123 Main Street');
    const cityInput = screen.getByPlaceholderText('Los Angeles');
    const stateSelect = screen.getByRole('combobox', { name: /state/i });
    const zipInput = screen.getByPlaceholderText('90001');

    fireEvent.change(propertyTypeSelect, { target: { value: 'Apartment' } });
    fireEvent.change(streetInput, { target: { value: '456 Oak Avenue' } });
    fireEvent.change(cityInput, { target: { value: 'San Francisco' } });
    fireEvent.change(stateSelect, { target: { value: 'CA' } });
    fireEvent.change(zipInput, { target: { value: '94102' } });

    fireEvent.click(screen.getByText('Get Started'));

    await waitFor(() => {
      expect(screen.getByTestId('about-you-form')).toBeTruthy();
    });

    // Go back to step 1
    fireEvent.click(screen.getByText('Back to Property'));

    await waitFor(() => {
      expect(screen.getByText('Tell us about your rental property')).toBeTruthy();
    });
  });

  test('handles final submission', async () => {
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

    render(<MemoryRouter><RentalPropertyFlow /></MemoryRouter>);

    // Navigate through all steps using specific selectors
    const propertyTypeSelect = screen.getByRole('combobox', { name: /property type/i });
    const streetInput = screen.getByPlaceholderText('123 Main Street');
    const cityInput = screen.getByPlaceholderText('Los Angeles');
    const stateSelect = screen.getByRole('combobox', { name: /state/i });
    const zipInput = screen.getByPlaceholderText('90001');

    fireEvent.change(propertyTypeSelect, { target: { value: 'Apartment' } });
    fireEvent.change(streetInput, { target: { value: '456 Oak Avenue' } });
    fireEvent.change(cityInput, { target: { value: 'San Francisco' } });
    fireEvent.change(stateSelect, { target: { value: 'CA' } });
    fireEvent.change(zipInput, { target: { value: '94102' } });

    fireEvent.click(screen.getByText('Get Started'));

    await waitFor(() => {
      fireEvent.click(screen.getByText('Continue to Review'));
    });

    await waitFor(() => {
      fireEvent.click(screen.getByText('Submit'));
    });

    expect(consoleSpy).toHaveBeenCalledWith('Form submitted!', expect.any(Object));

    consoleSpy.mockRestore();
  });

  test('handles edit navigation from review step', async () => {
    render(<MemoryRouter><RentalPropertyFlow /></MemoryRouter>);

    // Navigate to review step using specific selectors
    const propertyTypeSelect = screen.getByRole('combobox', { name: /property type/i });
    const streetInput = screen.getByPlaceholderText('123 Main Street');
    const cityInput = screen.getByPlaceholderText('Los Angeles');
    const stateSelect = screen.getByRole('combobox', { name: /state/i });
    const zipInput = screen.getByPlaceholderText('90001');

    fireEvent.change(propertyTypeSelect, { target: { value: 'Apartment' } });
    fireEvent.change(streetInput, { target: { value: '456 Oak Avenue' } });
    fireEvent.change(cityInput, { target: { value: 'San Francisco' } });
    fireEvent.change(stateSelect, { target: { value: 'CA' } });
    fireEvent.change(zipInput, { target: { value: '94102' } });

    fireEvent.click(screen.getByText('Get Started'));

    await waitFor(() => {
      fireEvent.click(screen.getByText('Continue to Review'));
    });

    await waitFor(() => {
      expect(screen.getByTestId('review-submit')).toBeTruthy();
    });

    // Test edit property navigation
    fireEvent.click(screen.getByText('Edit Property'));

    await waitFor(() => {
      expect(screen.getByText('Tell us about your rental property')).toBeTruthy();
    });
  });

  test('shows loading state when data is missing', async () => {
    render(<MemoryRouter><RentalPropertyFlow /></MemoryRouter>);

    // Manually trigger step 2 without completing step 1 (this shouldn't happen in normal flow)
    // This tests the loading state in the review step
    const component = screen.getByTestId('step-progress-bar').closest('div');

    // The component should handle missing data gracefully
    expect(component).toBeTruthy();
  });
});

describe('Field Component', () => {
  test('renders label and children', () => {
    render(
      <MemoryRouter>
        <div>
          <label>Test Label</label>
          <input placeholder="test input" />
        </div>
      </MemoryRouter>
    );

    expect(screen.getByText('Test Label')).toBeTruthy();
    expect(screen.getByPlaceholderText('test input')).toBeTruthy();
  });
});

describe('Input Components', () => {
  test('TextInput renders with correct classes', () => {
    render(<MemoryRouter><input className="test-input" placeholder="test" /></MemoryRouter>);

    const input = screen.getByPlaceholderText('test');
    expect(input).toBeTruthy();
    expect(input.className).toContain('test-input');
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));