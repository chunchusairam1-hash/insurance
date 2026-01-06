import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import CoveragePreferences from './CoveragePreferences';
import { MemoryRouter } from 'react-router-dom';

// Mock react-router-dom
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

// Mock lucide-react icons
jest.mock('lucide-react', () => ({
  Pencil: (props: any) => require('react').createElement('div', { 'data-testid': 'pencil-icon', ...props }),
  Plus: (props: any) => require('react').createElement('div', { 'data-testid': 'plus-icon', ...props }),
  ArrowRight: (props: any) => require('react').createElement('div', { 'data-testid': 'arrowright-icon', ...props }),
}));

interface CarData {
  make?: string;
  model?: string;
  trim?: string;
  fuelType?: string;
  year?: string;
  licensePlate?: string;
  state?: string;
}

describe('CoveragePreferences Component', () => {
  const mockProps = {
    onBack: jest.fn(),
    onContinue: jest.fn(),
    onEditVehicle: jest.fn(),
    carData: {
      make: 'Honda',
      model: 'Civic',
      trim: 'EX',
      fuelType: 'Gasoline',
      year: '2023',
      licensePlate: 'ABC123',
      state: 'California'
    } as CarData
  };

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  describe('Component Rendering', () => {
    it('renders the main heading', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);
      expect(screen.getByText('Choose your coverage preferences')).toBeInTheDocument();
    });

    it('renders car found card with provided car data', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);
      expect(screen.getByText('Honda Civic')).toBeInTheDocument();
      expect(screen.getByText('EX · Gasoline · 2023 · ABC123 · California')).toBeInTheDocument();
    });

    it('renders default car data when no car data provided', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} carData={undefined} /></MemoryRouter>);
      expect(screen.getByText('Toyota Camry')).toBeInTheDocument();
      expect(screen.getByText('XSE · Petrol · 2022 · 6TRJ244 · California')).toBeInTheDocument();
    });

    it('renders all usage options', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);
      expect(screen.getByText('Personal')).toBeInTheDocument();
      expect(screen.getByText('Commute')).toBeInTheDocument();
      expect(screen.getByText('Business')).toBeInTheDocument();
    });

    it('renders all driving history options', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);
      expect(screen.getByText('Clean')).toBeInTheDocument();
      expect(screen.getByText('Accidents')).toBeInTheDocument();
      expect(screen.getByText('Violations')).toBeInTheDocument();
    });

    it('renders all coverage level options', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);
      expect(screen.getByText('Basic')).toBeInTheDocument();
      expect(screen.getByText('Standard')).toBeInTheDocument();
      expect(screen.getByText('Full Coverage')).toBeInTheDocument();
    });

    it('renders all addon options', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);
      expect(screen.getByText('Roadside Assist')).toBeInTheDocument();
      expect(screen.getByText('Rental Car')).toBeInTheDocument();
      expect(screen.getByText('Gap Coverage')).toBeInTheDocument();
    });
  });

  describe('Default State', () => {
    it('has Personal usage selected by default', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);
      const personalButton = screen.getByRole('button', { name: /personal/i });
      expect(personalButton).toHaveClass('border-[#3D5FD1]');
    });

    it('has Clean driving history selected by default', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);
      const cleanButton = screen.getByRole('button', { name: /clean/i });
      expect(cleanButton).toHaveClass('border-[#3D5FD1]');
    });

    it('has Standard coverage level selected by default', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);
      const standardButton = screen.getByRole('button', { name: /standard recommended coverage amounts/i });
      expect(standardButton).toHaveClass('border-[#3D5FD1]');
    });

    it('has Roadside Assist addon selected by default', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);
      const roadsideButton = screen.getByRole('button', { name: /roadside assist/i });
      expect(roadsideButton).toHaveClass('border-[#3D5FD1]');
    });
  });

  describe('Usage Selection', () => {
    it('allows selecting Personal usage', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);
      const personalButton = screen.getByRole('button', { name: /personal/i });
      fireEvent.click(personalButton);
      expect(personalButton).toHaveClass('border-[#3D5FD1]');
    });

    it('allows selecting Commute usage', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);
      const commuteButton = screen.getByRole('button', { name: /commute/i });
      fireEvent.click(commuteButton);
      expect(commuteButton).toHaveClass('border-[#3D5FD1]');
    });

    it('allows selecting Business usage', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);
      const businessButton = screen.getByRole('button', { name: /business/i });
      fireEvent.click(businessButton);
      expect(businessButton).toHaveClass('border-[#3D5FD1]');
    });

    it('deselects other usage options when selecting new one', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);
      const personalButton = screen.getByRole('button', { name: /personal/i });
      const commuteButton = screen.getByRole('button', { name: /commute/i });

      fireEvent.click(commuteButton);
      expect(commuteButton).toHaveClass('border-[#3D5FD1]');
      expect(personalButton).not.toHaveClass('border-[#3D5FD1]');
    });
  });

  describe('Driving History Selection', () => {
    it('allows selecting Clean history', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);
      const cleanButton = screen.getByRole('button', { name: /clean/i });
      fireEvent.click(cleanButton);
      expect(cleanButton).toHaveClass('border-[#3D5FD1]');
    });

    it('allows selecting Accidents history', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);
      const accidentsButton = screen.getByRole('button', { name: /accidents/i });
      fireEvent.click(accidentsButton);
      expect(accidentsButton).toHaveClass('border-[#3D5FD1]');
    });

    it('allows selecting Violations history', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);
      const violationsButton = screen.getByRole('button', { name: /violations/i });
      fireEvent.click(violationsButton);
      expect(violationsButton).toHaveClass('border-[#3D5FD1]');
    });
  });

  describe('Coverage Level Selection', () => {
    it('allows selecting Basic coverage', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);
      const basicButton = screen.getByRole('button', { name: /basic state minimum/i });
      fireEvent.click(basicButton);
      expect(basicButton).toHaveClass('border-[#3D5FD1]');
    });

    it('allows selecting Standard coverage', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);
      const standardButton = screen.getByRole('button', { name: /standard recommended coverage amounts/i });
      fireEvent.click(standardButton);
      expect(standardButton).toHaveClass('border-[#3D5FD1]');
    });

    it('allows selecting Full Coverage', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);
      const fullButton = screen.getByRole('button', { name: /full coverage maximum protection/i });
      fireEvent.click(fullButton);
      expect(fullButton).toHaveClass('border-[#3D5FD1]');
    });

    it('supports keyboard navigation for coverage selection', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);
      const basicButton = screen.getByRole('button', { name: /basic state minimum/i });

      fireEvent.keyDown(basicButton, { key: 'Enter' });
      expect(basicButton).toHaveClass('border-[#3D5FD1]');

      fireEvent.keyDown(basicButton, { key: ' ' });
      expect(basicButton).toHaveClass('border-[#3D5FD1]');
    });
  });

  describe('Addon Selection', () => {
    it('allows toggling Roadside Assist addon', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);
      const roadsideButton = screen.getByRole('button', { name: /roadside assist/i });

      // Initially selected
      expect(roadsideButton).toHaveClass('border-[#3D5FD1]');

      // Toggle off
      fireEvent.click(roadsideButton);
      expect(roadsideButton).not.toHaveClass('border-[#3D5FD1]');

      // Toggle back on
      fireEvent.click(roadsideButton);
      expect(roadsideButton).toHaveClass('border-[#3D5FD1]');
    });

    it('allows toggling Rental Car addon', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);
      const rentalButton = screen.getByRole('button', { name: /rental car/i });

      // Initially not selected
      expect(rentalButton).not.toHaveClass('border-[#3D5FD1]');

      // Toggle on
      fireEvent.click(rentalButton);
      expect(rentalButton).toHaveClass('border-[#3D5FD1]');
    });

    it('allows toggling Gap Coverage addon', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);
      const gapButton = screen.getByRole('button', { name: /gap coverage/i });

      // Initially not selected
      expect(gapButton).not.toHaveClass('border-[#3D5FD1]');

      // Toggle on
      fireEvent.click(gapButton);
      expect(gapButton).toHaveClass('border-[#3D5FD1]');
    });

    it('allows multiple addons to be selected simultaneously', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);
      const rentalButton = screen.getByRole('button', { name: /rental car/i });
      const gapButton = screen.getByRole('button', { name: /gap coverage/i });

      fireEvent.click(rentalButton);
      fireEvent.click(gapButton);

      expect(rentalButton).toHaveClass('border-[#3D5FD1]');
      expect(gapButton).toHaveClass('border-[#3D5FD1]');
    });
  });

  describe('Form Validation', () => {
    it('enables continue button when form is valid', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);
      const continueButton = screen.getByRole('button', { name: /continue/i });
      expect(continueButton).not.toHaveClass('bg-[#9CA3AF]');
      expect(continueButton).not.toBeDisabled();
    });

    it('calls onContinue with correct data when form is submitted', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);

      // Select different options
      fireEvent.click(screen.getByRole('button', { name: /business/i }));
      fireEvent.click(screen.getByRole('button', { name: /accidents/i }));
      fireEvent.click(screen.getByRole('button', { name: /full coverage maximum protection/i }));
      fireEvent.click(screen.getByRole('button', { name: /rental car/i }));

      const continueButton = screen.getByRole('button', { name: /continue/i });
      fireEvent.click(continueButton);

      expect(mockProps.onContinue).toHaveBeenCalledWith({
        usage: 'Business',
        history: 'Accidents',
        level: 'Full Coverage',
        addons: ['Roadside Assist', 'Rental Car']
      });
    });

    it('calls onContinue with only selected addons', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);

      // Deselect default addon and select others
      fireEvent.click(screen.getByRole('button', { name: /roadside assist/i })); // Deselect
      fireEvent.click(screen.getByRole('button', { name: /gap coverage/i })); // Select

      const continueButton = screen.getByRole('button', { name: /continue/i });
      fireEvent.click(continueButton);

      expect(mockProps.onContinue).toHaveBeenCalledWith({
        usage: 'Personal',
        history: 'Clean',
        level: 'Standard',
        addons: ['Gap Coverage']
      });
    });

    it('calls onContinue with empty addons array when none selected', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);

      // Deselect default addon
      fireEvent.click(screen.getByRole('button', { name: /roadside assist/i }));

      const continueButton = screen.getByRole('button', { name: /continue/i });
      fireEvent.click(continueButton);

      expect(mockProps.onContinue).toHaveBeenCalledWith({
        usage: 'Personal',
        history: 'Clean',
        level: 'Standard',
        addons: []
      });
    });
  });

  describe('Button Interactions', () => {
    it('calls onBack when back button is clicked', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);
      const backButton = screen.getByRole('button', { name: /back/i });
      fireEvent.click(backButton);
      expect(mockProps.onBack).toHaveBeenCalledTimes(1);
    });

    it('calls onEditVehicle when edit button is clicked', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);
      const editButton = screen.getByTestId('pencil-icon').closest('button');
      fireEvent.click(editButton!);
      expect(mockProps.onEditVehicle).toHaveBeenCalledTimes(1);
    });

    it('does not call onBack when onBack prop is not provided', () => {
      const propsWithoutOnBack = { ...mockProps, onBack: undefined };
      render(<MemoryRouter><CoveragePreferences {...propsWithoutOnBack} /></MemoryRouter>);
      const backButton = screen.getByRole('button', { name: /back/i });
      fireEvent.click(backButton);
      // Should not throw error
    });

    it('does not call onContinue when onContinue prop is not provided', () => {
      const propsWithoutOnContinue = { ...mockProps, onContinue: undefined };
      render(<MemoryRouter><CoveragePreferences {...propsWithoutOnContinue} /></MemoryRouter>);
      const continueButton = screen.getByRole('button', { name: /continue/i });
      fireEvent.click(continueButton);
      // Should not throw error
    });

    it('does not call onEditVehicle when onEditVehicle prop is not provided', () => {
      const propsWithoutOnEdit = { ...mockProps, onEditVehicle: undefined };
      render(<MemoryRouter><CoveragePreferences {...propsWithoutOnEdit} /></MemoryRouter>);
      const editButton = screen.getByTestId('pencil-icon').closest('button');
      fireEvent.click(editButton!);
      // Should not throw error
    });
  });

  describe('Car Data Display', () => {
    it('displays partial car data correctly', () => {
      const partialCarData: Partial<CarData> = {
        make: 'Ford',
        model: 'Focus',
        year: '2021'
      };
      render(<MemoryRouter><CoveragePreferences {...mockProps} carData={partialCarData} /></MemoryRouter>);
      expect(screen.getByText('Ford Focus')).toBeInTheDocument();
      expect(screen.getByText('2021')).toBeInTheDocument();
    });

    it('handles empty car data gracefully', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} carData={{}} /></MemoryRouter>);
      expect(screen.getByText('Toyota Camry')).toBeInTheDocument();
      expect(screen.getByText('XSE · Petrol · 2022 · 6TRJ244 · California')).toBeInTheDocument();
    });

    it('displays car name with only make provided', () => {
      const carDataWithOnlyMake: Partial<CarData> = { make: 'BMW' };
      render(<MemoryRouter><CoveragePreferences {...mockProps} carData={carDataWithOnlyMake} /></MemoryRouter>);
      expect(screen.getByText('Toyota Camry')).toBeInTheDocument(); // Falls back to default
    });

    it('displays car name with only model provided', () => {
      const carDataWithOnlyModel: Partial<CarData> = { model: 'Accord' };
      render(<MemoryRouter><CoveragePreferences {...mockProps} carData={carDataWithOnlyModel} /></MemoryRouter>);
      expect(screen.getByText('Toyota Camry')).toBeInTheDocument(); // Falls back to default
    });
  });

  describe('Accessibility', () => {
    it('has proper ARIA labels and roles', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);

      // Check for proper button roles (1 edit + 3 usage + 3 history + 3 coverage + 3 addons + 1 continue + 1 back = 15)
      expect(screen.getAllByRole('button')).toHaveLength(15);

      // Check for proper headings
      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    });

    it('supports keyboard navigation', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);
      const coverageButtons = screen.getAllByRole('button').filter(button =>
        button.getAttribute('tabIndex') === '0'
      );
      expect(coverageButtons.length).toBeGreaterThan(0);
    });
  });

  describe('Component Memoization', () => {
    it('renders without unnecessary re-renders', () => {
      const { rerender } = render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);

      // Re-render with same props
      rerender(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);

      // Component should still be functional
      expect(screen.getByText('Choose your coverage preferences')).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('handles rapid clicking on buttons', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);
      const personalButton = screen.getByRole('button', { name: /personal/i });

      // Rapid clicks
      fireEvent.click(personalButton);
      fireEvent.click(personalButton);
      fireEvent.click(personalButton);

      expect(personalButton).toHaveClass('border-[#3D5FD1]');
    });

    it('handles form submission with rapid clicks', () => {
      render(<MemoryRouter><CoveragePreferences {...mockProps} /></MemoryRouter>);
      const continueButton = screen.getByRole('button', { name: /continue/i });

      fireEvent.click(continueButton);
      fireEvent.click(continueButton);

      expect(mockProps.onContinue).toHaveBeenCalledTimes(2);
    });
  });
});