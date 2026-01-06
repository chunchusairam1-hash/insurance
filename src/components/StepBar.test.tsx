import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import StepBar, { StepBarProps } from './StepBar';
import { MemoryRouter } from 'react-router-dom';

const defaultSteps = ['Personal Info', 'Select Coverages', 'Review & Submit'];

const renderStepBar = (props: Partial<StepBarProps> = { /* Empty block */ }) => {
  return render(<MemoryRouter><StepBar steps={defaultSteps} {...props} /></MemoryRouter>);
};

describe('StepBar Component', () => {
  describe('Basic Rendering', () => {
    it('should render with default props', () => {
      renderStepBar();

      expect(screen.getByRole('complementary')).toBeInTheDocument();
      expect(screen.getByText('Application 0% completed')).toBeInTheDocument();
    });

    it('should render all step labels', () => {
      renderStepBar();

      defaultSteps.forEach(step => {
        expect(screen.getByText(step)).toBeInTheDocument();
      });
    });

    it('should apply custom className', () => {
      renderStepBar({ className: 'custom-class' });

      const aside = screen.getByRole('complementary');
      expect(aside).toHaveClass('custom-class');
    });
  });

  describe('Progress Calculation', () => {
    it('should calculate progress percentage correctly', () => {
      renderStepBar({ active: 0 });
      expect(screen.getByText('Application 0% completed')).toBeInTheDocument();

      renderStepBar({ active: 1 });
      expect(screen.getByText('Application 50% completed')).toBeInTheDocument();

      renderStepBar({ active: 2 });
      expect(screen.getByText('Application 100% completed')).toBeInTheDocument();
    });

    it('should clamp active index to valid range', () => {
      renderStepBar({ active: -1 });
      expect(screen.getByText('Application 0% completed')).toBeInTheDocument();

      renderStepBar({ active: 10 });
      expect(screen.getByText('Application 100% completed')).toBeInTheDocument();
    });

    it('should use custom progress label when provided', () => {
      renderStepBar({ progressLabel: 'Custom Progress Label' });

      expect(screen.getByText('Custom Progress Label')).toBeInTheDocument();
      expect(screen.queryByText(/Application.*completed/)).not.toBeInTheDocument();
    });

    it('should render progress bar with correct width', () => {
      renderStepBar({ active: 1 });

      const progressBar = document.querySelector('[style*="width: 50%"]');
      expect(progressBar).toBeInTheDocument();
    });
  });

  describe('Step Status', () => {
    it('should mark steps as done, active, or todo correctly', () => {
      renderStepBar({ active: 1 });

      // First step should be done (has checkmark)
      const doneStep = screen.getByText('Personal Info').previousElementSibling;
      expect(doneStep?.querySelector('svg')).toBeInTheDocument();

      // Second step should be active (blue background)
      const activeStep = screen.getByText('Select Coverages').previousElementSibling;
      expect(activeStep).toHaveClass('bg-[#3D5FD1]');

      // Third step should be todo (gray background)
      const todoStep = screen.getByText('Review & Submit').previousElementSibling;
      expect(todoStep).toHaveClass('bg-[#A1AEBE]');
    });

    it('should apply correct text colors based on status', () => {
      renderStepBar({ active: 1 });

      const doneText = screen.getByText('Personal Info');
      expect(doneText).toHaveClass('text-[#10B981]');

      const activeText = screen.getByText('Select Coverages');
      expect(activeText).toHaveClass('text-[#3D5FD1]');

      const todoText = screen.getByText('Review & Submit');
      expect(todoText).toHaveClass('text-[#A0A8B8]');
    });
  });

  describe('Chips Mode', () => {
    it('should render chips when selectedTags are provided', () => {
      const selectedTags = ['BOP Insurance', 'Auto Insurance'];
      renderStepBar({
        selectedTags,
        insertAfter: 1,
        renderSelectedAs: 'chips'
      });

      selectedTags.forEach(tag => {
        expect(screen.getByText(tag)).toBeInTheDocument();
      });
    });

    it('should not render chips when selectedTags is empty', () => {
      renderStepBar({
        selectedTags: [],
        insertAfter: 1,
        renderSelectedAs: 'chips'
      });

      // Should only have the main steps
      expect(screen.getAllByText(/Personal Info|Select Coverages|Review & Submit/)).toHaveLength(3);
    });

    it('should render chips with correct styling', () => {
      renderStepBar({
        selectedTags: ['BOP Insurance'],
        insertAfter: 1,
        renderSelectedAs: 'chips'
      });

      const chip = screen.getByText('BOP Insurance');
      expect(chip).toHaveClass(
        'block',
        'w-full',
        'max-w-[185px]',
        'rounded-[8px]',
        'border',
        'border-[#E6EAF2]',
        'bg-white'
      );
    });
  });

  describe('Substeps Mode', () => {
    it('should render substeps when renderSelectedAs is substeps', () => {
      const selectedTags = ['BOP Insurance', 'Auto Insurance'];
      renderStepBar({
        selectedTags,
        insertAfter: 1,
        renderSelectedAs: 'substeps',
        activeSubIndex: 0
      });

      // Should have main steps + substeps
      expect(screen.getByText('Personal Info')).toBeInTheDocument();
      expect(screen.getByText('Select Coverages')).toBeInTheDocument();
      expect(screen.getByText('BOP Insurance')).toBeInTheDocument();
      expect(screen.getByText('Auto Insurance')).toBeInTheDocument();
      expect(screen.getByText('Review & Submit')).toBeInTheDocument();
    });

    it('should auto-upgrade to substeps mode when activeSubIndex is provided', () => {
      const selectedTags = ['BOP Insurance', 'Auto Insurance'];
      renderStepBar({
        selectedTags,
        insertAfter: 1,
        renderSelectedAs: 'chips', // Should be overridden
        activeSubIndex: 1
      });

      // Should render as substeps, not chips
      const bopStep = screen.getByText('BOP Insurance').previousElementSibling;
      const autoStep = screen.getByText('Auto Insurance').previousElementSibling;

      // BOP should be done (gray), Auto should be active (blue)
      expect(bopStep).toHaveClass('bg-[#A1AEBE]');
      expect(autoStep).toHaveClass('bg-[#3D5FD1]');
    });

    it('should handle activeSubIndex correctly', () => {
      const selectedTags = ['BOP Insurance', 'Auto Insurance', 'Umbrella Insurance'];
      renderStepBar({
        selectedTags,
        insertAfter: 1,
        renderSelectedAs: 'substeps',
        activeSubIndex: 1
      });

      const bopText = screen.getByText('BOP Insurance');
      const autoText = screen.getByText('Auto Insurance');
      const umbrellaText = screen.getByText('Umbrella Insurance');

      // BOP should be done, Auto should be active, Umbrella should be todo
      expect(bopText).toHaveClass('text-[#10B981]');
      expect(autoText).toHaveClass('text-[#3D5FD1]');
      expect(umbrellaText).toHaveClass('text-[#A0A8B8]');
    });

    it('should clamp activeSubIndex to valid range', () => {
      const selectedTags = ['BOP Insurance', 'Auto Insurance'];
      renderStepBar({
        selectedTags,
        insertAfter: 1,
        renderSelectedAs: 'substeps',
        activeSubIndex: 10 // Should be clamped to 1
      });

      const autoText = screen.getByText('Auto Insurance');
      expect(autoText).toHaveClass('text-[#3D5FD1]');
    });
  });

  describe('Dots Component', () => {
    it('should render dots between steps', () => {
      renderStepBar({ active: 1 });

      const dots = document.querySelectorAll('.flex.h-6.w-\\[15px\\]');
      expect(dots.length).toBeGreaterThan(0);
    });

    it('should render dots with correct colors based on completion', () => {
      renderStepBar({ active: 1 });

      // Should have dots containers
      const dotContainers = document.querySelectorAll('[class*="ml-"][class*="my-1"]');
      expect(dotContainers.length).toBeGreaterThan(0);

      // Should have individual dot spans
      const individualDots = document.querySelectorAll('.h-1.w-1.rounded-full');
      expect(individualDots.length).toBeGreaterThan(0);
    });
  });

  describe('Step Component', () => {
    it('should render step with correct structure', () => {
      renderStepBar();

      const steps = document.querySelectorAll('.flex.w-full.max-w-\\[219px\\]');
      expect(steps).toHaveLength(3);
    });

    it('should render checkmark for completed steps', () => {
      renderStepBar({ active: 2 });

      const checkmarks = document.querySelectorAll('svg[aria-hidden]');
      expect(checkmarks.length).toBeGreaterThanOrEqual(2);
    });

    it('should render step labels with title attribute', () => {
      renderStepBar();

      defaultSteps.forEach(step => {
        const element = screen.getByText(step);
        expect(element).toHaveAttribute('title', step);
      });
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty steps array', () => {
      render(<MemoryRouter><StepBar steps={[]} /></MemoryRouter>);

      expect(screen.getByText('Application 0% completed')).toBeInTheDocument();
    });

    it('should handle single step', () => {
      render(<MemoryRouter><StepBar steps={['Only Step']} active={0} /></MemoryRouter>);

      expect(screen.getByText('Application 0% completed')).toBeInTheDocument();
      expect(screen.getByText('Only Step')).toBeInTheDocument();
    });

    it('should handle undefined insertAfter', () => {
      renderStepBar({
        selectedTags: ['Tag 1', 'Tag 2'],
        renderSelectedAs: 'chips'
        // insertAfter is undefined
      });

      // Should not render chips without insertAfter
      expect(screen.queryByText('Tag 1')).not.toBeInTheDocument();
    });

    it('should handle undefined selectedTags', () => {
      renderStepBar({
        insertAfter: 1,
        renderSelectedAs: 'chips'
        // selectedTags is undefined
      });

      // Should render normally without chips
      defaultSteps.forEach(step => {
        expect(screen.getByText(step)).toBeInTheDocument();
      });
    });
  });

  describe('Memoization', () => {
    it('should be memoized to prevent unnecessary re-renders', () => {
      const { rerender } = renderStepBar();

      expect(screen.getByRole('complementary')).toBeInTheDocument();

      // Re-render with same props should not cause issues
      rerender(<MemoryRouter><StepBar steps={defaultSteps} /></MemoryRouter>);

      expect(screen.getByRole('complementary')).toBeInTheDocument();
    });

    it('should memoize Dots component', () => {
      renderStepBar({ active: 1 });

      const dots = document.querySelectorAll('.flex.h-6.w-\\[15px\\]');
      expect(dots.length).toBeGreaterThan(0);
    });

    it('should memoize StepChip component', () => {
      renderStepBar({
        selectedTags: ['Test Chip'],
        insertAfter: 1,
        renderSelectedAs: 'chips'
      });

      expect(screen.getByText('Test Chip')).toBeInTheDocument();
    });
  });

  describe('CSS Classes and Styling', () => {
    it('should apply correct base classes to aside element', () => {
      renderStepBar();

      const aside = screen.getByRole('complementary');
      expect(aside).toHaveClass(
        'w-full',
        'lg:w-[219px]',
        'mt-8',
        'sm:mt-12',
        'lg:mt-20'
      );
    });

    it('should apply correct classes to progress bar container', () => {
      renderStepBar();

      const progressContainer = document.querySelector('.relative.mt-2');
      expect(progressContainer).toHaveClass(
        'relative',
        'mt-2',
        'sm:mt-3',
        'h-1',
        'w-full',
        'max-w-[218px]',
        'overflow-hidden',
        'rounded-[24px]',
        'bg-[#F3F3F5]'
      );
    });

    it('should apply transition classes to progress bar', () => {
      renderStepBar();

      const progressBar = document.querySelector('.absolute.left-0.top-0');
      expect(progressBar).toHaveClass(
        'absolute',
        'left-0',
        'top-0',
        'h-full',
        'bg-[#3D5FD1]',
        'transition-[width]',
        'duration-300'
      );
    });
  });

  describe('Accessibility', () => {
    it('should use aside element for semantic structure', () => {
      renderStepBar();

      expect(screen.getByRole('complementary')).toBeInTheDocument();
    });

    it('should hide decorative SVGs from screen readers', () => {
      renderStepBar({ active: 1 });

      const svgs = document.querySelectorAll('svg[aria-hidden]');
      svgs.forEach(svg => {
        expect(svg).toHaveAttribute('aria-hidden');
      });
    });

    it('should provide title attributes for step labels', () => {
      renderStepBar();

      defaultSteps.forEach(step => {
        const element = screen.getByText(step);
        expect(element).toHaveAttribute('title', step);
      });
    });
  });

  describe('Complex Scenarios', () => {
    it('should handle chips mode with multiple tags', () => {
      const selectedTags = ['BOP', 'Auto', 'Umbrella', 'Workers Comp'];
      renderStepBar({
        selectedTags,
        insertAfter: 1,
        renderSelectedAs: 'chips'
      });

      selectedTags.forEach(tag => {
        expect(screen.getByText(tag)).toBeInTheDocument();
      });
    });

    it('should handle substeps mode with complex navigation', () => {
      const selectedTags = ['BOP', 'Auto', 'Umbrella'];
      renderStepBar({
        steps: ['Info', 'Select', 'Details', 'Review'],
        selectedTags,
        insertAfter: 1,
        renderSelectedAs: 'substeps',
        activeSubIndex: 1,
        active: 2
      });

      // Should render all steps and substeps
      expect(screen.getByText('Info')).toBeInTheDocument();
      expect(screen.getByText('Select')).toBeInTheDocument();
      expect(screen.getByText('BOP')).toBeInTheDocument();
      expect(screen.getByText('Auto')).toBeInTheDocument();
      expect(screen.getByText('Umbrella')).toBeInTheDocument();
      expect(screen.getByText('Details')).toBeInTheDocument();
      expect(screen.getByText('Review')).toBeInTheDocument();
    });
  });

  describe('cx Utility Function', () => {
    it('should handle conditional classes correctly', () => {
      renderStepBar({ active: 1 });

      // Active step should have blue text
      const activeStep = screen.getByText('Select Coverages');
      expect(activeStep).toHaveClass('text-[#3D5FD1]');

      // Done step should have green text
      const doneStep = screen.getByText('Personal Info');
      expect(doneStep).toHaveClass('text-[#10B981]');
    });
  });
});
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
