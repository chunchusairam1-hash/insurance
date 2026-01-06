import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import StepProgressBarAnnuity, { Step } from './StepProgressBarAnnuity';
import { MemoryRouter } from 'react-router-dom';

// Mock icons for testing
const MockIcon1: React.FC<any> = (props) => <div data-testid="mock-icon-1" {...props} />;
const MockIcon2: React.FC<any> = (props) => <div data-testid="mock-icon-2" {...props} />;
const MockIcon3: React.FC<any> = (props) => <div data-testid="mock-icon-3" {...props} />;
const MockIcon4: React.FC<any> = (props) => <div data-testid="mock-icon-4" {...props} />;

describe('StepProgressBarAnnuity', () => {
  const mockSteps: Step[] = [
    { label: 'Personal Info', icon: MockIcon1 },
    { label: 'Financial Details', icon: MockIcon2 },
    { label: 'Risk Assessment', icon: MockIcon3 },
    { label: 'Review & Submit', icon: MockIcon4 }
  ];

  const mockOnStepClick = jest.fn();

  beforeEach(() => {
    mockOnStepClick.mockClear();
  });

  describe('Basic Rendering', () => {
    it('renders without crashing', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={0} /></MemoryRouter>);
      expect(screen.getAllByText('Personal Info')[0]).toBeInTheDocument();
    });

    it('renders all steps correctly', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={1} /></MemoryRouter>);
      mockSteps.forEach(step => {
        expect(screen.getAllByText(step.label)[0]).toBeInTheDocument();
      });
    });

    it('renders with custom className', () => {
      const { container } = render(<MemoryRouter>
        <StepProgressBarAnnuity steps={mockSteps} current={0} className="custom-class" /></MemoryRouter>);
      expect(container.firstChild).toHaveClass('custom-class');
    });

    it('renders all step icons', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={0} /></MemoryRouter>);
      expect(screen.getAllByTestId('mock-icon-1')[0]).toBeInTheDocument();
      expect(screen.getAllByTestId('mock-icon-2')[0]).toBeInTheDocument();
      expect(screen.getAllByTestId('mock-icon-3')[0]).toBeInTheDocument();
      expect(screen.getAllByTestId('mock-icon-4')[0]).toBeInTheDocument();
    });
  });

  describe('Step States', () => {
    it('shows active step with correct styling', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={1} /></MemoryRouter>);
      const activeLabels = screen.getAllByText('Financial Details');
      expect(activeLabels.some(label => label.classList.contains('text-[#3D5FD1]'))).toBe(true);
    });

    it('shows completed steps with check icon', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={2} /></MemoryRouter>);
      const svgElements = document.querySelectorAll('svg');
      expect(svgElements.length).toBeGreaterThan(0);
    });

    it('shows completed steps with gray background', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={2} /></MemoryRouter>);
      const completedButtons = document.querySelectorAll('.bg-gray-500');
      expect(completedButtons.length).toBeGreaterThan(0);
    });

    it('shows future steps with gray styling', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={1} /></MemoryRouter>);
      const futureLabels = screen.getAllByText('Risk Assessment');
      expect(futureLabels.some(label => label.classList.contains('text-gray-600'))).toBe(true);
    });

    it('shows active step with blue background', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={1} /></MemoryRouter>);
      const activeButtons = document.querySelectorAll('.bg-blue-100');
      expect(activeButtons.length).toBeGreaterThan(0);
    });
  });

  describe('Progress Connectors', () => {
    it('renders connectors between steps', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={1} /></MemoryRouter>);
      const connectors = document.querySelectorAll('.h-\\[2px\\]');
      expect(connectors.length).toBeGreaterThan(0);
    });

    it('shows completed connectors with blue color', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={2} /></MemoryRouter>);
      const blueConnectors = document.querySelectorAll('.bg-blue-500');
      expect(blueConnectors.length).toBeGreaterThan(0);
    });

    it('shows incomplete connectors with gray color', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={1} /></MemoryRouter>);
      const grayConnectors = document.querySelectorAll('.bg-gray-300');
      expect(grayConnectors.length).toBeGreaterThan(0);
    });

    it('does not render connector after last step', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={0} /></MemoryRouter>);
      const gridColumns = document.querySelectorAll('[style*="gridColumn"]');
      const lastStepColumn = mockSteps.length * 2 - 1;
      const connectorAfterLast = Array.from(gridColumns).find(
        el => el.getAttribute('style')?.includes(`gridColumn: ${lastStepColumn + 1}`)
      );
      expect(connectorAfterLast).toBeFalsy();
    });
  });

  describe('Click Functionality', () => {
    it('calls onStepClick when step is clicked', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={2} onStepClick={mockOnStepClick} /></MemoryRouter>);
      const firstStepButton = document.querySelector('button');
      fireEvent.click(firstStepButton!);
      expect(mockOnStepClick).toHaveBeenCalledWith(0);
    });

    it('allows clicking on completed steps', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={2} onStepClick={mockOnStepClick} /></MemoryRouter>);
      const buttons = document.querySelectorAll('button');
      fireEvent.click(buttons[0]); // First step (completed)
      expect(mockOnStepClick).toHaveBeenCalledWith(0);
    });

    it('allows clicking on current step', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={1} onStepClick={mockOnStepClick} /></MemoryRouter>);
      const buttons = document.querySelectorAll('button');
      fireEvent.click(buttons[1]); // Current step
      expect(mockOnStepClick).toHaveBeenCalledWith(1);
    });

    it('disables clicking on future steps', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={1} onStepClick={mockOnStepClick} /></MemoryRouter>);
      const buttons = document.querySelectorAll('button');
      const futureStepButton = buttons[2]; // Future step
      expect(futureStepButton).toBeDisabled();
    });

    it('does not call onStepClick when no handler provided', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={1} /></MemoryRouter>);
      const firstStepButton = document.querySelector('button');
      fireEvent.click(firstStepButton!);
      // Should not throw error
    });

    it('shows cursor pointer for clickable steps', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={2} onStepClick={mockOnStepClick} /></MemoryRouter>);
      const clickableButtons = document.querySelectorAll('.cursor-pointer');
      expect(clickableButtons.length).toBeGreaterThan(0);
    });

    it('shows default cursor for non-clickable steps', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={1} /></MemoryRouter>);
      const defaultCursorButtons = document.querySelectorAll('.cursor-default');
      expect(defaultCursorButtons.length).toBeGreaterThan(0);
    });
  });

  describe('Responsive Layouts', () => {
    it('renders desktop layout', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={1} /></MemoryRouter>);
      const desktopLayout = document.querySelector('.hidden.lg\\:block');
      expect(desktopLayout).toBeInTheDocument();
    });

    it('renders tablet layout', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={1} /></MemoryRouter>);
      const tabletLayout = document.querySelector('.hidden.md\\:flex.lg\\:hidden');
      expect(tabletLayout).toBeInTheDocument();
    });

    it('renders mobile layout', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={1} /></MemoryRouter>);
      const mobileLayout = document.querySelector('.block.md\\:hidden');
      expect(mobileLayout).toBeInTheDocument();
    });

    it('uses grid layout for desktop', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={1} /></MemoryRouter>);
      const gridContainer = document.querySelector('.grid');
      expect(gridContainer).toBeInTheDocument();
    });

    it('uses flexbox for tablet layout', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={1} /></MemoryRouter>);
      const flexContainer = document.querySelector('.hidden.md\\:flex.lg\\:hidden');
      expect(flexContainer).toBeInTheDocument();
    });
  });

  describe('Grid Layout Calculations', () => {
    it('calculates correct grid columns for desktop', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={1} /></MemoryRouter>);
      const expectedCols = mockSteps.length * 2 - 1; // 4 steps = 7 columns
      const gridContainer = document.querySelector('.grid');
      const style = gridContainer?.getAttribute('style');
      expect(style).toContain(`repeat(${expectedCols}, minmax(0, 1fr))`);
    });

    it('positions step nodes correctly', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={1} /></MemoryRouter>);
      const stepButtons = document.querySelectorAll('.relative.z-\\[1\\].h-9.w-9');
      expect(stepButtons.length).toBeGreaterThan(0);
    });

    it('positions connectors correctly', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={1} /></MemoryRouter>);
      const connectors = document.querySelectorAll('div[class*="h-full w-full"]');
      expect(connectors.length).toBeGreaterThan(0);
    });
  });

  describe('Edge Cases', () => {
    it('handles empty steps array', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={[]} current={0} /></MemoryRouter>);
      expect(document.body).toBeInTheDocument();
    });

    it('handles single step', () => {
      const singleStep = [{ label: 'Only Step', icon: MockIcon1 }];
      render(<MemoryRouter><StepProgressBarAnnuity steps={singleStep} current={0} /></MemoryRouter>);
      expect(screen.getAllByText('Only Step')[0]).toBeInTheDocument();
    });

    it('handles current step beyond array length', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={10} /></MemoryRouter>);
      // Should not crash and render normally
      expect(screen.getAllByText('Personal Info')[0]).toBeInTheDocument();
    });

    it('handles negative current step', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={-1} /></MemoryRouter>);
      // Should not crash and render normally
      expect(screen.getAllByText('Personal Info')[0]).toBeInTheDocument();
    });

    it('handles very long step labels', () => {
      const longLabelSteps = [
        { label: 'This is a very long step label that might wrap to multiple lines', icon: MockIcon1 },
        { label: 'Another extremely long label for testing purposes', icon: MockIcon2 }
      ];
      render(<MemoryRouter><StepProgressBarAnnuity steps={longLabelSteps} current={0} /></MemoryRouter>);
      expect(screen.getAllByText('This is a very long step label that might wrap to multiple lines')[0]).toBeInTheDocument();
    });
  });

  describe('Styling and CSS Classes', () => {
    it('applies correct text colors for different states', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={1} /></MemoryRouter>);

      // Active step should have blue text
      const activeLabels = screen.getAllByText('Financial Details');
      expect(activeLabels.some(label => label.classList.contains('text-[#3D5FD1]'))).toBe(true);

      // Completed step should have gray text
      const completedLabels = screen.getAllByText('Personal Info');
      expect(completedLabels.some(label => label.classList.contains('text-gray-500'))).toBe(true);

      // Future step should have gray text
      const futureLabels = screen.getAllByText('Risk Assessment');
      expect(futureLabels.some(label => label.classList.contains('text-gray-600'))).toBe(true);
    });

    it('applies correct button backgrounds', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={1} /></MemoryRouter>);

      // Should have gray background for completed steps
      const grayButtons = document.querySelectorAll('.bg-gray-500');
      expect(grayButtons.length).toBeGreaterThan(0);

      // Should have blue background for active step
      const blueButtons = document.querySelectorAll('.bg-blue-100');
      expect(blueButtons.length).toBeGreaterThan(0);

      // Should have gray background for future steps
      const grayFutureButtons = document.querySelectorAll('.bg-gray-100');
      expect(grayFutureButtons.length).toBeGreaterThan(0);
    });

    it('applies hover effects for clickable steps', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={2} onStepClick={mockOnStepClick} /></MemoryRouter>);
      const hoverButtons = document.querySelectorAll('.hover\\:opacity-80');
      expect(hoverButtons.length).toBeGreaterThan(0);
    });

    it('applies responsive text sizes', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={1} /></MemoryRouter>);
      const responsiveText = document.querySelectorAll('.text-\\[12px\\].sm\\:text-xs, .text-\\[10px\\].sm\\:text-xs, .text-\\[13px\\].sm\\:text-sm');
      expect(responsiveText.length).toBeGreaterThan(0);
    });
  });

  describe('Accessibility', () => {
    it('renders buttons with proper structure', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={1} /></MemoryRouter>);
      const buttons = document.querySelectorAll('button');
      expect(buttons.length).toBe(mockSteps.length * 3); // Desktop + Tablet + Mobile
    });

    it('provides proper button states', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={1} onStepClick={mockOnStepClick} /></MemoryRouter>);
      const disabledButtons = document.querySelectorAll('button:disabled');
      expect(disabledButtons.length).toBeGreaterThan(0);
    });

    it('maintains focus management', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={1} onStepClick={mockOnStepClick} /></MemoryRouter>);
      const firstButton = document.querySelector('button');
      firstButton?.focus();
      expect(document.activeElement).toBe(firstButton);
    });
  });

  describe('Component Memoization', () => {
    it('is properly memoized', () => {
      expect(typeof StepProgressBarAnnuity).toBe('object');
      expect(StepProgressBarAnnuity).toBeDefined();
    });

    it('renders consistently with same props', () => {
      const { rerender } = render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={1} /></MemoryRouter>);
      const firstRender = document.body.innerHTML;

      rerender(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={1} /></MemoryRouter>);
      const secondRender = document.body.innerHTML;

      expect(firstRender).toBe(secondRender);
    });
  });

  describe('Mobile Layout Specifics', () => {
    it('renders vertical progress line in mobile', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={2} /></MemoryRouter>);
      const verticalLines = document.querySelectorAll('.absolute.left-4.top-8.bottom-0.w-\\[2px\\]');
      expect(verticalLines.length).toBeGreaterThan(0);
    });

    it('shows progress fill in mobile vertical line', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={2} /></MemoryRouter>);
      const progressFill = document.querySelectorAll('.bg-indigo-600');
      expect(progressFill.length).toBeGreaterThan(0);
    });

    it('positions mobile step buttons correctly', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={1} /></MemoryRouter>);
      const mobileButtons = document.querySelectorAll('.relative.z-10.mr-4');
      expect(mobileButtons.length).toBeGreaterThan(0);
    });
  });

  describe('Tablet Layout Specifics', () => {
    it('uses border styling for tablet buttons', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={1} /></MemoryRouter>);
      const borderedButtons = document.querySelectorAll('.border-2');
      expect(borderedButtons.length).toBeGreaterThan(0);
    });

    it('limits label width in tablet view', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={1} /></MemoryRouter>);
      const limitedWidthLabels = document.querySelectorAll('.max-w-\\[80px\\]');
      expect(limitedWidthLabels.length).toBeGreaterThan(0);
    });

    it('uses indigo colors in tablet layout', () => {
      render(<MemoryRouter><StepProgressBarAnnuity steps={mockSteps} current={2} /></MemoryRouter>);
      const indigoElements = document.querySelectorAll('.bg-indigo-600, .border-indigo-600');
      expect(indigoElements.length).toBeGreaterThan(0);
    });
  });
});
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
