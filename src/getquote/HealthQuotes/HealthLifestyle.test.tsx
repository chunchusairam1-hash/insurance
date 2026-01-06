import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import HealthLifestyle from './HealthLifestyle';
import { MemoryRouter } from 'react-router-dom';

// Mock lucide-react icons
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

describe('HealthLifestyle Component', () => {
  const defaultProps = {
    onBack: jest.fn(),
    onSubmit: jest.fn(),
    currentStep: 1,
  };

  const MockHeader = () => <div data-testid="mock-header">Header</div>;
  const MockStepBar = ({ currentStep }: { currentStep?: number }) => (
    <div data-testid="mock-stepbar">Step {currentStep}</div>
  );

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  describe('Rendering', () => {
    it('renders the component with default props', () => {
      render(<MemoryRouter><HealthLifestyle {...defaultProps} /></MemoryRouter>);

      expect(screen.getByText('Health & Lifestyle')).toBeInTheDocument();
      expect(screen.getByText('Current Health Plan')).toBeInTheDocument();
      expect(screen.getByText('Tobacco Use')).toBeInTheDocument();
      expect(screen.getByText('Do you take prescription meds?')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /save & continue/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /back/i })).toBeInTheDocument();
    });

    it('renders with Header component when provided', () => {
      render(<MemoryRouter><HealthLifestyle {...defaultProps} Header={MockHeader} /></MemoryRouter>);

      expect(screen.getByTestId('mock-header')).toBeInTheDocument();
    });

    it('renders with StepBar component when provided', () => {
      render(<MemoryRouter><HealthLifestyle {...defaultProps} StepBar={MockStepBar} /></MemoryRouter>);

      expect(screen.getByTestId('mock-stepbar')).toBeInTheDocument();
      expect(screen.getByText('Step 1')).toBeInTheDocument();
    });

    it('applies custom className when provided', () => {
      const { container } = render(<MemoryRouter><HealthLifestyle {...defaultProps} className="custom-class" /></MemoryRouter>);

      expect(container.firstChild).toHaveClass('custom-class');
    });
  });

  describe('Form Fields', () => {
    it('renders current health plan dropdown with all options', () => {
      render(<MemoryRouter><HealthLifestyle {...defaultProps} /></MemoryRouter>);

      const select = screen.getByDisplayValue('Select current Health Plan');
      expect(select).toBeInTheDocument();

      // Check all options are present
      const options = select.querySelectorAll('option');
      expect(options).toHaveLength(6); // placeholder + 5 options
      expect(options[1]).toHaveTextContent('HMO');
      expect(options[2]).toHaveTextContent('PPO');
      expect(options[3]).toHaveTextContent('EPO');
      expect(options[4]).toHaveTextContent('High-Deductible');
      expect(options[5]).toHaveTextContent('None');
    });

    it('renders tobacco use radio cards', () => {
      render(<MemoryRouter><HealthLifestyle {...defaultProps} /></MemoryRouter>);

      const noTobaccoButton = screen.getByRole('button', { name: /no i don.t use tobacco/i });
      const yesTobaccoButton = screen.getByRole('button', { name: /yes i use tobacco products/i });

      expect(noTobaccoButton).toBeInTheDocument();
      expect(yesTobaccoButton).toBeInTheDocument();
    });

    it('renders prescription meds radio cards', () => {
      render(<MemoryRouter><HealthLifestyle {...defaultProps} /></MemoryRouter>);

      const noMedsButton = screen.getByRole('button', { name: /no i don.t take regular medication/i });
      const yesMedsButton = screen.getByRole('button', { name: /yes i take regular medication/i });

      expect(noMedsButton).toBeInTheDocument();
      expect(yesMedsButton).toBeInTheDocument();
    });
  });

  describe('Form Interactions', () => {
    it('updates current health plan when selected', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HealthLifestyle {...defaultProps} /></MemoryRouter>);

      const select = screen.getByDisplayValue('Select current Health Plan');
      await user.selectOptions(select, 'HMO');

      expect(select).toHaveValue('HMO');
    });

    it('updates tobacco use when radio card is clicked', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HealthLifestyle {...defaultProps} /></MemoryRouter>);

      const noTobaccoButton = screen.getByRole('button', { name: /no i don.t use tobacco/i });
      await user.click(noTobaccoButton);

      expect(noTobaccoButton).toHaveAttribute('aria-pressed', 'true');
    });

    it('updates prescription meds when radio card is clicked', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HealthLifestyle {...defaultProps} /></MemoryRouter>);

      const yesMedsButton = screen.getByRole('button', { name: /yes i take regular medication/i });
      await user.click(yesMedsButton);

      expect(yesMedsButton).toHaveAttribute('aria-pressed', 'true');
    });

    it('allows only one tobacco option to be selected', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HealthLifestyle {...defaultProps} /></MemoryRouter>);

      const noTobaccoButton = screen.getByRole('button', { name: /no i don.t use tobacco/i });
      const yesTobaccoButton = screen.getByRole('button', { name: /yes i use tobacco products/i });

      await user.click(noTobaccoButton);
      expect(noTobaccoButton).toHaveAttribute('aria-pressed', 'true');
      expect(yesTobaccoButton).toHaveAttribute('aria-pressed', 'false');

      await user.click(yesTobaccoButton);
      expect(noTobaccoButton).toHaveAttribute('aria-pressed', 'false');
      expect(yesTobaccoButton).toHaveAttribute('aria-pressed', 'true');
    });

    it('allows only one prescription meds option to be selected', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HealthLifestyle {...defaultProps} /></MemoryRouter>);

      const noMedsButton = screen.getByRole('button', { name: /no i don.t take regular medication/i });
      const yesMedsButton = screen.getByRole('button', { name: /yes i take regular medication/i });

      await user.click(noMedsButton);
      expect(noMedsButton).toHaveAttribute('aria-pressed', 'true');
      expect(yesMedsButton).toHaveAttribute('aria-pressed', 'false');

      await user.click(yesMedsButton);
      expect(noMedsButton).toHaveAttribute('aria-pressed', 'false');
      expect(yesMedsButton).toHaveAttribute('aria-pressed', 'true');
    });
  });

  describe('Form Validation', () => {
    it('shows validation errors when submitting incomplete form', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HealthLifestyle {...defaultProps} /></MemoryRouter>);

      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      await user.click(submitButton);

      expect(screen.getByText('Please select your tobacco use.')).toBeInTheDocument();
      expect(screen.getByText('Please tell us if you take prescription meds.')).toBeInTheDocument();
      expect(screen.getByText('Please answer the required questions to continue.')).toBeInTheDocument();
    });

    it('shows tobacco use validation error when only prescription meds is filled', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HealthLifestyle {...defaultProps} /></MemoryRouter>);

      const yesMedsButton = screen.getByRole('button', { name: /yes i take regular medication/i });
      await user.click(yesMedsButton);

      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      await user.click(submitButton);

      expect(screen.getByText('Please select your tobacco use.')).toBeInTheDocument();
      expect(screen.queryByText('Please tell us if you take prescription meds.')).not.toBeInTheDocument();
    });

    it('shows prescription meds validation error when only tobacco use is filled', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HealthLifestyle {...defaultProps} /></MemoryRouter>);

      const noTobaccoButton = screen.getByRole('button', { name: /no i don.t use tobacco/i });
      await user.click(noTobaccoButton);

      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      await user.click(submitButton);

      expect(screen.queryByText('Please select your tobacco use.')).not.toBeInTheDocument();
      expect(screen.getByText('Please tell us if you take prescription meds.')).toBeInTheDocument();
    });

    it('does not show validation errors when all required fields are filled', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HealthLifestyle {...defaultProps} /></MemoryRouter>);

      const noTobaccoButton = screen.getByRole('button', { name: /no i don.t use tobacco/i });
      const yesMedsButton = screen.getByRole('button', { name: /yes i take regular medication/i });

      await user.click(noTobaccoButton);
      await user.click(yesMedsButton);

      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      await user.click(submitButton);

      expect(screen.queryByText('Please select your tobacco use.')).not.toBeInTheDocument();
      expect(screen.queryByText('Please tell us if you take prescription meds.')).not.toBeInTheDocument();
      expect(screen.queryByText('Please answer the required questions to continue.')).not.toBeInTheDocument();
    });

    it('adds error styling to radio card groups when validation fails', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HealthLifestyle {...defaultProps} /></MemoryRouter>);

      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      await user.click(submitButton);

      // Check for error ring classes on the radio card containers
      const tobaccoContainer = screen.getByRole('button', { name: /no i don.t use tobacco/i }).parentElement;
      const medsContainer = screen.getByRole('button', { name: /no i don.t take regular medication/i }).parentElement;

      expect(tobaccoContainer).toHaveClass('ring-1', 'ring-red-500');
      expect(medsContainer).toHaveClass('ring-1', 'ring-red-500');
    });
  });

  describe('Form Submission', () => {
    it('calls onSubmit with correct data when form is valid', async () => {
      const user = userEvent.setup();
      const mockOnSubmit = jest.fn();
      render(<MemoryRouter><HealthLifestyle {...defaultProps} onSubmit={mockOnSubmit} /></MemoryRouter>);

      // Fill out the form
      const select = screen.getByDisplayValue('Select current Health Plan');
      await user.selectOptions(select, 'PPO');

      const noTobaccoButton = screen.getByRole('button', { name: /no i don.t use tobacco/i });
      await user.click(noTobaccoButton);

      const yesMedsButton = screen.getByRole('button', { name: /yes i take regular medication/i });
      await user.click(yesMedsButton);

      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      await user.click(submitButton);

      expect(mockOnSubmit).toHaveBeenCalledWith({
        currentPlan: 'PPO',
        tobaccoUse: 'no',
        rxMeds: 'yes',
      });
    });

    it('calls onSubmit with empty currentPlan when not selected', async () => {
      const user = userEvent.setup();
      const mockOnSubmit = jest.fn();
      render(<MemoryRouter><HealthLifestyle {...defaultProps} onSubmit={mockOnSubmit} /></MemoryRouter>);

      const noTobaccoButton = screen.getByRole('button', { name: /no i don.t use tobacco/i });
      await user.click(noTobaccoButton);

      const noMedsButton = screen.getByRole('button', { name: /no i don.t take regular medication/i });
      await user.click(noMedsButton);

      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      await user.click(submitButton);

      expect(mockOnSubmit).toHaveBeenCalledWith({
        currentPlan: '',
        tobaccoUse: 'no',
        rxMeds: 'no',
      });
    });

    it('does not call onSubmit when form is invalid', async () => {
      const user = userEvent.setup();
      const mockOnSubmit = jest.fn();
      render(<MemoryRouter><HealthLifestyle {...defaultProps} onSubmit={mockOnSubmit} /></MemoryRouter>);

      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      await user.click(submitButton);

      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    it('prevents default form submission', async () => {
      render(<MemoryRouter><HealthLifestyle {...defaultProps} /></MemoryRouter>);

      const form = screen.getByRole('button', { name: /save & continue/i }).closest('form');
      const mockPreventDefault = jest.fn();

      if (form) {
        const event = new Event('submit', { bubbles: true, cancelable: true });
        event.preventDefault = mockPreventDefault;
        fireEvent(form, event);
      }

      // The form should prevent default submission behavior
      expect(mockPreventDefault).toHaveBeenCalled();
    });
  });

  describe('Navigation', () => {
    it('calls onBack when back button is clicked', async () => {
      const user = userEvent.setup();
      const mockOnBack = jest.fn();
      render(<MemoryRouter><HealthLifestyle {...defaultProps} onBack={mockOnBack} /></MemoryRouter>);

      const backButton = screen.getByRole('button', { name: /back/i });
      await user.click(backButton);

      expect(mockOnBack).toHaveBeenCalledTimes(1);
    });

    it('does not crash when onBack is not provided', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HealthLifestyle onSubmit={jest.fn()} /></MemoryRouter>);

      const backButton = screen.getByRole('button', { name: /back/i });
      await user.click(backButton);

      // Should not throw an error
      expect(backButton).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('has proper ARIA attributes on radio cards', () => {
      render(<MemoryRouter><HealthLifestyle {...defaultProps} /></MemoryRouter>);

      const radioButtons = screen.getAllByRole('button', { pressed: false });
      radioButtons.forEach(button => {
        expect(button).toHaveAttribute('aria-pressed');
        expect(button).toHaveAttribute('type', 'button');
      });
    });

    it('has proper labels for form fields', () => {
      render(<MemoryRouter><HealthLifestyle {...defaultProps} /></MemoryRouter>);

      expect(screen.getByText('Current Health Plan')).toBeInTheDocument();
      expect(screen.getByText('Tobacco Use')).toBeInTheDocument();
      expect(screen.getByText('Do you take prescription meds?')).toBeInTheDocument();
    });

    it('has proper form structure', () => {
      render(<MemoryRouter><HealthLifestyle {...defaultProps} /></MemoryRouter>);

      const form = screen.getByRole('button', { name: /save & continue/i }).closest('form');
      expect(form).toBeInTheDocument();

      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      expect(submitButton).toHaveAttribute('type', 'submit');
    });
  });

  describe('Visual States', () => {
    it('shows selected state styling for radio cards', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HealthLifestyle {...defaultProps} /></MemoryRouter>);

      const noTobaccoButton = screen.getByRole('button', { name: /no i don.t use tobacco/i });
      await user.click(noTobaccoButton);

      expect(noTobaccoButton).toHaveClass('border-[#3D5FD1]', 'bg-[#F7F9FF]');
    });

    it('shows unselected state styling for radio cards', () => {
      render(<MemoryRouter><HealthLifestyle {...defaultProps} /></MemoryRouter>);

      const noTobaccoButton = screen.getByRole('button', { name: /no i don.t use tobacco/i });
      expect(noTobaccoButton).toHaveClass('border-[#E5E7EB]');
    });

    it('displays icons correctly', () => {
      render(<MemoryRouter><HealthLifestyle {...defaultProps} /></MemoryRouter>);

      expect(screen.getByTestId('ArrowRight-icon')).toBeInTheDocument();
      expect(screen.getByTestId('ChevronLeft-icon')).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('handles missing onSubmit callback gracefully', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HealthLifestyle onBack={jest.fn()} /></MemoryRouter>);

      const noTobaccoButton = screen.getByRole('button', { name: /no i don.t use tobacco/i });
      const noMedsButton = screen.getByRole('button', { name: /no i don.t take regular medication/i });

      await user.click(noTobaccoButton);
      await user.click(noMedsButton);

      const submitButton = screen.getByRole('button', { name: /save & continue/i });
      await user.click(submitButton);

      // Should not throw an error
      expect(submitButton).toBeInTheDocument();
    });

    it('handles rapid clicking on radio cards', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HealthLifestyle {...defaultProps} /></MemoryRouter>);

      const noTobaccoButton = screen.getByRole('button', { name: /no i don.t use tobacco/i });
      const yesTobaccoButton = screen.getByRole('button', { name: /yes i use tobacco products/i });

      // Rapid clicks
      await user.click(noTobaccoButton);
      await user.click(yesTobaccoButton);
      await user.click(noTobaccoButton);

      expect(noTobaccoButton).toHaveAttribute('aria-pressed', 'true');
      expect(yesTobaccoButton).toHaveAttribute('aria-pressed', 'false');
    });

    it('maintains form state during multiple interactions', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><HealthLifestyle {...defaultProps} /></MemoryRouter>);

      // Set health plan
      const select = screen.getByDisplayValue('Select current Health Plan');
      await user.selectOptions(select, 'HMO');

      // Set tobacco use
      const noTobaccoButton = screen.getByRole('button', { name: /no i don.t use tobacco/i });
      await user.click(noTobaccoButton);

      // Change health plan
      await user.selectOptions(select, 'PPO');

      // Tobacco selection should still be maintained
      expect(noTobaccoButton).toHaveAttribute('aria-pressed', 'true');
      expect(select).toHaveValue('PPO');
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));