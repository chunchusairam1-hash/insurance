import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import CoverageRequirements from './CoverageRequirements';
import { MemoryRouter } from 'react-router-dom';

jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}-icon`, ...props });
  }
}));

describe('CoverageRequirements Component', () => {
  const mockOnBack = jest.fn();
  const mockOnContinue = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  describe('Initial Rendering', () => {
    it('should render the component with title and subtitle', () => {
      render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByText('Coverage Requirements')).toBeInTheDocument();
      expect(screen.getByText('Coverage limits and policy preferences')).toBeInTheDocument();
    });

    it('should render all form fields', () => {
      render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByPlaceholderText(/enter current carrier/i)).toBeInTheDocument();
      expect(screen.getAllByPlaceholderText('DD/MM/YYYY')).toHaveLength(2);
      expect(screen.getByDisplayValue('Select coverage limit')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Select deductible')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Select basis')).toBeInTheDocument();
    });

    it('should render Save & Continue and Back buttons', () => {
      render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByRole('button', { name: /save & continue/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /back/i })).toBeInTheDocument();
    });

    it('should render Yes/No segmented control for retroactive date', () => {
      render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const yesButton = screen.getByRole('button', { pressed: true });
      expect(yesButton).toHaveTextContent('Yes');
    });
  });

  describe('Form Input Handling', () => {
    it('should update current carrier field', () => {
      render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText(/enter current carrier/i);
      fireEvent.change(input, { target: { value: 'ABC Insurance' } });
      expect(input).toHaveValue('ABC Insurance');
    });

    it('should format policy expiry date as DD/MM/YYYY', () => {
      render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
      const input = inputs[0];
      fireEvent.change(input, { target: { value: '15122024' } });
      expect(input).toHaveValue('15/12/2024');
    });

    it('should update coverage limit dropdown', () => {
      render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const select = screen.getByDisplayValue('Select coverage limit');
      fireEvent.change(select, { target: { value: '$1,000,000' } });
      expect(select).toHaveValue('$1,000,000');
    });

    it('should update deductible dropdown', () => {
      render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const select = screen.getByDisplayValue('Select deductible');
      fireEvent.change(select, { target: { value: '$5,000' } });
      expect(select).toHaveValue('$5,000');
    });

    it('should update basis dropdown', () => {
      render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const select = screen.getByDisplayValue('Select basis');
      fireEvent.change(select, { target: { value: 'Claims-Made' } });
      expect(select).toHaveValue('Claims-Made');
    });

    it('should toggle retroactive date needed', () => {
      render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const buttons = screen.getAllByRole('button');
      const noButton = buttons.find(btn => btn.textContent === 'No' && btn.getAttribute('aria-pressed') === 'false');
      fireEvent.click(noButton!);
      const updatedButtons = screen.getAllByRole('button');
      const updatedNoButton = updatedButtons.find(btn => btn.textContent === 'No');
      expect(updatedNoButton).toHaveAttribute('aria-pressed', 'true');
    });

    it('should format retroactive date as DD/MM/YYYY', () => {
      render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
      const input = inputs[1];
      fireEvent.change(input, { target: { value: '01012020' } });
      expect(input).toHaveValue('01/01/2020');
    });
  });

  describe('Form Validation', () => {
    it('should show error when coverage limit is empty', () => {
      render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const button = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(button);
      expect(screen.getByText('Coverage limit is required')).toBeInTheDocument();
    });

    it('should show error when basis is empty', () => {
      render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const button = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(button);
      expect(screen.getByText('Coverage basis is required')).toBeInTheDocument();
    });

    it('should show error when carrier name is too short', () => {
      render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText(/enter current carrier/i);
      fireEvent.change(input, { target: { value: 'A' } });
      const button = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(button);
      expect(screen.getByText('Carrier name must be at least 2 characters')).toBeInTheDocument();
    });

    it('should show error for invalid policy expiry date format', () => {
      render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
      const input = inputs[0];
      fireEvent.change(input, { target: { value: '123' } });
      const button = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(button);
      expect(screen.getByText('Please enter date in DD/MM/YYYY format')).toBeInTheDocument();
    });

    it('should show error when retroactive date is required but empty', () => {
      render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const select = screen.getByDisplayValue('Select coverage limit');
      fireEvent.change(select, { target: { value: '$1,000,000' } });
      const basisSelect = screen.getByDisplayValue('Select basis');
      fireEvent.change(basisSelect, { target: { value: 'Claims-Made' } });
      const button = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(button);
      expect(screen.getByText('Retroactive date is required when retroactive coverage is needed')).toBeInTheDocument();
    });

    it('should show error for invalid retroactive date format', () => {
      render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
      const input = inputs[1];
      fireEvent.change(input, { target: { value: '123' } });
      const select = screen.getByDisplayValue('Select coverage limit');
      fireEvent.change(select, { target: { value: '$1,000,000' } });
      const basisSelect = screen.getByDisplayValue('Select basis');
      fireEvent.change(basisSelect, { target: { value: 'Claims-Made' } });
      const button = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(button);
      expect(screen.getByText('Please enter date in DD/MM/YYYY format')).toBeInTheDocument();
    });
  });

  describe('Form Submission', () => {
    it('should call onContinue with form data when valid', () => {
      render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

      const select = screen.getByDisplayValue('Select coverage limit');
      fireEvent.change(select, { target: { value: '$1,000,000' } });

      const basisSelect = screen.getByDisplayValue('Select basis');
      fireEvent.change(basisSelect, { target: { value: 'Claims-Made' } });

      const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(inputs[1], { target: { value: '01012020' } });

      const button = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(button);

      expect(mockOnContinue).toHaveBeenCalledWith({
        currentCarrier: '',
        policyExpiry: '',
        coverageLimit: '$1,000,000',
        deductible: '',
        basis: 'Claims-Made',
        retroNeeded: 'Yes',
        retroDate: '01/01/2020',
      });
    });

    it('should not call onContinue when form is invalid', () => {
      render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const button = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(button);
      expect(mockOnContinue).not.toHaveBeenCalled();
    });
  });

  describe('Navigation', () => {
    it('should call onBack when Back button is clicked', () => {
      render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const button = screen.getByRole('button', { name: /back/i });
      fireEvent.click(button);
      expect(mockOnBack).toHaveBeenCalled();
    });
  });

  describe('Initial Values', () => {
    it('should populate form with initial values', () => {
      const initial = {
        currentCarrier: 'XYZ Insurance',
        coverageLimit: '$500,000',
        basis: 'Occurrence' as const,
      };
      render(<MemoryRouter><CoverageRequirements initial={initial} onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

      expect(screen.getByPlaceholderText(/enter current carrier/i)).toHaveValue('XYZ Insurance');
      expect(screen.getByDisplayValue('$500,000')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Occurrence')).toBeInTheDocument();
    });
  });

  describe('Date Formatting', () => {
    it('should format partial date input progressively', () => {
      render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
      const input = inputs[0];

      fireEvent.change(input, { target: { value: '15' } });
      expect(input).toHaveValue('15');

      fireEvent.change(input, { target: { value: '1512' } });
      expect(input).toHaveValue('15/12');

      fireEvent.change(input, { target: { value: '15122024' } });
      expect(input).toHaveValue('15/12/2024');
    });

    it('should strip non-numeric characters from date input', () => {
      render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
      const input = inputs[0];
      fireEvent.change(input, { target: { value: 'abc15def12ghi2024' } });
      expect(input).toHaveValue('15/12/2024');
    });
  });

  describe('Retroactive Date Logic', () => {
    it('should not require retroactive date when retroNeeded is No', () => {
      render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

      const noButton = screen.getByRole('button', { pressed: false });
      fireEvent.click(noButton);

      const select = screen.getByDisplayValue('Select coverage limit');
      fireEvent.change(select, { target: { value: '$1,000,000' } });

      const basisSelect = screen.getByDisplayValue('Select basis');
      fireEvent.change(basisSelect, { target: { value: 'Claims-Made' } });

      const button = screen.getByRole('button', { name: /save & continue/i });
      fireEvent.click(button);

      expect(mockOnContinue).toHaveBeenCalled();
    });
  });

  describe('Dropdown Options', () => {
    it('should render all coverage limit options', () => {
      render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const select = screen.getByDisplayValue('Select coverage limit');
      expect(select.querySelectorAll('option')).toHaveLength(7); // 6 options + placeholder
    });

    it('should render all deductible options', () => {
      render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const select = screen.getByDisplayValue('Select deductible');
      expect(select.querySelectorAll('option')).toHaveLength(7); // 6 options + placeholder
    });

    it('should render all basis options', () => {
      render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const select = screen.getByDisplayValue('Select basis');
      expect(select.querySelectorAll('option')).toHaveLength(3); // 2 options + placeholder
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
