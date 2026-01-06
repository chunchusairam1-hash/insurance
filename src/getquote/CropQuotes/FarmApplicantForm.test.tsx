import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import '@testing-library/jest-dom';
import FarmApplicantForm from './FarmApplicantForm';

// Mock the navigate function
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

// Mock the imported components
jest.mock('../../components/HeadersBar', () => {
  return function MockHeaderBar() {
    return require('react').createElement('div', { "data-testid": "headers-bar" }, 'Headers Bar');
  };
});

jest.mock('../../components/StepProgressBar', () => ({
  CropStepProgressBar: () => require('react').createElement('div', { "data-testid": "step-progress-bar" }, 'Progress Bar'),
}));

jest.mock('../../components/StatsSatisfaction', () => {
  return function MockStatsSatisfaction() {
    return require('react').createElement('div', { "data-testid": "stats-satisfaction" }, 'Stats Satisfaction');
  };
});

const renderForm = (props = {}) => {
  return render(
    <MemoryRouter initialEntries={['/farm-info']}>
      <Routes>
        <Route path="/farm-info" element={<FarmApplicantForm {...props} />} />
        <Route path="/crops-coverage" element={<div data-testid="crops-livestock-coverage">Crops Coverage</div>} />
      </Routes>
    </MemoryRouter>
  );
};

describe('FarmApplicantForm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders initial form with all required fields', () => {
    renderForm();

    expect(screen.getByText(/Tell us about your Farm/i)).toBeInTheDocument();
    expect(screen.getByText('Applicant Details')).toBeInTheDocument();
    expect(screen.getByText('Farm Details')).toBeInTheDocument();

    // Check for form fields
    expect(screen.getByPlaceholderText('John Doe')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('john.doe@example.com')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('(XXX) XXX-XXXX')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Green Acres Farmstead')).toBeInTheDocument();
  });

  test('renders farm type tiles', () => {
    renderForm();

    expect(screen.getByText('Crop')).toBeInTheDocument();
    expect(screen.getByText('Livestock')).toBeInTheDocument();
    expect(screen.getByText('Dairy')).toBeInTheDocument();
    expect(screen.getByText('Speciality')).toBeInTheDocument();
    expect(screen.getByText('Aquaculture')).toBeInTheDocument();
    expect(screen.getByText('Mixed')).toBeInTheDocument();
  });

  test('allows user to input text in form fields', () => {
    renderForm();

    const nameInput = screen.getByPlaceholderText('John Doe') as HTMLInputElement;
    fireEvent.change(nameInput, { target: { value: 'Test Farmer' } });
    expect(nameInput.value).toBe('Test Farmer');

    const emailInput = screen.getByPlaceholderText('john.doe@example.com') as HTMLInputElement;
    fireEvent.change(emailInput, { target: { value: 'test@farm.com' } });
    expect(emailInput.value).toBe('test@farm.com');
  });

  test('toggles farm type selection', () => {
    renderForm();

    const cropTile = screen.getByText('Crop').closest('button');
    const checkbox = cropTile?.querySelector('input[type="checkbox"]') as HTMLInputElement;

    expect(checkbox.checked).toBe(false);

    fireEvent.click(cropTile!);
    expect(checkbox.checked).toBe(true);

    fireEvent.click(cropTile!);
    expect(checkbox.checked).toBe(false);
  });

  test('shows validation errors when submitting empty form', async () => {
    renderForm();

    const submitButton = screen.getByText('Continue');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Full name is required')).toBeInTheDocument();
      expect(screen.getByText('Email is required')).toBeInTheDocument();
      expect(screen.getByText('Phone number is required')).toBeInTheDocument();
    });
  });

  test('validates email format', async () => {
    const { container } = renderForm();
    const form = container.querySelector('form')!;

    const emailInput = screen.getByPlaceholderText('john.doe@example.com');
    fireEvent.change(emailInput, { target: { value: 'invalid-email' } });

    fireEvent.submit(form);

    await waitFor(() => {
      expect(screen.getByText('Please enter a valid email address')).toBeInTheDocument();
    });
  });

  test('validates phone number format', async () => {
    renderForm();

    const phoneInput = screen.getByPlaceholderText('(XXX) XXX-XXXX');
    fireEvent.change(phoneInput, { target: { value: '123' } });

    const submitButton = screen.getByText('Continue');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Phone number must be at least 10 digits')).toBeInTheDocument();
    });
  });

  test('formats phone number input correctly', () => {
    renderForm();

    const phoneInput = screen.getByPlaceholderText('(XXX) XXX-XXXX') as HTMLInputElement;
    fireEvent.change(phoneInput, { target: { value: '5551234567' } });

    expect(phoneInput.value).toBe('(555) 123-4567');
  });

  test('validates acres input to only accept numbers', () => {
    renderForm();

    const acresInput = screen.getByPlaceholderText('100') as HTMLInputElement;
    fireEvent.change(acresInput, { target: { value: 'abc123' } });

    expect(acresInput.value).toBe('123');
  });

  test('validates ZIP code format', async () => {
    renderForm();

    const zipInput = screen.getByPlaceholderText('12345');
    fireEvent.change(zipInput, { target: { value: '123' } });

    const submitButton = screen.getByText('Continue');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Enter a valid ZIP code (5 digits or ZIP+4)')).toBeInTheDocument();
    });
  });

  test('requires at least one farm type selection', async () => {
    renderForm();

    // Fill required fields but don't select farm type
    fireEvent.change(screen.getByPlaceholderText('John Doe'), { target: { value: 'Test Farmer' } });
    fireEvent.change(screen.getByPlaceholderText('john.doe@example.com'), { target: { value: 'test@farm.com' } });
    fireEvent.change(screen.getByPlaceholderText('(XXX) XXX-XXXX'), { target: { value: '1234567890' } });

    const submitButton = screen.getByText('Continue');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Please select at least one farm type')).toBeInTheDocument();
    });
  });

  test('proceeds to next step with valid form data', async () => {
    renderForm();

    // Fill all required fields
    fireEvent.change(screen.getByPlaceholderText('John Doe'), { target: { value: 'Test Farmer' } });
    fireEvent.change(screen.getByPlaceholderText('john.doe@example.com'), { target: { value: 'test@farm.com' } });
    fireEvent.change(screen.getByPlaceholderText('(XXX) XXX-XXXX'), { target: { value: '5551234567' } });
    fireEvent.change(screen.getByPlaceholderText('Green Acres Farmstead'), { target: { value: 'Test Farm' } });
    fireEvent.change(screen.getByPlaceholderText('100'), { target: { value: '50' } });

    // Select state and county
    const stateSelect = screen.getByDisplayValue('Select State');
    fireEvent.change(stateSelect, { target: { value: 'CA' } });

    const countySelect = screen.getByDisplayValue('County');
    fireEvent.change(countySelect, { target: { value: 'Adams' } });

    // Enter ZIP code
    fireEvent.change(screen.getByPlaceholderText('12345'), { target: { value: '12345' } });

    // Select farm type
    const cropTile = screen.getByText('Crop').closest('button');
    fireEvent.click(cropTile!);

    // Select revenue
    const revenueSelect = screen.getByDisplayValue('Select');
    fireEvent.change(revenueSelect, { target: { value: '$50,000 to $100,000' } });

    const submitButton = screen.getByText('Continue');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Crops & Livestock Coverage')).toBeInTheDocument();
    });
  });

  test('renders with default values when provided', () => {
    const defaultValues = {
      fullName: 'Default Farmer',
      email: 'default@farm.com',
      farmName: 'Default Farm'
    };

    renderForm({ defaultValues });

    expect(screen.getByDisplayValue('Default Farmer')).toBeInTheDocument();
    expect(screen.getByDisplayValue('default@farm.com')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Default Farm')).toBeInTheDocument();
  });

  test('renders privacy policy and terms links', () => {
    renderForm();

    expect(screen.getByText('Privacy Policy')).toBeInTheDocument();
    expect(screen.getByText('Terms of Use')).toBeInTheDocument();
  });
});