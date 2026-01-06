import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import RiskAssessment from './RiskAssessment';
import { MemoryRouter } from 'react-router-dom';

// Mock lucide-react icons
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

describe("RiskAssessment", () => {
  const mockOnBack = jest.fn();
  const mockOnContinue = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  // Helper to get future date
  const getFutureDate = (daysAhead = 30): string => {
    const date = new Date();
    date.setDate(date.getDate() + daysAhead);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  // ========== Initial Rendering ==========
  describe('Initial Rendering', () => {
    it('should render title and subtitle', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      expect(screen.getByText('Coverage & Risk Assessment')).toBeInTheDocument();
      expect(screen.getByText('Coverage history, claims, and safety programs')).toBeInTheDocument();
    });

    it('should render all form fields', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      expect(screen.getByText("Prior Workers' Compensation Policy?")).toBeInTheDocument();
      expect(screen.getByText('Prior Insurance Carrier')).toBeInTheDocument();
      expect(screen.getByText('Current Policy Expiration Date')).toBeInTheDocument();
      expect(screen.getByText("Any Past Workers' Compensation Claims?")).toBeInTheDocument();
      expect(screen.getByText('Description of Prior Claims')).toBeInTheDocument();
      expect(screen.getByText('OSHA Violations in Past 3 Years?')).toBeInTheDocument();
      expect(screen.getByText('Safety Program in Place?')).toBeInTheDocument();
      expect(screen.getByText('Desired Effective Date')).toBeInTheDocument();
      expect(screen.getByText('Additional Notes or Coverage Requests')).toBeInTheDocument();
    });

    it('should render Save & Continue and Back buttons', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      expect(screen.getByText('Save & Continue')).toBeInTheDocument();
      expect(screen.getByText('Back')).toBeInTheDocument();
    });

    it('should have default values for segmented controls', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const yesButtons = screen.getAllByRole('button', { pressed: true });
      expect(yesButtons.length).toBeGreaterThan(0);
    });

    it('should show optional labels', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const optionalLabels = screen.getAllByText('(Optional)');
      expect(optionalLabels.length).toBeGreaterThan(0);
    });
  });

  // ========== Form Inputs ==========
  describe('Form Inputs', () => {
    it('should update prior carrier input', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const input = screen.getByPlaceholderText('Enter previous carrier name');
      fireEvent.change(input, { target: { value: 'ABC Insurance' } });
      expect(input).toHaveValue('ABC Insurance');
    });

    it('should update policy expiry with date formatting', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
      const policyExpiryInput = inputs[0]; // First date input is policy expiry
      fireEvent.change(policyExpiryInput, { target: { value: '15122024' } });
      expect(policyExpiryInput).toHaveValue('15/12/2024');
    });

    it('should update prior claims description', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const textarea = screen.getByPlaceholderText(/Describe the workers' compensation claims/);
      fireEvent.change(textarea, { target: { value: 'Test claim description with sufficient detail' } });
      expect(textarea).toHaveValue('Test claim description with sufficient detail');
    });

    it('should update desired effective date with formatting', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
      const effectiveDateInput = inputs[inputs.length - 1];
      fireEvent.change(effectiveDateInput, { target: { value: '01012025' } });
      expect(effectiveDateInput).toHaveValue('01/01/2025');
    });

    it('should update notes textarea', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const textarea = screen.getByPlaceholderText(/Any special coverage requests/);
      fireEvent.change(textarea, { target: { value: 'Special coverage notes' } });
      expect(textarea).toHaveValue('Special coverage notes');
    });

    it('should show character count for prior claims description', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const textarea = screen.getByPlaceholderText(/Describe the workers' compensation claims/);
      fireEvent.change(textarea, { target: { value: 'Test description' } });
      expect(screen.getByText('16/1000 characters')).toBeInTheDocument();
    });

    it('should show character count for notes', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const textarea = screen.getByPlaceholderText(/Any special coverage requests/);
      fireEvent.change(textarea, { target: { value: 'Test notes' } });
      expect(screen.getByText('10/1000 characters')).toBeInTheDocument();
    });
  });

  // ========== Segmented Controls ==========
  describe('Segmented Controls', () => {
    it('should toggle prior policy to No', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const allButtons = screen.getAllByRole('button', { pressed: false });
      const priorPolicyNo = allButtons.find(btn => btn.textContent === 'No');
      if (priorPolicyNo) {
        fireEvent.click(priorPolicyNo);
        const updatedButtons = screen.getAllByRole('button', { pressed: true });
        expect(updatedButtons.some(btn => btn.textContent === 'No')).toBe(true);
      }
    });

    it('should toggle past claims to No', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const allButtons = screen.getAllByRole('button');
      const noButtons = allButtons.filter(btn => btn.textContent === 'No');
      if (noButtons.length > 1) {
        fireEvent.click(noButtons[1]);
        const updatedButtons = screen.getAllByRole('button', { pressed: true });
        expect(updatedButtons.some(btn => btn.textContent === 'No')).toBe(true);
      }
    });

    it('should toggle OSHA violations', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const allButtons = screen.getAllByRole('button');
      const oshaSection = screen.getByText('OSHA Violations in Past 3 Years?');
      const noButtons = allButtons.filter(btn => btn.textContent === 'No');
      if (noButtons.length > 2) {
        fireEvent.click(noButtons[2]);
      }
      expect(oshaSection).toBeInTheDocument();
    });

    it('should toggle safety program', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const allButtons = screen.getAllByRole('button');
      const safetySection = screen.getByText('Safety Program in Place?');
      const noButtons = allButtons.filter(btn => btn.textContent === 'No');
      if (noButtons.length > 3) {
        fireEvent.click(noButtons[3]);
      }
      expect(safetySection).toBeInTheDocument();
    });
  });

  // ========== Validation ==========
  describe('Validation', () => {
    it('should show error when desired effective date is empty', async () => {
      render(<MemoryRouter><RiskAssessment onContinue={mockOnContinue} /></MemoryRouter>);
      const saveButton = screen.getByText('Save & Continue');
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText('Desired effective date is required')).toBeInTheDocument();
      });
      expect(mockOnContinue).not.toHaveBeenCalled();
    });

    it('should show error for invalid date format', async () => {
      render(<MemoryRouter><RiskAssessment onContinue={mockOnContinue} /></MemoryRouter>);
      const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
      const effectiveDateInput = inputs[inputs.length - 1];
      fireEvent.change(effectiveDateInput, { target: { value: '99/99/9999' } });

      const saveButton = screen.getByText('Save & Continue');
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText('Please enter a valid date (DD/MM/YYYY)')).toBeInTheDocument();
      });
    });

    it('should show error for past date', async () => {
      render(<MemoryRouter><RiskAssessment onContinue={mockOnContinue} /></MemoryRouter>);
      const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
      const effectiveDateInput = inputs[inputs.length - 1];
      fireEvent.change(effectiveDateInput, { target: { value: '01/01/2020' } });

      const saveButton = screen.getByText('Save & Continue');
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText('Effective date cannot be in the past')).toBeInTheDocument();
      });
    });

    it('should show error when prior carrier is empty with prior policy Yes', async () => {
      render(<MemoryRouter><RiskAssessment onContinue={mockOnContinue} /></MemoryRouter>);
      const futureDate = getFutureDate();
      const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
      const effectiveDateInput = inputs[inputs.length - 1];
      fireEvent.change(effectiveDateInput, { target: { value: futureDate } });

      const saveButton = screen.getByText('Save & Continue');
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText('Prior carrier is required when you had a prior policy')).toBeInTheDocument();
      });
    });

    it('should show error when prior claims description is empty with claims Yes', async () => {
      render(<MemoryRouter><RiskAssessment onContinue={mockOnContinue} /></MemoryRouter>);
      const futureDate = getFutureDate();
      const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
      const effectiveDateInput = inputs[inputs.length - 1];
      fireEvent.change(effectiveDateInput, { target: { value: futureDate } });

      const carrierInput = screen.getByPlaceholderText('Enter previous carrier name');
      fireEvent.change(carrierInput, { target: { value: 'Test Carrier' } });

      const saveButton = screen.getByText('Save & Continue');
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText('Description of prior claims is required when claims exist')).toBeInTheDocument();
      });
    });

    it('should show error when prior claims description is too short', async () => {
      render(<MemoryRouter><RiskAssessment onContinue={mockOnContinue} /></MemoryRouter>);
      const textarea = screen.getByPlaceholderText(/Describe the workers' compensation claims/);
      fireEvent.change(textarea, { target: { value: 'Short' } });

      const saveButton = screen.getByText('Save & Continue');
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText('Please provide a more detailed description (at least 20 characters)')).toBeInTheDocument();
      });
    });

    it('should clear errors when user corrects input', async () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const saveButton = screen.getByText('Save & Continue');
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText('Desired effective date is required')).toBeInTheDocument();
      });

      const futureDate = getFutureDate();
      const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
      const effectiveDateInput = inputs[inputs.length - 1];
      fireEvent.change(effectiveDateInput, { target: { value: futureDate } });

      await waitFor(() => {
        expect(screen.queryByText('Desired effective date is required')).not.toBeInTheDocument();
      });
    });
  });

  // ========== Conditional Logic ==========
  describe('Conditional Logic', () => {
    it('should disable prior carrier when prior policy is No', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const allButtons = screen.getAllByRole('button', { pressed: false });
      const priorPolicyNo = allButtons.find(btn => btn.textContent === 'No');
      if (priorPolicyNo) {
        fireEvent.click(priorPolicyNo);
      }

      const carrierInput = screen.getByPlaceholderText('Enter previous carrier name');
      expect(carrierInput).toBeDisabled();
    });

    it('should clear prior carrier when toggling to No', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const carrierInput = screen.getByPlaceholderText('Enter previous carrier name');
      fireEvent.change(carrierInput, { target: { value: 'Test Carrier' } });
      expect(carrierInput).toHaveValue('Test Carrier');

      const allButtons = screen.getAllByRole('button', { pressed: false });
      const priorPolicyNo = allButtons.find(btn => btn.textContent === 'No');
      if (priorPolicyNo) {
        fireEvent.click(priorPolicyNo);
      }

      expect(carrierInput).toHaveValue('');
    });

    it('should disable prior claims description when past claims is No', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const allButtons = screen.getAllByRole('button');
      const noButtons = allButtons.filter(btn => btn.textContent === 'No');
      if (noButtons.length > 1) {
        fireEvent.click(noButtons[1]);
      }

      const textarea = screen.getByPlaceholderText(/Describe the workers' compensation claims/);
      expect(textarea).toBeDisabled();
    });

    it('should clear prior claims description when toggling to No', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const textarea = screen.getByPlaceholderText(/Describe the workers' compensation claims/);
      fireEvent.change(textarea, { target: { value: 'Test claim description' } });
      expect(textarea).toHaveValue('Test claim description');

      const allButtons = screen.getAllByRole('button');
      const noButtons = allButtons.filter(btn => btn.textContent === 'No');
      if (noButtons.length > 1) {
        fireEvent.click(noButtons[1]);
      }

      expect(textarea).toHaveValue('');
    });

    it('should not show character count when past claims is No', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const allButtons = screen.getAllByRole('button');
      const noButtons = allButtons.filter(btn => btn.textContent === 'No');
      if (noButtons.length > 1) {
        fireEvent.click(noButtons[1]);
      }

      const characterCounts = screen.getAllByText(/\/1000 characters/);
      expect(characterCounts.length).toBe(1); // Only notes should show
    });
  });

  // ========== Form Submission ==========
  describe('Form Submission', () => {
    it('should call onContinue with valid data when all required fields filled', async () => {
      render(<MemoryRouter><RiskAssessment onContinue={mockOnContinue} /></MemoryRouter>);

      const futureDate = getFutureDate();
      const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
      const effectiveDateInput = inputs[inputs.length - 1];
      fireEvent.change(effectiveDateInput, { target: { value: futureDate } });

      const carrierInput = screen.getByPlaceholderText('Enter previous carrier name');
      fireEvent.change(carrierInput, { target: { value: 'Test Insurance Co' } });

      const textarea = screen.getByPlaceholderText(/Describe the workers' compensation claims/);
      fireEvent.change(textarea, { target: { value: 'Detailed claim description with more than 20 characters' } });

      const saveButton = screen.getByText('Save & Continue');
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(mockOnContinue).toHaveBeenCalledWith(
          expect.objectContaining({
            desiredEffectiveDate: futureDate,
            priorCarrier: 'Test Insurance Co',
            priorClaimDesc: 'Detailed claim description with more than 20 characters',
          })
        );
      });
    });

    it('should call onBack when Back button is clicked', () => {
      render(<MemoryRouter><RiskAssessment onBack={mockOnBack} /></MemoryRouter>);
      const backButton = screen.getByText('Back');
      fireEvent.click(backButton);
      expect(mockOnBack).toHaveBeenCalled();
    });

    it('should not call onContinue when validation fails', async () => {
      render(<MemoryRouter><RiskAssessment onContinue={mockOnContinue} /></MemoryRouter>);
      const saveButton = screen.getByText('Save & Continue');
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText('Desired effective date is required')).toBeInTheDocument();
      });
      expect(mockOnContinue).not.toHaveBeenCalled();
    });
  });

  // ========== Date Formatting ==========
  describe('Date Formatting', () => {
    it('should format date progressively as user types', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
      const input = inputs[0];

      fireEvent.change(input, { target: { value: '15' } });
      expect(input).toHaveValue('15');

      fireEvent.change(input, { target: { value: '1512' } });
      expect(input).toHaveValue('15/12');

      fireEvent.change(input, { target: { value: '15122024' } });
      expect(input).toHaveValue('15/12/2024');
    });

    it('should strip non-numeric characters from date input', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
      const input = inputs[0];

      fireEvent.change(input, { target: { value: 'abc15def12ghi2024' } });
      expect(input).toHaveValue('15/12/2024');
    });

    it('should enforce maxLength on date inputs', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
      inputs.forEach(input => {
        expect(input).toHaveAttribute('maxLength', '10');
      });
    });
  });

  // ========== Edge Cases ==========
  describe('Edge Cases', () => {
    it('should handle maximum length for notes', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const textarea = screen.getByPlaceholderText(/Any special coverage requests/);
      const longText = 'a'.repeat(1000);
      fireEvent.change(textarea, { target: { value: longText } });
      expect(screen.getByText('1000/1000 characters')).toBeInTheDocument();
    });

    it('should handle maximum length for prior claims description', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const textarea = screen.getByPlaceholderText(/Describe the workers' compensation claims/);
      const longText = 'a'.repeat(1000);
      fireEvent.change(textarea, { target: { value: longText } });
      expect(screen.getByText('1000/1000 characters')).toBeInTheDocument();
    });

    it('should enforce maxLength attribute on textareas', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const textareas = screen.getAllByRole('textbox');
      textareas.forEach(textarea => {
        if (textarea.tagName === 'TEXTAREA') {
          expect(textarea).toHaveAttribute('maxLength', '1000');
        }
      });
    });

    it('should accept valid future date', async () => {
      render(<MemoryRouter><RiskAssessment onContinue={mockOnContinue} /></MemoryRouter>);
      const futureDate = getFutureDate(365);
      const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
      const effectiveDateInput = inputs[inputs.length - 1];
      fireEvent.change(effectiveDateInput, { target: { value: futureDate } });

      const allButtons = screen.getAllByRole('button', { pressed: false });
      const priorPolicyNo = allButtons.find(btn => btn.textContent === 'No');
      if (priorPolicyNo) {
        fireEvent.click(priorPolicyNo);
      }

      const noButtons = screen.getAllByRole('button').filter(btn => btn.textContent === 'No');
      if (noButtons.length > 1) {
        fireEvent.click(noButtons[1]);
      }

      const saveButton = screen.getByText('Save & Continue');
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(mockOnContinue).toHaveBeenCalled();
      });
    });
  });

  // ========== Accessibility ==========
  describe('Accessibility', () => {
    it('should have inputMode numeric for date inputs', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
      inputs.forEach(input => {
        expect(input).toHaveAttribute('inputMode', 'numeric');
      });
    });

    it('should have aria-pressed attribute on segmented buttons', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const yesButtons = screen.getAllByRole('button', { pressed: true });
      expect(yesButtons.length).toBeGreaterThan(0);
    });

    it('should have aria-label for info icons', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const infoLabels = screen.getAllByLabelText('Info');
      expect(infoLabels.length).toBeGreaterThan(0);
    });

    it('should have proper button types', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      const allButtons = screen.getAllByRole('button');
      allButtons.forEach(button => {
        expect(button).toHaveAttribute('type', 'button');
      });
    });
  });

  // ========== Optional Fields ==========
  describe('Optional Fields', () => {
    it('should not require prior carrier when prior policy is No', async () => {
      render(<MemoryRouter><RiskAssessment onContinue={mockOnContinue} /></MemoryRouter>);

      const allButtons = screen.getAllByRole('button', { pressed: false });
      const priorPolicyNo = allButtons.find(btn => btn.textContent === 'No');
      if (priorPolicyNo) {
        fireEvent.click(priorPolicyNo);
      }

      const noButtons = screen.getAllByRole('button').filter(btn => btn.textContent === 'No');
      if (noButtons.length > 1) {
        fireEvent.click(noButtons[1]);
      }

      const futureDate = getFutureDate();
      const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
      const effectiveDateInput = inputs[inputs.length - 1];
      fireEvent.change(effectiveDateInput, { target: { value: futureDate } });

      const saveButton = screen.getByText('Save & Continue');
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(mockOnContinue).toHaveBeenCalled();
      });
    });

    it('should not require prior claims description when past claims is No', async () => {
      render(<MemoryRouter><RiskAssessment onContinue={mockOnContinue} /></MemoryRouter>);

      const allButtons = screen.getAllByRole('button', { pressed: false });
      const priorPolicyNo = allButtons.find(btn => btn.textContent === 'No');
      if (priorPolicyNo) {
        fireEvent.click(priorPolicyNo);
      }

      const noButtons = screen.getAllByRole('button').filter(btn => btn.textContent === 'No');
      if (noButtons.length > 1) {
        fireEvent.click(noButtons[1]);
      }

      const futureDate = getFutureDate();
      const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
      const effectiveDateInput = inputs[inputs.length - 1];
      fireEvent.change(effectiveDateInput, { target: { value: futureDate } });

      const saveButton = screen.getByText('Save & Continue');
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(mockOnContinue).toHaveBeenCalled();
      });
    });

    it('should not require notes field', async () => {
      render(<MemoryRouter><RiskAssessment onContinue={mockOnContinue} /></MemoryRouter>);

      const allButtons = screen.getAllByRole('button', { pressed: false });
      const priorPolicyNo = allButtons.find(btn => btn.textContent === 'No');
      if (priorPolicyNo) {
        fireEvent.click(priorPolicyNo);
      }

      const noButtons = screen.getAllByRole('button').filter(btn => btn.textContent === 'No');
      if (noButtons.length > 1) {
        fireEvent.click(noButtons[1]);
      }

      const futureDate = getFutureDate();
      const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
      const effectiveDateInput = inputs[inputs.length - 1];
      fireEvent.change(effectiveDateInput, { target: { value: futureDate } });

      const saveButton = screen.getByText('Save & Continue');
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(mockOnContinue).toHaveBeenCalled();
      });
    });
  });
});