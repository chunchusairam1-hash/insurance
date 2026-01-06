import React from 'react';

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import CoveragePreferences from './CoveragePreferences';
import { MemoryRouter } from 'react-router-dom';

describe('CoveragePreferences', () => {
  const mockOnBack = jest.fn();
  const mockOnContinue = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  // 1. Component Rendering
  test('renders component with title and subtitle', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    expect(screen.getByText('Coverage Preferences')).toBeInTheDocument();
    expect(screen.getByText('Coverage history & Desired coverage')).toBeInTheDocument();
  });

  test('renders all form fields', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    expect(screen.getByText('Prior Cyber Insurance Coverage?')).toBeInTheDocument();
    expect(screen.getByText('Previous Insurer *')).toBeInTheDocument();
    expect(screen.getByText('Any Prior Cyber Incidents or Breaches?')).toBeInTheDocument();
    expect(screen.getByText(/Desired Coverage Start Date/)).toBeInTheDocument();
    expect(screen.getByText('Desired Coverage Limit *')).toBeInTheDocument();
    expect(screen.getByText('Desired Deductible *')).toBeInTheDocument();
  });

  test('renders default values', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    const selects = screen.getAllByRole('combobox');
    expect(selects[0]).toHaveValue('$2,000,000');
    expect(selects[1]).toHaveValue('$1,500');
  });

  // 2. Date Formatting
  test('formats start date input as DD/MM/YYYY', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(inputs[1], { target: { value: '15122024' } });
    expect(inputs[1]).toHaveValue('15/12/2024');
  });

  test('formats partial date input correctly', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(inputs[1], { target: { value: '1512' } });
    expect(inputs[1]).toHaveValue('15/12');
  });

  test('removes non-numeric characters from date', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(inputs[1], { target: { value: 'abc15def12ghi2024' } });
    expect(inputs[1]).toHaveValue('15/12/2024');
  });

  // 3. Start Date Validation
  test('shows error when start date is empty', async () => {
    render(<MemoryRouter><CoveragePreferences onContinue={mockOnContinue} /></MemoryRouter>);
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(screen.getByText('Coverage start date is required')).toBeInTheDocument();
    });
    expect(mockOnContinue).not.toHaveBeenCalled();
  });

  test('shows error for invalid start date format', async () => {
    render(<MemoryRouter><CoveragePreferences onContinue={mockOnContinue} /></MemoryRouter>);
    const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(inputs[1], { target: { value: '99/99/2024' } });
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(screen.getByText(/valid date in DD\/MM\/YYYY format/)).toBeInTheDocument();
    });
  });

  test('shows error when start date is in the past', async () => {
    render(<MemoryRouter><CoveragePreferences onContinue={mockOnContinue} /></MemoryRouter>);
    const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(inputs[1], { target: { value: '01/01/2020' } });
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(screen.getByText('Start date cannot be in the past')).toBeInTheDocument();
    });
  });

  // 4. Prior Coverage Conditional Fields
  test('disables previous insurer when prior coverage is no', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    const noButton = screen.getAllByRole('radio')[1];
    fireEvent.click(noButton);
    const insurerInput = screen.getByPlaceholderText('Enter insurer name');
    expect(insurerInput).toBeDisabled();
  });

  test('clears previous insurer when switching to no', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    const insurerInput = screen.getByPlaceholderText('Enter insurer name');
    fireEvent.change(insurerInput, { target: { value: 'Test Insurer' } });
    expect(insurerInput).toHaveValue('Test Insurer');

    const noButton = screen.getAllByRole('radio')[1];
    fireEvent.click(noButton);
    expect(insurerInput).toHaveValue('');
  });

  test('validates previous insurer when prior coverage is yes', async () => {
    render(<MemoryRouter><CoveragePreferences onContinue={mockOnContinue} /></MemoryRouter>);
    const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(inputs[1], { target: { value: '15/12/2025' } });
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(screen.getByText('Previous insurer name is required')).toBeInTheDocument();
    });
  });

  test('shows error when previous insurer is too short', async () => {
    render(<MemoryRouter><CoveragePreferences onContinue={mockOnContinue} /></MemoryRouter>);
    const insurerInput = screen.getByPlaceholderText('Enter insurer name');
    fireEvent.change(insurerInput, { target: { value: 'A' } });
    const dateInputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(dateInputs[1], { target: { value: '15/12/2026' } });
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(screen.getByText('Insurer name must be at least 2 characters')).toBeInTheDocument();
    });
  });

  test('does not validate previous insurer when prior coverage is no', async () => {
    render(<MemoryRouter><CoveragePreferences onContinue={mockOnContinue} /></MemoryRouter>);
    const radioButtons = screen.getAllByRole('radio');
    fireEvent.click(radioButtons[1]); // Prior coverage no
    fireEvent.click(radioButtons[3]); // Prior incidents no
    const dateInputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(dateInputs[1], { target: { value: '15/12/2026' } });
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(mockOnContinue).toHaveBeenCalled();
    });
  });

  // 5. Prior Incidents Conditional Fields
  test('disables incident description when prior incidents is no', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    const radioButtons = screen.getAllByRole('radio');
    const noButton = radioButtons[3]; // Second yes/no group
    fireEvent.click(noButton);
    const textarea = screen.getByPlaceholderText(/Describe the cyber incidents/);
    expect(textarea).toBeDisabled();
  });

  test('clears incident description when switching to no', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    const textarea = screen.getByPlaceholderText(/Describe the cyber incidents/);
    fireEvent.change(textarea, { target: { value: 'Test incident description' } });
    expect(textarea).toHaveValue('Test incident description');

    const radioButtons = screen.getAllByRole('radio');
    const noButton = radioButtons[3];
    fireEvent.click(noButton);
    expect(textarea).toHaveValue('');
  });

  test('validates incident description when prior incidents is yes', async () => {
    render(<MemoryRouter><CoveragePreferences onContinue={mockOnContinue} /></MemoryRouter>);
    const insurerInput = screen.getByPlaceholderText('Enter insurer name');
    fireEvent.change(insurerInput, { target: { value: 'Test Insurer' } });
    const dateInputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(dateInputs[1], { target: { value: '15/12/2026' } });
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(screen.getByText('Please describe the prior incidents')).toBeInTheDocument();
    });
  });

  test('shows error when incident description is too short', async () => {
    render(<MemoryRouter><CoveragePreferences onContinue={mockOnContinue} /></MemoryRouter>);
    const textarea = screen.getByPlaceholderText(/Describe the cyber incidents/);
    fireEvent.change(textarea, { target: { value: 'Short' } });
    const insurerInput = screen.getByPlaceholderText('Enter insurer name');
    fireEvent.change(insurerInput, { target: { value: 'Test Insurer' } });
    const dateInputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(dateInputs[1], { target: { value: '15/12/2026' } });
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(screen.getByText(/minimum 20 characters/)).toBeInTheDocument();
    });
  });

  test('shows error when incident description exceeds 1000 characters', async () => {
    render(<MemoryRouter><CoveragePreferences onContinue={mockOnContinue} /></MemoryRouter>);
    const textarea = screen.getByPlaceholderText(/Describe the cyber incidents/);
    fireEvent.change(textarea, { target: { value: 'a'.repeat(1001) } });
    const insurerInput = screen.getByPlaceholderText('Enter insurer name');
    fireEvent.change(insurerInput, { target: { value: 'Test Insurer' } });
    const dateInputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(dateInputs[1], { target: { value: '15/12/2026' } });
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(screen.getByText(/maximum 1000 characters/)).toBeInTheDocument();
    });
  });

  // 6. Select Fields
  test('changes coverage limit', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    const selects = screen.getAllByRole('combobox');
    fireEvent.change(selects[0], { target: { value: '$5,000,000' } });
    expect(selects[0]).toHaveValue('$5,000,000');
  });

  test('changes deductible', () => {
    render(<MemoryRouter><CoveragePreferences /></MemoryRouter>);
    const selects = screen.getAllByRole('combobox');
    fireEvent.change(selects[1], { target: { value: '$5,000' } });
    expect(selects[1]).toHaveValue('$5,000');
  });

  // 7. Optional Fields Character Limits
  test('shows error when compliance requirements exceed 500 characters', async () => {
    render(<MemoryRouter><CoveragePreferences onContinue={mockOnContinue} /></MemoryRouter>);
    const textarea = screen.getByPlaceholderText(/regulatory or compliance requirements/);
    fireEvent.change(textarea, { target: { value: 'a'.repeat(501) } });
    const insurerInput = screen.getByPlaceholderText('Enter insurer name');
    fireEvent.change(insurerInput, { target: { value: 'Test Insurer' } });
    const dateInputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(dateInputs[1], { target: { value: '15/12/2026' } });
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(screen.getByText(/Compliance requirements description is too long/)).toBeInTheDocument();
    });
  });

  test('shows error when vendors exceed 500 characters', async () => {
    render(<MemoryRouter><CoveragePreferences onContinue={mockOnContinue} /></MemoryRouter>);
    const textarea = screen.getByPlaceholderText(/third-party vendors/);
    fireEvent.change(textarea, { target: { value: 'a'.repeat(501) } });
    const insurerInput = screen.getByPlaceholderText('Enter insurer name');
    fireEvent.change(insurerInput, { target: { value: 'Test Insurer' } });
    const dateInputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(dateInputs[1], { target: { value: '15/12/2026' } });
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(screen.getByText(/Vendors description is too long/)).toBeInTheDocument();
    });
  });

  test('shows error when special notes exceed 500 characters', async () => {
    render(<MemoryRouter><CoveragePreferences onContinue={mockOnContinue} /></MemoryRouter>);
    const textarea = screen.getByPlaceholderText(/special requirements/);
    fireEvent.change(textarea, { target: { value: 'a'.repeat(501) } });
    const insurerInput = screen.getByPlaceholderText('Enter insurer name');
    fireEvent.change(insurerInput, { target: { value: 'Test Insurer' } });
    const dateInputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(dateInputs[1], { target: { value: '15/12/2026' } });
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(screen.getByText(/Special notes is too long/)).toBeInTheDocument();
    });
  });

  // 8. Form Submission
  test('calls onContinue with valid data when prior coverage is yes', async () => {
    render(<MemoryRouter><CoveragePreferences onContinue={mockOnContinue} /></MemoryRouter>);

    const insurerInput = screen.getByPlaceholderText('Enter insurer name');
    fireEvent.change(insurerInput, { target: { value: 'Test Insurer' } });

    const incidentDesc = screen.getByPlaceholderText(/Describe the cyber incidents/);
    fireEvent.change(incidentDesc, { target: { value: 'This is a detailed description of the cyber incident that occurred last year.' } });

    const dateInputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(dateInputs[1], { target: { value: '15/12/2026' } });

    fireEvent.click(screen.getByText(/save & continue/i));

    await waitFor(() => {
      expect(mockOnContinue).toHaveBeenCalledWith(
        expect.objectContaining({
          priorCoverage: 'yes',
          previousInsurer: 'Test Insurer',
          startDate: '15/12/2026',
          priorIncidents: 'yes',
        })
      );
    });
  });

  test('calls onContinue with valid data when prior coverage is no', async () => {
    render(<MemoryRouter><CoveragePreferences onContinue={mockOnContinue} /></MemoryRouter>);

    const radioButtons = screen.getAllByRole('radio');
    fireEvent.click(radioButtons[1]); // Prior coverage no
    fireEvent.click(radioButtons[3]); // Prior incidents no

    const dateInputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(dateInputs[1], { target: { value: '15/12/2026' } });

    fireEvent.click(screen.getByText(/save & continue/i));

    await waitFor(() => {
      expect(mockOnContinue).toHaveBeenCalledWith(
        expect.objectContaining({
          priorCoverage: 'no',
          previousInsurer: '',
          priorIncidents: 'no',
          incidentDesc: '',
        })
      );
    });
  });

  // 9. Navigation
  test('calls onBack when back button is clicked', () => {
    render(<MemoryRouter><CoveragePreferences onBack={mockOnBack} /></MemoryRouter>);
    fireEvent.click(screen.getByText('Back'));
    expect(mockOnBack).toHaveBeenCalledTimes(1);
  });

  // 10. Initial Data
  test('renders with initial data', () => {
    const initialData: any = {
      priorCoverage: 'no',
      startDate: '20/12/2025',
      coverageLimit: '$5,000,000',
      deductible: '$5,000',
    };
    render(<MemoryRouter><CoveragePreferences initial={initialData} /></MemoryRouter>);

    const radioButtons = screen.getAllByRole('radio');
    expect(radioButtons[1].getAttribute('aria-checked')).toBe('true');

    const dateInputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
    expect(dateInputs[1]).toHaveValue('20/12/2025');

    const selects = screen.getAllByRole('combobox');
    expect(selects[0]).toHaveValue('$5,000,000');
    expect(selects[1]).toHaveValue('$5,000');
  });

  // 11. Error Clearing
  test('clears start date error when user starts typing', async () => {
    render(<MemoryRouter><CoveragePreferences onContinue={mockOnContinue} /></MemoryRouter>);
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(screen.getByText('Coverage start date is required')).toBeInTheDocument();
    });
    const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(inputs[1], { target: { value: '1' } });
    expect(screen.queryByText('Coverage start date is required')).not.toBeInTheDocument();
  });

  test('clears previous insurer error when user starts typing', async () => {
    render(<MemoryRouter><CoveragePreferences onContinue={mockOnContinue} /></MemoryRouter>);
    const dateInputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(dateInputs[1], { target: { value: '15/12/2025' } });
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(screen.getByText('Previous insurer name is required')).toBeInTheDocument();
    });
    const insurerInput = screen.getByPlaceholderText('Enter insurer name');
    fireEvent.change(insurerInput, { target: { value: 'T' } });
    expect(screen.queryByText('Previous insurer name is required')).not.toBeInTheDocument();
  });


});
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
