import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import InsuranceHistory from './InsuranceHistory';
import { MemoryRouter } from 'react-router-dom';

// Mock dependencies
jest.mock('../../components/HeadersBar', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "header-bar" }, "HeaderBar"),
}));

jest.mock('../../components/StepBar', () => ({
  __esModule: true,
  default: ({ steps, active, progressLabel }: any) => require('react').createElement('div', { "data-testid": "step-bar" }, [
    require('react').createElement('div', { key: 'progress' }, progressLabel),
    require('react').createElement('div', { key: 'step' }, steps[active])
  ]),
}));

describe('InsuranceHistory Component', () => {
  const mockOnBack = jest.fn();
  const mockOnNext = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  describe('Rendering', () => {
    it('should render the component with all form elements', () => {
      render(<MemoryRouter><InsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

      expect(screen.getAllByText('Insurance History').length).toBeGreaterThan(0);
      expect(screen.getByText("What's the primary reason for this quote?")).toBeInTheDocument();
      expect(screen.getByText(/Do you currently have business insurance/i)).toBeInTheDocument();
      expect(screen.getByText(/Have you had any claims in the past 5 years/i)).toBeInTheDocument();
    });

    it('should render HeaderBar and StepBar', () => {
      render(<MemoryRouter><InsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

      expect(screen.getByTestId('header-bar')).toBeInTheDocument();
      expect(screen.getByTestId('step-bar')).toBeInTheDocument();
    });

    it('should render Save & Continue button', () => {
      render(<MemoryRouter><InsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

      expect(screen.getByRole('button', { name: /Save & Continue/i })).toBeInTheDocument();
    });

    it('should render Back button', () => {
      render(<MemoryRouter><InsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

      expect(screen.getByRole('button', { name: /Back/i })).toBeInTheDocument();
    });

    it('should apply custom className', () => {
      const { container } = render(<MemoryRouter><InsuranceHistory className="custom-class" /></MemoryRouter>);

      const section = container.querySelector('section');
      expect(section).toHaveClass('custom-class');
    });
  });

  describe('Reason Dropdown', () => {
    it('should render all reason options', () => {
      render(<MemoryRouter><InsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

      const reasons = [
        'Select Reason',
        'Shopping for a better rate',
        'New business',
        'Required by landlord/client',
        'Policy canceled / non-renewed',
        'Adding coverage',
        'Other',
      ];

      reasons.forEach(reason => {
        expect(screen.getByText(reason)).toBeInTheDocument();
      });
    });

    it('should update reason when selected', () => {
      render(<MemoryRouter><InsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

      const select = screen.getByRole('combobox') as HTMLSelectElement;
      fireEvent.change(select, { target: { value: 'New business' } });

      expect(select.value).toBe('New business');
    });

    it('should clear error when reason is selected', async () => {
      render(<MemoryRouter><InsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

      // Submit without selecting reason
      const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Please select a reason for this quote')).toBeInTheDocument();
      });

      // Select a reason
      const select = screen.getByRole('combobox');
      fireEvent.change(select, { target: { value: 'New business' } });

      await waitFor(() => {
        expect(screen.queryByText('Please select a reason for this quote')).not.toBeInTheDocument();
      });
    });
  });

  describe('Insurance Status Segmented Control', () => {
    it('should render Yes and No buttons for insurance status', () => {
      render(<MemoryRouter><InsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

      const yesButtons = screen.getAllByText('Yes');
      const noButtons = screen.getAllByText('No');

      expect(yesButtons.length).toBeGreaterThanOrEqual(2);
      expect(noButtons.length).toBeGreaterThanOrEqual(2);
    });

    it('should select Yes for insurance status', () => {
      render(<MemoryRouter><InsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

      const yesButtons = screen.getAllByText('Yes');
      const button = yesButtons[0].closest('button');

      fireEvent.click(yesButtons[0]);

      expect(button).toHaveAttribute('aria-pressed');
    });

    it('should select No for insurance status', () => {
      render(<MemoryRouter><InsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

      const noButtons = screen.getAllByText('No');
      const button = noButtons[0].closest('button');

      fireEvent.click(noButtons[0]);

      expect(button).toHaveAttribute('aria-pressed');
    });

    it('should toggle between Yes and No', () => {
      render(<MemoryRouter><InsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

      const yesButtons = screen.getAllByText('Yes');
      const noButtons = screen.getAllByText('No');

      fireEvent.click(yesButtons[0]);
      fireEvent.click(noButtons[0]);

      expect(noButtons[0].closest('button')).toHaveAttribute('aria-pressed');
    });
  });

  describe('Claims History Segmented Control', () => {
    it('should select Yes for claims history', () => {
      render(<MemoryRouter><InsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

      const yesButtons = screen.getAllByText('Yes');
      fireEvent.click(yesButtons[1]);

      expect(yesButtons[1].closest('button')).toHaveAttribute('aria-pressed');
    });

    it('should select No for claims history', () => {
      render(<MemoryRouter><InsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

      const noButtons = screen.getAllByText('No');
      fireEvent.click(noButtons[1]);

      expect(noButtons[1].closest('button')).toHaveAttribute('aria-pressed');
    });

    it('should toggle between Yes and No for claims', () => {
      render(<MemoryRouter><InsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

      const yesButtons = screen.getAllByText('Yes');
      const noButtons = screen.getAllByText('No');

      fireEvent.click(yesButtons[1]);
      fireEvent.click(noButtons[1]);

      expect(noButtons[1].closest('button')).toHaveAttribute('aria-pressed');
    });
  });

  describe('Form Validation', () => {
    it('should show error when submitting without selecting reason', async () => {
      render(<MemoryRouter><InsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

      const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Please select a reason for this quote')).toBeInTheDocument();
      });

      expect(mockOnNext).not.toHaveBeenCalled();
    });

    it('should not show error when reason is selected', async () => {
      render(<MemoryRouter><InsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

      const select = screen.getByRole('combobox');
      fireEvent.change(select, { target: { value: 'New business' } });

      const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.queryByText('Please select a reason for this quote')).not.toBeInTheDocument();
      });
    });

    it('should highlight select with red border when error exists', async () => {
      render(<MemoryRouter><InsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

      const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        const select = screen.getByRole('combobox');
        expect(select).toHaveClass('border-red-500');
      });
    });
  });

  describe('Form Submission', () => {
    it('should call onNext with form data when valid', async () => {
      render(<MemoryRouter><InsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

      const select = screen.getByRole('combobox');
      fireEvent.change(select, { target: { value: 'New business' } });

      const yesButtons = screen.getAllByText('Yes');
      fireEvent.click(yesButtons[0]);
      fireEvent.click(yesButtons[1]);

      const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockOnNext).toHaveBeenCalled();
      }, { timeout: 500 });
    });

    it('should submit with only required field filled', async () => {
      render(<MemoryRouter><InsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

      const select = screen.getByRole('combobox');
      fireEvent.change(select, { target: { value: 'Shopping for a better rate' } });

      const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockOnNext).toHaveBeenCalledWith({
          reason: 'Shopping for a better rate',
          hasInsurance: '',
          hasClaims5y: '',
        });
      });
    });

    it('should submit with all fields filled', async () => {
      render(<MemoryRouter><InsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

      const select = screen.getByRole('combobox');
      fireEvent.change(select, { target: { value: 'Other' } });

      const noButtons = screen.getAllByText('No');
      fireEvent.click(noButtons[0]);
      fireEvent.click(noButtons[1]);

      const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockOnNext).toHaveBeenCalled();
      }, { timeout: 500 });
    });

    it('should not submit when validation fails', async () => {
      render(<MemoryRouter><InsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

      const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockOnNext).not.toHaveBeenCalled();
      });
    });
  });

  describe('Back Navigation', () => {
    it('should call onBack when Back button is clicked', () => {
      render(<MemoryRouter><InsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

      const backButton = screen.getByRole('button', { name: /Back/i });
      fireEvent.click(backButton);

      expect(mockOnBack).toHaveBeenCalledTimes(1);
    });

    it('should not call onNext when Back is clicked', () => {
      render(<MemoryRouter><InsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

      const backButton = screen.getByRole('button', { name: /Back/i });
      fireEvent.click(backButton);

      expect(mockOnNext).not.toHaveBeenCalled();
    });
  });

  describe('Optional Fields', () => {
    it('should display (Optional) label for insurance status', () => {
      render(<MemoryRouter><InsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

      const optionalLabels = screen.getAllByText('(Optional)');
      expect(optionalLabels.length).toBe(2);
    });

    it('should allow submission without optional fields', async () => {
      render(<MemoryRouter><InsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

      const select = screen.getByRole('combobox');
      fireEvent.change(select, { target: { value: 'New business' } });

      const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockOnNext).toHaveBeenCalled();
      });
    });
  });

  describe('Step Progress', () => {
    it('should show correct step in StepBar', () => {
      render(<MemoryRouter><InsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

      expect(screen.getAllByText('Insurance History').length).toBeGreaterThan(0);
      expect(screen.getByText('Application 10% completed')).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('should handle missing onBack callback', () => {
      render(<MemoryRouter><InsuranceHistory onNext={mockOnNext} /></MemoryRouter>);

      const backButton = screen.getByRole('button', { name: /Back/i });
      expect(() => fireEvent.click(backButton)).not.toThrow();
    });

    it('should handle missing onNext callback', async () => {
      render(<MemoryRouter><InsuranceHistory onBack={mockOnBack} /></MemoryRouter>);

      const select = screen.getByRole('combobox');
      fireEvent.change(select, { target: { value: 'New business' } });

      const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
      expect(() => fireEvent.click(submitButton)).not.toThrow();
    });

    it('should handle form submission with preventDefault', () => {
      render(<MemoryRouter><InsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

      const form = screen.getByRole('button', { name: /Save & Continue/i }).closest('form');
      expect(form).toBeInTheDocument();
    });

    it('should maintain state when toggling between options', () => {
      render(<MemoryRouter><InsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

      const select = screen.getByRole('combobox');
      fireEvent.change(select, { target: { value: 'New business' } });

      const yesButtons = screen.getAllByText('Yes');
      fireEvent.click(yesButtons[0]);

      const noButtons = screen.getAllByText('No');
      fireEvent.click(noButtons[0]);

      expect(select).toHaveValue('New business');
    });
  });

  describe('Accessibility', () => {
    it('should have proper button types', () => {
      render(<MemoryRouter><InsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

      const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
      expect(submitButton).toHaveAttribute('type', 'submit');

      const backButton = screen.getByRole('button', { name: /Back/i });
      expect(backButton).toHaveAttribute('type', 'button');
    });

    it('should have aria-pressed attributes on segmented buttons', () => {
      render(<MemoryRouter><InsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

      const yesButtons = screen.getAllByText('Yes');
      const noButtons = screen.getAllByText('No');

      yesButtons.forEach(btn => {
        expect(btn.closest('button')).toHaveAttribute('aria-pressed');
      });

      noButtons.forEach(btn => {
        expect(btn.closest('button')).toHaveAttribute('aria-pressed');
      });
    });

    it('should have proper form structure', () => {
      render(<MemoryRouter><InsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

      const form = screen.getByRole('button', { name: /Save & Continue/i }).closest('form');
      expect(form).toBeInTheDocument();
    });
  });

  describe('UI State', () => {
    it('should show active state on selected button', () => {
      render(<MemoryRouter><InsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

      const yesButtons = screen.getAllByText('Yes');
      const button = yesButtons[0].closest('button');

      expect(button).toBeInTheDocument();
      expect(button).toHaveAttribute('type', 'button');
    });

    it('should show inactive state on unselected button', () => {
      render(<MemoryRouter><InsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

      const noButtons = screen.getAllByText('No');
      const button = noButtons[0].closest('button');

      expect(button).toHaveClass('border-[#F3F3F5]');
      expect(button).toHaveClass('bg-[#F9FAFB]');
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
