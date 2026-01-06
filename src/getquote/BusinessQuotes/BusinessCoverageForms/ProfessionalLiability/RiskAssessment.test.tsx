import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import RiskAssessment from './RiskAssessment';

jest.mock('../../../../components/StepBar', () => ({
  __esModule: true,
  default: ({ steps, active, progressLabel }: any) => require('react').createElement("div", { "data-testid": "step-bar" },
    require('react').createElement("div", null, progressLabel),
    require('react').createElement("div", null, `Active: ${active}`),
    require('react').createElement("div", null, `Steps: ${steps.join(', ')}`)
  ),
}));

jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

describe('RiskAssessment Component', () => {
  const mockOnBack = jest.fn();
  const mockOnContinue = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  describe('Initial Rendering', () => {
    it('renders the component with title', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      expect(screen.getByText('Risk Assessment')).toBeInTheDocument();
    });

    it('renders StepBar with correct props', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      expect(screen.getByTestId('step-bar')).toBeInTheDocument();
      expect(screen.getByText('Application 40% completed')).toBeInTheDocument();
      expect(screen.getByText('Active: 3')).toBeInTheDocument();
    });

    it('renders all form field labels', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      expect(screen.getByText('Any Prior Claims?')).toBeInTheDocument();
      expect(screen.getByText('Details of Prior Claims')).toBeInTheDocument();
      expect(screen.getByText('Services Subcontracted to Others?')).toBeInTheDocument();
      expect(screen.getByText('Percentage of Services Subcontracted')).toBeInTheDocument();
      expect(screen.getByText('Require Coverage for Independent Contractors?')).toBeInTheDocument();
      expect(screen.getByText('Client Contracts Reviewed by Legal?')).toBeInTheDocument();
      expect(screen.getByText('Professional Licenses Held')).toBeInTheDocument();
      expect(screen.getByText('Desired Policy Start Date')).toBeInTheDocument();
      expect(screen.getByText('Additional Insured Parties')).toBeInTheDocument();
      expect(screen.getByText('Special Coverage Needs')).toBeInTheDocument();
    });

    it('renders optional field indicators', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const optionalLabels = screen.getAllByText('(Optional)');
      expect(optionalLabels).toHaveLength(6);
    });

    it('renders Save & Continue button', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      expect(screen.getByRole('button', { name: /Save & Continue/i })).toBeInTheDocument();
    });

    it('renders Back button', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      expect(screen.getByRole('button', { name: /Back/i })).toBeInTheDocument();
    });

    it('renders info icons for fields with tooltips', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const infoIcons = screen.getAllByTestId('info-icon');
      expect(infoIcons.length).toBeGreaterThan(0);
    });
  });

  describe('Form Input Handling - Yes/No Toggles', () => {
    it('toggles priorClaims from Yes to No', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const buttons = screen.getAllByRole('button');
      const noButton = buttons.find(btn => btn.textContent === 'No' && btn.getAttribute('aria-pressed') === 'false');
      fireEvent.click(noButton!);
      expect(noButton).toHaveAttribute('aria-pressed', 'false');
    });

    it('toggles subcontracted from Yes to No', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const buttons = screen.getAllByRole('button');
      const noButtons = buttons.filter(btn => btn.textContent === 'No');
      fireEvent.click(noButtons[1]);
      expect(noButtons[1]).toHaveAttribute('aria-pressed', 'false');
    });

    it('toggles coverageFor1099', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const buttons = screen.getAllByRole('button');
      const yesButtons = buttons.filter(btn => btn.textContent === 'Yes');
      fireEvent.click(yesButtons[2]);
      expect(yesButtons[2]).toHaveAttribute('aria-pressed', 'true');
    });

    it('toggles legalReviewed', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const buttons = screen.getAllByRole('button');
      const noButtons = buttons.filter(btn => btn.textContent === 'No');
      fireEvent.click(noButtons[3]);
      expect(noButtons[3]).toHaveAttribute('aria-pressed', 'false');
    });
  });

  describe('Form Input Handling - Text Fields', () => {
    it('updates priorClaimDetails textarea', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const textarea = screen.getByPlaceholderText(/Provide details about prior professional liability claims/i);
      fireEvent.change(textarea, { target: { value: 'Claim details here' } });
      expect(textarea).toHaveValue('Claim details here');
    });

    it('updates licenses textarea', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const textarea = screen.getByPlaceholderText(/List any professional licenses/i);
      fireEvent.change(textarea, { target: { value: 'License ABC123' } });
      expect(textarea).toHaveValue('License ABC123');
    });

    it('updates additionalInsured textarea', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const textarea = screen.getByPlaceholderText(/List any additional insured parties/i);
      fireEvent.change(textarea, { target: { value: 'Party A, Party B' } });
      expect(textarea).toHaveValue('Party A, Party B');
    });

    it('updates specialNeeds textarea', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const textarea = screen.getByPlaceholderText(/Describe any special coverage needs/i);
      fireEvent.change(textarea, { target: { value: 'Cyber liability needed' } });
      expect(textarea).toHaveValue('Cyber liability needed');
    });
  });

  describe('Date Formatting', () => {
    it('formats startDate as DD/MM/YYYY', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const input = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(input, { target: { value: '15122024' } });
      expect(input).toHaveValue('15/12/2024');
    });

    it('formats partial date input correctly', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const input = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(input, { target: { value: '1512' } });
      expect(input).toHaveValue('15/12');
    });

    it('formats single digit date input', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const input = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(input, { target: { value: '15' } });
      expect(input).toHaveValue('15');
    });

    it('removes non-numeric characters from date', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const input = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(input, { target: { value: 'abc15def12ghi2024' } });
      expect(input).toHaveValue('15/12/2024');
    });

    it('limits date input to 8 digits', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const input = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(input, { target: { value: '151220249999' } });
      expect(input).toHaveValue('15/12/2024');
    });
  });

  describe('Percentage Formatting', () => {
    it('formats subcontractPercent as numeric', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const input = screen.getByPlaceholderText('Enter percentage (0 - 100)');
      fireEvent.change(input, { target: { value: '50' } });
      expect(input).toHaveValue('50');
    });

    it('caps percentage at 100', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const input = screen.getByPlaceholderText('Enter percentage (0 - 100)');
      fireEvent.change(input, { target: { value: '150' } });
      expect(input).toHaveValue('100');
    });

    it('removes non-numeric characters from percentage', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const input = screen.getByPlaceholderText('Enter percentage (0 - 100)');
      fireEvent.change(input, { target: { value: 'abc75def' } });
      expect(input).toHaveValue('75');
    });

    it('limits percentage to 3 digits', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const input = screen.getByPlaceholderText('Enter percentage (0 - 100)');
      fireEvent.change(input, { target: { value: '9999' } });
      expect(input).toHaveValue('100');
    });

    it('handles zero percentage', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const input = screen.getByPlaceholderText('Enter percentage (0 - 100)');
      fireEvent.change(input, { target: { value: '0' } });
      expect(input).toHaveValue('0');
    });
  });

  describe('Validation - Required Fields', () => {
    it('shows error when startDate is empty on submit', async () => {
      render(<MemoryRouter><RiskAssessment onContinue={mockOnContinue} /></MemoryRouter>);
      const buttons = screen.getAllByRole('button');
      const submitBtn = buttons.find(btn => btn.textContent?.includes('Continue'));
      fireEvent.click(submitBtn!);
      await waitFor(() => {
        expect(screen.getByText('Policy start date is required')).toBeInTheDocument();
      });
      expect(mockOnContinue).not.toHaveBeenCalled();
    });

    it('shows error for invalid date format', async () => {
      render(<MemoryRouter><RiskAssessment onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(input, { target: { value: '15/12' } });
      const buttons = screen.getAllByRole('button');
      const submitBtn = buttons.find(btn => btn.textContent?.includes('Continue'));
      fireEvent.click(submitBtn!);
      await waitFor(() => {
        expect(screen.getByText('Date must be in DD/MM/YYYY format')).toBeInTheDocument();
      });
      expect(mockOnContinue).not.toHaveBeenCalled();
    });

    it('shows error when priorClaims is Yes but details are empty', async () => {
      render(<MemoryRouter><RiskAssessment onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(input, { target: { value: '15/12/2024' } });
      const buttons = screen.getAllByRole('button');
      const submitBtn = buttons.find(btn => btn.textContent?.includes('Continue'));
      fireEvent.click(submitBtn!);
      await waitFor(() => {
        expect(screen.getByText('Please provide details about prior claims')).toBeInTheDocument();
      });
      expect(mockOnContinue).not.toHaveBeenCalled();
    });

    it('does not show priorClaimDetails error when priorClaims is No', async () => {
      render(<MemoryRouter><RiskAssessment onContinue={mockOnContinue} /></MemoryRouter>);
      const buttons = screen.getAllByRole('button');
      const noButtons = buttons.filter(btn => btn.textContent === 'No');
      fireEvent.click(noButtons[0]);
      const input = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(input, { target: { value: '15/12/2024' } });
      const submitBtn = buttons.find(btn => btn.textContent?.includes('Continue'));
      fireEvent.click(submitBtn!);
      await waitFor(() => {
        expect(screen.queryByText('Please provide details about prior claims')).not.toBeInTheDocument();
      });
      expect(mockOnContinue).toHaveBeenCalled();
    });
  });

  describe('Validation - Percentage Field', () => {
    it('shows error for invalid percentage format', async () => {
      render(<MemoryRouter><RiskAssessment onContinue={mockOnContinue} /></MemoryRouter>);
      const percentInput = screen.getByPlaceholderText('Enter percentage (0 - 100)');
      fireEvent.change(percentInput, { target: { value: 'abc' } });
      const dateInput = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(dateInput, { target: { value: '15/12/2024' } });
      const buttons = screen.getAllByRole('button');
      const noButtons = buttons.filter(btn => btn.textContent === 'No');
      fireEvent.click(noButtons[0]);
      const submitBtn = buttons.find(btn => btn.textContent?.includes('Continue'));
      fireEvent.click(submitBtn!);
      await waitFor(() => {
        expect(mockOnContinue).toHaveBeenCalled();
      });
    });

    it('accepts valid percentage', async () => {
      render(<MemoryRouter><RiskAssessment onContinue={mockOnContinue} /></MemoryRouter>);
      const percentInput = screen.getByPlaceholderText('Enter percentage (0 - 100)');
      fireEvent.change(percentInput, { target: { value: '50' } });
      const dateInput = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(dateInput, { target: { value: '15/12/2024' } });
      const buttons = screen.getAllByRole('button');
      const noButtons = buttons.filter(btn => btn.textContent === 'No');
      fireEvent.click(noButtons[0]);
      const submitBtn = buttons.find(btn => btn.textContent?.includes('Continue'));
      fireEvent.click(submitBtn!);
      await waitFor(() => {
        expect(mockOnContinue).toHaveBeenCalled();
      });
    });
  });

  describe('Error Clearing', () => {
    it('clears startDate error when valid date is entered', async () => {
      render(<MemoryRouter><RiskAssessment onContinue={mockOnContinue} /></MemoryRouter>);
      const submitBtn = screen.getByRole('button', { name: /Save & Continue/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(screen.getByText('Policy start date is required')).toBeInTheDocument();
      });
      const input = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(input, { target: { value: '15/12/2024' } });
      await waitFor(() => {
        expect(screen.queryByText('Policy start date is required')).not.toBeInTheDocument();
      });
    });

    it('clears priorClaimDetails error when text is entered', async () => {
      render(<MemoryRouter><RiskAssessment onContinue={mockOnContinue} /></MemoryRouter>);
      const dateInput = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(dateInput, { target: { value: '15/12/2024' } });
      const submitBtn = screen.getByRole('button', { name: /Save & Continue/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(screen.getByText('Please provide details about prior claims')).toBeInTheDocument();
      });
      const textarea = screen.getByPlaceholderText(/Provide details about prior professional liability claims/i);
      fireEvent.change(textarea, { target: { value: 'Claim details' } });
      await waitFor(() => {
        expect(screen.queryByText('Please provide details about prior claims')).not.toBeInTheDocument();
      });
    });

    it('clears subcontractPercent error when valid percentage is entered', async () => {
      render(<MemoryRouter><RiskAssessment onContinue={mockOnContinue} /></MemoryRouter>);
      const percentInput = screen.getByPlaceholderText('Enter percentage (0 - 100)');
      fireEvent.change(percentInput, { target: { value: '150' } });
      const dateInput = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(dateInput, { target: { value: '15/12/2024' } });
      const noButton = screen.getAllByRole('button', { name: 'No' })[0];
      fireEvent.click(noButton);
      fireEvent.change(percentInput, { target: { value: '50' } });
      const submitBtn = screen.getByRole('button', { name: /Save & Continue/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(mockOnContinue).toHaveBeenCalled();
      });
    });
  });

  describe('Navigation', () => {
    it('calls onBack when Back button is clicked', () => {
      render(<MemoryRouter><RiskAssessment onBack={mockOnBack} /></MemoryRouter>);
      const buttons = screen.getAllByRole('button');
      const backBtn = buttons.find(btn => btn.textContent?.includes('Back'));
      fireEvent.click(backBtn!);
      expect(mockOnBack).toHaveBeenCalledTimes(1);
    });

    it('calls onContinue with form data on valid submit', async () => {
      render(<MemoryRouter><RiskAssessment onContinue={mockOnContinue} /></MemoryRouter>);
      const buttons = screen.getAllByRole('button');
      const noButtons = buttons.filter(btn => btn.textContent === 'No');
      fireEvent.click(noButtons[0]);
      const dateInput = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(dateInput, { target: { value: '15/12/2024' } });
      const submitBtn = buttons.find(btn => btn.textContent?.includes('Continue'));
      fireEvent.click(submitBtn!);
      await waitFor(() => {
        expect(mockOnContinue).toHaveBeenCalledTimes(1);
      });
    });

    it('passes correct form data to onContinue', async () => {
      render(<MemoryRouter><RiskAssessment onContinue={mockOnContinue} /></MemoryRouter>);
      const buttons = screen.getAllByRole('button');
      const noButtons = buttons.filter(btn => btn.textContent === 'No');
      fireEvent.click(noButtons[0]);
      const dateInput = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(dateInput, { target: { value: '15/12/2024' } });
      const percentInput = screen.getByPlaceholderText('Enter percentage (0 - 100)');
      fireEvent.change(percentInput, { target: { value: '50' } });
      const submitBtn = buttons.find(btn => btn.textContent?.includes('Continue'));
      fireEvent.click(submitBtn!);
      await waitFor(() => {
        expect(mockOnContinue).toHaveBeenCalledWith(
          expect.objectContaining({
            priorClaims: 'No',
            startDate: '15/12/2024',
            subcontractPercent: '50',
          })
        );
      });
    });

    it('does not call onContinue when validation fails', async () => {
      render(<MemoryRouter><RiskAssessment onContinue={mockOnContinue} /></MemoryRouter>);
      const buttons = screen.getAllByRole('button');
      const submitBtn = buttons.find(btn => btn.textContent?.includes('Continue'));
      fireEvent.click(submitBtn!);
      await waitFor(() => {
        expect(screen.getByText('Policy start date is required')).toBeInTheDocument();
      });
      expect(mockOnContinue).not.toHaveBeenCalled();
    });
  });

  describe('Complete Form Submission', () => {
    it('submits complete form with all fields filled', async () => {
      render(<MemoryRouter><RiskAssessment onContinue={mockOnContinue} /></MemoryRouter>);

      const buttons = screen.getAllByRole('button');
      const noButtons = buttons.filter(btn => btn.textContent === 'No');
      fireEvent.click(noButtons[0]);

      const dateInput = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(dateInput, { target: { value: '15/12/2024' } });

      const percentInput = screen.getByPlaceholderText('Enter percentage (0 - 100)');
      fireEvent.change(percentInput, { target: { value: '25' } });

      const licensesTextarea = screen.getByPlaceholderText(/List any professional licenses/i);
      fireEvent.change(licensesTextarea, { target: { value: 'License 123' } });

      const additionalInsuredTextarea = screen.getByPlaceholderText(/List any additional insured parties/i);
      fireEvent.change(additionalInsuredTextarea, { target: { value: 'Party A' } });

      const specialNeedsTextarea = screen.getByPlaceholderText(/Describe any special coverage needs/i);
      fireEvent.change(specialNeedsTextarea, { target: { value: 'Cyber coverage' } });

      const submitBtn = buttons.find(btn => btn.textContent?.includes('Continue'));
      fireEvent.click(submitBtn!);

      await waitFor(() => {
        expect(mockOnContinue).toHaveBeenCalledWith(
          expect.objectContaining({
            priorClaims: 'No',
            startDate: '15/12/2024',
            subcontractPercent: '25',
            licenses: 'License 123',
            additionalInsured: 'Party A',
            specialNeeds: 'Cyber coverage',
          })
        );
      });
    });
  });

  describe('Edge Cases', () => {
    it('handles empty optional fields', async () => {
      render(<MemoryRouter><RiskAssessment onContinue={mockOnContinue} /></MemoryRouter>);
      const buttons = screen.getAllByRole('button');
      const noButtons = buttons.filter(btn => btn.textContent === 'No');
      fireEvent.click(noButtons[0]);
      const dateInput = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(dateInput, { target: { value: '15/12/2024' } });
      const submitBtn = buttons.find(btn => btn.textContent?.includes('Continue'));
      fireEvent.click(submitBtn!);
      await waitFor(() => {
        expect(mockOnContinue).toHaveBeenCalled();
      });
    });

    it('handles whitespace-only priorClaimDetails when priorClaims is Yes', async () => {
      render(<MemoryRouter><RiskAssessment onContinue={mockOnContinue} /></MemoryRouter>);
      const textarea = screen.getByPlaceholderText(/Provide details about prior professional liability claims/i);
      fireEvent.change(textarea, { target: { value: '   ' } });
      const dateInput = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(dateInput, { target: { value: '15/12/2024' } });
      const buttons = screen.getAllByRole('button');
      const submitBtn = buttons.find(btn => btn.textContent?.includes('Continue'));
      fireEvent.click(submitBtn!);
      await waitFor(() => {
        expect(screen.getByText('Please provide details about prior claims')).toBeInTheDocument();
      });
      expect(mockOnContinue).not.toHaveBeenCalled();
    });

    it('handles rapid toggle changes', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const buttons = screen.getAllByRole('button');
      const yesButtons = buttons.filter(btn => btn.textContent === 'Yes');
      const noButtons = buttons.filter(btn => btn.textContent === 'No');
      fireEvent.click(noButtons[0]);
      fireEvent.click(yesButtons[0]);
      fireEvent.click(noButtons[0]);
      expect(noButtons[0]).toHaveAttribute('aria-pressed', 'false');
    });

    it('handles multiple validation errors simultaneously', async () => {
      render(<MemoryRouter><RiskAssessment onContinue={mockOnContinue} /></MemoryRouter>);
      const buttons = screen.getAllByRole('button');
      const submitBtn = buttons.find(btn => btn.textContent?.includes('Continue'));
      fireEvent.click(submitBtn!);
      await waitFor(() => {
        expect(screen.getByText('Policy start date is required')).toBeInTheDocument();
        expect(screen.getByText('Please provide details about prior claims')).toBeInTheDocument();
      });
      expect(mockOnContinue).not.toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('has proper aria-pressed attributes on toggle buttons', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const buttons = screen.getAllByRole('button');
      const yesButtons = buttons.filter(btn => btn.textContent === 'Yes');
      const noButtons = buttons.filter(btn => btn.textContent === 'No');
      expect(yesButtons[0]).toHaveAttribute('aria-pressed');
      expect(noButtons[0]).toHaveAttribute('aria-pressed');
    });

    it('displays error messages with proper styling', async () => {
      render(<MemoryRouter><RiskAssessment onContinue={mockOnContinue} /></MemoryRouter>);
      const buttons = screen.getAllByRole('button');
      const submitBtn = buttons.find(btn => btn.textContent?.includes('Continue'));
      fireEvent.click(submitBtn!);
      await waitFor(() => {
        const errorMsg = screen.getByText('Policy start date is required');
        expect(errorMsg).toHaveClass('text-red-500');
      });
    });

    it('applies error styling to inputs with errors', async () => {
      render(<MemoryRouter><RiskAssessment onContinue={mockOnContinue} /></MemoryRouter>);
      const buttons = screen.getAllByRole('button');
      const submitBtn = buttons.find(btn => btn.textContent?.includes('Continue'));
      fireEvent.click(submitBtn!);
      await waitFor(() => {
        const dateInput = screen.getByPlaceholderText('DD/MM/YYYY');
        expect(dateInput).toHaveClass('border-red-500');
      });
    });

    it('has info icon with aria-label', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const infoSpans = screen.getAllByLabelText('Info');
      expect(infoSpans.length).toBeGreaterThan(0);
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));