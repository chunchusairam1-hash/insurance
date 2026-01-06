import React from 'react';

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import DataTechnologyAssessment from './DataTechnologyAssessment';
import { MemoryRouter } from 'react-router-dom';

describe('DataTechnologyAssessment', () => {
  const mockOnBack = jest.fn();
  const mockOnContinue = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  // 1. Component Rendering
  test('renders component with title and subtitle', () => {
    render(<MemoryRouter><DataTechnologyAssessment /></MemoryRouter>);
    expect(screen.getByText('Data & Technology Assessment')).toBeInTheDocument();
    expect(screen.getByText('Data storage and technology infrastructure details')).toBeInTheDocument();
  });

  test('renders all form fields', () => {
    render(<MemoryRouter><DataTechnologyAssessment /></MemoryRouter>);
    expect(screen.getByPlaceholderText(/enter percentage/i)).toBeInTheDocument();
    expect(screen.getByText('Types of Sensitive Data Collected')).toBeInTheDocument();
    expect(screen.getByText('Use of Cloud Providers')).toBeInTheDocument();
    expect(screen.getByText('Cloud Provider Details')).toBeInTheDocument();
  });

  test('renders all 12 sensitive data checkboxes', () => {
    render(<MemoryRouter><DataTechnologyAssessment /></MemoryRouter>);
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

  // 2. Form Validation - Records Count
  test('shows error when records count is empty on submit', async () => {
    render(<MemoryRouter><DataTechnologyAssessment onContinue={mockOnContinue} /></MemoryRouter>);
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(screen.getByText('Number of records is required')).toBeInTheDocument();
    });
    expect(mockOnContinue).not.toHaveBeenCalled();
  });

  test('shows error when records count is 0', async () => {
    render(<MemoryRouter><DataTechnologyAssessment onContinue={mockOnContinue} /></MemoryRouter>);
    const input = screen.getAllByRole('textbox')[0];
    fireEvent.change(input, { target: { value: '0' } });
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(screen.getByText('Number of records must be greater than 0')).toBeInTheDocument();
    });
  });

  test('shows error when records count is too large', async () => {
    render(<MemoryRouter><DataTechnologyAssessment onContinue={mockOnContinue} /></MemoryRouter>);
    const input = screen.getAllByRole('textbox')[0];
    fireEvent.change(input, { target: { value: '9999999999' } });
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(screen.getByText('Number of records is too large')).toBeInTheDocument();
    });
  });

  test('accepts valid records count', () => {
    render(<MemoryRouter><DataTechnologyAssessment /></MemoryRouter>);
    const input = screen.getAllByRole('textbox')[0];
    fireEvent.change(input, { target: { value: '50000' } });
    expect(input).toHaveValue('50000');
  });

  // 3. Input Formatting - Records Count
  test('formats records count to only allow digits', () => {
    render(<MemoryRouter><DataTechnologyAssessment /></MemoryRouter>);
    const input = screen.getAllByRole('textbox')[0];
    fireEvent.change(input, { target: { value: 'abc123def456' } });
    expect(input).toHaveValue('123456');
  });

  test('removes special characters from records count', () => {
    render(<MemoryRouter><DataTechnologyAssessment /></MemoryRouter>);
    const input = screen.getAllByRole('textbox')[0];
    fireEvent.change(input, { target: { value: '12-34.56' } });
    expect(input).toHaveValue('123456');
  });

  // 4. Sensitive Data Validation
  test('shows error when no sensitive data type is selected', async () => {
    render(<MemoryRouter><DataTechnologyAssessment onContinue={mockOnContinue} /></MemoryRouter>);
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(screen.getByText('Please select at least one type of sensitive data')).toBeInTheDocument();
    });
  });

  test('clears sensitive data error when option is selected', async () => {
    render(<MemoryRouter><DataTechnologyAssessment onContinue={mockOnContinue} /></MemoryRouter>);
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(screen.getByText('Please select at least one type of sensitive data')).toBeInTheDocument();
    });
    const checkbox = screen.getByText('Personal Info (PII)').closest('label')?.querySelector('input');
    fireEvent.click(checkbox!);
    await waitFor(() => {
      expect(screen.queryByText('Please select at least one type of sensitive data')).not.toBeInTheDocument();
    });
  });

  // 5. Sensitive Data Checkboxes
  test('toggles sensitive data checkbox on click', () => {
    render(<MemoryRouter><DataTechnologyAssessment /></MemoryRouter>);
    const checkbox = screen.getByText('Personal Info (PII)').closest('label')?.querySelector('input');
    expect(checkbox).not.toBeChecked();
    fireEvent.click(checkbox!);
    expect(checkbox).toBeChecked();
    fireEvent.click(checkbox!);
    expect(checkbox).not.toBeChecked();
  });

  test('allows multiple sensitive data types to be selected', () => {
    render(<MemoryRouter><DataTechnologyAssessment /></MemoryRouter>);
    const pii = screen.getByText('Personal Info (PII)').closest('label')?.querySelector('input');
    const ssn = screen.getByText('Social Security Numbers').closest('label')?.querySelector('input');
    fireEvent.click(pii!);
    fireEvent.click(ssn!);
    expect(pii).toBeChecked();
    expect(ssn).toBeChecked();
  });

  // 6. Cloud Provider Toggle
  test('defaults to "yes" for cloud provider usage', () => {
    render(<MemoryRouter><DataTechnologyAssessment /></MemoryRouter>);
    const yesButton = screen.getAllByRole('radio').find(btn => btn.getAttribute('aria-checked') === 'true');
    expect(yesButton).toHaveTextContent('yes');
  });

  test('switches cloud provider usage to "no"', () => {
    render(<MemoryRouter><DataTechnologyAssessment /></MemoryRouter>);
    const noButton = screen.getAllByRole('radio')[1];
    fireEvent.click(noButton);
    expect(noButton.getAttribute('aria-checked')).toBe('true');
  });

  test('clears cloud details when switching to "no"', () => {
    render(<MemoryRouter><DataTechnologyAssessment /></MemoryRouter>);
    const textarea = screen.getByPlaceholderText(/list your cloud providers/i);
    fireEvent.change(textarea, { target: { value: 'AWS S3, Azure' } });
    expect(textarea).toHaveValue('AWS S3, Azure');
    const noButton = screen.getAllByRole('radio')[1];
    fireEvent.click(noButton);
    expect(textarea).toHaveValue('');
  });

  test('disables cloud details textarea when "no" is selected', () => {
    render(<MemoryRouter><DataTechnologyAssessment /></MemoryRouter>);
    const noButton = screen.getAllByRole('radio')[1];
    fireEvent.click(noButton);
    const textarea = screen.getByPlaceholderText(/list your cloud providers/i);
    expect(textarea).toBeDisabled();
  });

  // 7. Cloud Details Validation
  test('shows error when cloud details is empty and useCloud is "yes"', async () => {
    render(<MemoryRouter><DataTechnologyAssessment onContinue={mockOnContinue} /></MemoryRouter>);
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(screen.getByText('Please provide cloud provider details')).toBeInTheDocument();
    });
  });

  test('shows error when cloud details is too short', async () => {
    render(<MemoryRouter><DataTechnologyAssessment onContinue={mockOnContinue} /></MemoryRouter>);
    const textarea = screen.getByPlaceholderText(/list your cloud providers/i);
    fireEvent.change(textarea, { target: { value: 'AWS' } });
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(screen.getByText(/minimum 10 characters/i)).toBeInTheDocument();
    });
  });

  test('shows error when cloud details exceeds 500 characters', async () => {
    render(<MemoryRouter><DataTechnologyAssessment onContinue={mockOnContinue} /></MemoryRouter>);
    const textarea = screen.getByPlaceholderText(/list your cloud providers/i);
    fireEvent.change(textarea, { target: { value: 'a'.repeat(501) } });
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(screen.getByText(/maximum 500 characters/i)).toBeInTheDocument();
    });
  });

  test('does not validate cloud details when useCloud is "no"', async () => {
    render(<MemoryRouter><DataTechnologyAssessment onContinue={mockOnContinue} /></MemoryRouter>);
    const noButton = screen.getAllByRole('radio')[1];
    fireEvent.click(noButton);
    const recordsInput = screen.getAllByRole('textbox')[0];
    fireEvent.change(recordsInput, { target: { value: '1000' } });
    const pii = screen.getByText('Personal Info (PII)').closest('label')?.querySelector('input');
    fireEvent.click(pii!);
    const pctInput = screen.getByPlaceholderText(/enter percentage/i);
    fireEvent.change(pctInput, { target: { value: '50' } });
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(screen.queryByText('Please provide cloud provider details')).not.toBeInTheDocument();
    });
  });

  // 8. Online Percentage Validation
  test('shows error when online percentage is empty', async () => {
    render(<MemoryRouter><DataTechnologyAssessment onContinue={mockOnContinue} /></MemoryRouter>);
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(screen.getByText('Online percentage is required')).toBeInTheDocument();
    });
  });

  test('shows error when online percentage is greater than 100', async () => {
    render(<MemoryRouter><DataTechnologyAssessment onContinue={mockOnContinue} /></MemoryRouter>);
    const input = screen.getByPlaceholderText(/enter percentage/i);
    fireEvent.change(input, { target: { value: '150' } });
    expect(input).toHaveValue('100');
  });

  test('accepts valid online percentage', () => {
    render(<MemoryRouter><DataTechnologyAssessment /></MemoryRouter>);
    const input = screen.getByPlaceholderText(/enter percentage/i);
    fireEvent.change(input, { target: { value: '75' } });
    expect(input).toHaveValue('75');
  });

  // 9. Input Formatting - Online Percentage
  test('formats online percentage to only allow digits', () => {
    render(<MemoryRouter><DataTechnologyAssessment /></MemoryRouter>);
    const input = screen.getByPlaceholderText(/enter percentage/i);
    fireEvent.change(input, { target: { value: 'abc50def' } });
    expect(input).toHaveValue('50');
  });

  test('caps online percentage at 100', () => {
    render(<MemoryRouter><DataTechnologyAssessment /></MemoryRouter>);
    const input = screen.getByPlaceholderText(/enter percentage/i);
    fireEvent.change(input, { target: { value: '999' } });
    expect(input).toHaveValue('100');
  });

  // 10. Form Submission
  test('calls onContinue with valid data', async () => {
    render(<MemoryRouter><DataTechnologyAssessment onContinue={mockOnContinue} /></MemoryRouter>);
    const recordsInput = screen.getAllByRole('textbox')[0];
    fireEvent.change(recordsInput, { target: { value: '10000' } });
    const pii = screen.getByText('Personal Info (PII)').closest('label')?.querySelector('input');
    fireEvent.click(pii!);
    const cloudDetails = screen.getByPlaceholderText(/list your cloud providers/i);
    fireEvent.change(cloudDetails, { target: { value: 'AWS S3, Google Cloud Storage' } });
    const pctInput = screen.getByPlaceholderText(/enter percentage/i);
    fireEvent.change(pctInput, { target: { value: '80' } });
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(mockOnContinue).toHaveBeenCalledWith(
        expect.objectContaining({
          recordsCount: '10000',
          onlinePct: '80',
          useCloud: 'yes',
          cloudDetails: 'AWS S3, Google Cloud Storage',
        })
      );
    });
  });

  test('does not call onContinue with invalid data', async () => {
    render(<MemoryRouter><DataTechnologyAssessment onContinue={mockOnContinue} /></MemoryRouter>);
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(screen.getByText('Number of records is required')).toBeInTheDocument();
    });
    expect(mockOnContinue).not.toHaveBeenCalled();
  });

  // 11. Navigation
  test('calls onBack when back button is clicked', () => {
    render(<MemoryRouter><DataTechnologyAssessment onBack={mockOnBack} /></MemoryRouter>);
    fireEvent.click(screen.getByText('Back'));
    expect(mockOnBack).toHaveBeenCalledTimes(1);
  });

  // 12. Initial Data
  test('renders with initial data', () => {
    const initialData: any = {
      recordsCount: '5000',
      onlinePct: '60',
      cloudDetails: 'AWS',
      useCloud: 'no',
      sensitive: { 'Personal Info (PII)': true },
    };
    render(<MemoryRouter><DataTechnologyAssessment initial={initialData} /></MemoryRouter>);
    const recordsInput = screen.getAllByRole('textbox')[0];
    expect(recordsInput).toHaveValue('5000');
    const pctInput = screen.getByPlaceholderText(/enter percentage/i);
    expect(pctInput).toHaveValue('60');
    const pii = screen.getByText('Personal Info (PII)').closest('label')?.querySelector('input');
    expect(pii).toBeChecked();
  });

  // 13. Error Clearing
  test('clears error when user starts typing in records count', async () => {
    render(<MemoryRouter><DataTechnologyAssessment onContinue={mockOnContinue} /></MemoryRouter>);
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(screen.getByText('Number of records is required')).toBeInTheDocument();
    });
    const input = screen.getAllByRole('textbox')[0];
    fireEvent.change(input, { target: { value: '1' } });
    expect(screen.queryByText('Number of records is required')).not.toBeInTheDocument();
  });

  test('clears error when user starts typing in online percentage', async () => {
    render(<MemoryRouter><DataTechnologyAssessment onContinue={mockOnContinue} /></MemoryRouter>);
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(screen.getByText('Online percentage is required')).toBeInTheDocument();
    });
    const input = screen.getByPlaceholderText(/enter percentage/i);
    fireEvent.change(input, { target: { value: '1' } });
    expect(screen.queryByText('Online percentage is required')).not.toBeInTheDocument();
  });
});
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
