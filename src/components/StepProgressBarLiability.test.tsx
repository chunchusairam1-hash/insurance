import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '@testing-library/jest-dom';
import StepProgressBar, {
  GLStepProgressBar,
  HealthStepProgressBar,
  MarineStepProgressBar,
  StepProgressBarLife,
  ProfessionalLiabilityStepBar,
  UmbrellaStepBar,
  WorkersStepBar,
  Step
} from './StepProgressBarLiability';

// Mock lucide-react icons
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => {
      const kebabName = String(prop).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
      return require('react').createElement('div', { 'data-testid': `${kebabName}-icon`, ...props });
    };
  }
}));

describe('StepProgressBarLiability Components', () => {
  describe('GLStepProgressBar', () => {
    it('renders without crashing', () => {
      render(<MemoryRouter><GLStepProgressBar step={0} /></MemoryRouter>);
      expect(screen.getAllByText('Business Info & Operations')[0]).toBeInTheDocument();
    });

    it('renders all steps correctly', () => {
      render(<MemoryRouter><GLStepProgressBar step={1} /></MemoryRouter>);
      expect(screen.getAllByText('Business Info & Operations')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Risk Assessment & History')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Coverage Requirements')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Consent & Submit')[0]).toBeInTheDocument();
    });

    it('shows active step with correct styling', () => {
      render(<MemoryRouter><GLStepProgressBar step={1} /></MemoryRouter>);
      const activeLabels = screen.getAllByText('Risk Assessment & History');
      expect(activeLabels.some(label => label.classList.contains('text-[#3D5FD1]'))).toBe(true);
    });

    it('shows completed steps with check icon', () => {
      render(<MemoryRouter><GLStepProgressBar step={2} /></MemoryRouter>);
      const svgElements = document.querySelectorAll('svg');
      expect(svgElements.length).toBeGreaterThan(0);
    });

    it('applies custom className', () => {
      const { container } = render(<MemoryRouter><GLStepProgressBar step={0} className="custom-class" /></MemoryRouter>);
      expect(container.firstChild).toHaveClass('custom-class');
    });

    it('renders responsive layouts', () => {
      render(<MemoryRouter><GLStepProgressBar step={1} /></MemoryRouter>);
      expect(document.querySelector('.hidden.lg\\:block')).toBeInTheDocument();
      expect(document.querySelector('.hidden.md\\:flex.lg\\:hidden')).toBeInTheDocument();
      expect(document.querySelector('.block.md\\:hidden')).toBeInTheDocument();
    });

    it('shows progress connectors', () => {
      render(<MemoryRouter><GLStepProgressBar step={2} /></MemoryRouter>);
      const blueConnectors = document.querySelectorAll('.bg-blue-500');
      expect(blueConnectors.length).toBeGreaterThan(0);
    });
  });

  describe('HealthStepProgressBar', () => {
    it('renders health-specific steps', () => {
      render(<MemoryRouter><HealthStepProgressBar step={0} /></MemoryRouter>);
      expect(screen.getAllByText('Company Information')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Employee & Coverage')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Current Benefits')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Consent & Submit')[0]).toBeInTheDocument();
    });

    it('shows active step styling', () => {
      render(<MemoryRouter><HealthStepProgressBar step={2} /></MemoryRouter>);
      const activeLabels = screen.getAllByText('Current Benefits');
      expect(activeLabels.some(label => label.classList.contains('text-[#3D5FD1]'))).toBe(true);
    });

    it('renders health-specific icons', () => {
      render(<MemoryRouter><HealthStepProgressBar step={0} /></MemoryRouter>);
      expect(screen.getAllByTestId('file-text-icon')[0]).toBeInTheDocument();
      expect(screen.getAllByTestId('users-round-icon')[0]).toBeInTheDocument();
      expect(screen.getAllByTestId('stethoscope-icon')[0]).toBeInTheDocument();
    });

    it('handles completed steps correctly', () => {
      render(<MemoryRouter><HealthStepProgressBar step={3} /></MemoryRouter>);
      const completedLabels = screen.getAllByText('Company Information');
      expect(completedLabels.some(label => label.classList.contains('text-gray-500'))).toBe(true);
    });
  });

  describe('MarineStepProgressBar', () => {
    it('renders marine-specific steps', () => {
      render(<MemoryRouter><MarineStepProgressBar step={0} /></MemoryRouter>);
      expect(screen.getAllByText('Business Information')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Cargo & Shipping')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Coverage & Claims')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Consent & Submit')[0]).toBeInTheDocument();
    });

    it('renders ship icon for cargo step', () => {
      render(<MemoryRouter><MarineStepProgressBar step={0} /></MemoryRouter>);
      expect(screen.getAllByTestId('ship-icon')[0]).toBeInTheDocument();
    });

    it('shows progress correctly', () => {
      render(<MemoryRouter><MarineStepProgressBar step={2} /></MemoryRouter>);
      const activeLabels = screen.getAllByText('Coverage & Claims');
      expect(activeLabels.some(label => label.classList.contains('text-[#3D5FD1]'))).toBe(true);
    });
  });

  describe('StepProgressBarLife', () => {
    it('renders life insurance steps', () => {
      render(<MemoryRouter><StepProgressBarLife step={0} /></MemoryRouter>);
      expect(screen.getAllByText('Company Information')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Employee & Coverage')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Current Benefits')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Consent & Submit')[0]).toBeInTheDocument();
    });

    it('uses UserRound icon for employee coverage', () => {
      render(<MemoryRouter><StepProgressBarLife step={0} /></MemoryRouter>);
      expect(screen.getAllByTestId('user-round-icon')[0]).toBeInTheDocument();
    });

    it('applies custom className', () => {
      const { container } = render(<MemoryRouter><StepProgressBarLife step={0} className="life-custom" /></MemoryRouter>);
      expect(container.firstChild).toHaveClass('life-custom');
    });
  });

  describe('ProfessionalLiabilityStepBar', () => {
    it('renders professional liability steps', () => {
      render(<MemoryRouter><ProfessionalLiabilityStepBar step={0} /></MemoryRouter>);
      expect(screen.getAllByText('Business / Practice Info')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Coverage Requirements')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Risk Profile')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Consent & Submit')[0]).toBeInTheDocument();
    });

    it('uses Step type correctly', () => {
      const validStep: Step = 2;
      render(<MemoryRouter><ProfessionalLiabilityStepBar step={validStep} /></MemoryRouter>);
      const activeLabels = screen.getAllByText('Risk Profile');
      expect(activeLabels.some(label => label.classList.contains('text-[#3D5FD1]'))).toBe(true);
    });

    it('renders custom SVG icons', () => {
      render(<MemoryRouter><ProfessionalLiabilityStepBar step={0} /></MemoryRouter>);
      const customIcons = document.querySelectorAll('svg[aria-hidden]');
      expect(customIcons.length).toBeGreaterThan(0);
    });

    it('handles edge step values', () => {
      render(<MemoryRouter><ProfessionalLiabilityStepBar step={3} /></MemoryRouter>);
      const submitLabels = screen.getAllByText('Consent & Submit');
      expect(submitLabels.some(label => label.classList.contains('text-[#3D5FD1]'))).toBe(true);
    });
  });

  describe('UmbrellaStepBar', () => {
    it('renders umbrella insurance steps', () => {
      render(<MemoryRouter><UmbrellaStepBar step={0} /></MemoryRouter>);
      expect(screen.getAllByText('Business & Financial Info')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Coverage & Risk Assessment')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Claims & Legal History')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Policy Details')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Consent & Submit')[0]).toBeInTheDocument();
    });

    it('handles 5-step process', () => {
      render(<MemoryRouter><UmbrellaStepBar step={2} /></MemoryRouter>);
      const activeLabels = screen.getAllByText('Claims & Legal History');
      expect(activeLabels.some(label => label.classList.contains('text-[#3D5FD1]'))).toBe(true);
    });

    it('shows completed steps in 5-step process', () => {
      render(<MemoryRouter><UmbrellaStepBar step={4} /></MemoryRouter>);
      const completedLabels = screen.getAllByText('Business & Financial Info');
      expect(completedLabels.some(label => label.classList.contains('text-gray-500'))).toBe(true);
    });
  });

  describe('WorkersStepBar', () => {
    it('renders workers compensation steps', () => {
      render(<MemoryRouter><WorkersStepBar step={0} /></MemoryRouter>);
      expect(screen.getAllByText('Business & Financial Info')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Employee Classifications')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Coverage & Risk Assessment')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Consent & Submit')[0]).toBeInTheDocument();
    });

    it('uses UsersRound icon for employee classifications', () => {
      render(<MemoryRouter><WorkersStepBar step={0} /></MemoryRouter>);
      expect(screen.getAllByTestId('users-round-icon')[0]).toBeInTheDocument();
    });

    it('shows active step correctly', () => {
      render(<MemoryRouter><WorkersStepBar step={1} /></MemoryRouter>);
      const activeLabels = screen.getAllByText('Employee Classifications');
      expect(activeLabels.some(label => label.classList.contains('text-[#3D5FD1]'))).toBe(true);
    });
  });

  describe('StepProgressBar (Default - Cyber Liability)', () => {
    it('renders cyber liability steps', () => {
      render(<MemoryRouter><StepProgressBar step={0} /></MemoryRouter>);
      expect(screen.getAllByText('Business Information')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Data & Technology')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Cybersecurity Measures')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Coverage Preferences')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Consent & Submit')[0]).toBeInTheDocument();
    });

    it('handles 5-step cyber process', () => {
      render(<MemoryRouter><StepProgressBar step={2} /></MemoryRouter>);
      const activeLabels = screen.getAllByText('Cybersecurity Measures');
      expect(activeLabels.some(label => label.classList.contains('text-[#3D5FD1]'))).toBe(true);
    });

    it('uses appropriate icons for cyber steps', () => {
      render(<MemoryRouter><StepProgressBar step={0} /></MemoryRouter>);
      expect(screen.getAllByTestId('database-icon')[0]).toBeInTheDocument();
      expect(screen.getAllByTestId('shield-check-icon')[0]).toBeInTheDocument();
      expect(screen.getAllByTestId('sliders-horizontal-icon')[0]).toBeInTheDocument();
    });
  });

  describe('Common Functionality', () => {
    it('all components render desktop layouts', () => {
      render(<MemoryRouter><GLStepProgressBar step={0} /></MemoryRouter>);
      render(<MemoryRouter><HealthStepProgressBar step={0} /></MemoryRouter>);
      render(<MemoryRouter><MarineStepProgressBar step={0} /></MemoryRouter>);
      render(<MemoryRouter><StepProgressBarLife step={0} /></MemoryRouter>);
      render(<MemoryRouter><ProfessionalLiabilityStepBar step={0} /></MemoryRouter>);
      render(<MemoryRouter><UmbrellaStepBar step={0} /></MemoryRouter>);
      render(<MemoryRouter><WorkersStepBar step={0} /></MemoryRouter>);
      render(<MemoryRouter><StepProgressBar step={0} /></MemoryRouter>);

      const desktopLayouts = document.querySelectorAll('.hidden.lg\\:block');
      expect(desktopLayouts.length).toBe(8);
    });

    it('all components render tablet layouts', () => {
      render(<MemoryRouter><GLStepProgressBar step={0} /></MemoryRouter>);
      render(<MemoryRouter><HealthStepProgressBar step={0} /></MemoryRouter>);
      render(<MemoryRouter><MarineStepProgressBar step={0} /></MemoryRouter>);
      render(<MemoryRouter><StepProgressBarLife step={0} /></MemoryRouter>);
      render(<MemoryRouter><ProfessionalLiabilityStepBar step={0} /></MemoryRouter>);
      render(<MemoryRouter><UmbrellaStepBar step={0} /></MemoryRouter>);
      render(<MemoryRouter><WorkersStepBar step={0} /></MemoryRouter>);
      render(<MemoryRouter><StepProgressBar step={0} /></MemoryRouter>);

      const tabletLayouts = document.querySelectorAll('.hidden.md\\:flex.lg\\:hidden');
      expect(tabletLayouts.length).toBe(8);
    });

    it('all components render mobile layouts', () => {
      render(<MemoryRouter><GLStepProgressBar step={0} /></MemoryRouter>);
      render(<MemoryRouter><HealthStepProgressBar step={0} /></MemoryRouter>);
      render(<MemoryRouter><MarineStepProgressBar step={0} /></MemoryRouter>);
      render(<MemoryRouter><StepProgressBarLife step={0} /></MemoryRouter>);
      render(<MemoryRouter><ProfessionalLiabilityStepBar step={0} /></MemoryRouter>);
      render(<MemoryRouter><UmbrellaStepBar step={0} /></MemoryRouter>);
      render(<MemoryRouter><WorkersStepBar step={0} /></MemoryRouter>);
      render(<MemoryRouter><StepProgressBar step={0} /></MemoryRouter>);

      const mobileLayouts = document.querySelectorAll('.block.md\\:hidden');
      expect(mobileLayouts.length).toBe(8);
    });

    it('components show progress connectors correctly', () => {
      render(<MemoryRouter><GLStepProgressBar step={2} /></MemoryRouter>);
      render(<MemoryRouter><HealthStepProgressBar step={2} /></MemoryRouter>);
      render(<MemoryRouter><MarineStepProgressBar step={2} /></MemoryRouter>);

      const blueConnectors = document.querySelectorAll('.bg-blue-500');
      expect(blueConnectors.length).toBeGreaterThan(0);
    });

    it('components handle completed state styling', () => {
      render(<MemoryRouter><GLStepProgressBar step={3} /></MemoryRouter>);
      render(<MemoryRouter><HealthStepProgressBar step={3} /></MemoryRouter>);
      render(<MemoryRouter><MarineStepProgressBar step={3} /></MemoryRouter>);

      const completedButtons = document.querySelectorAll('.bg-gray-500');
      expect(completedButtons.length).toBeGreaterThan(0);
    });

    it('components use consistent color schemes', () => {
      render(<MemoryRouter><GLStepProgressBar step={1} /></MemoryRouter>);
      render(<MemoryRouter><HealthStepProgressBar step={1} /></MemoryRouter>);

      const activeButtons = document.querySelectorAll('.bg-blue-100');
      expect(activeButtons.length).toBeGreaterThan(0);

      const activeText = document.querySelectorAll('.text-\\[\\#3D5FD1\\]');
      expect(activeText.length).toBeGreaterThan(0);
    });
  });

  describe('Step States and Transitions', () => {
    it('handles step 0 (first step) correctly', () => {
      render(<MemoryRouter><GLStepProgressBar step={0} /></MemoryRouter>);
      const firstStepLabels = screen.getAllByText('Business Info & Operations');
      expect(firstStepLabels.some(label => label.classList.contains('text-[#3D5FD1]'))).toBe(true);
    });

    it('handles middle steps correctly', () => {
      render(<MemoryRouter><UmbrellaStepBar step={2} /></MemoryRouter>);
      const middleStepLabels = screen.getAllByText('Claims & Legal History');
      expect(middleStepLabels.some(label => label.classList.contains('text-[#3D5FD1]'))).toBe(true);
    });

    it('handles final step correctly', () => {
      render(<MemoryRouter><WorkersStepBar step={3} /></MemoryRouter>);
      const finalStepLabels = screen.getAllByText('Consent & Submit');
      expect(finalStepLabels.some(label => label.classList.contains('text-[#3D5FD1]'))).toBe(true);
    });

    it('shows future steps with gray styling', () => {
      render(<MemoryRouter><GLStepProgressBar step={1} /></MemoryRouter>);
      const futureLabels = screen.getAllByText('Coverage Requirements');
      expect(futureLabels.some(label => label.classList.contains('text-gray-600'))).toBe(true);
    });
  });

  describe('Mobile Layout Specifics', () => {
    it('renders vertical progress lines in mobile', () => {
      render(<MemoryRouter><GLStepProgressBar step={2} /></MemoryRouter>);
      const verticalLines = document.querySelectorAll('.absolute.left-4.top-8.bottom-0.w-\\[2px\\]');
      expect(verticalLines.length).toBeGreaterThan(0);
    });

    it('shows progress fill in mobile vertical lines', () => {
      render(<MemoryRouter><HealthStepProgressBar step={2} /></MemoryRouter>);
      const progressFill = document.querySelectorAll('.bg-indigo-600');
      expect(progressFill.length).toBeGreaterThan(0);
    });

    it('positions mobile step buttons correctly', () => {
      render(<MemoryRouter><MarineStepProgressBar step={1} /></MemoryRouter>);
      const mobileButtons = document.querySelectorAll('.relative.z-10.mr-4');
      expect(mobileButtons.length).toBeGreaterThan(0);
    });
  });

  describe('Tablet Layout Specifics', () => {
    it('uses border styling for tablet buttons', () => {
      render(<MemoryRouter><StepProgressBarLife step={1} /></MemoryRouter>);
      const borderedButtons = document.querySelectorAll('.border-2');
      expect(borderedButtons.length).toBeGreaterThan(0);
    });

    it('limits label width in tablet view', () => {
      render(<MemoryRouter><ProfessionalLiabilityStepBar step={1} /></MemoryRouter>);
      const limitedWidthLabels = document.querySelectorAll('.max-w-\\[80px\\]');
      expect(limitedWidthLabels.length).toBeGreaterThan(0);
    });

    it('uses indigo colors in tablet layout', () => {
      render(<MemoryRouter><UmbrellaStepBar step={2} /></MemoryRouter>);
      const indigoElements = document.querySelectorAll('.bg-indigo-600, .border-indigo-600');
      expect(indigoElements.length).toBeGreaterThan(0);
    });
  });

  describe('Edge Cases', () => {
    it('handles step beyond maximum', () => {
      render(<MemoryRouter><GLStepProgressBar step={10} /></MemoryRouter>);
      expect(screen.getAllByText('Business Info & Operations')[0]).toBeInTheDocument();
    });

    it('handles negative step values', () => {
      render(<MemoryRouter><HealthStepProgressBar step={-1} /></MemoryRouter>);
      expect(screen.getAllByText('Company Information')[0]).toBeInTheDocument();
    });

    it('handles step values at boundaries', () => {
      render(<MemoryRouter><WorkersStepBar step={3} /></MemoryRouter>);
      const finalLabels = screen.getAllByText('Consent & Submit');
      expect(finalLabels.some(label => label.classList.contains('text-[#3D5FD1]'))).toBe(true);
    });
  });

  describe('Component Memoization', () => {
    it('all components are properly memoized', () => {
      expect(typeof GLStepProgressBar).toBe('object');
      expect(typeof HealthStepProgressBar).toBe('object');
      expect(typeof MarineStepProgressBar).toBe('object');
      expect(typeof StepProgressBarLife).toBe('object');
      expect(typeof ProfessionalLiabilityStepBar).toBe('object');
      expect(typeof UmbrellaStepBar).toBe('object');
      expect(typeof WorkersStepBar).toBe('object');
      expect(typeof StepProgressBar).toBe('object');
    });

    it('components render consistently with same props', () => {
      const { rerender } = render(<MemoryRouter><GLStepProgressBar step={1} /></MemoryRouter>);
      const firstRender = document.body.innerHTML;

      rerender(<MemoryRouter><GLStepProgressBar step={1} /></MemoryRouter>);
      const secondRender = document.body.innerHTML;

      expect(firstRender).toBe(secondRender);
    });
  });

  describe('Accessibility', () => {
    it('renders proper SVG structure', () => {
      render(<MemoryRouter><ProfessionalLiabilityStepBar step={0} /></MemoryRouter>);
      const ariaHiddenSvgs = document.querySelectorAll('svg[aria-hidden]');
      expect(ariaHiddenSvgs.length).toBeGreaterThan(0);
    });

    it('provides proper text content for screen readers', () => {
      render(<MemoryRouter><StepProgressBar step={1} /></MemoryRouter>);
      expect(screen.getAllByText('Business Information')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Data & Technology')[0]).toBeInTheDocument();
    });

    it('maintains consistent text hierarchy', () => {
      render(<MemoryRouter><UmbrellaStepBar step={2} /></MemoryRouter>);
      const stepLabels = document.querySelectorAll('span');
      expect(stepLabels.length).toBeGreaterThan(0);
    });
  });

  describe('CSS Classes and Styling', () => {
    it('applies correct z-index for step nodes', () => {
      render(<MemoryRouter><GLStepProgressBar step={1} /></MemoryRouter>);
      const zIndexElements = document.querySelectorAll('.z-\\[1\\]');
      expect(zIndexElements.length).toBeGreaterThan(0);
    });

    it('uses consistent spacing classes', () => {
      render(<MemoryRouter><HealthStepProgressBar step={1} /></MemoryRouter>);
      const spacingElements = document.querySelectorAll('.py-4, .sm\\:py-6');
      expect(spacingElements.length).toBeGreaterThan(0);
    });

    it('applies responsive text sizing', () => {
      render(<MemoryRouter><MarineStepProgressBar step={1} /></MemoryRouter>);
      const responsiveText = document.querySelectorAll('.text-xs, .text-sm');
      expect(responsiveText.length).toBeGreaterThan(0);
    });

    it('uses transition classes for smooth animations', () => {
      render(<MemoryRouter><StepProgressBarLife step={1} /></MemoryRouter>);
      const transitionElements = document.querySelectorAll('.transition-colors');
      expect(transitionElements.length).toBeGreaterThan(0);
    });
  });
});
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
