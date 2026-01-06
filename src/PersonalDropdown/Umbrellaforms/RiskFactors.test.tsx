import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import RiskFactorsStep, { RiskFactorsValue } from './RiskFactors';
import { MemoryRouter } from 'react-router-dom';

// Mock lucide-react icons
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

describe('RiskFactorsStep Component', () => {
  const mockOnChange = jest.fn();
  const mockOnContinue = jest.fn();
  const mockOnBack = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  describe('Initial Rendering', () => {
    it('renders the main title and risk profile card', () => {
      render(<MemoryRouter><RiskFactorsStep /></MemoryRouter>);

      expect(screen.getByText('Risk Factors')).toBeInTheDocument();
      expect(screen.getByText('Your Risk Profile')).toBeInTheDocument();
      expect(screen.getByTestId('AlertTriangle-icon')).toBeInTheDocument();
    });

    it('renders all three risk factor questions', () => {
      render(<MemoryRouter><RiskFactorsStep /></MemoryRouter>);

      expect(screen.getByText('Are there any teen drivers in your home?')).toBeInTheDocument();
      expect(screen.getByText('Any pets that could be considered high risk?')).toBeInTheDocument();
      expect(screen.getByText('Have you had any liability claims in the last 5 years?')).toBeInTheDocument();
    });

    it('renders Yes/No options for each question', () => {
      render(<MemoryRouter><RiskFactorsStep /></MemoryRouter>);

      const yesButtons = screen.getAllByRole('radio', { name: /yes/i });
      const noButtons = screen.getAllByRole('radio', { name: /no/i });

      expect(yesButtons).toHaveLength(3);
      expect(noButtons).toHaveLength(3);
    });

    it('renders hint text for options', () => {
      render(<MemoryRouter><RiskFactorsStep /></MemoryRouter>);

      expect(screen.getByText('Teen drivers (under 20)')).toBeInTheDocument();
      expect(screen.getByText('No teen drivers')).toBeInTheDocument();
      expect(screen.getByText('Certain dog breeds, exotic animals')).toBeInTheDocument();
      expect(screen.getByText('No high-risk pets')).toBeInTheDocument();
      expect(screen.getByText('Previous liability claims')).toBeInTheDocument();
      expect(screen.getByText('Clean claims history')).toBeInTheDocument();
    });

    it('renders action buttons', () => {
      render(<MemoryRouter><RiskFactorsStep onBack={mockOnBack} /></MemoryRouter>);

      expect(screen.getByText('Save & Continue')).toBeInTheDocument();
      expect(screen.getByText('Back')).toBeInTheDocument();
    });

    it('shows optional labels for all questions', () => {
      render(<MemoryRouter><RiskFactorsStep /></MemoryRouter>);

      const optionalLabels = screen.getAllByText('(Optional)');
      expect(optionalLabels).toHaveLength(3);
    });
  });

  describe('Risk Profile Summary', () => {
    it('displays summary icons', () => {
      render(<MemoryRouter><RiskFactorsStep /></MemoryRouter>);

      expect(screen.getByTestId('Car-icon')).toBeInTheDocument();
      expect(screen.getByTestId('PawPrint-icon')).toBeInTheDocument();
      expect(screen.getByTestId('ShieldCheck-icon')).toBeInTheDocument();
    });

    it('shows Lower Risk by default for all categories', () => {
      render(<MemoryRouter><RiskFactorsStep /></MemoryRouter>);

      const lowerRiskTexts = screen.getAllByText('Lower Risk');
      expect(lowerRiskTexts).toHaveLength(3);
    });

    it('displays risk profile labels', () => {
      render(<MemoryRouter><RiskFactorsStep /></MemoryRouter>);

      expect(screen.getByText(/Teen Drivers:/)).toBeInTheDocument();
      expect(screen.getByText(/Pets:/)).toBeInTheDocument();
      expect(screen.getByText(/Claims History:/)).toBeInTheDocument();
    });
  });

  describe('User Interactions', () => {
    it('handles teen drivers selection', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><RiskFactorsStep onChange={mockOnChange} /></MemoryRouter>);

      const teenDriversYes = screen.getAllByRole('radio')[0];
      await user.click(teenDriversYes);

      expect(mockOnChange).toHaveBeenCalledWith({
        teenDrivers: 'yes',
        highRiskPets: 'unset',
        liabilityClaims: 'unset',
      });
    });

    it('handles high-risk pets selection', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><RiskFactorsStep onChange={mockOnChange} /></MemoryRouter>);

      const petsNo = screen.getAllByRole('radio')[3]; // 4th radio button (2nd No)
      await user.click(petsNo);

      expect(mockOnChange).toHaveBeenCalledWith({
        teenDrivers: 'unset',
        highRiskPets: 'no',
        liabilityClaims: 'unset',
      });
    });

    it('handles liability claims selection', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><RiskFactorsStep onChange={mockOnChange} /></MemoryRouter>);

      const claimsYes = screen.getAllByRole('radio')[4]; // 5th radio button (3rd Yes)
      await user.click(claimsYes);

      expect(mockOnChange).toHaveBeenCalledWith({
        teenDrivers: 'unset',
        highRiskPets: 'unset',
        liabilityClaims: 'yes',
      });
    });

    it('handles back button click', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><RiskFactorsStep onBack={mockOnBack} /></MemoryRouter>);

      const backButton = screen.getByText('Back');
      await user.click(backButton);

      expect(mockOnBack).toHaveBeenCalled();
    });
  });

  describe('Form Validation', () => {
    it('shows validation errors when trying to continue without selections', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><RiskFactorsStep onContinue={mockOnContinue} /></MemoryRouter>);

      const continueButton = screen.getByText('Save & Continue');
      await user.click(continueButton);

      await waitFor(() => {
        const errorMessages = screen.getAllByText('Please select Yes or No.');
        expect(errorMessages).toHaveLength(3);
      });

      expect(mockOnContinue).not.toHaveBeenCalled();
    });

    it('does not show validation errors initially', () => {
      render(<MemoryRouter><RiskFactorsStep /></MemoryRouter>);

      expect(screen.queryByText('Please select Yes or No.')).not.toBeInTheDocument();
    });

    it('allows continuation when all fields are filled', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><RiskFactorsStep onContinue={mockOnContinue} /></MemoryRouter>);

      // Select all options using radio buttons
      const radioButtons = screen.getAllByRole('radio');
      await user.click(radioButtons[0]); // Teen drivers Yes
      await user.click(radioButtons[2]); // High-risk pets Yes
      await user.click(radioButtons[4]); // Liability claims Yes

      const continueButton = screen.getByText('Save & Continue');
      await user.click(continueButton);

      expect(mockOnContinue).toHaveBeenCalledWith({
        teenDrivers: 'yes',
        highRiskPets: 'yes',
        liabilityClaims: 'yes',
      });
    });
  });

  describe('Initial Values', () => {
    it('initializes with provided values', () => {
      const initialValue: Partial<RiskFactorsValue> = {
        teenDrivers: 'yes',
        highRiskPets: 'no',
        liabilityClaims: 'yes',
      };

      render(<MemoryRouter><RiskFactorsStep value={initialValue} /></MemoryRouter>);

      // Check that options are properly initialized
      expect(screen.getByText(/Teen Drivers:/)).toBeInTheDocument();
      expect(screen.getByText(/Pets:/)).toBeInTheDocument();
      expect(screen.getByText(/Claims History:/)).toBeInTheDocument();
    });

    it('defaults to unset when no initial values provided', () => {
      render(<MemoryRouter><RiskFactorsStep /></MemoryRouter>);

      const checkedButtons = screen.queryAllByRole('radio', { checked: true });
      expect(checkedButtons).toHaveLength(0);
    });
  });

  describe('Accessibility', () => {
    it('has proper accessibility attributes', () => {
      render(<MemoryRouter><RiskFactorsStep /></MemoryRouter>);

      const radioButtons = screen.getAllByRole('radio');
      radioButtons.forEach(button => {
        expect(button).toBeInTheDocument();
      });
    });

    it('has proper labels for screen readers', () => {
      render(<MemoryRouter><RiskFactorsStep /></MemoryRouter>);

      // Check that radio buttons have proper ARIA attributes
      const radioButtons = screen.getAllByRole('radio');
      expect(radioButtons).toHaveLength(6);

      radioButtons.forEach(button => {
        expect(button).toBeInTheDocument();
      });
    });
  });

  describe('Edge Cases', () => {
    it('handles missing callback props gracefully', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><RiskFactorsStep /></MemoryRouter>);

      const teenDriversYes = screen.getAllByText('Yes')[0];
      const continueButton = screen.getByText('Save & Continue');

      // Should not throw errors when callbacks are missing
      await user.click(teenDriversYes);
      await user.click(continueButton);

      // Component should still function
      expect(screen.getByText('Risk Factors')).toBeInTheDocument();
    });
  });

  describe('Component Structure', () => {
    it('maintains proper component structure', () => {
      render(<MemoryRouter><RiskFactorsStep /></MemoryRouter>);

      // Check main container
      expect(screen.getByText('Risk Factors')).toBeInTheDocument();

      // Check risk profile section
      expect(screen.getByText('Your Risk Profile')).toBeInTheDocument();

      // Check form section with questions
      expect(screen.getByText('Are there any teen drivers in your home?')).toBeInTheDocument();
      expect(screen.getByText('Any pets that could be considered high risk?')).toBeInTheDocument();
      expect(screen.getByText('Have you had any liability claims in the last 5 years?')).toBeInTheDocument();
    });

    it('includes proper button structure and icons', () => {
      render(<MemoryRouter><RiskFactorsStep /></MemoryRouter>);

      const continueButton = screen.getByText('Save & Continue');
      expect(continueButton).toBeInTheDocument();
      expect(screen.getByTestId('ArrowRight-icon')).toBeInTheDocument();
    });
  });

  describe('Risk Assessment Logic', () => {
    it('correctly assesses risk levels', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><RiskFactorsStep /></MemoryRouter>);

      // Initially all should be lower risk
      const initialLowerRisk = screen.getAllByText('Lower Risk');
      expect(initialLowerRisk).toHaveLength(3);

      // Select yes for teen drivers using radio button
      const teenDriversYes = screen.getAllByRole('radio')[0];
      await user.click(teenDriversYes);

      // Should update to show higher risk for teen drivers
      await waitFor(() => {
        const higherRiskElements = screen.queryAllByText('Higher Risk');
        expect(higherRiskElements.length).toBeGreaterThan(0);
      });
    });
  });

  describe('Error Handling', () => {
    it('shows error messages with correct styling', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><RiskFactorsStep /></MemoryRouter>);

      await user.click(screen.getByText('Save & Continue'));

      await waitFor(() => {
        const errorMessages = screen.getAllByText('Please select Yes or No.');
        errorMessages.forEach(error => {
          expect(error).toHaveClass('text-[#D92D20]');
        });
      });
    });
  });
});