import React from 'react';

import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import CoveragePreferencesCard from './CoverageOption';
import { MemoryRouter } from 'react-router-dom';

describe('CoveragePreferencesCard', () => {
  const mockOnBack = jest.fn();
  const mockOnContinue = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  it('renders form with all elements', () => {
    render(<MemoryRouter><CoveragePreferencesCard onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    expect(screen.getByText('Coverage Preferences')).toBeInTheDocument();
    expect(screen.getByText('Existing Property Insurance?')).toBeInTheDocument();
    expect(screen.getByLabelText('Current Carrier')).toBeInTheDocument();
    expect(screen.getByLabelText('Desired Coverage Start Date')).toBeInTheDocument();
  });

  it('validates current carrier when existing insurance is yes', () => {
    render(<MemoryRouter><CoveragePreferencesCard onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    fireEvent.click(screen.getByText('Save & Continue'));

    expect(screen.getByText('Current carrier is required when you have existing insurance')).toBeInTheDocument();
  });

  it('validates carrier name minimum length', () => {
    render(<MemoryRouter><CoveragePreferencesCard onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const carrierInput = screen.getByLabelText('Current Carrier');
    fireEvent.change(carrierInput, { target: { value: 'A' } });
    fireEvent.click(screen.getByText('Save & Continue'));

    expect(screen.getByText('Carrier name must be at least 2 characters')).toBeInTheDocument();
  });

  it('limits carrier name to 50 characters', () => {
    render(<MemoryRouter><CoveragePreferencesCard onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const carrierInput = screen.getByLabelText('Current Carrier');
    const longText = 'A'.repeat(60);
    fireEvent.change(carrierInput, { target: { value: longText } });

    expect(carrierInput).toHaveValue('A'.repeat(50));
  });

  it('validates policy expiry when carrier is provided', () => {
    render(<MemoryRouter><CoveragePreferencesCard onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const carrierInput = screen.getByLabelText('Current Carrier');
    fireEvent.change(carrierInput, { target: { value: 'Test Insurance' } });
    fireEvent.click(screen.getByText('Save & Continue'));

    expect(screen.getByText('Policy expiration date is required when carrier is specified')).toBeInTheDocument();
  });

  it('formats policy expiry date as DD/MM/YYYY', () => {
    render(<MemoryRouter><CoveragePreferencesCard onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
    const expiryInput = inputs[0]; // First DD/MM/YYYY input is expiry
    fireEvent.change(expiryInput, { target: { value: '25122025' } });

    expect(expiryInput).toHaveValue('25/12/2025');
  });

  it('validates policy expiry date format', () => {
    render(<MemoryRouter><CoveragePreferencesCard onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const carrierInput = screen.getByLabelText('Current Carrier');
    fireEvent.change(carrierInput, { target: { value: 'Test Insurance' } });

    const expiryInput = screen.getByLabelText('Current Policy Expiration Date');
    fireEvent.change(expiryInput, { target: { value: '25/12/20' } });
    fireEvent.click(screen.getByText('Save & Continue'));

    expect(screen.getByText('Please enter date in DD/MM/YYYY format')).toBeInTheDocument();
  });

  it('validates policy expiry date is not in past', () => {
    render(<MemoryRouter><CoveragePreferencesCard onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const carrierInput = screen.getByLabelText('Current Carrier');
    fireEvent.change(carrierInput, { target: { value: 'Test Insurance' } });

    const expiryInput = screen.getByLabelText('Current Policy Expiration Date');
    fireEvent.change(expiryInput, { target: { value: '01/01/2020' } });
    fireEvent.click(screen.getByText('Save & Continue'));

    expect(screen.getByText('Policy expiration date cannot be in the past')).toBeInTheDocument();
  });

  it('validates claims description when prior claims is yes', () => {
    render(<MemoryRouter><CoveragePreferencesCard onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    fireEvent.click(screen.getByText('Save & Continue'));

    expect(screen.getByText('Please describe your past claims')).toBeInTheDocument();
  });

  it('validates claims description minimum length', () => {
    render(<MemoryRouter><CoveragePreferencesCard onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const claimsInput = screen.getByPlaceholderText(/Describe past claims/);
    fireEvent.change(claimsInput, { target: { value: 'Short' } });
    fireEvent.click(screen.getByText('Save & Continue'));

    expect(screen.getByText('Please provide more details about your claims (minimum 10 characters)')).toBeInTheDocument();
  });

  it('limits claims description to 1000 characters', () => {
    render(<MemoryRouter><CoveragePreferencesCard onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const claimsInput = screen.getByPlaceholderText(/Describe past claims/);
    const longText = 'A'.repeat(1100);
    fireEvent.change(claimsInput, { target: { value: longText } });

    expect(claimsInput).toHaveValue('A'.repeat(1000));
  });

  it('validates coverage start date is required', () => {
    render(<MemoryRouter><CoveragePreferencesCard onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    fireEvent.click(screen.getByText('Save & Continue'));

    expect(screen.getByText('Coverage start date is required')).toBeInTheDocument();
  });

  it('formats coverage start date as DD/MM/YYYY', () => {
    render(<MemoryRouter><CoveragePreferencesCard onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const startInput = screen.getByLabelText('Desired Coverage Start Date');
    fireEvent.change(startInput, { target: { value: '15012025' } });

    expect(startInput).toHaveValue('15/01/2025');
  });

  it('limits notes to 500 characters', () => {
    render(<MemoryRouter><CoveragePreferencesCard onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const notesInput = screen.getByPlaceholderText(/Describe any special requirements/);
    const longText = 'A'.repeat(600);
    fireEvent.change(notesInput, { target: { value: longText } });

    expect(notesInput).toHaveValue('A'.repeat(500));
  });

  it('clears carrier and expiry when existing insurance is set to no', () => {
    render(<MemoryRouter><CoveragePreferencesCard onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const carrierInput = screen.getByLabelText('Current Carrier');
    fireEvent.change(carrierInput, { target: { value: 'Test Insurance' } });

    const noButtons = screen.getAllByRole('button', { pressed: false });
    const noButton = noButtons.find(btn => btn.textContent === 'No');
    fireEvent.click(noButton!);

    expect(carrierInput).toHaveValue('');
  });

  it('clears claims description when prior claims is set to no', () => {
    render(<MemoryRouter><CoveragePreferencesCard onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const claimsInput = screen.getByPlaceholderText(/Describe past claims/);
    fireEvent.change(claimsInput, { target: { value: 'Some claims description' } });

    const allButtons = screen.getAllByRole('button');
    const claimsNoButton = allButtons.find(btn =>
      btn.getAttribute('aria-pressed') === 'false' &&
      btn.textContent === 'No' &&
      btn.parentElement?.previousElementSibling?.textContent?.includes('Prior Property Claims')
    );
    fireEvent.click(claimsNoButton!);

    expect(claimsInput).toHaveValue('');
  });

  it('displays character count for claims description', () => {
    render(<MemoryRouter><CoveragePreferencesCard onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    expect(screen.getByText('0/1000')).toBeInTheDocument();

    const claimsInput = screen.getByPlaceholderText(/Describe past claims/);
    fireEvent.change(claimsInput, { target: { value: 'Test claims' } });

    expect(screen.getByText('11/1000')).toBeInTheDocument();
  });

  it('displays character count for notes', () => {
    render(<MemoryRouter><CoveragePreferencesCard onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    expect(screen.getByText('0/500')).toBeInTheDocument();

    const notesInput = screen.getByPlaceholderText(/Describe any special requirements/);
    fireEvent.change(notesInput, { target: { value: 'Test note' } });

    expect(screen.getByText('9/500')).toBeInTheDocument();
  });

  it('calls onBack when back button is clicked', () => {
    render(<MemoryRouter><CoveragePreferencesCard onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    fireEvent.click(screen.getByText('Back'));

    expect(mockOnBack).toHaveBeenCalledTimes(1);
  });

  it('renders coverage limit dropdown with options', () => {
    render(<MemoryRouter><CoveragePreferencesCard onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const limitSelect = screen.getByLabelText('Desired Coverage Limit');
    expect(limitSelect).toHaveValue('$2,000,000');

    const options = limitSelect.querySelectorAll('option');
    expect(options).toHaveLength(6);
  });

  it('renders deductible dropdown with options', () => {
    render(<MemoryRouter><CoveragePreferencesCard onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const deductibleSelect = screen.getByLabelText('Desired Deductible');
    expect(deductibleSelect).toHaveValue('$1,500');

    const options = deductibleSelect.querySelectorAll('option');
    expect(options).toHaveLength(5);
  });

  it('prevents newlines in textarea fields', () => {
    render(<MemoryRouter><CoveragePreferencesCard onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const claimsInput = screen.getByPlaceholderText(/Describe past claims/);
    fireEvent.keyDown(claimsInput, { key: 'Enter', code: 'Enter' });

    expect(claimsInput).toHaveValue('');
  });

  it('clears error when user types in carrier field', () => {
    render(<MemoryRouter><CoveragePreferencesCard onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    fireEvent.click(screen.getByText('Save & Continue'));
    expect(screen.getByText('Current carrier is required when you have existing insurance')).toBeInTheDocument();

    const carrierInput = screen.getByLabelText('Current Carrier');
    fireEvent.change(carrierInput, { target: { value: 'Test' } });

    expect(screen.queryByText('Current carrier is required when you have existing insurance')).not.toBeInTheDocument();
  });

  it('filters non-numeric characters from date fields', () => {
    render(<MemoryRouter><CoveragePreferencesCard onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const startInput = screen.getByLabelText('Desired Coverage Start Date');
    fireEvent.change(startInput, { target: { value: 'abc15/01/2025xyz' } });

    expect(startInput).toHaveValue('15/01/2025');
  });

  it('limits date input to 10 characters', () => {
    render(<MemoryRouter><CoveragePreferencesCard onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const startInput = screen.getByLabelText('Desired Coverage Start Date');
    fireEvent.change(startInput, { target: { value: '15/01/202512345' } });

    expect(startInput).toHaveValue('15/01/2025');
  });
});
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
