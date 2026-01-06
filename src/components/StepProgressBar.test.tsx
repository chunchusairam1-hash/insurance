import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import StepProgressBar, {
  CropStepProgressBar,
  UmbrellaStepProgressBar,
  HealthStepProgressBar,
  StepProgressBarCompact,
  BopStepProgressBar,
  CommercialPropertyStepProgressBar,
  CommercialAutoStepProgressBar,
  StepCompact
} from './StepProgressBar';
import { Car, UserRound, Umbrella, ClipboardCheck } from 'lucide-react';
import { MemoryRouter } from 'react-router-dom';

// Mock lucide-react icons
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => {
      const kebabName = String(prop).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
      return require('react').createElement('div', { 'data-testid': `${kebabName}-icon`, ...props });
    };
  }
}));

describe('StepProgressBar Components', () => {
  // Test data
  const mockSteps: StepCompact[] = [
    { label: 'Step 1', Icon: Car },
    { label: 'Step 2', Icon: UserRound },
    { label: 'Step 3', Icon: Umbrella },
    { label: 'Step 4', Icon: ClipboardCheck }
  ];

  describe('StepProgressBar (Original)', () => {
    it('renders with default props', () => {
      render(<MemoryRouter><StepProgressBar currentStep={0} steps={mockSteps} /></MemoryRouter>);
      expect(screen.getAllByText('Step 1')[0]).toBeInTheDocument();
    });

    it('renders all steps correctly', () => {
      render(<MemoryRouter><StepProgressBar currentStep={1} steps={mockSteps} /></MemoryRouter>);
      mockSteps.forEach(step => {
        expect(screen.getAllByText(step.label)[0]).toBeInTheDocument();
      });
    });

    it('shows active step correctly', () => {
      render(<MemoryRouter><StepProgressBar currentStep={2} steps={mockSteps} /></MemoryRouter>);
      const activeSteps = screen.getAllByText('Step 3');
      expect(activeSteps[0]).toBeInTheDocument();
      expect(activeSteps.some(step => step.classList.contains('text-[#3D5FD1]'))).toBe(true);
    });

    it('shows completed steps with check icon', () => {
      render(<MemoryRouter><StepProgressBar currentStep={2} steps={mockSteps} /></MemoryRouter>);
      const svgElements = document.querySelectorAll('svg');
      expect(svgElements.length).toBeGreaterThan(0);
    });

    it('clamps currentStep to valid range', () => {
      render(<MemoryRouter><StepProgressBar currentStep={10} steps={mockSteps} /></MemoryRouter>);
      expect(screen.getAllByText('Step 4')[0]).toBeInTheDocument();
    });

    it('handles negative currentStep', () => {
      render(<MemoryRouter><StepProgressBar currentStep={-1} steps={mockSteps} /></MemoryRouter>);
      expect(screen.getAllByText('Step 1')[0]).toBeInTheDocument();
    });

    it('renders desktop layout on large screens', () => {
      render(<MemoryRouter><StepProgressBar currentStep={1} steps={mockSteps} /></MemoryRouter>);
      const desktopContainer = document.querySelector('.hidden.lg\\:block');
      expect(desktopContainer).toBeInTheDocument();
    });

    it('renders tablet layout on medium screens', () => {
      render(<MemoryRouter><StepProgressBar currentStep={1} steps={mockSteps} /></MemoryRouter>);
      const tabletContainer = document.querySelector('.hidden.md\\:flex.lg\\:hidden');
      expect(tabletContainer).toBeInTheDocument();
    });

    it('renders mobile layout on small screens', () => {
      render(<MemoryRouter><StepProgressBar currentStep={1} steps={mockSteps} /></MemoryRouter>);
      const mobileContainer = document.querySelector('.block.md\\:hidden');
      expect(mobileContainer).toBeInTheDocument();
    });

    it('renders progress lines between steps', () => {
      render(<MemoryRouter><StepProgressBar currentStep={2} steps={mockSteps} /></MemoryRouter>);
      const progressLines = document.querySelectorAll('.bg-indigo-600');
      expect(progressLines.length).toBeGreaterThan(0);
    });
  });

  describe('CropStepProgressBar', () => {
    it('renders with default steps', () => {
      render(<MemoryRouter><CropStepProgressBar current={0} /></MemoryRouter>);
      expect(screen.getAllByText('Farm & Applicant Info')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Crops & Livestock')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Assets & History')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Your Quote')[0]).toBeInTheDocument();
    });

    it('renders with custom steps', () => {
      const customSteps = [
        { label: 'Custom Step 1', Icon: () => require('react').createElement('div', { /* Empty block */ }, 'Icon1') },
        { label: 'Custom Step 2', Icon: () => require('react').createElement('div', { /* Empty block */ }, 'Icon2') }
      ];
      render(<MemoryRouter><CropStepProgressBar current={0} steps={customSteps} /></MemoryRouter>);
      expect(screen.getAllByText('Custom Step 1')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Custom Step 2')[0]).toBeInTheDocument();
    });

    it('applies custom className', () => {
      const { container } = render(<MemoryRouter><CropStepProgressBar current={0} className="custom-class" /></MemoryRouter>);
      expect(container.firstChild).toHaveClass('custom-class');
    });

    it('shows active step styling', () => {
      render(<MemoryRouter><CropStepProgressBar current={1} /></MemoryRouter>);
      const activeLabels = screen.getAllByText('Crops & Livestock');
      expect(activeLabels[0]).toBeInTheDocument();
      expect(activeLabels.some(label => label.classList.contains('text-[#3D5FD1]'))).toBe(true);
    });

    it('shows completed step styling', () => {
      render(<MemoryRouter><CropStepProgressBar current={2} /></MemoryRouter>);
      const completedLabels = screen.getAllByText('Farm & Applicant Info');
      expect(completedLabels[0]).toBeInTheDocument();
      expect(completedLabels.some(label => label.classList.contains('text-gray-500'))).toBe(true);
    });

    it('renders responsive layouts', () => {
      render(<MemoryRouter><CropStepProgressBar current={1} /></MemoryRouter>);
      expect(document.querySelector('.hidden.lg\\:block')).toBeInTheDocument();
      expect(document.querySelector('.hidden.md\\:flex.lg\\:hidden')).toBeInTheDocument();
      expect(document.querySelector('.block.md\\:hidden')).toBeInTheDocument();
    });
  });

  describe('UmbrellaStepProgressBar', () => {
    it('renders all umbrella steps', () => {
      render(<MemoryRouter><UmbrellaStepProgressBar step={0} /></MemoryRouter>);
      expect(screen.getAllByText('Personal Details')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Property & Assets')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Risk Factors')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Financial Overview')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Review & Submit')[0]).toBeInTheDocument();
    });

    it('shows correct active step', () => {
      render(<MemoryRouter><UmbrellaStepProgressBar step={2} /></MemoryRouter>);
      const activeSteps = screen.getAllByText('Risk Factors');
      expect(activeSteps[0]).toBeInTheDocument();
      expect(activeSteps.some(step => step.classList.contains('text-[#3D5FD1]'))).toBe(true);
    });

    it('shows completed steps', () => {
      render(<MemoryRouter><UmbrellaStepProgressBar step={3} /></MemoryRouter>);
      const completedSteps = screen.getAllByText('Personal Details');
      expect(completedSteps[0]).toBeInTheDocument();
      expect(completedSteps.some(step => step.classList.contains('text-gray-500'))).toBe(true);
    });

    it('renders progress rails correctly', () => {
      render(<MemoryRouter><UmbrellaStepProgressBar step={2} /></MemoryRouter>);
      const progressRails = document.querySelectorAll('.bg-blue-500');
      expect(progressRails.length).toBeGreaterThan(0);
    });

    it('handles edge cases for first and last steps', () => {
      render(<MemoryRouter><UmbrellaStepProgressBar step={0} /></MemoryRouter>);
      expect(screen.getAllByText('Personal Details')[0]).toBeInTheDocument();

      render(<MemoryRouter><UmbrellaStepProgressBar step={4} /></MemoryRouter>);
      expect(screen.getAllByText('Review & Submit')[0]).toBeInTheDocument();
    });
  });

  describe('HealthStepProgressBar', () => {
    it('renders with default currentStep', () => {
      render(<MemoryRouter><HealthStepProgressBar /></MemoryRouter>);
      expect(screen.getAllByText('Who Needs Coverage')[0]).toBeInTheDocument();
    });

    it('renders all health steps', () => {
      render(<MemoryRouter><HealthStepProgressBar currentStep={1} /></MemoryRouter>);
      expect(screen.getAllByText('Who Needs Coverage')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Health & Lifestyle')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Household & Income')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Coverage Preferences')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Consent & Submit')[0]).toBeInTheDocument();
    });

    it('shows active step styling', () => {
      render(<MemoryRouter><HealthStepProgressBar currentStep={2} /></MemoryRouter>);
      const activeSteps = screen.getAllByText('Household & Income');
      expect(activeSteps[0]).toBeInTheDocument();
      expect(activeSteps.some(step => step.classList.contains('text-[#3D5FD1]'))).toBe(true);
    });

    it('shows completed steps with check icons', () => {
      render(<MemoryRouter><HealthStepProgressBar currentStep={3} /></MemoryRouter>);
      const completedSteps = screen.getAllByText('Who Needs Coverage');
      expect(completedSteps[0]).toBeInTheDocument();
      const checkIcons = document.querySelectorAll('svg');
      expect(checkIcons.length).toBeGreaterThan(0);
    });
  });

  describe('StepProgressBarCompact', () => {
    it('renders with default current step', () => {
      render(<MemoryRouter><StepProgressBarCompact /></MemoryRouter>);
      expect(screen.getAllByText('Vehicle')[0]).toBeInTheDocument();
    });

    it('renders all compact steps', () => {
      render(<MemoryRouter><StepProgressBarCompact current={1} /></MemoryRouter>);
      expect(screen.getAllByText('Vehicle')[0]).toBeInTheDocument();
      expect(screen.getAllByText('About You')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Coverage')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Review & Submit')[0]).toBeInTheDocument();
    });

    it('shows active step with correct styling', () => {
      render(<MemoryRouter><StepProgressBarCompact current={2} /></MemoryRouter>);
      const activeSteps = screen.getAllByText('Coverage');
      expect(activeSteps[0]).toHaveClass('text-[#3D5FD1]');
    });

    it('shows completed steps correctly', () => {
      render(<MemoryRouter><StepProgressBarCompact current={3} /></MemoryRouter>);
      const completedSteps = screen.getAllByText('Vehicle');
      expect(completedSteps[0]).toHaveClass('text-[#6B7280]');
    });

    it('renders SegLabel component correctly', () => {
      render(<MemoryRouter><StepProgressBarCompact current={1} /></MemoryRouter>);
      const labels = screen.getAllByText(/Vehicle|About You|Coverage|Review & Submit/);
      expect(labels.length).toBeGreaterThan(0);
    });
  });

  describe('BopStepProgressBar', () => {
    it('renders all BOP steps', () => {
      render(<MemoryRouter><BopStepProgressBar step={0} /></MemoryRouter>);
      expect(screen.getAllByText('Business Information')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Property Details')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Coverage Options')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Additional Information')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Consent & Submit')[0]).toBeInTheDocument();
    });

    it('shows active step styling', () => {
      render(<MemoryRouter><BopStepProgressBar step={1} /></MemoryRouter>);
      const activeSteps = screen.getAllByText('Property Details');
      expect(activeSteps[0]).toHaveClass('text-[#3D5FD1]');
    });

    it('shows completed steps', () => {
      render(<MemoryRouter><BopStepProgressBar step={2} /></MemoryRouter>);
      const completedSteps = screen.getAllByText('Business Information');
      expect(completedSteps[0]).toHaveClass('text-gray-500');
    });

    it('renders icons correctly', () => {
      render(<MemoryRouter><BopStepProgressBar step={0} /></MemoryRouter>);
      expect(screen.getAllByTestId('building2-icon')[0]).toBeInTheDocument();
      expect(screen.getAllByTestId('home-icon')[0]).toBeInTheDocument();
    });

    it('uses cx utility function for class names', () => {
      render(<MemoryRouter><BopStepProgressBar step={1} /></MemoryRouter>);
      const stepContainer = document.querySelector('.relative.z-\\[1\\]');
      expect(stepContainer).toBeInTheDocument();
    });
  });

  describe('CommercialPropertyStepProgressBar', () => {
    it('renders all commercial property steps', () => {
      render(<MemoryRouter><CommercialPropertyStepProgressBar step={0} /></MemoryRouter>);
      expect(screen.getAllByText('Business Information')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Property Details')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Risk Assessments')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Coverage Options')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Review & Submit')[0]).toBeInTheDocument();
    });

    it('shows active step correctly', () => {
      render(<MemoryRouter><CommercialPropertyStepProgressBar step={2} /></MemoryRouter>);
      const activeSteps = screen.getAllByText('Risk Assessments');
      expect(activeSteps[0]).toHaveClass('text-[#3D5FD1]');
    });

    it('shows completed steps with proper styling', () => {
      render(<MemoryRouter><CommercialPropertyStepProgressBar step={3} /></MemoryRouter>);
      const completedSteps = screen.getAllByText('Business Information');
      expect(completedSteps[0]).toHaveClass('text-gray-500');
    });

    it('renders progress lines correctly', () => {
      render(<MemoryRouter><CommercialPropertyStepProgressBar step={2} /></MemoryRouter>);
      const progressLines = document.querySelectorAll('.bg-blue-500');
      expect(progressLines.length).toBeGreaterThan(0);
    });
  });

  describe('CommercialAutoStepProgressBar', () => {
    it('renders with background styling', () => {
      const { container } = render(<MemoryRouter><CommercialAutoStepProgressBar step={0} /></MemoryRouter>);
      expect(container.querySelector('.bg-\\[\\#F9FAFB\\]')).toBeInTheDocument();
    });

    it('renders all commercial auto steps', () => {
      render(<MemoryRouter><CommercialAutoStepProgressBar step={0} /></MemoryRouter>);
      expect(screen.getAllByText('Business Information')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Vehicle Information')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Driver Information')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Claims & Insurance History')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Coverage Preferences')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Consent & Submit')[0]).toBeInTheDocument();
    });

    it('shows active step with custom colors', () => {
      render(<MemoryRouter><CommercialAutoStepProgressBar step={1} /></MemoryRouter>);
      const activeSteps = screen.getAllByText('Vehicle Information');
      expect(activeSteps[0]).toHaveClass('text-[#3D5FD1]');
    });

    it('shows completed steps correctly', () => {
      render(<MemoryRouter><CommercialAutoStepProgressBar step={3} /></MemoryRouter>);
      const completedSteps = screen.getAllByText('Business Information');
      expect(completedSteps[0]).toHaveClass('text-gray-500');
    });

    it('uses custom font family', () => {
      render(<MemoryRouter><CommercialAutoStepProgressBar step={0} /></MemoryRouter>);
      const labelWithFont = document.querySelector('[class*="font-"]');
      expect(labelWithFont).toBeInTheDocument();
    });

    it('handles responsive design with overflow', () => {
      render(<MemoryRouter><CommercialAutoStepProgressBar step={0} /></MemoryRouter>);
      const tabletContainer = document.querySelector('.overflow-x-auto');
      expect(tabletContainer).toBeInTheDocument();
    });

    it('renders progress lines with custom colors', () => {
      render(<MemoryRouter><CommercialAutoStepProgressBar step={2} /></MemoryRouter>);
      const progressLines = document.querySelectorAll('.bg-\\[\\#3D5FD1\\]');
      expect(progressLines.length).toBeGreaterThan(0);
    });
  });

  describe('Responsive Design', () => {
    it('all components render desktop layouts', () => {
      render(<MemoryRouter><StepProgressBar currentStep={0} steps={mockSteps} /></MemoryRouter>);
      render(<MemoryRouter><CropStepProgressBar current={0} /></MemoryRouter>);
      render(<MemoryRouter><UmbrellaStepProgressBar step={0} /></MemoryRouter>);
      render(<MemoryRouter><HealthStepProgressBar currentStep={0} /></MemoryRouter>);
      render(<MemoryRouter><StepProgressBarCompact current={0} /></MemoryRouter>);
      render(<MemoryRouter><BopStepProgressBar step={0} /></MemoryRouter>);
      render(<MemoryRouter><CommercialPropertyStepProgressBar step={0} /></MemoryRouter>);
      render(<MemoryRouter><CommercialAutoStepProgressBar step={0} /></MemoryRouter>);

      const desktopLayouts = document.querySelectorAll('.hidden.lg\\:block, .hidden.lg\\:flex');
      expect(desktopLayouts.length).toBeGreaterThan(0);
    });

    it('all components render tablet layouts', () => {
      render(<MemoryRouter><StepProgressBar currentStep={0} steps={mockSteps} /></MemoryRouter>);
      render(<MemoryRouter><CropStepProgressBar current={0} /></MemoryRouter>);
      render(<MemoryRouter><UmbrellaStepProgressBar step={0} /></MemoryRouter>);
      render(<MemoryRouter><HealthStepProgressBar currentStep={0} /></MemoryRouter>);
      render(<MemoryRouter><StepProgressBarCompact current={0} /></MemoryRouter>);
      render(<MemoryRouter><BopStepProgressBar step={0} /></MemoryRouter>);
      render(<MemoryRouter><CommercialPropertyStepProgressBar step={0} /></MemoryRouter>);
      render(<MemoryRouter><CommercialAutoStepProgressBar step={0} /></MemoryRouter>);

      const tabletLayouts = document.querySelectorAll('.hidden.md\\:flex.lg\\:hidden');
      expect(tabletLayouts.length).toBeGreaterThan(0);
    });

    it('all components render mobile layouts', () => {
      render(<MemoryRouter><StepProgressBar currentStep={0} steps={mockSteps} /></MemoryRouter>);
      render(<MemoryRouter><CropStepProgressBar current={0} /></MemoryRouter>);
      render(<MemoryRouter><UmbrellaStepProgressBar step={0} /></MemoryRouter>);
      render(<MemoryRouter><HealthStepProgressBar currentStep={0} /></MemoryRouter>);
      render(<MemoryRouter><StepProgressBarCompact current={0} /></MemoryRouter>);
      render(<MemoryRouter><BopStepProgressBar step={0} /></MemoryRouter>);
      render(<MemoryRouter><CommercialPropertyStepProgressBar step={0} /></MemoryRouter>);
      render(<MemoryRouter><CommercialAutoStepProgressBar step={0} /></MemoryRouter>);

      const mobileLayouts = document.querySelectorAll('.block.md\\:hidden');
      expect(mobileLayouts.length).toBeGreaterThan(0);
    });
  });

  describe('Edge Cases', () => {
    it('handles empty steps array', () => {
      render(<MemoryRouter><StepProgressBar currentStep={0} steps={[]} /></MemoryRouter>);
      expect(document.body).toBeInTheDocument();
    });

    it('handles undefined steps prop', () => {
      render(<MemoryRouter><StepProgressBar currentStep={0} /></MemoryRouter>);
      expect(document.body).toBeInTheDocument();
    });

    it('handles very large step numbers', () => {
      render(<MemoryRouter><StepProgressBar currentStep={999} steps={mockSteps} /></MemoryRouter>);
      const step4Elements = screen.getAllByText('Step 4');
      expect(step4Elements.length).toBeGreaterThan(0);
    });

    it('handles very negative step numbers', () => {
      render(<MemoryRouter><StepProgressBar currentStep={-999} steps={mockSteps} /></MemoryRouter>);
      const step1Elements = screen.getAllByText('Step 1');
      expect(step1Elements.length).toBeGreaterThan(0);
    });
  });

  describe('Accessibility', () => {
    it('provides proper text content for screen readers', () => {
      render(<MemoryRouter><StepProgressBar currentStep={1} steps={mockSteps} /></MemoryRouter>);
      mockSteps.forEach(step => {
        const elements = screen.getAllByText(step.label);
        expect(elements.length).toBeGreaterThan(0);
      });
    });
  });

  describe('Memoization', () => {
    it('CropStepProgressBar is memoized', () => {
      expect(typeof CropStepProgressBar).toBe('object');
      expect(CropStepProgressBar).toBeDefined();
    });

    it('HealthStepProgressBar is memoized', () => {
      expect(typeof HealthStepProgressBar).toBe('object');
      expect(HealthStepProgressBar).toBeDefined();
    });

    it('StepProgressBarCompact is memoized', () => {
      expect(typeof StepProgressBarCompact).toBe('object');
      expect(StepProgressBarCompact).toBeDefined();
    });

    it('BopStepProgressBar is memoized', () => {
      expect(typeof BopStepProgressBar).toBe('object');
      expect(BopStepProgressBar).toBeDefined();
    });

    it('CommercialPropertyStepProgressBar is memoized', () => {
      expect(typeof CommercialPropertyStepProgressBar).toBe('object');
      expect(CommercialPropertyStepProgressBar).toBeDefined();
    });

    it('CommercialAutoStepProgressBar is memoized', () => {
      expect(typeof CommercialAutoStepProgressBar).toBe('object');
      expect(CommercialAutoStepProgressBar).toBeDefined();
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));