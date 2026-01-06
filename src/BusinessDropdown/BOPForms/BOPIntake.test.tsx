import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import BopIntake from './BOPIntake';
import { MemoryRouter } from 'react-router-dom';

// Mock child components
jest.mock('../../components/HeadersBar', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "header-bar" }, "HeaderBar")
}));

jest.mock('../../components/StepProgressBar', () => ({
  BopStepProgressBar: ({ step }: { step: number }) => require('react').createElement('div', { "data-testid": "progress-bar" }, `Step ${step}`)
}));

jest.mock('../../components/StatsSatisfaction', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "stats-satisfaction" }, "StatsSatisfaction")
}));

jest.mock('./PropertyDetails', () => ({
  __esModule: true,
  default: ({ onBack, onContinue }: { onBack: () => void; onContinue: (data: Record<string, unknown>) => void }) => (
    require('react').createElement('div', { "data-testid": "property-details" }, [
      require('react').createElement('button', { key: 'back', onClick: onBack }, "Back"),
      require('react').createElement('button', { key: 'continue', onClick: () => onContinue({ buildingOwnership: 'Owned' }) }, "Continue")
    ])
  )
}));

jest.mock('./CoverageOptions', () => ({
  __esModule: true,
  default: ({ onBack, onContinue }: { onBack: () => void; onContinue: (data: Record<string, unknown>) => void }) => (
    require('react').createElement('div', { "data-testid": "coverage-options" }, [
      require('react').createElement('button', { key: 'back', onClick: onBack }, "Back"),
      require('react').createElement('button', { key: 'continue', onClick: () => onContinue({ additionalCoverageOptions: [] }) }, "Continue")
    ])
  )
}));

jest.mock('./AdditionalInformation', () => ({
  __esModule: true,
  default: ({ onBack, onContinue }: { onBack: () => void; onContinue: (data: Record<string, unknown>) => void }) => (
    require('react').createElement('div', { "data-testid": "additional-information" }, [
      require('react').createElement('button', { key: 'back', onClick: onBack }, "Back"),
      require('react').createElement('button', { key: 'continue', onClick: () => onContinue({ coverageStartDate: '2024-01-01' }) }, "Continue")
    ])
  )
}));

jest.mock('./ConsentAndSubmit', () => ({
  __esModule: true,
  default: ({ onBack }: { onBack: () => void }) => (
    require('react').createElement('div', { "data-testid": "consent-submit" }, [
      require('react').createElement('button', { key: 'back', onClick: onBack }, "Back")
    ])
  )
}));

describe('BopIntake', () => {
  // Test 1: Initial render
  test('renders initial form at step 0', () => {
    render(<MemoryRouter><BopIntake /></MemoryRouter>);
    expect(screen.getByText(/Who needs/)).toBeInTheDocument();
    expect(screen.getByText(/Business Owner's Policy/)).toBeInTheDocument();
    expect(screen.getByText('Business Name')).toBeInTheDocument();
  });

  // Test 2: Form validation - empty fields
  test('shows validation errors for empty required fields', () => {
    render(<MemoryRouter><BopIntake /></MemoryRouter>);
    const submitButton = screen.getByRole('button', { name: /Get Started/i });

    fireEvent.click(submitButton);

    expect(screen.getByText('Business name is required')).toBeInTheDocument();
    expect(screen.getByText('Contact name is required')).toBeInTheDocument();
    expect(screen.getByText('Email is required')).toBeInTheDocument();
  });

  // Test 3: Business name validation
  test('validates business name length', () => {
    render(<MemoryRouter><BopIntake /></MemoryRouter>);
    const inputs = screen.getAllByPlaceholderText('');
    const businessNameInput = inputs[0]; // First input is business name
    const submitButton = screen.getByRole('button', { name: /Get Started/i });

    fireEvent.change(businessNameInput, { target: { value: 'A' } });
    fireEvent.click(submitButton);

    expect(screen.getByText('Business name must be at least 2 characters')).toBeInTheDocument();
  });

  // Test 4: Email validation
  test('validates email format', () => {
    render(<MemoryRouter><BopIntake /></MemoryRouter>);
    const inputs = screen.getAllByPlaceholderText('');
    const emailInput = inputs[2]; // Third input with empty placeholder is email
    const submitButton = screen.getByRole('button', { name: /Get Started/i });

    fireEvent.change(emailInput, { target: { value: 'invalid-email' } });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please enter a valid email address')).toBeInTheDocument();
  });

  // Test 5: Phone formatting
  test('formats phone number correctly', () => {
    render(<MemoryRouter><BopIntake /></MemoryRouter>);
    const phoneInput = screen.getByPlaceholderText('(XXX) XXX-XXXX');

    fireEvent.change(phoneInput, { target: { value: '1234567890' } });

    expect(phoneInput).toHaveValue('(123) 456-7890');
  });

  // Test 6: EIN formatting
  test('formats EIN correctly', () => {
    render(<MemoryRouter><BopIntake /></MemoryRouter>);
    const einInput = screen.getByPlaceholderText('XX-XXXXXXX');

    fireEvent.change(einInput, { target: { value: '123456789' } });

    expect(einInput).toHaveValue('12-3456789');
  });

  // Test 7: Revenue formatting
  test('formats annual revenue with commas', () => {
    render(<MemoryRouter><BopIntake /></MemoryRouter>);
    const revenueInput = screen.getByPlaceholderText('250,000');

    fireEvent.change(revenueInput, { target: { value: '1000000' } });

    expect(revenueInput).toHaveValue('1,000,000');
  });

  // Test 8: ZIP code validation
  test('validates ZIP code format', () => {
    render(<MemoryRouter><BopIntake /></MemoryRouter>);
    const zipInput = screen.getByPlaceholderText('Zip Code');
    const submitButton = screen.getByRole('button', { name: /Get Started/i });

    fireEvent.change(zipInput, { target: { value: '123' } });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please enter a valid ZIP code (12345 or 12345-6789)')).toBeInTheDocument();
  });

  // Test 9: Years in business validation
  test('validates years in business range', () => {
    render(<MemoryRouter><BopIntake /></MemoryRouter>);
    const yearsInput = screen.getByPlaceholderText('Enter Years');
    const submitButton = screen.getByRole('button', { name: /Get Started/i });

    fireEvent.change(yearsInput, { target: { value: '250' } });
    fireEvent.click(submitButton);

    expect(screen.getByText('Years in business cannot exceed 200')).toBeInTheDocument();
  });

  // Test 10: Error clears on input
  test('clears error when user starts typing', () => {
    render(<MemoryRouter><BopIntake /></MemoryRouter>);
    const inputs = screen.getAllByPlaceholderText('');
    const businessNameInput = inputs[0];
    const submitButton = screen.getByRole('button', { name: /Get Started/i });

    fireEvent.click(submitButton);
    expect(screen.getByText('Business name is required')).toBeInTheDocument();

    fireEvent.change(businessNameInput, { target: { value: 'Test Business' } });
    expect(screen.queryByText('Business name is required')).not.toBeInTheDocument();
  });

  // Test 11: Successful form submission navigates to step 1
  test('navigates to step 1 on valid form submission', async () => {
    render(<MemoryRouter><BopIntake /></MemoryRouter>);

    const inputs = screen.getAllByPlaceholderText('');
    // Fill all required fields
    fireEvent.change(inputs[0], { target: { value: 'Test Business' } }); // Business Name
    fireEvent.change(inputs[1], { target: { value: 'John Doe' } }); // Contact Name
    fireEvent.change(inputs[2], { target: { value: 'john@test.com' } }); // Email
    fireEvent.change(screen.getByPlaceholderText('(XXX) XXX-XXXX'), { target: { value: '1234567890' } });
    fireEvent.change(screen.getByPlaceholderText('Street Address'), { target: { value: '123 Main St' } });
    fireEvent.change(screen.getByPlaceholderText('City'), { target: { value: 'New York' } });
    fireEvent.change(screen.getByDisplayValue('Select State'), { target: { value: 'NY' } });
    fireEvent.change(screen.getByPlaceholderText('Zip Code'), { target: { value: '10001' } });
    fireEvent.change(screen.getAllByDisplayValue('Select Business Type')[0], { target: { value: 'Retail' } });
    fireEvent.change(screen.getByPlaceholderText('XX-XXXXXXX'), { target: { value: '123456789' } });
    fireEvent.change(screen.getByPlaceholderText('Enter Years'), { target: { value: '5' } });
    fireEvent.change(screen.getByDisplayValue('Select Employes'), { target: { value: '1-9 Employees' } });
    fireEvent.change(screen.getByPlaceholderText('250,000'), { target: { value: '100000' } });

    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));

    await waitFor(() => {
      expect(screen.getByTestId('property-details')).toBeInTheDocument();
    });
  });

  // Test 12: Step navigation - back from step 1
  test('navigates back from step 1 to step 0', async () => {
    render(<MemoryRouter><BopIntake /></MemoryRouter>);

    const inputs = screen.getAllByPlaceholderText('');
    // Fill and submit form
    fireEvent.change(inputs[0], { target: { value: 'Test Business' } });
    fireEvent.change(inputs[1], { target: { value: 'John Doe' } });
    fireEvent.change(inputs[2], { target: { value: 'john@test.com' } });
    fireEvent.change(screen.getByPlaceholderText('(XXX) XXX-XXXX'), { target: { value: '1234567890' } });
    fireEvent.change(screen.getByPlaceholderText('Street Address'), { target: { value: '123 Main St' } });
    fireEvent.change(screen.getByPlaceholderText('City'), { target: { value: 'New York' } });
    fireEvent.change(screen.getByDisplayValue('Select State'), { target: { value: 'NY' } });
    fireEvent.change(screen.getByPlaceholderText('Zip Code'), { target: { value: '10001' } });
    fireEvent.change(screen.getAllByDisplayValue('Select Business Type')[0], { target: { value: 'Retail' } });
    fireEvent.change(screen.getByPlaceholderText('XX-XXXXXXX'), { target: { value: '123456789' } });
    fireEvent.change(screen.getByPlaceholderText('Enter Years'), { target: { value: '5' } });
    fireEvent.change(screen.getByDisplayValue('Select Employes'), { target: { value: '1-9 Employees' } });
    fireEvent.change(screen.getByPlaceholderText('250,000'), { target: { value: '100000' } });

    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));

    await waitFor(() => {
      expect(screen.getByTestId('property-details')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Back'));

    await waitFor(() => {
      expect(screen.getByText('Business Name')).toBeInTheDocument();
    });
  });

  // Test 13: Multi-step navigation forward
  test('navigates through all steps forward', async () => {
    render(<MemoryRouter><BopIntake /></MemoryRouter>);

    const inputs = screen.getAllByPlaceholderText('');
    // Complete step 0
    fireEvent.change(inputs[0], { target: { value: 'Test Business' } });
    fireEvent.change(inputs[1], { target: { value: 'John Doe' } });
    fireEvent.change(inputs[2], { target: { value: 'john@test.com' } });
    fireEvent.change(screen.getByPlaceholderText('(XXX) XXX-XXXX'), { target: { value: '1234567890' } });
    fireEvent.change(screen.getByPlaceholderText('Street Address'), { target: { value: '123 Main St' } });
    fireEvent.change(screen.getByPlaceholderText('City'), { target: { value: 'New York' } });
    fireEvent.change(screen.getByDisplayValue('Select State'), { target: { value: 'NY' } });
    fireEvent.change(screen.getByPlaceholderText('Zip Code'), { target: { value: '10001' } });
    fireEvent.change(screen.getAllByDisplayValue('Select Business Type')[0], { target: { value: 'Retail' } });
    fireEvent.change(screen.getByPlaceholderText('XX-XXXXXXX'), { target: { value: '123456789' } });
    fireEvent.change(screen.getByPlaceholderText('Enter Years'), { target: { value: '5' } });
    fireEvent.change(screen.getByDisplayValue('Select Employes'), { target: { value: '1-9 Employees' } });
    fireEvent.change(screen.getByPlaceholderText('250,000'), { target: { value: '100000' } });
    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));

    // Step 1
    await waitFor(() => expect(screen.getByTestId('property-details')).toBeInTheDocument());
    fireEvent.click(screen.getByText('Continue'));

    // Step 2
    await waitFor(() => expect(screen.getByTestId('coverage-options')).toBeInTheDocument());
    fireEvent.click(screen.getByText('Continue'));

    // Step 3
    await waitFor(() => expect(screen.getByTestId('additional-information')).toBeInTheDocument());
    fireEvent.click(screen.getByText('Continue'));

    // Step 4
    await waitFor(() => expect(screen.getByTestId('consent-submit')).toBeInTheDocument());
  });

  // Test 14: State dropdown options
  test('renders all state options', () => {
    render(<MemoryRouter><BopIntake /></MemoryRouter>);
    const stateSelect = screen.getByDisplayValue('Select State');

    expect(stateSelect).toBeInTheDocument();
    fireEvent.change(stateSelect, { target: { value: 'CA' } });
    expect(stateSelect).toHaveValue('CA');
  });

  // Test 15: StatsSatisfaction renders only on step 0
  test('shows StatsSatisfaction component only on step 0', async () => {
    render(<MemoryRouter><BopIntake /></MemoryRouter>);

    expect(screen.getByTestId('stats-satisfaction')).toBeInTheDocument();

    const inputs = screen.getAllByPlaceholderText('');
    // Navigate to step 1
    fireEvent.change(inputs[0], { target: { value: 'Test Business' } });
    fireEvent.change(inputs[1], { target: { value: 'John Doe' } });
    fireEvent.change(inputs[2], { target: { value: 'john@test.com' } });
    fireEvent.change(screen.getByPlaceholderText('(XXX) XXX-XXXX'), { target: { value: '1234567890' } });
    fireEvent.change(screen.getByPlaceholderText('Street Address'), { target: { value: '123 Main St' } });
    fireEvent.change(screen.getByPlaceholderText('City'), { target: { value: 'New York' } });
    fireEvent.change(screen.getByDisplayValue('Select State'), { target: { value: 'NY' } });
    fireEvent.change(screen.getByPlaceholderText('Zip Code'), { target: { value: '10001' } });
    fireEvent.change(screen.getAllByDisplayValue('Select Business Type')[0], { target: { value: 'Retail' } });
    fireEvent.change(screen.getByPlaceholderText('XX-XXXXXXX'), { target: { value: '123456789' } });
    fireEvent.change(screen.getByPlaceholderText('Enter Years'), { target: { value: '5' } });
    fireEvent.change(screen.getByDisplayValue('Select Employes'), { target: { value: '1-9 Employees' } });
    fireEvent.change(screen.getByPlaceholderText('250,000'), { target: { value: '100000' } });
    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));

    await waitFor(() => {
      expect(screen.queryByTestId('stats-satisfaction')).not.toBeInTheDocument();
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
