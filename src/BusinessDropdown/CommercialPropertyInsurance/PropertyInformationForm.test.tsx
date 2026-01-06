import React from 'react';

import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import PropertyInformationForm from './PropertyInformationForm';
import { MemoryRouter } from 'react-router-dom';

describe('PropertyInformationForm', () => {
  const mockOnBack = jest.fn();
  const mockOnContinue = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  it('renders form with all fields', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    expect(screen.getByText('Property Information')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Enter property address/i)).toBeInTheDocument();
    expect(screen.getByText('Ownership Status')).toBeInTheDocument();
    expect(screen.getByText('Building Use')).toBeInTheDocument();
    expect(screen.getByText('Construction Type')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('e.g. 2020')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Enter Footage')).toBeInTheDocument();
  });

  it('validates empty address field', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    fireEvent.click(screen.getByText('Continue'));

    expect(screen.getByText('Property address is required')).toBeInTheDocument();
    expect(mockOnContinue).not.toHaveBeenCalled();
  });

  it('validates address length (minimum 10 characters)', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const addressInput = screen.getByPlaceholderText(/Enter property address/i);
    fireEvent.change(addressInput, { target: { value: 'Short' } });
    fireEvent.click(screen.getByText('Continue'));

    expect(screen.getByText('Please enter a complete address')).toBeInTheDocument();
    expect(mockOnContinue).not.toHaveBeenCalled();
  });

  it('validates ownership status is required', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    fireEvent.click(screen.getByText('Continue'));

    expect(screen.getByText('Ownership status is required')).toBeInTheDocument();
  });

  it('validates building use is required', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    fireEvent.click(screen.getByText('Continue'));

    expect(screen.getByText('Building use is required')).toBeInTheDocument();
  });

  it('validates construction type is required', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    fireEvent.click(screen.getByText('Continue'));

    expect(screen.getByText('Construction type is required')).toBeInTheDocument();
  });

  it('validates year built is required', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    fireEvent.click(screen.getByText('Continue'));

    expect(screen.getByText('Year built is required')).toBeInTheDocument();
  });

  it('validates year built range (1800 to current year)', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const yearInput = screen.getByPlaceholderText('e.g. 2020');
    fireEvent.change(yearInput, { target: { value: '1700' } });
    fireEvent.click(screen.getByText('Continue'));

    const currentYear = new Date().getFullYear();
    expect(screen.getByText(`Please enter a valid year between 1800 and ${currentYear}`)).toBeInTheDocument();
  });

  it('formats year built to 4 digits only', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const yearInput = screen.getByPlaceholderText('e.g. 2020');
    fireEvent.change(yearInput, { target: { value: '20251234' } });

    expect(yearInput).toHaveValue('2025');
  });

  it('validates square footage is required', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    fireEvent.click(screen.getByText('Continue'));

    expect(screen.getByText('Square footage is required')).toBeInTheDocument();
  });

  it('validates square footage must be positive', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const sqftInput = screen.getByPlaceholderText('Enter Footage');
    fireEvent.change(sqftInput, { target: { value: '0' } });
    fireEvent.click(screen.getByText('Continue'));

    expect(screen.getByText('Please enter a valid square footage')).toBeInTheDocument();
  });

  it('validates square footage maximum limit', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const sqftInput = screen.getByPlaceholderText('Enter Footage');
    fireEvent.change(sqftInput, { target: { value: '20000000' } });
    fireEvent.click(screen.getByText('Continue'));

    expect(screen.getByText('Square footage seems too large')).toBeInTheDocument();
  });

  it('formats square footage with commas', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const sqftInput = screen.getByPlaceholderText('Enter Footage');
    fireEvent.change(sqftInput, { target: { value: '5000' } });

    expect(sqftInput).toHaveValue('5,000');
  });

  it('validates building value is required', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    fireEvent.click(screen.getByText('Continue'));

    expect(screen.getByText('Building value is required')).toBeInTheDocument();
  });

  it('validates building value minimum $1,000', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const buildingValueInputs = screen.getAllByPlaceholderText('Enter amount');
    fireEvent.change(buildingValueInputs[0], { target: { value: '500' } });
    fireEvent.click(screen.getByText('Continue'));

    expect(screen.getByText('Building value must be at least $1,000')).toBeInTheDocument();
  });

  it('validates contents value is required', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    fireEvent.click(screen.getByText('Continue'));

    expect(screen.getByText('Contents value is required')).toBeInTheDocument();
  });

  it('validates contents value must be non-negative', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const contentsValueInputs = screen.getAllByPlaceholderText('Enter amount');
    fireEvent.change(contentsValueInputs[1], { target: { value: '' } });
    fireEvent.click(screen.getByText('Continue'));

    expect(screen.getByText('Contents value is required')).toBeInTheDocument();
  });

  it('clears error when user types in field', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    fireEvent.click(screen.getByText('Continue'));
    expect(screen.getByText('Property address is required')).toBeInTheDocument();

    const addressInput = screen.getByPlaceholderText(/Enter property address/i);
    fireEvent.change(addressInput, { target: { value: '123 Main Street' } });

    expect(screen.queryByText('Property address is required')).not.toBeInTheDocument();
  });

  it('calls onBack when back button is clicked', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    fireEvent.click(screen.getByText('Back'));

    expect(mockOnBack).toHaveBeenCalledTimes(1);
  });

  it('submits form with valid data', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const addressInput = screen.getByPlaceholderText(/Enter property address/i);
    fireEvent.change(addressInput, { target: { value: '123 Main Street, City, State 12345' } });

    const ownershipSelect = screen.getByDisplayValue('Owner');
    fireEvent.change(ownershipSelect, { target: { value: 'Owner' } });

    const buildingUseSelect = screen.getByDisplayValue('Office');
    fireEvent.change(buildingUseSelect, { target: { value: 'Office' } });

    const constructionSelect = screen.getByDisplayValue('Joisted Masonry');
    fireEvent.change(constructionSelect, { target: { value: 'Frame' } });

    const yearInput = screen.getByPlaceholderText('e.g. 2020');
    fireEvent.change(yearInput, { target: { value: '2020' } });

    const sqftInput = screen.getByPlaceholderText('Enter Footage');
    fireEvent.change(sqftInput, { target: { value: '5000' } });

    const buildingValueInputs = screen.getAllByPlaceholderText('Enter amount');
    fireEvent.change(buildingValueInputs[0], { target: { value: '500000' } });
    fireEvent.change(buildingValueInputs[1], { target: { value: '100000' } });

    fireEvent.click(screen.getByText('Continue'));

    expect(mockOnContinue).toHaveBeenCalledWith({
      address: '123 Main Street, City, State 12345',
      ownershipStatus: 'Owner',
      buildingUse: 'Office',
      constructionType: 'Frame',
      yearBuilt: '2020',
      squareFootage: '5,000',
      buildingValue: '500,000',
      contentsValue: '100,000'
    });
  });

  it('displays ownership status options', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const ownershipSelect = screen.getByDisplayValue('Owner');
    expect(ownershipSelect).toBeInTheDocument();
    expect(ownershipSelect.querySelectorAll('option')).toHaveLength(4);
  });

  it('displays building use options', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const buildingUseSelect = screen.getByDisplayValue('Office');
    expect(buildingUseSelect).toBeInTheDocument();
    expect(buildingUseSelect.querySelectorAll('option')).toHaveLength(6);
  });

  it('displays construction type options', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const constructionSelect = screen.getByDisplayValue('Joisted Masonry');
    expect(constructionSelect).toBeInTheDocument();
    expect(constructionSelect.querySelectorAll('option')).toHaveLength(7);
  });
});
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
