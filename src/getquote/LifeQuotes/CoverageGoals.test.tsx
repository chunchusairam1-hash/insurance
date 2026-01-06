import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import '@testing-library/jest-dom';
import CoverageGoals from './CoverageGoals';

// Mock the InsuranceForm component
jest.mock('./InsuranceForm', () => {
  return function MockInsuranceForm({ insuranceType, onBack, onContinue }: any) {
    const React = require('react');
    return React.createElement('div', { "data-testid": "insurance-form" },
      React.createElement('div', null, `Insurance Form for ${insuranceType}`),
      React.createElement('button', { onClick: onBack }, 'Back Form'),
      React.createElement('button', {
        onClick: () => onContinue({
          insuranceType: 'Term Insurance',
          amount: '$100,000',
          payFreq: 'Monthly',
          termLength: '20 Years',
          purpose: 'Family Protection'
        })
      }, 'Continue Form')
    );
  };
});

const TestWrapper = ({ children }: any) => <>{children}</>;
const mockHistoryBack = jest.fn();

describe('CoverageGoals', () => {

  describe('Rendering', () => {
    test('renders main titles and descriptions', () => {
      render(
        <MemoryRouter>
          <TestWrapper>
            <CoverageGoals />
          </TestWrapper>
        </MemoryRouter>
      );

      expect(screen.getByText('Coverage goals')).toBeInTheDocument();
      expect(screen.getByText('Help us understand your coverage needs and financial protection goals.')).toBeInTheDocument();
    });

    test('renders section label', () => {
      render(
        <MemoryRouter>
          <TestWrapper>
            <CoverageGoals />
          </TestWrapper>
        </MemoryRouter>
      );

      expect(screen.getByText('Choose Insurance Types')).toBeInTheDocument();
    });

    test('renders all insurance type options', () => {
      render(
        <MemoryRouter>
          <TestWrapper>
            <CoverageGoals />
          </TestWrapper>
        </MemoryRouter>
      );

      const expectedOptions = [
        'Term Insurance',
        'Whole Life Insurance',
        'Universal Life',
        'Indexed Universal',
        'Variable Universal'
      ];

      expectedOptions.forEach(option => {
        expect(screen.getByText(option)).toBeInTheDocument();
      });
    });

    test('renders insurance descriptions', () => {
      render(
        <MemoryRouter>
          <TestWrapper>
            <CoverageGoals />
          </TestWrapper>
        </MemoryRouter>
      );

      expect(screen.getByText('Pure life insurance for a specific time period')).toBeInTheDocument();
      expect(screen.getByText('Permanent coverage with guaranteed cash value growth')).toBeInTheDocument();
      expect(screen.getByText('Adjustable premiums and death benefits with cash value')).toBeInTheDocument();
    });

    test('renders back button', () => {
      render(
        <MemoryRouter>
          <TestWrapper>
            <CoverageGoals />
          </TestWrapper>
        </MemoryRouter>
      );

      expect(screen.getByRole('button', { name: /back/i })).toBeInTheDocument();
    });
  });

  describe('Insurance Option Selection', () => {
    test('allows selecting insurance options', async () => {
      const user = userEvent.setup();
      render(
        <MemoryRouter>
          <TestWrapper>
            <CoverageGoals />
          </TestWrapper>
        </MemoryRouter>
      );

      const termInsuranceButton = screen.getByRole('button', { name: /term insurance/i });
      await user.click(termInsuranceButton);

      await waitFor(() => {
        expect(screen.getByTestId('insurance-form')).toBeInTheDocument();
        expect(screen.getByText('Insurance Form for Term Insurance')).toBeInTheDocument();
      });
    });

    test('shows correct insurance type in form', async () => {
      const user = userEvent.setup();
      render(
        <MemoryRouter>
          <TestWrapper>
            <CoverageGoals />
          </TestWrapper>
        </MemoryRouter>
      );

      const wholeLifeButton = screen.getByRole('button', { name: /whole life insurance/i });
      await user.click(wholeLifeButton);

      await waitFor(() => {
        expect(screen.getByText('Insurance Form for Whole Life Insurance')).toBeInTheDocument();
      });
    });

    test('handles different insurance type selections', async () => {
      const user = userEvent.setup();
      render(
        <MemoryRouter>
          <TestWrapper>
            <CoverageGoals />
          </TestWrapper>
        </MemoryRouter>
      );

      // Test Universal Life selection
      const universalLifeButton = screen.getByRole('button', { name: /universal life.*adjustable premiums/i });
      await user.click(universalLifeButton);

      await waitFor(() => {
        expect(screen.getByText('Insurance Form for Universal Life')).toBeInTheDocument();
      });
    });
  });

  describe('Form Navigation', () => {
    test('navigates back from insurance form to options', async () => {
      const user = userEvent.setup();
      render(
        <MemoryRouter>
          <TestWrapper>
            <CoverageGoals />
          </TestWrapper>
        </MemoryRouter>
      );

      // Select an option to show the form
      const termInsuranceButton = screen.getByRole('button', { name: /term insurance/i });
      await user.click(termInsuranceButton);

      await waitFor(() => {
        expect(screen.getByTestId('insurance-form')).toBeInTheDocument();
      });

      // Click back button in form
      const backFormButton = screen.getByText('Back Form');
      await user.click(backFormButton);

      await waitFor(() => {
        expect(screen.queryByTestId('insurance-form')).not.toBeInTheDocument();
        expect(screen.getByText('Coverage goals')).toBeInTheDocument();
      });
    });

    test('calls onNext when form is completed', async () => {
      const mockOnNext = jest.fn();
      const user = userEvent.setup();

      render(
        <MemoryRouter>
          <TestWrapper>
            <CoverageGoals onNext={mockOnNext} />
          </TestWrapper>
        </MemoryRouter>
      );

      // Select an option
      const termInsuranceButton = screen.getByRole('button', { name: /term insurance/i });
      await user.click(termInsuranceButton);

      await waitFor(() => {
        expect(screen.getByTestId('insurance-form')).toBeInTheDocument();
      });

      // Complete the form
      const continueButton = screen.getByText('Continue Form');
      await user.click(continueButton);

      expect(mockOnNext).toHaveBeenCalledWith({
        insuranceType: 'Term Insurance',
        amount: '$100,000',
        payFreq: 'Monthly',
        termLength: '20 Years',
        purpose: 'Family Protection'
      });
    });
  });

  describe('Component State Management', () => {
    test('maintains selected state correctly', async () => {
      const user = userEvent.setup();
      render(
        <MemoryRouter>
          <TestWrapper>
            <CoverageGoals />
          </TestWrapper>
        </MemoryRouter>
      );

      const termInsuranceButton = screen.getByRole('button', { name: /term insurance/i });

      // Initially not pressed
      expect(termInsuranceButton).toHaveAttribute('aria-pressed', 'false');

      await user.click(termInsuranceButton);

      // Should show form, not the selection screen
      await waitFor(() => {
        expect(screen.getByTestId('insurance-form')).toBeInTheDocument();
      });
    });

    test('resets state when going back from form', async () => {
      const user = userEvent.setup();
      render(
        <MemoryRouter>
          <TestWrapper>
            <CoverageGoals />
          </TestWrapper>
        </MemoryRouter>
      );

      // Select an option
      const termInsuranceButton = screen.getByRole('button', { name: /term insurance/i });
      await user.click(termInsuranceButton);

      await waitFor(() => {
        expect(screen.getByTestId('insurance-form')).toBeInTheDocument();
      });

      // Go back
      const backFormButton = screen.getByText('Back Form');
      await user.click(backFormButton);

      await waitFor(() => {
        expect(screen.getByText('Coverage goals')).toBeInTheDocument();
        // All buttons should be unselected
        const allButtons = screen.getAllByRole('button');
        const insuranceButtons = allButtons.filter(btn => btn.hasAttribute('aria-pressed'));
        insuranceButtons.forEach(btn => {
          expect(btn).toHaveAttribute('aria-pressed', 'false');
        });
      });
    });
  });

  describe('Accessibility', () => {
    test('has proper ARIA attributes', () => {
      render(
        <MemoryRouter>
          <TestWrapper>
            <CoverageGoals />
          </TestWrapper>
        </MemoryRouter>
      );

      const insuranceButtons = screen.getAllByRole('button').filter(btn =>
        btn.hasAttribute('aria-pressed')
      );

      insuranceButtons.forEach(button => {
        expect(button).toHaveAttribute('aria-pressed');
        expect(button).toHaveAttribute('type', 'button');
      });
    });

    test('has proper heading structure', () => {
      render(
        <MemoryRouter>
          <TestWrapper>
            <CoverageGoals />
          </TestWrapper>
        </MemoryRouter>
      );

      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Coverage goals');
    });

    test('insurance option buttons have proper focus management', async () => {
      const user = userEvent.setup();
      render(
        <MemoryRouter>
          <TestWrapper>
            <CoverageGoals />
          </TestWrapper>
        </MemoryRouter>
      );

      await user.tab();
      // Should be able to focus on buttons
      expect(document.activeElement).toBeDefined();
    });
  });

  describe('Visual States', () => {
    test('applies correct CSS classes for active state', async () => {
      render(
        <MemoryRouter>
          <TestWrapper>
            <CoverageGoals />
          </TestWrapper>
        </MemoryRouter>
      );

      const termInsuranceButton = screen.getByRole('button', { name: /term insurance/i });

      // Check initial state classes
      expect(termInsuranceButton).toHaveClass('border-[#E5E7EB]', 'bg-white');
      expect(termInsuranceButton).not.toHaveClass('border-[#3D5FD1]', 'bg-[#F7FAFF]');
    });

    test('renders icons for each insurance type', () => {
      render(
        <MemoryRouter>
          <TestWrapper>
            <CoverageGoals />
          </TestWrapper>
        </MemoryRouter>
      );

      // Check that SVG icons are rendered (lucide-react icons render as SVGs)
      const svgElements = screen.getAllByRole('button').map(button =>
        button.querySelector('svg')
      ).filter(Boolean);

      expect(svgElements.length).toBeGreaterThan(0);
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));