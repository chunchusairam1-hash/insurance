import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import CoverageRequirements, { type CoverageReqForm } from './CoverageRequirements';
import { MemoryRouter } from 'react-router-dom';

jest.mock('../../../../components/StepBar', () => ({
  __esModule: true,
  default: ({ steps, active, progressLabel }: { steps: string[]; active: number; progressLabel: string }) => require('react').createElement("div", { "data-testid": "step-bar" },
    require('react').createElement("div", null, progressLabel),
    require('react').createElement("div", null, `Active: ${active}`),
    require('react').createElement("div", null, `Steps: ${steps ? steps.join(', ') : ''}`)
  ),
}));

jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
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
    it('renders the component with title', () => {
      render(<MemoryRouter><CoverageRequirements /></MemoryRouter>);
      expect(screen.getByText('Coverage Requirements')).toBeInTheDocument();
    });

    it('renders StepBar with correct props', () => {
      render(<MemoryRouter><CoverageRequirements /></MemoryRouter>);
      expect(screen.getByTestId('step-bar')).toBeInTheDocument();
      expect(screen.getByText('Application 40% completed')).toBeInTheDocument();
      expect(screen.getByText('Active: 3')).toBeInTheDocument();
    });

    it('renders all form field labels', () => {
      render(<MemoryRouter><CoverageRequirements /></MemoryRouter>);
      expect(screen.getByText('Current Insurance Carrier')).toBeInTheDocument();
      expect(screen.getByText('Current Policy Expiration Date')).toBeInTheDocument();
      expect(screen.getByText('Requested Coverage Limit')).toBeInTheDocument();
      expect(screen.getByText('Requested Deductible')).toBeInTheDocument();
      expect(screen.getByText('Claims-Made or Occurrence Basis?')).toBeInTheDocument();
      expect(screen.getByText('Retroactive Date Needed?')).toBeInTheDocument();
      expect(screen.getByText('Retroactive Date')).toBeInTheDocument();
    });

    it('renders optional field indicators', () => {
      render(<MemoryRouter><CoverageRequirements /></MemoryRouter>);
      const optionalLabels = screen.getAllByText('(Optional)');
      expect(optionalLabels).toHaveLength(3);
    });

    it('renders Save & Continue button', () => {
      render(<MemoryRouter><CoverageRequirements /></MemoryRouter>);
      expect(screen.getByRole('button', { name: /Continue/i })).toBeInTheDocument();
    });

    it('renders Back button', () => {
      render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} /></MemoryRouter>);
      expect(screen.getByRole('button', { name: /Back/i })).toBeInTheDocument();
    });
  });

  describe('Form Input Handling', () => {
    it('updates currentCarrier input', () => {
      render(<MemoryRouter><CoverageRequirements /></MemoryRouter>);
      const input = screen.getByPlaceholderText('Enter current carrier (if applicable)');
      fireEvent.change(input, { target: { value: 'State Farm' } });
      expect(input).toHaveValue('State Farm');
    });

    it('updates policyExpiry with date formatting', () => {
      render(<MemoryRouter><CoverageRequirements /></MemoryRouter>);
      const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(inputs[0], { target: { value: '15122024' } });
      expect(inputs[0]).toHaveValue('15/12/2024');
    });

    it('updates coverageLimit select', () => {
      render(<MemoryRouter><CoverageRequirements /></MemoryRouter>);
      const select = screen.getByDisplayValue('Select coverage limit');
      fireEvent.change(select, { target: { value: '$1,000,000' } });
      expect(select).toHaveValue('$1,000,000');
    });
  });

  describe('Validation', () => {
    it('shows error when coverageLimit is empty on submit', async () => {
      render(<MemoryRouter><CoverageRequirements onContinue={mockOnContinue} /></MemoryRouter>);
      const submitBtn = screen.getByRole('button', { name: /Continue/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(screen.getByText('Coverage limit is required')).toBeInTheDocument();
      });
      expect(mockOnContinue).not.toHaveBeenCalled();
    });
  });

  describe('Initial Values', () => {
    it('accepts initial form values', () => {
      const initialData: Partial<CoverageReqForm> = {
        currentCarrier: 'Initial Carrier',
        coverageLimit: '$1,000,000',
        basis: 'Claims-Made',
      };
      render(<MemoryRouter><CoverageRequirements initial={initialData} /></MemoryRouter>);
      const carrierInput = screen.getByPlaceholderText('Enter current carrier (if applicable)');
      expect(carrierInput).toHaveValue('Initial Carrier');
      const coverageSelect = screen.getByDisplayValue('$1,000,000');
      expect(coverageSelect).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('has proper aria-pressed attributes on toggle buttons', () => {
      render(<MemoryRouter><CoverageRequirements /></MemoryRouter>);
      const yesButtons = screen.getAllByRole('button', { name: 'Yes' });
      const noButtons = screen.getAllByRole('button', { name: 'No' });
      expect(yesButtons[0]).toHaveAttribute('aria-pressed');
      expect(noButtons[0]).toHaveAttribute('aria-pressed');
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));