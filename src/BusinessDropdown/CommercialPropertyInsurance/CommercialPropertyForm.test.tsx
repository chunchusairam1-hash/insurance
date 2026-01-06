import React from 'react';

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import CommercialPropertyForm from './CommercialPropertyForm';
import { MemoryRouter } from 'react-router-dom';

jest.mock('../../components/HeadersBar', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "header-bar" }, "HeaderBar")
}));

jest.mock('../../components/StepProgressBar', () => ({
  CommercialPropertyStepProgressBar: ({ step }: { step: number }) => require('react').createElement('div', { "data-testid": "progress-bar" }, `Step ${step}`)
}));

jest.mock('../../components/StatsSatisfaction', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "stats-satisfaction" }, "StatsSatisfaction")
}));

jest.mock('./PropertyInformationForm', () => ({
  __esModule: true,
  default: ({ onBack, onContinue }: { onBack: () => void; onContinue: (data: Record<string, unknown>) => void }) => (
    require('react').createElement('div', { "data-testid": "property-form" }, [
      require('react').createElement('button', { key: 'back', onClick: onBack }, "Back"),
      require('react').createElement('button', { key: 'continue', onClick: () => onContinue({ propertyType: 'Office' }) }, "Continue")
    ])
  )
}));

jest.mock('./RiskAssessment', () => ({
  __esModule: true,
  default: ({ onBack, onContinue }: { onBack: () => void; onContinue: (data: Record<string, unknown>) => void }) => (
    require('react').createElement('div', { "data-testid": "risk-assessment" }, [
      require('react').createElement('button', { key: 'back', onClick: onBack }, "Back"),
      require('react').createElement('button', { key: 'continue', onClick: () => onContinue({ interruption: 'Yes' }) }, "Continue")
    ])
  )
}));

jest.mock('./CoverageOption', () => ({
  __esModule: true,
  default: ({ onBack, onContinue }: { onBack: () => void; onContinue: (data: Record<string, unknown>) => void }) => (
    require('react').createElement('div', { "data-testid": "coverage-options" }, [
      require('react').createElement('button', { key: 'back', onClick: onBack }, "Back"),
      require('react').createElement('button', { key: 'continue', onClick: () => onContinue({ hasExisting: 'No' }) }, "Continue")
    ])
  )
}));

jest.mock('./SummaryCard', () => ({
  __esModule: true,
  default: ({ onBack }: { onBack: () => void }) => (
    require('react').createElement('div', { "data-testid": "consent-review" }, [
      require('react').createElement('button', { key: 'back', onClick: onBack }, "Back")
    ])
  )
}));

describe('CommercialPropertyForm', () => {
  it('renders initial form at step 0', () => {
    render(<MemoryRouter><CommercialPropertyForm /></MemoryRouter>);
    expect(screen.getByText(/Who needs/)).toBeInTheDocument();
    expect(screen.getByText(/Commercial Property Insurance/)).toBeInTheDocument();
    expect(screen.getByText('Business Name')).toBeInTheDocument();
  });

  it('shows validation errors for empty required fields', () => {
    render(<MemoryRouter><CommercialPropertyForm /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));

    expect(screen.getByText('Business name is required')).toBeInTheDocument();
    expect(screen.getByText('Contact name is required')).toBeInTheDocument();
    expect(screen.getByText('Contact email is required')).toBeInTheDocument();
  });

  it('validates business name length', () => {
    render(<MemoryRouter><CommercialPropertyForm /></MemoryRouter>);
    const inputs = screen.getAllByPlaceholderText('');
    fireEvent.change(inputs[0], { target: { value: 'A' } });
    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));

    expect(screen.getByText('Business name must be at least 2 characters')).toBeInTheDocument();
  });

  it('validates email format', () => {
    render(<MemoryRouter><CommercialPropertyForm /></MemoryRouter>);
    const inputs = screen.getAllByPlaceholderText('');
    fireEvent.change(inputs[2], { target: { value: 'invalid' } });
    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));

    expect(screen.getByText('Please enter a valid email')).toBeInTheDocument();
  });

  it('formats phone number correctly', () => {
    render(<MemoryRouter><CommercialPropertyForm /></MemoryRouter>);
    const phoneInput = screen.getByPlaceholderText('(555) 123-4567');

    fireEvent.change(phoneInput, { target: { value: '2234567890' } });
    expect(phoneInput).toHaveValue('(223) 456-7890');
  });

  it('formats currency with commas', () => {
    render(<MemoryRouter><CommercialPropertyForm /></MemoryRouter>);
    const revenueInput = screen.getByPlaceholderText('250,000');

    fireEvent.change(revenueInput, { target: { value: '1000000' } });
    expect(revenueInput).toHaveValue('1,000,000');
  });

  it('validates ZIP code format', () => {
    render(<MemoryRouter><CommercialPropertyForm /></MemoryRouter>);
    const zipInput = screen.getByPlaceholderText('ZIP Code');
    fireEvent.change(zipInput, { target: { value: '123' } });
    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));

    expect(screen.getByText('Please enter a valid ZIP code (12345 or 12345-6789)')).toBeInTheDocument();
  });

  it('validates years in business range', () => {
    render(<MemoryRouter><CommercialPropertyForm /></MemoryRouter>);
    const yearsInput = screen.getByPlaceholderText('Enter Years');
    fireEvent.change(yearsInput, { target: { value: '250' } });
    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));

    expect(screen.getByText('Please enter a valid number of years (0-200)')).toBeInTheDocument();
  });

  it('clears error when user types', () => {
    render(<MemoryRouter><CommercialPropertyForm /></MemoryRouter>);
    const inputs = screen.getAllByPlaceholderText('');
    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));

    expect(screen.getByText('Business name is required')).toBeInTheDocument();
    fireEvent.change(inputs[0], { target: { value: 'Test Business' } });
    expect(screen.queryByText('Business name is required')).not.toBeInTheDocument();
  });

  it('navigates to step 1 on valid submission', async () => {
    render(<MemoryRouter><CommercialPropertyForm /></MemoryRouter>);

    const inputs = screen.getAllByPlaceholderText('');
    fireEvent.change(inputs[0], { target: { value: 'Test Business' } });
    fireEvent.change(inputs[1], { target: { value: 'John Doe' } });
    fireEvent.change(inputs[2], { target: { value: 'john@test.com' } });
    fireEvent.change(screen.getByPlaceholderText('(555) 123-4567'), { target: { value: '2234567890' } });
    fireEvent.change(screen.getByPlaceholderText('Street Address'), { target: { value: '123 Main St' } });
    fireEvent.change(screen.getByPlaceholderText('City'), { target: { value: 'Boston' } });
    fireEvent.change(screen.getByDisplayValue('Select State'), { target: { value: 'MA' } });
    fireEvent.change(screen.getByPlaceholderText('ZIP Code'), { target: { value: '02101' } });
    fireEvent.change(screen.getAllByDisplayValue('Select Business Type')[0], { target: { value: 'Retail' } });
    fireEvent.change(screen.getByPlaceholderText('Enter Years'), { target: { value: '5' } });
    fireEvent.change(screen.getByPlaceholderText('250,000'), { target: { value: '100000' } });
    fireEvent.change(screen.getByDisplayValue('Select Employees'), { target: { value: '1-9 Employees' } });
    fireEvent.change(screen.getByDisplayValue('Business Locations'), { target: { value: '1' } });

    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));

    await waitFor(() => {
      expect(screen.getByTestId('property-form')).toBeInTheDocument();
    });
  });

  it('navigates back from step 1 to step 0', async () => {
    render(<MemoryRouter><CommercialPropertyForm /></MemoryRouter>);

    const inputs = screen.getAllByPlaceholderText('');
    fireEvent.change(inputs[0], { target: { value: 'Test Business' } });
    fireEvent.change(inputs[1], { target: { value: 'John Doe' } });
    fireEvent.change(inputs[2], { target: { value: 'john@test.com' } });
    fireEvent.change(screen.getByPlaceholderText('(555) 123-4567'), { target: { value: '2234567890' } });
    fireEvent.change(screen.getByPlaceholderText('Street Address'), { target: { value: '123 Main St' } });
    fireEvent.change(screen.getByPlaceholderText('City'), { target: { value: 'Boston' } });
    fireEvent.change(screen.getByDisplayValue('Select State'), { target: { value: 'MA' } });
    fireEvent.change(screen.getByPlaceholderText('ZIP Code'), { target: { value: '02101' } });
    fireEvent.change(screen.getAllByDisplayValue('Select Business Type')[0], { target: { value: 'Retail' } });
    fireEvent.change(screen.getByPlaceholderText('Enter Years'), { target: { value: '5' } });
    fireEvent.change(screen.getByPlaceholderText('250,000'), { target: { value: '100000' } });
    fireEvent.change(screen.getByDisplayValue('Select Employees'), { target: { value: '1-9 Employees' } });
    fireEvent.change(screen.getByDisplayValue('Business Locations'), { target: { value: '1' } });

    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));

    await waitFor(() => {
      expect(screen.getByTestId('property-form')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Back'));

    await waitFor(() => {
      expect(screen.getByText('Business Name')).toBeInTheDocument();
    });
  });

  it('navigates through all steps', async () => {
    render(<MemoryRouter><CommercialPropertyForm /></MemoryRouter>);

    const inputs = screen.getAllByPlaceholderText('');
    fireEvent.change(inputs[0], { target: { value: 'Test Business' } });
    fireEvent.change(inputs[1], { target: { value: 'John Doe' } });
    fireEvent.change(inputs[2], { target: { value: 'john@test.com' } });
    fireEvent.change(screen.getByPlaceholderText('(555) 123-4567'), { target: { value: '2234567890' } });
    fireEvent.change(screen.getByPlaceholderText('Street Address'), { target: { value: '123 Main St' } });
    fireEvent.change(screen.getByPlaceholderText('City'), { target: { value: 'Boston' } });
    fireEvent.change(screen.getByDisplayValue('Select State'), { target: { value: 'MA' } });
    fireEvent.change(screen.getByPlaceholderText('ZIP Code'), { target: { value: '02101' } });
    fireEvent.change(screen.getAllByDisplayValue('Select Business Type')[0], { target: { value: 'Retail' } });
    fireEvent.change(screen.getByPlaceholderText('Enter Years'), { target: { value: '5' } });
    fireEvent.change(screen.getByPlaceholderText('250,000'), { target: { value: '100000' } });
    fireEvent.change(screen.getByDisplayValue('Select Employees'), { target: { value: '1-9 Employees' } });
    fireEvent.change(screen.getByDisplayValue('Business Locations'), { target: { value: '1' } });
    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));

    await waitFor(() => expect(screen.getByTestId('property-form')).toBeInTheDocument());
    fireEvent.click(screen.getByText('Continue'));

    await waitFor(() => expect(screen.getByTestId('risk-assessment')).toBeInTheDocument());
    fireEvent.click(screen.getByText('Continue'));

    await waitFor(() => expect(screen.getByTestId('coverage-options')).toBeInTheDocument());
    fireEvent.click(screen.getByText('Continue'));

    await waitFor(() => expect(screen.getByTestId('consent-review')).toBeInTheDocument());
  });

  it('shows StatsSatisfaction only on step 0', async () => {
    render(<MemoryRouter><CommercialPropertyForm /></MemoryRouter>);
    expect(screen.getByTestId('stats-satisfaction')).toBeInTheDocument();

    const inputs = screen.getAllByPlaceholderText('');
    fireEvent.change(inputs[0], { target: { value: 'Test Business' } });
    fireEvent.change(inputs[1], { target: { value: 'John Doe' } });
    fireEvent.change(inputs[2], { target: { value: 'john@test.com' } });
    fireEvent.change(screen.getByPlaceholderText('(555) 123-4567'), { target: { value: '2234567890' } });
    fireEvent.change(screen.getByPlaceholderText('Street Address'), { target: { value: '123 Main St' } });
    fireEvent.change(screen.getByPlaceholderText('City'), { target: { value: 'Boston' } });
    fireEvent.change(screen.getByDisplayValue('Select State'), { target: { value: 'MA' } });
    fireEvent.change(screen.getByPlaceholderText('ZIP Code'), { target: { value: '02101' } });
    fireEvent.change(screen.getAllByDisplayValue('Select Business Type')[0], { target: { value: 'Retail' } });
    fireEvent.change(screen.getByPlaceholderText('Enter Years'), { target: { value: '5' } });
    fireEvent.change(screen.getByPlaceholderText('250,000'), { target: { value: '100000' } });
    fireEvent.change(screen.getByDisplayValue('Select Employees'), { target: { value: '1-9 Employees' } });
    fireEvent.change(screen.getByDisplayValue('Business Locations'), { target: { value: '1' } });
    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));

    await waitFor(() => {
      expect(screen.queryByTestId('stats-satisfaction')).not.toBeInTheDocument();
    });
  });

  it('validates contact name contains only letters', () => {
    render(<MemoryRouter><CommercialPropertyForm /></MemoryRouter>);
    const inputs = screen.getAllByPlaceholderText('');
    fireEvent.change(inputs[1], { target: { value: 'John123' } });
    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));

    expect(screen.getByText('Contact name should only contain letters and spaces')).toBeInTheDocument();
  });

  it('validates city contains only letters', () => {
    render(<MemoryRouter><CommercialPropertyForm /></MemoryRouter>);
    const cityInput = screen.getByPlaceholderText('City');
    fireEvent.change(cityInput, { target: { value: 'Boston123' } });
    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));

    expect(screen.getByText('City should only contain letters, spaces, hyphens and apostrophes')).toBeInTheDocument();
  });

  it('allows only digits in years field', () => {
    render(<MemoryRouter><CommercialPropertyForm /></MemoryRouter>);
    const yearsInput = screen.getByPlaceholderText('Enter Years');

    fireEvent.change(yearsInput, { target: { value: 'abc123' } });
    expect(yearsInput).toHaveValue('123');
  });

  it('renders all state options', () => {
    render(<MemoryRouter><CommercialPropertyForm /></MemoryRouter>);
    const stateSelect = screen.getByDisplayValue('Select State');

    fireEvent.change(stateSelect, { target: { value: 'CA' } });
    expect(stateSelect).toHaveValue('CA');
  });
});
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
