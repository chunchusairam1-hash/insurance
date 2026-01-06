import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import PropertyInformationForm from './PropertyInformationForm';
import { MemoryRouter } from 'react-router-dom';

jest.mock('../../../../components/HeadersBar', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "header-bar" }, "HeaderBar"),
}));

jest.mock('../../../../components/StepBar', () => ({
  __esModule: true,
  default: ({ active, progressLabel }: any) => (
    require('react').createElement('div', { "data-testid": "step-bar" }, [
      require('react').createElement('div', { key: 'label' }, progressLabel),
      require('react').createElement('div', { key: 'active' }, `Active: ${active}`)
    ])
  ),
}));


jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}-icon`, ...props });
  }
}));


describe('PropertyInformationForm', () => {
  const mockOnBack = jest.fn();
  const mockOnNext = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  test('renders the component with all form fields', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    expect(screen.getByText('Property Information')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Enter property address/i)).toBeInTheDocument();
    expect(screen.getByText('Ownership Status')).toBeInTheDocument();
    expect(screen.getByText('Building Use')).toBeInTheDocument();
    expect(screen.getByText('Construction Type')).toBeInTheDocument();
    expect(screen.getByText('Year Built')).toBeInTheDocument();
    expect(screen.getByText('Square Footage')).toBeInTheDocument();
    expect(screen.getByText('Building Replacement Value')).toBeInTheDocument();
    expect(screen.getByText('Contents/Inventory Value')).toBeInTheDocument();
  });

  test('renders HeaderBar and StepBar components', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    expect(screen.getByTestId('header-bar')).toBeInTheDocument();
    expect(screen.getByTestId('step-bar')).toBeInTheDocument();
    expect(screen.getByText('Application 40% completed')).toBeInTheDocument();
    expect(screen.getByText('Active: 3')).toBeInTheDocument();
  });

  test('renders Save & Continue and Back buttons', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    expect(screen.getByRole('button', { name: /Save & Continue/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Back/i })).toBeInTheDocument();
  });

  test('allows user to enter property address', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const addressInput = screen.getByPlaceholderText(/Enter property address/i);
    fireEvent.change(addressInput, { target: { value: '123 Main St, City, State 12345' } });

    expect(addressInput).toHaveValue('123 Main St, City, State 12345');
  });

  test('shows error when property address is empty on submit', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Property address is required')).toBeInTheDocument();
  });

  test('clears address error when user starts typing', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Property address is required')).toBeInTheDocument();

    const addressInput = screen.getByPlaceholderText(/Enter property address/i);
    fireEvent.change(addressInput, { target: { value: '123 Main St' } });

    expect(screen.queryByText('Property address is required')).not.toBeInTheDocument();
  });

  test('allows user to select ownership status', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const ownershipSelect = screen.getAllByRole('combobox')[0];
    fireEvent.change(ownershipSelect, { target: { value: 'Owner' } });

    expect(ownershipSelect).toHaveValue('Owner');
  });

  test('displays all ownership status options', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const ownershipSelect = screen.getAllByRole('combobox')[0];
    const options = Array.from(ownershipSelect.querySelectorAll('option')).map(opt => opt.textContent);

    expect(options).toContain('Owner');
    expect(options).toContain('Tenant');
    expect(options).toContain('Landlord');
  });

  test('shows error when ownership status is not selected on submit', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Ownership status is required')).toBeInTheDocument();
  });

  test('clears ownership status error when user selects an option', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Ownership status is required')).toBeInTheDocument();

    const ownershipSelect = screen.getAllByRole('combobox')[0];
    fireEvent.change(ownershipSelect, { target: { value: 'Tenant' } });

    expect(screen.queryByText('Ownership status is required')).not.toBeInTheDocument();
  });

  test('allows user to select building use', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const buildingUseSelect = screen.getAllByRole('combobox')[1];
    fireEvent.change(buildingUseSelect, { target: { value: 'Retail' } });

    expect(buildingUseSelect).toHaveValue('Retail');
  });

  test('displays all building use options', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const buildingUseSelect = screen.getAllByRole('combobox')[1];
    const options = Array.from(buildingUseSelect.querySelectorAll('option')).map(opt => opt.textContent);

    expect(options).toContain('Office');
    expect(options).toContain('Retail');
    expect(options).toContain('Restaurant');
    expect(options).toContain('Warehouse');
    expect(options).toContain('Manufacturing');
  });

  test('shows error when building use is not selected on submit', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Building use is required')).toBeInTheDocument();
  });

  test('clears building use error when user selects an option', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Building use is required')).toBeInTheDocument();

    const buildingUseSelect = screen.getAllByRole('combobox')[1];
    fireEvent.change(buildingUseSelect, { target: { value: 'Office' } });

    expect(screen.queryByText('Building use is required')).not.toBeInTheDocument();
  });

  test('allows user to select construction type', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const constructionSelect = screen.getAllByRole('combobox')[2];
    fireEvent.change(constructionSelect, { target: { value: 'Frame' } });

    expect(constructionSelect).toHaveValue('Frame');
  });

  test('displays all construction type options', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const constructionSelect = screen.getAllByRole('combobox')[2];
    const options = Array.from(constructionSelect.querySelectorAll('option')).map(opt => opt.textContent);

    expect(options).toContain('Frame');
    expect(options).toContain('Joisted Masonry');
    expect(options).toContain('Non-Combustible');
    expect(options).toContain('Masonry Non-Combustible');
    expect(options).toContain('Modified Fire Resistive');
    expect(options).toContain('Fire Resistive');
  });

  test('shows error when construction type is not selected on submit', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Construction type is required')).toBeInTheDocument();
  });

  test('clears construction type error when user selects an option', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Construction type is required')).toBeInTheDocument();

    const constructionSelect = screen.getAllByRole('combobox')[2];
    fireEvent.change(constructionSelect, { target: { value: 'Fire Resistive' } });

    expect(screen.queryByText('Construction type is required')).not.toBeInTheDocument();
  });

  test('allows user to enter year built', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const yearInput = screen.getByPlaceholderText('e.g. 2020');
    fireEvent.change(yearInput, { target: { value: '2020' } });

    expect(yearInput).toHaveValue('2020');
  });

  test('shows error when year built is empty on submit', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Year built is required')).toBeInTheDocument();
  });

  test('shows error for invalid year format', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const yearInput = screen.getByPlaceholderText('e.g. 2020');
    fireEvent.change(yearInput, { target: { value: '20' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please enter a valid 4-digit year')).toBeInTheDocument();
  });

  test('shows error for year before 1800', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const yearInput = screen.getByPlaceholderText('e.g. 2020');
    fireEvent.change(yearInput, { target: { value: '1799' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText(/Year must be between 1800 and/i)).toBeInTheDocument();
  });

  test('shows error for future year', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const futureYear = (new Date().getFullYear() + 1).toString();
    const yearInput = screen.getByPlaceholderText('e.g. 2020');
    fireEvent.change(yearInput, { target: { value: futureYear } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText(/Year must be between 1800 and/i)).toBeInTheDocument();
  });

  test('accepts valid year within range', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const yearInput = screen.getByPlaceholderText('e.g. 2020');
    fireEvent.change(yearInput, { target: { value: '2020' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.queryByText(/Year must be between/i)).not.toBeInTheDocument();
    expect(screen.queryByText('Please enter a valid 4-digit year')).not.toBeInTheDocument();
  });

  test('clears year built error when user enters valid year', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Year built is required')).toBeInTheDocument();

    const yearInput = screen.getByPlaceholderText('e.g. 2020');
    fireEvent.change(yearInput, { target: { value: '2015' } });

    expect(screen.queryByText('Year built is required')).not.toBeInTheDocument();
  });

  test('allows user to enter square footage', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const sqftInput = screen.getByPlaceholderText('Enter Footage');
    fireEvent.change(sqftInput, { target: { value: '5000' } });

    expect(sqftInput).toHaveValue('5000');
  });

  test('shows error when square footage is empty on submit', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Square footage is required')).toBeInTheDocument();
  });

  test('shows error for invalid square footage (zero)', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const sqftInput = screen.getByPlaceholderText('Enter Footage');
    fireEvent.change(sqftInput, { target: { value: '0' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please enter a valid square footage')).toBeInTheDocument();
  });

  test('shows error for invalid square footage (negative)', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const sqftInput = screen.getByPlaceholderText('Enter Footage');
    fireEvent.change(sqftInput, { target: { value: '-100' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please enter a valid square footage')).toBeInTheDocument();
  });

  test('accepts valid square footage with commas', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const sqftInput = screen.getByPlaceholderText('Enter Footage');
    fireEvent.change(sqftInput, { target: { value: '10,000' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.queryByText('Please enter a valid square footage')).not.toBeInTheDocument();
  });

  test('clears square footage error when user enters valid value', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Square footage is required')).toBeInTheDocument();

    const sqftInput = screen.getByPlaceholderText('Enter Footage');
    fireEvent.change(sqftInput, { target: { value: '5000' } });

    expect(screen.queryByText('Square footage is required')).not.toBeInTheDocument();
  });

  test('allows user to enter building replacement value', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const buildingValueInputs = screen.getAllByPlaceholderText('Enter amount');
    fireEvent.change(buildingValueInputs[0], { target: { value: '500000' } });

    expect(buildingValueInputs[0]).toHaveValue('500000');
  });

  test('displays currency symbol for building value', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const dollarSigns = screen.getAllByText('$');
    expect(dollarSigns.length).toBeGreaterThanOrEqual(2);
  });

  test('shows error when building value is empty on submit', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Building replacement value is required')).toBeInTheDocument();
  });

  test('shows error for invalid building value (zero)', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const buildingValueInputs = screen.getAllByPlaceholderText('Enter amount');
    fireEvent.change(buildingValueInputs[0], { target: { value: '0' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please enter a valid building value')).toBeInTheDocument();
  });

  test('shows error for invalid building value (negative)', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const buildingValueInputs = screen.getAllByPlaceholderText('Enter amount');
    fireEvent.change(buildingValueInputs[0], { target: { value: '-1000' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please enter a valid building value')).toBeInTheDocument();
  });

  test('accepts valid building value with decimals', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const buildingValueInputs = screen.getAllByPlaceholderText('Enter amount');
    fireEvent.change(buildingValueInputs[0], { target: { value: '500000.50' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.queryByText('Please enter a valid building value')).not.toBeInTheDocument();
  });

  test('clears building value error when user enters valid value', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Building replacement value is required')).toBeInTheDocument();

    const buildingValueInputs = screen.getAllByPlaceholderText('Enter amount');
    fireEvent.change(buildingValueInputs[0], { target: { value: '500000' } });

    expect(screen.queryByText('Building replacement value is required')).not.toBeInTheDocument();
  });

  test('allows user to enter contents value', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const contentsValueInputs = screen.getAllByPlaceholderText('Enter amount');
    fireEvent.change(contentsValueInputs[1], { target: { value: '100000' } });

    expect(contentsValueInputs[1]).toHaveValue('100000');
  });

  test('shows error when contents value is empty on submit', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Contents/inventory value is required')).toBeInTheDocument();
  });

  test('shows error for invalid contents value (zero)', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const contentsValueInputs = screen.getAllByPlaceholderText('Enter amount');
    fireEvent.change(contentsValueInputs[1], { target: { value: '0' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please enter a valid contents value')).toBeInTheDocument();
  });

  test('shows error for invalid contents value (negative)', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const contentsValueInputs = screen.getAllByPlaceholderText('Enter amount');
    fireEvent.change(contentsValueInputs[1], { target: { value: '-500' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please enter a valid contents value')).toBeInTheDocument();
  });

  test('accepts valid contents value with decimals', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const contentsValueInputs = screen.getAllByPlaceholderText('Enter amount');
    fireEvent.change(contentsValueInputs[1], { target: { value: '100000.75' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.queryByText('Please enter a valid contents value')).not.toBeInTheDocument();
  });

  test('clears contents value error when user enters valid value', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Contents/inventory value is required')).toBeInTheDocument();

    const contentsValueInputs = screen.getAllByPlaceholderText('Enter amount');
    fireEvent.change(contentsValueInputs[1], { target: { value: '100000' } });

    expect(screen.queryByText('Contents/inventory value is required')).not.toBeInTheDocument();
  });

  test('does not call onNext when form has validation errors', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(mockOnNext).not.toHaveBeenCalled();
  });

  test('calls onNext with form data when all fields are valid', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const addressInput = screen.getByPlaceholderText(/Enter property address/i);
    fireEvent.change(addressInput, { target: { value: '123 Main St' } });

    const ownershipSelect = screen.getAllByRole('combobox')[0];
    fireEvent.change(ownershipSelect, { target: { value: 'Owner' } });

    const buildingUseSelect = screen.getAllByRole('combobox')[1];
    fireEvent.change(buildingUseSelect, { target: { value: 'Office' } });

    const constructionSelect = screen.getAllByRole('combobox')[2];
    fireEvent.change(constructionSelect, { target: { value: 'Frame' } });

    const yearInput = screen.getByPlaceholderText('e.g. 2020');
    fireEvent.change(yearInput, { target: { value: '2020' } });

    const sqftInput = screen.getByPlaceholderText('Enter Footage');
    fireEvent.change(sqftInput, { target: { value: '5000' } });

    const amountInputs = screen.getAllByPlaceholderText('Enter amount');
    fireEvent.change(amountInputs[0], { target: { value: '500000' } });
    fireEvent.change(amountInputs[1], { target: { value: '100000' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(mockOnNext).toHaveBeenCalledWith({
      address: '123 Main St',
      ownershipStatus: 'Owner',
      buildingUse: 'Office',
      constructionType: 'Frame',
      yearBuilt: '2020',
      squareFootage: '5000',
      buildingValue: '500000',
      contentsValue: '100000',
    });
  });

  test('calls onBack when Back button is clicked', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const backButton = screen.getByRole('button', { name: /Back/i });
    fireEvent.click(backButton);

    expect(mockOnBack).toHaveBeenCalledTimes(1);
  });

  test('has proper labels for all form fields', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    expect(screen.getByText('Property Address(es)')).toBeInTheDocument();
    expect(screen.getByText('Ownership Status')).toBeInTheDocument();
    expect(screen.getByText('Building Use')).toBeInTheDocument();
    expect(screen.getByText('Construction Type')).toBeInTheDocument();
    expect(screen.getByText('Year Built')).toBeInTheDocument();
    expect(screen.getByText('Square Footage')).toBeInTheDocument();
    expect(screen.getByText('Building Replacement Value')).toBeInTheDocument();
    expect(screen.getByText('Contents/Inventory Value')).toBeInTheDocument();
  });

  test('displays info tooltips for relevant fields', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const infoIcons = screen.getAllByTestId('info-icon');
    expect(infoIcons.length).toBeGreaterThan(0);
  });

  test('currency inputs have proper inputMode attribute', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const amountInputs = screen.getAllByPlaceholderText('Enter amount');
    amountInputs.forEach(input => {
      expect(input).toHaveAttribute('inputMode', 'decimal');
    });
  });

  test('year input has numeric inputMode', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const yearInput = screen.getByPlaceholderText('e.g. 2020');
    expect(yearInput).toHaveAttribute('inputMode', 'numeric');
  });

  test('square footage input has numeric inputMode', () => {
    render(<MemoryRouter><PropertyInformationForm onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const sqftInput = screen.getByPlaceholderText('Enter Footage');
    expect(sqftInput).toHaveAttribute('inputMode', 'numeric');
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
