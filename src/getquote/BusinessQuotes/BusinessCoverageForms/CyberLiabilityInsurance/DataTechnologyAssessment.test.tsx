import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import DataTechnologyAssessment from './DataTechnologyAssessment';
import { MemoryRouter } from 'react-router-dom';

jest.mock('../../../../components/HeadersBar', () => ({
  __esModule: true,
  default: () => require('react').createElement("div", { "data-testid": "header-bar" }, "HeaderBar"),
}));

jest.mock('../../../../components/StepBar', () => ({
  __esModule: true,
  default: ({ active, progressLabel }: any) => require('react').createElement("div", { "data-testid": "step-bar" }, [
    require('react').createElement("div", { key: 'label' }, progressLabel),
    require('react').createElement("div", { key: 'active' }, `Active: ${active}`)
  ]),
}));

jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}-icon`, ...props });
  }
}));

describe('DataTechnologyAssessment', () => {
  const mockOnBack = jest.fn();
  const mockOnNext = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  test('renders the component with all form fields', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const titles = screen.getAllByText('Data & Technology Assessment');
    expect(titles.length).toBeGreaterThan(0);
    expect(screen.getByText('Number of Records Stored (Customer Data)')).toBeInTheDocument();
    expect(screen.getByText('Types of Sensitive Data Collected')).toBeInTheDocument();
    expect(screen.getByText('Use of Cloud Providers')).toBeInTheDocument();
    expect(screen.getByText('Cloud Provider Details')).toBeInTheDocument();
    expect(screen.getByText('Percentage of Business Conducted Online')).toBeInTheDocument();
  });

  test('renders HeaderBar and StepBar components', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    expect(screen.getByTestId('header-bar')).toBeInTheDocument();
    expect(screen.getByTestId('step-bar')).toBeInTheDocument();
    expect(screen.getByText('Application 40% completed')).toBeInTheDocument();
    expect(screen.getByText('Active: 3')).toBeInTheDocument();
  });

  test('renders Save & Continue and Back buttons', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    expect(screen.getByRole('button', { name: /Save & Continue/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Back/i })).toBeInTheDocument();
  });

  test('allows user to enter number of records', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const recordsInput = screen.getByPlaceholderText('Enter number of records');
    fireEvent.change(recordsInput, { target: { value: '10000' } });

    expect(recordsInput).toHaveValue(10000);
  });

  test('shows error when records count is empty on submit', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Number of records is required')).toBeInTheDocument();
  });

  test('accepts zero for records count', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const recordsInput = screen.getByPlaceholderText('Enter number of records');
    fireEvent.change(recordsInput, { target: { value: '0' } });

    const piiCheckbox = screen.getByLabelText('Personal Info (PII)');
    fireEvent.click(piiCheckbox);

    const noButton = screen.getByRole('button', { name: 'No' });
    fireEvent.click(noButton);

    const onlinePctInput = screen.getByPlaceholderText('Enter percentage (0–100)');
    fireEvent.change(onlinePctInput, { target: { value: '50' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(mockOnNext).toHaveBeenCalled();
  });

  test('clears records count error when user enters valid value', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Number of records is required')).toBeInTheDocument();

    const recordsInput = screen.getByPlaceholderText('Enter number of records');
    fireEvent.change(recordsInput, { target: { value: '5000' } });

    expect(screen.queryByText('Number of records is required')).not.toBeInTheDocument();
  });

  test('displays all 12 sensitive data type options', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    expect(screen.getByText('Personal Info (PII)')).toBeInTheDocument();
    expect(screen.getByText('Social Security Numbers')).toBeInTheDocument();
    expect(screen.getByText('Financial Account info')).toBeInTheDocument();
    expect(screen.getByText("Driver's License Numbers")).toBeInTheDocument();
    expect(screen.getByText('Tax Information')).toBeInTheDocument();
    expect(screen.getByText('Student Records (FERPA)')).toBeInTheDocument();
    expect(screen.getByText('Intellectual Property')).toBeInTheDocument();
    expect(screen.getByText('Email Addresses')).toBeInTheDocument();
    expect(screen.getByText('Geographic Location Data')).toBeInTheDocument();
    expect(screen.getByText('Payment Card info (PCI)')).toBeInTheDocument();
    expect(screen.getByText('Biometric Data')).toBeInTheDocument();
    expect(screen.getByText('Trade Secrets')).toBeInTheDocument();
  });

  test('allows user to select sensitive data types', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const piiCheckbox = screen.getByLabelText('Personal Info (PII)');
    fireEvent.click(piiCheckbox);

    expect(piiCheckbox).toBeChecked();
  });

  test('allows user to select multiple sensitive data types', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const piiCheckbox = screen.getByLabelText('Personal Info (PII)');
    const ssnCheckbox = screen.getByLabelText('Social Security Numbers');
    const emailCheckbox = screen.getByLabelText('Email Addresses');

    fireEvent.click(piiCheckbox);
    fireEvent.click(ssnCheckbox);
    fireEvent.click(emailCheckbox);

    expect(piiCheckbox).toBeChecked();
    expect(ssnCheckbox).toBeChecked();
    expect(emailCheckbox).toBeChecked();
  });

  test('allows user to uncheck sensitive data types', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const piiCheckbox = screen.getByLabelText('Personal Info (PII)');

    fireEvent.click(piiCheckbox);
    expect(piiCheckbox).toBeChecked();

    fireEvent.click(piiCheckbox);
    expect(piiCheckbox).not.toBeChecked();
  });

  test('shows error when no sensitive data type is selected on submit', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please select at least one type of sensitive data')).toBeInTheDocument();
  });

  test('clears sensitive data error when user selects at least one option', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please select at least one type of sensitive data')).toBeInTheDocument();

    const piiCheckbox = screen.getByLabelText('Personal Info (PII)');
    fireEvent.click(piiCheckbox);

    fireEvent.click(submitButton);
    expect(screen.queryByText('Please select at least one type of sensitive data')).not.toBeInTheDocument();
  });

  test('renders cloud provider radio buttons', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const yesButton = screen.getByRole('button', { name: 'Yes' });
    const noButton = screen.getByRole('button', { name: 'No' });

    expect(yesButton).toBeInTheDocument();
    expect(noButton).toBeInTheDocument();
  });

  test('Yes is selected by default for cloud providers', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const yesButton = screen.getByRole('button', { name: 'Yes' });
    expect(yesButton).toHaveAttribute('aria-pressed', 'true');
  });

  test('allows user to select No for cloud providers', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const noButton = screen.getByRole('button', { name: 'No' });
    fireEvent.click(noButton);

    expect(noButton).toHaveAttribute('aria-pressed', 'true');
  });

  test('allows user to switch between Yes and No for cloud providers', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const yesButton = screen.getByRole('button', { name: 'Yes' });
    const noButton = screen.getByRole('button', { name: 'No' });

    expect(yesButton).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(noButton);
    expect(noButton).toHaveAttribute('aria-pressed', 'true');
    expect(yesButton).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(yesButton);
    expect(yesButton).toHaveAttribute('aria-pressed', 'true');
    expect(noButton).toHaveAttribute('aria-pressed', 'false');
  });

  test('allows user to enter cloud provider details', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const cloudDetailsTextarea = screen.getByPlaceholderText('List your cloud providers and services used');
    fireEvent.change(cloudDetailsTextarea, { target: { value: 'AWS, Azure, Google Cloud' } });

    expect(cloudDetailsTextarea).toHaveValue('AWS, Azure, Google Cloud');
  });

  test('shows error when cloud details is empty and Yes is selected on submit', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const yesButton = screen.getByRole('button', { name: 'Yes' });
    fireEvent.click(yesButton);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please provide cloud provider details')).toBeInTheDocument();
  });

  test('does not show cloud details error when No is selected', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const noButton = screen.getByRole('button', { name: 'No' });
    fireEvent.click(noButton);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.queryByText('Please provide cloud provider details')).not.toBeInTheDocument();
  });

  test('clears cloud details error when user enters text', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Please provide cloud provider details')).toBeInTheDocument();

    const cloudDetailsTextarea = screen.getByPlaceholderText('List your cloud providers and services used');
    fireEvent.change(cloudDetailsTextarea, { target: { value: 'AWS' } });

    expect(screen.queryByText('Please provide cloud provider details')).not.toBeInTheDocument();
  });

  test('allows user to enter online business percentage', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const onlinePctInput = screen.getByPlaceholderText('Enter percentage (0–100)');
    fireEvent.change(onlinePctInput, { target: { value: '75' } });

    expect(onlinePctInput).toHaveValue(75);
  });

  test('shows error when online percentage is empty on submit', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Online business percentage is required')).toBeInTheDocument();
  });

  test('accepts 0 for online percentage', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const recordsInput = screen.getByPlaceholderText('Enter number of records');
    fireEvent.change(recordsInput, { target: { value: '5000' } });

    const piiCheckbox = screen.getByLabelText('Personal Info (PII)');
    fireEvent.click(piiCheckbox);

    const noButton = screen.getByRole('button', { name: 'No' });
    fireEvent.click(noButton);

    const onlinePctInput = screen.getByPlaceholderText('Enter percentage (0–100)');
    fireEvent.change(onlinePctInput, { target: { value: '0' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(mockOnNext).toHaveBeenCalled();
  });

  test('accepts 100 for online percentage', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const recordsInput = screen.getByPlaceholderText('Enter number of records');
    fireEvent.change(recordsInput, { target: { value: '5000' } });

    const piiCheckbox = screen.getByLabelText('Personal Info (PII)');
    fireEvent.click(piiCheckbox);

    const noButton = screen.getByRole('button', { name: 'No' });
    fireEvent.click(noButton);

    const onlinePctInput = screen.getByPlaceholderText('Enter percentage (0–100)');
    fireEvent.change(onlinePctInput, { target: { value: '100' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(mockOnNext).toHaveBeenCalled();
  });

  test('accepts valid online percentage at boundary (0)', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const onlinePctInput = screen.getByPlaceholderText('Enter percentage (0–100)');
    fireEvent.change(onlinePctInput, { target: { value: '0' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.queryByText('Percentage must be between 0 and 100')).not.toBeInTheDocument();
  });

  test('accepts valid online percentage at boundary (100)', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const onlinePctInput = screen.getByPlaceholderText('Enter percentage (0–100)');
    fireEvent.change(onlinePctInput, { target: { value: '100' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.queryByText('Percentage must be between 0 and 100')).not.toBeInTheDocument();
  });

  test('clears online percentage error when user enters valid value', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Online business percentage is required')).toBeInTheDocument();

    const onlinePctInput = screen.getByPlaceholderText('Enter percentage (0–100)');
    fireEvent.change(onlinePctInput, { target: { value: '50' } });

    expect(screen.queryByText('Online business percentage is required')).not.toBeInTheDocument();
  });

  test('does not call onNext when form has validation errors', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(mockOnNext).not.toHaveBeenCalled();
  });

  test('calls onNext with form data when all fields are valid (cloud Yes)', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const recordsInput = screen.getByPlaceholderText('Enter number of records');
    fireEvent.change(recordsInput, { target: { value: '10000' } });

    const piiCheckbox = screen.getByLabelText('Personal Info (PII)');
    fireEvent.click(piiCheckbox);

    const yesButton = screen.getByRole('button', { name: 'Yes' });
    fireEvent.click(yesButton);

    const cloudDetailsTextarea = screen.getByPlaceholderText('List your cloud providers and services used');
    fireEvent.change(cloudDetailsTextarea, { target: { value: 'AWS, Azure' } });

    const onlinePctInput = screen.getByPlaceholderText('Enter percentage (0–100)');
    fireEvent.change(onlinePctInput, { target: { value: '75' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(mockOnNext).toHaveBeenCalledWith(
      expect.objectContaining({
        recordsCount: '10000',
        useCloud: 'yes',
        cloudDetails: 'AWS, Azure',
        onlinePct: '75',
      })
    );
  });

  test('calls onNext with form data when cloud is No', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const recordsInput = screen.getByPlaceholderText('Enter number of records');
    fireEvent.change(recordsInput, { target: { value: '5000' } });

    const piiCheckbox = screen.getByLabelText('Personal Info (PII)');
    fireEvent.click(piiCheckbox);

    const noButton = screen.getByRole('button', { name: 'No' });
    fireEvent.click(noButton);

    const onlinePctInput = screen.getByPlaceholderText('Enter percentage (0–100)');
    fireEvent.change(onlinePctInput, { target: { value: '25' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(mockOnNext).toHaveBeenCalledWith(
      expect.objectContaining({
        recordsCount: '5000',
        useCloud: 'no',
        onlinePct: '25',
      })
    );
  });

  test('calls onNext with multiple sensitive data types selected', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const recordsInput = screen.getByPlaceholderText('Enter number of records');
    fireEvent.change(recordsInput, { target: { value: '8000' } });

    const piiCheckbox = screen.getByLabelText('Personal Info (PII)');
    const ssnCheckbox = screen.getByLabelText('Social Security Numbers');
    const emailCheckbox = screen.getByLabelText('Email Addresses');

    fireEvent.click(piiCheckbox);
    fireEvent.click(ssnCheckbox);
    fireEvent.click(emailCheckbox);

    const noButton = screen.getByRole('button', { name: 'No' });
    fireEvent.click(noButton);

    const onlinePctInput = screen.getByPlaceholderText('Enter percentage (0–100)');
    fireEvent.change(onlinePctInput, { target: { value: '60' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(mockOnNext).toHaveBeenCalledWith(
      expect.objectContaining({
        sensitive: expect.objectContaining({
          'Personal Info (PII)': true,
          'Social Security Numbers': true,
          'Email Addresses': true,
        }),
      })
    );
  });

  test('calls onBack when Back button is clicked', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const backButton = screen.getByRole('button', { name: /Back/i });
    fireEvent.click(backButton);

    expect(mockOnBack).toHaveBeenCalledTimes(1);
  });

  test('has proper labels for all form fields', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    expect(screen.getByText('Number of Records Stored (Customer Data)')).toBeInTheDocument();
    expect(screen.getByText('Types of Sensitive Data Collected')).toBeInTheDocument();
    expect(screen.getByText('Use of Cloud Providers')).toBeInTheDocument();
    expect(screen.getByText('Cloud Provider Details')).toBeInTheDocument();
    expect(screen.getByText('Percentage of Business Conducted Online')).toBeInTheDocument();
  });

  test('displays info icon for cloud provider details', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const infoIcons = screen.getAllByTestId('info-icon');
    expect(infoIcons.length).toBeGreaterThan(0);
  });

  test('displays database icon in form header', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    expect(screen.getByTestId('database-icon')).toBeInTheDocument();
  });

  test('records input has type number', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const recordsInput = screen.getByPlaceholderText('Enter number of records');
    expect(recordsInput).toHaveAttribute('type', 'number');
  });

  test('online percentage input has type number', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const onlinePctInput = screen.getByPlaceholderText('Enter percentage (0–100)');
    expect(onlinePctInput).toHaveAttribute('type', 'number');
  });

  test('online percentage input has min and max attributes', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const onlinePctInput = screen.getByPlaceholderText('Enter percentage (0–100)');
    expect(onlinePctInput).toHaveAttribute('min', '0');
    expect(onlinePctInput).toHaveAttribute('max', '100');
  });

  test('records input has min attribute', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

    const recordsInput = screen.getByPlaceholderText('Enter number of records');
    expect(recordsInput).toHaveAttribute('min', '0');
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
