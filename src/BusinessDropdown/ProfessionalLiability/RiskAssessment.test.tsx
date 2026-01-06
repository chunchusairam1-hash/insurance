import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import RiskAssessment from './RiskAssessment';
import { MemoryRouter } from 'react-router-dom';

jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}-icon`, ...props });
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
    it('should render the component with title and subtitle', () => {
      render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByText('Risk Assessment')).toBeInTheDocument();
      expect(screen.getByText('Claims history, contracts, and risk factors')).toBeInTheDocument();
    });

    it('should render all form fields', () => {
      render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByText('Any Prior Claims?')).toBeInTheDocument();
      expect(screen.getByText('Details of Prior Claims')).toBeInTheDocument();
      expect(screen.getByText('Services Subcontracted to Others?')).toBeInTheDocument();
      expect(screen.getByText('Desired Policy Start Date')).toBeInTheDocument();
    });

    it('should render Save & Continue and Back buttons', () => {
      render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByRole('button', { name: /save & continue/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /back/i })).toBeInTheDocument();
    });

    it('should have Yes selected by default for prior claims', () => {
      render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const buttons = screen.getAllByRole('button', { pressed: true });
      expect(buttons[0]).toHaveTextContent('Yes');
    });
  });

  describe('Form Input Handling', () => {
    it('should update prior claim details textarea', () => {
      render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const textarea = screen.getByPlaceholderText(/provide details about prior professional liability claims/i);
      fireEvent.change(textarea, { target: { value: 'Test claim details' } });
      expect(textarea).toHaveValue('Test claim details');
    });

    it('should toggle prior claims Yes/No', () => {
      render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const buttons = screen.getAllByRole('button');
      const noButton = buttons[1];
      fireEvent.click(noButton);
      const updatedButtons = screen.getAllByRole('button');
      expect(updatedButtons[1]).toHaveAttribute('aria-pressed', 'true');
    });

    it('should update subcontract percentage input', () => {
      render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText(/enter percentage \(0 - 100\)/i);
      fireEvent.change(input, { target: { value: '50' } });
      expect(input).toHaveValue('50');
    });

    it('should format start date as DD/MM/YYYY', () => {
      render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(input, { target: { value: '15122024' } });
      expect(input).toHaveValue('15/12/2024');
    });

    it('should update licenses textarea', () => {
      render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const textarea = screen.getByPlaceholderText(/list any professional licenses/i);
      fireEvent.change(textarea, { target: { value: 'CPA License' } });
      expect(textarea).toHaveValue('CPA License');
    });

    it('should update additional insured textarea', () => {
      render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const textarea = screen.getByPlaceholderText(/list any additional insured parties/i);
      fireEvent.change(textarea, { target: { value: 'ABC Company' } });
      expect(textarea).toHaveValue('ABC Company');
    });

    it('should update special needs textarea', () => {
      render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const textarea = screen.getByPlaceholderText(/describe any special coverage needs/i);
      fireEvent.change(textarea, { target: { value: 'Cyber liability coverage needed' } });
      expect(textarea).toHaveValue('Cyber liability coverage needed');
    });
  });

  describe('Form Validation', () => {
    it('should show error when start date is empty', () => {
      render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const button = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(button);
      expect(screen.getByText('Policy start date is required')).toBeInTheDocument();
    });

    it('should show error for invalid start date format', () => {
      render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(input, { target: { value: '123' } });
      const button = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(button);
      expect(screen.getByText('Enter a valid date in DD/MM/YYYY format')).toBeInTheDocument();
    });

    it('should show error when prior claim details are required but empty', () => {
      render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(input, { target: { value: '15/12/2025' } });
      const button = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(button);
      expect(screen.getByText('Please provide details about prior claims')).toBeInTheDocument();
    });

    it('should show error when prior claim details are too short', () => {
      render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const textarea = screen.getByPlaceholderText(/provide details about prior professional liability claims/i);
      fireEvent.change(textarea, { target: { value: 'Short' } });
      const button = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(button);
      expect(screen.getByText('Please provide more detailed information (minimum 10 characters)')).toBeInTheDocument();
    });

    it('should show error for invalid percentage', () => {
      render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText(/enter percentage \(0 - 100\)/i);
      fireEvent.change(input, { target: { value: '150' } });
      const dateInput = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(dateInput, { target: { value: '15/12/2025' } });
      const button = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(button);
      expect(screen.getByText('Enter a valid percentage (0-100)')).toBeInTheDocument();
    });

    it('should show error when licenses are too short', () => {
      render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const textarea = screen.getByPlaceholderText(/list any professional licenses/i);
      fireEvent.change(textarea, { target: { value: 'AB' } });
      const button = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(button);
      expect(screen.getByText('Please provide more detailed information (minimum 3 characters)')).toBeInTheDocument();
    });

    it('should show error when additional insured is too short', () => {
      render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const textarea = screen.getByPlaceholderText(/list any additional insured parties/i);
      fireEvent.change(textarea, { target: { value: 'AB' } });
      const button = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(button);
      expect(screen.getByText('Please provide more detailed information (minimum 3 characters)')).toBeInTheDocument();
    });

    it('should show error when special needs are too short', () => {
      render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const textarea = screen.getByPlaceholderText(/describe any special coverage needs/i);
      fireEvent.change(textarea, { target: { value: 'Short' } });
      const button = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(button);
      expect(screen.getByText('Please provide more detailed information (minimum 10 characters)')).toBeInTheDocument();
    });
  });

  describe('Form Submission', () => {
    it('should call onContinue with form data when valid', () => {
      render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

      const buttons = screen.getAllByRole('button');
      const noButton = buttons.find(btn => btn.textContent === 'No' && btn.getAttribute('aria-pressed') === 'false');
      fireEvent.click(noButton!);

      const dateInput = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(dateInput, { target: { value: '15122026' } });

      const saveButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(saveButton);

      expect(mockOnContinue).toHaveBeenCalled();
    });

    it('should not call onContinue when form is invalid', () => {
      render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const button = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(button);
      expect(mockOnContinue).not.toHaveBeenCalled();
    });
  });

  describe('Navigation', () => {
    it('should call onBack when Back button is clicked', () => {
      render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const button = screen.getByRole('button', { name: /back/i });
      fireEvent.click(button);
      expect(mockOnBack).toHaveBeenCalled();
    });
  });

  describe('Date Formatting', () => {
    it('should format partial date input progressively', () => {
      render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('DD/MM/YYYY');

      fireEvent.change(input, { target: { value: '15' } });
      expect(input).toHaveValue('15');

      fireEvent.change(input, { target: { value: '1512' } });
      expect(input).toHaveValue('15/12');

      fireEvent.change(input, { target: { value: '15122026' } });
      expect(input).toHaveValue('15/12/2026');
    });

    it('should strip non-numeric characters from date input', () => {
      render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(input, { target: { value: 'abc15def12ghi2026' } });
      expect(input).toHaveValue('15/12/2026');
    });
  });

  describe('Conditional Validation', () => {
    it('should not require prior claim details when prior claims is No', () => {
      render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

      const buttons = screen.getAllByRole('button');
      const noButton = buttons.find(btn => btn.textContent === 'No' && btn.getAttribute('aria-pressed') === 'false');
      fireEvent.click(noButton!);

      const dateInput = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(dateInput, { target: { value: '15122026' } });

      const saveButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(saveButton);

      expect(screen.queryByText('Please provide details about prior claims')).not.toBeInTheDocument();
    });

    it('should not validate percentage when subcontracted is No', () => {
      render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

      let buttons = screen.getAllByRole('button');
      fireEvent.click(buttons[1]); // Prior claims No

      buttons = screen.getAllByRole('button');
      fireEvent.click(buttons[3]); // Subcontracted No

      const percentInput = screen.getByPlaceholderText(/enter percentage \(0 - 100\)/i);
      fireEvent.change(percentInput, { target: { value: '150' } });

      const dateInput = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(dateInput, { target: { value: '15/12/2026' } });

      const saveButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(saveButton);

      expect(screen.queryByText('Enter a valid percentage (0-100)')).not.toBeInTheDocument();
    });
  });

  describe('Optional Fields', () => {
    it('should mark optional fields correctly', () => {
      render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const optionalLabels = screen.getAllByText('(Optional)');
      expect(optionalLabels.length).toBeGreaterThan(0);
    });

    it('should not require optional fields for submission', () => {
      render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

      const buttons = screen.getAllByRole('button');
      const noButton = buttons.find(btn => btn.textContent === 'No' && btn.getAttribute('aria-pressed') === 'false');
      fireEvent.click(noButton!);

      const dateInput = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(dateInput, { target: { value: '15122026' } });

      const saveButton = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(saveButton);

      expect(mockOnContinue).toHaveBeenCalled();
    });
  });

  describe('Segmented Controls', () => {
    it('should render all segmented Yes/No controls', () => {
      render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const yesButtons = screen.getAllByText('Yes');
      const noButtons = screen.getAllByText('No');
      expect(yesButtons.length).toBeGreaterThan(0);
      expect(noButtons.length).toBeGreaterThan(0);
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
