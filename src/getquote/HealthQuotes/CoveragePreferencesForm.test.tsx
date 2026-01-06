import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import CoveragePreferencesForm from './CoveragePreferencesForm';
import { MemoryRouter } from 'react-router-dom';

jest.setTimeout(20000);

// Mock lucide-react icons
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

describe('CoveragePreferencesForm', () => {
  const mockOnSubmit = jest.fn();
  const mockOnBack = jest.fn();
  const MockHeader = () => require('react').createElement('div', { "data-testid": "mock-header" }, "Header");
  const MockStepBar = ({ currentStep }: { currentStep?: number }) => (
    require('react').createElement('div', { "data-testid": "mock-stepbar" }, `Step ${currentStep}`)
  );

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  describe('Rendering', () => {
    it('renders the form with all required fields', () => {
      render(<MemoryRouter><CoveragePreferencesForm /></MemoryRouter>);

      expect(screen.getByText('Coverage Preferences')).toBeInTheDocument();
      expect(screen.getByLabelText(/Coverage Start Date/)).toBeInTheDocument();
      expect(screen.getByLabelText(/Monthly Budget for Premium/)).toBeInTheDocument();
      expect(screen.getByText(/Preferred Plan Type/)).toBeInTheDocument();
      expect(screen.getByText(/Preferred Insurance Carriers/)).toBeInTheDocument();
      expect(screen.getByLabelText(/Primary Doctor Name/)).toBeInTheDocument();
      expect(screen.getByText(/Top Health Concerns/)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Save & Continue/ })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Back/ })).toBeInTheDocument();
    });

    it('renders optional Header and StepBar components', () => {
      render(<MemoryRouter>
        <CoveragePreferencesForm Header={MockHeader}
          StepBar={MockStepBar}
          currentStep={2} /></MemoryRouter>);

      expect(screen.getByTestId('mock-header')).toBeInTheDocument();
      expect(screen.getByTestId('mock-stepbar')).toBeInTheDocument();
      expect(screen.getByText('Step 2')).toBeInTheDocument();
    });

    it('applies custom className', () => {
      const { container } = render(<MemoryRouter>
        <CoveragePreferencesForm className="custom-class" /></MemoryRouter>);

      expect(container.firstChild).toHaveClass('custom-class');
    });
  });

  describe('Date Input Formatting', () => {
    it('formats date input correctly', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><CoveragePreferencesForm /></MemoryRouter>);

      const dateInput = screen.getByLabelText(/Coverage Start Date/);

      await user.type(dateInput, '01012025');
      expect(dateInput).toHaveValue('01/01/2025');
    });

    it('handles partial date input', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><CoveragePreferencesForm /></MemoryRouter>);

      const dateInput = screen.getByLabelText(/Coverage Start Date/);

      await user.type(dateInput, '01');
      expect(dateInput).toHaveValue('01');

      await user.type(dateInput, '01');
      expect(dateInput).toHaveValue('01/01');
    });
  });

  describe('Budget Input Formatting', () => {
    it('formats budget input with commas', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><CoveragePreferencesForm /></MemoryRouter>);

      const budgetInput = screen.getByPlaceholderText('50');

      await user.clear(budgetInput);
      await user.type(budgetInput, '1000');
      expect(budgetInput).toHaveValue('1,000');
    });

    it('removes non-numeric characters from budget', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><CoveragePreferencesForm /></MemoryRouter>);

      const budgetInput = screen.getByPlaceholderText('50');

      await user.clear(budgetInput);
      await user.type(budgetInput, 'abc123def');
      expect(budgetInput).toHaveValue('123');
    });
  });

  describe('Doctor Name Input', () => {
    it('filters invalid characters from doctor name', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><CoveragePreferencesForm /></MemoryRouter>);

      const doctorInput = screen.getByPlaceholderText('Sarah Lin');

      await user.type(doctorInput, 'Dr. John Smith-O\'Connor123!@#');
      expect(doctorInput).toHaveValue('Dr. John Smith-O\'Connor');
    });

    it('limits doctor name to 50 characters', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><CoveragePreferencesForm /></MemoryRouter>);

      const doctorInput = screen.getByPlaceholderText('Sarah Lin');
      const longName = 'A'.repeat(60);

      await user.type(doctorInput, longName);
      expect((doctorInput as HTMLInputElement).value.length).toBe(50);
    });
  });

  describe('Plan Type Selection', () => {
    it('toggles plan type selection', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><CoveragePreferencesForm /></MemoryRouter>);

      const hmoButton = screen.getByRole('button', { name: /HMO/ });

      expect(hmoButton).toHaveAttribute('aria-pressed', 'false');

      await user.click(hmoButton);
      expect(hmoButton).toHaveAttribute('aria-pressed', 'true');

      await user.click(hmoButton);
      expect(hmoButton).toHaveAttribute('aria-pressed', 'false');
    });

    it('renders all plan types', () => {
      render(<MemoryRouter><CoveragePreferencesForm /></MemoryRouter>);

      expect(screen.getByRole('button', { name: /HMO/ })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /PPO/ })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /HDHP/ })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /EPO/ })).toBeInTheDocument();
    });
  });

  describe('Carrier Selection', () => {
    it('toggles carrier selection', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><CoveragePreferencesForm /></MemoryRouter>);

      const carrierButton = screen.getByRole('button', { name: /Blue Cross Blue Shield/ });

      expect(carrierButton).toHaveAttribute('aria-pressed', 'false');

      await user.click(carrierButton);
      expect(carrierButton).toHaveAttribute('aria-pressed', 'true');
    });

    it('renders all carriers', () => {
      render(<MemoryRouter><CoveragePreferencesForm /></MemoryRouter>);

      const carriers = [
        'Blue Cross Blue Shield',
        'United Healthcare',
        'Anthem',
        'Aetna',
        'Sigma',
        'Humana',
        'Kaiser Permanente',
        'Molina Healthcare',
        'Other'
      ];

      carriers.forEach(carrier => {
        expect(screen.getByRole('button', { name: carrier })).toBeInTheDocument();
      });
    });
  });

  describe('Health Concerns Selection', () => {
    it('toggles health concern selection', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><CoveragePreferencesForm /></MemoryRouter>);

      const concernButton = screen.getByRole('button', { name: /Diabetes/ });

      expect(concernButton).toHaveAttribute('aria-pressed', 'false');

      await user.click(concernButton);
      expect(concernButton).toHaveAttribute('aria-pressed', 'true');
    });

    it('renders all health concerns', () => {
      render(<MemoryRouter><CoveragePreferencesForm /></MemoryRouter>);

      const concerns = [
        'None',
        'Diabetes',
        'Heart Disease',
        'Asthma',
        'Mental Health',
        'Cancer History',
        'Pregnancy Planning',
        'Chronic Pain',
        'High Blood Pressure'
      ];

      concerns.forEach(concern => {
        expect(screen.getByRole('button', { name: concern })).toBeInTheDocument();
      });
    });
  });

  describe('Form Validation', () => {
    it('shows error for empty start date on submit', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><CoveragePreferencesForm onSubmit={mockOnSubmit} /></MemoryRouter>);

      const submitButton = screen.getByRole('button', { name: /Save & Continue/ });
      await user.click(submitButton);

      expect(screen.getByText('Coverage start date is required.')).toBeInTheDocument();
      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    it('shows error for invalid date format', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><CoveragePreferencesForm onSubmit={mockOnSubmit} /></MemoryRouter>);

      const dateInput = screen.getByLabelText(/Coverage Start Date/);
      await user.type(dateInput, '1/1/25');

      const submitButton = screen.getByRole('button', { name: /Save & Continue/ });
      await user.click(submitButton);

      expect(screen.getByText('Use DD/MM/YYYY format.')).toBeInTheDocument();
    });

    it('shows error for past date', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><CoveragePreferencesForm onSubmit={mockOnSubmit} /></MemoryRouter>);

      const dateInput = screen.getByLabelText(/Coverage Start Date/);
      await user.type(dateInput, '01/01/2020');

      const submitButton = screen.getByRole('button', { name: /Save & Continue/ });
      await user.click(submitButton);

      expect(screen.getByText('Start date cannot be in the past.')).toBeInTheDocument();
    });

    it('shows error for date too far in future', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><CoveragePreferencesForm onSubmit={mockOnSubmit} /></MemoryRouter>);

      const dateInput = screen.getByLabelText(/Coverage Start Date/);
      const futureYear = new Date().getFullYear() + 2;
      await user.type(dateInput, `01/01/${futureYear}`);

      const submitButton = screen.getByRole('button', { name: /Save & Continue/ });
      await user.click(submitButton);

      expect(screen.getByText('Start date cannot be more than 1 year from now.')).toBeInTheDocument();
    });

    it('shows error for invalid budget amount', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><CoveragePreferencesForm onSubmit={mockOnSubmit} /></MemoryRouter>);

      const dateInput = screen.getByLabelText(/Coverage Start Date/);
      const futureDate = new Date();
      futureDate.setMonth(futureDate.getMonth() + 1);
      const formattedDate = `${String(futureDate.getDate()).padStart(2, '0')}/${String(futureDate.getMonth() + 1).padStart(2, '0')}/${futureDate.getFullYear()}`;
      await user.type(dateInput, formattedDate);

      const budgetInput = screen.getByPlaceholderText('50');
      await user.clear(budgetInput);
      await user.type(budgetInput, '5');

      const submitButton = screen.getByRole('button', { name: /Save & Continue/ });
      await user.click(submitButton);

      expect(screen.getByText('Budget must be at least $10.')).toBeInTheDocument();
    });

    it('shows error for budget exceeding maximum', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><CoveragePreferencesForm onSubmit={mockOnSubmit} /></MemoryRouter>);

      const dateInput = screen.getByLabelText(/Coverage Start Date/);
      const futureDate = new Date();
      futureDate.setMonth(futureDate.getMonth() + 1);
      const formattedDate = `${String(futureDate.getDate()).padStart(2, '0')}/${String(futureDate.getMonth() + 1).padStart(2, '0')}/${futureDate.getFullYear()}`;
      await user.type(dateInput, formattedDate);

      const budgetInput = screen.getByPlaceholderText('50');
      await user.clear(budgetInput);
      await user.type(budgetInput, '15000');

      const submitButton = screen.getByRole('button', { name: /Save & Continue/ });
      await user.click(submitButton);

      expect(screen.getByText('Budget cannot exceed $10,000.')).toBeInTheDocument();
    });

    it('shows error for doctor name too short', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><CoveragePreferencesForm onSubmit={mockOnSubmit} /></MemoryRouter>);

      const dateInput = screen.getByLabelText(/Coverage Start Date/);
      const futureDate = new Date();
      futureDate.setMonth(futureDate.getMonth() + 1);
      const formattedDate = `${String(futureDate.getDate()).padStart(2, '0')}/${String(futureDate.getMonth() + 1).padStart(2, '0')}/${futureDate.getFullYear()}`;
      await user.type(dateInput, formattedDate);

      const doctorInput = screen.getByPlaceholderText('Sarah Lin');
      await user.type(doctorInput, 'A');

      const submitButton = screen.getByRole('button', { name: /Save & Continue/ });
      await user.click(submitButton);

      expect(screen.getByText('Doctor name must be at least 2 characters.')).toBeInTheDocument();
    });

    it('shows general error message when form has errors', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><CoveragePreferencesForm onSubmit={mockOnSubmit} /></MemoryRouter>);

      const submitButton = screen.getByRole('button', { name: /Save & Continue/ });
      await user.click(submitButton);

      expect(screen.getByText('Please fix the highlighted fields to continue.')).toBeInTheDocument();
    });
  });

  describe('Form Submission', () => {
    it('submits form with valid data', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><CoveragePreferencesForm onSubmit={mockOnSubmit} /></MemoryRouter>);

      // Fill in required date
      const dateInput = screen.getByLabelText(/Coverage Start Date/);
      const futureDate = new Date();
      futureDate.setMonth(futureDate.getMonth() + 1);
      const formattedDate = `${String(futureDate.getDate()).padStart(2, '0')}/${String(futureDate.getMonth() + 1).padStart(2, '0')}/${futureDate.getFullYear()}`;
      await user.type(dateInput, formattedDate);

      // Fill optional fields
      const budgetInput = screen.getByPlaceholderText('50');
      await user.clear(budgetInput);
      await user.type(budgetInput, '200');

      const doctorInput = screen.getByPlaceholderText('Sarah Lin');
      await user.type(doctorInput, 'Dr. Smith');

      // Select some options
      await user.click(screen.getByRole('button', { name: /HMO/ }));
      await user.click(screen.getByRole('button', { name: /Blue Cross Blue Shield/ }));
      await user.click(screen.getByRole('button', { name: /Diabetes/ }));

      const submitButton = screen.getByRole('button', { name: /Save & Continue/ });
      await user.click(submitButton);

      expect(mockOnSubmit).toHaveBeenCalledWith({
        startDate: formattedDate,
        monthlyBudget: '200',
        plans: { HMO: true, PPO: false, HDHP: false, EPO: false },
        carriers: {
          'Blue Cross Blue Shield': true,
          'United Healthcare': false,
          Anthem: false,
          Aetna: false,
          Sigma: false,
          Humana: false,
          'Kaiser Permanente': false,
          'Molina Healthcare': false,
          Other: false,
        },
        doctorName: 'Dr. Smith',
        concerns: {
          None: false,
          Diabetes: true,
          'Heart Disease': false,
          Asthma: false,
          'Mental Health': false,
          'Cancer History': false,
          'Pregnancy Planning': false,
          'Chronic Pain': false,
          'High Blood Pressure': false,
        },
      });
    });

    it('submits form with only required fields', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><CoveragePreferencesForm onSubmit={mockOnSubmit} /></MemoryRouter>);

      const dateInput = screen.getByLabelText(/Coverage Start Date/);
      const futureDate = new Date();
      futureDate.setMonth(futureDate.getMonth() + 1);
      const formattedDate = `${String(futureDate.getDate()).padStart(2, '0')}/${String(futureDate.getMonth() + 1).padStart(2, '0')}/${futureDate.getFullYear()}`;
      await user.type(dateInput, formattedDate);

      const submitButton = screen.getByRole('button', { name: /Save & Continue/ });
      await user.click(submitButton);

      expect(mockOnSubmit).toHaveBeenCalled();
    });
  });

  describe('Navigation', () => {
    it('calls onBack when back button is clicked', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><CoveragePreferencesForm onBack={mockOnBack} /></MemoryRouter>);

      const backButton = screen.getByRole('button', { name: /Back/ });
      await user.click(backButton);

      expect(mockOnBack).toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('has proper ARIA attributes for form validation', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><CoveragePreferencesForm /></MemoryRouter>);

      const dateInput = screen.getByLabelText(/Coverage Start Date/);
      const submitButton = screen.getByRole('button', { name: /Save & Continue/ });

      // Initially no aria-invalid
      expect(dateInput).not.toHaveAttribute('aria-invalid', 'true');

      // After failed submit, should have aria-invalid
      await user.click(submitButton);
      expect(dateInput).toHaveAttribute('aria-invalid', 'true');
    });

    it('has proper button roles and states', () => {
      render(<MemoryRouter><CoveragePreferencesForm /></MemoryRouter>);

      const hmoButton = screen.getByRole('button', { name: /HMO/ });
      expect(hmoButton).toHaveAttribute('aria-pressed', 'false');
      expect(hmoButton).toHaveAttribute('type', 'button');
    });
  });

  describe('Edge Cases', () => {
    it('handles empty budget input gracefully', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><CoveragePreferencesForm onSubmit={mockOnSubmit} /></MemoryRouter>);

      const dateInput = screen.getByLabelText(/Coverage Start Date/);
      const futureDate = new Date();
      futureDate.setMonth(futureDate.getMonth() + 1);
      const formattedDate = `${String(futureDate.getDate()).padStart(2, '0')}/${String(futureDate.getMonth() + 1).padStart(2, '0')}/${futureDate.getFullYear()}`;
      await user.type(dateInput, formattedDate);

      const budgetInput = screen.getByPlaceholderText('50');
      await user.clear(budgetInput);

      const submitButton = screen.getByRole('button', { name: /Save & Continue/ });
      await user.click(submitButton);

      expect(mockOnSubmit).toHaveBeenCalled();
    });

    it('handles invalid date like 32/13/2025', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><CoveragePreferencesForm onSubmit={mockOnSubmit} /></MemoryRouter>);

      const dateInput = screen.getByLabelText(/Coverage Start Date/);
      await user.type(dateInput, '32132025');

      const submitButton = screen.getByRole('button', { name: /Save & Continue/ });
      await user.click(submitButton);

      expect(screen.getByText('Enter a valid date.')).toBeInTheDocument();
    });

    it('prevents form submission when validation fails', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><CoveragePreferencesForm onSubmit={mockOnSubmit} /></MemoryRouter>);

      const submitButton = screen.getByRole('button', { name: /Save & Continue/ });
      await user.click(submitButton);
      await user.click(submitButton); // Try submitting again

      expect(mockOnSubmit).not.toHaveBeenCalled();
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
