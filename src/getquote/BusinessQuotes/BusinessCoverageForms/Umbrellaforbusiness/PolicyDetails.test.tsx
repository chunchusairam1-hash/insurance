import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import PolicyDetails from './PolicyDetails';
import { MemoryRouter } from 'react-router-dom';

jest.mock('../../../../components/HeadersBar', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "header-bar" }, "Header Bar"),
}));

jest.mock('../../../../components/StepBar', () => ({
  __esModule: true,
  default: ({ steps, active, progressLabel }: { steps: string[]; active: number; progressLabel: string }) => require('react').createElement('div', { "data-testid": "step-bar" },
    require('react').createElement('div', null, progressLabel),
    require('react').createElement('div', null, `Active: ${active}`),
    require('react').createElement('div', null, `Steps: ${steps ? steps.join(', ') : ''}`)
  ),
}));

jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

describe('PolicyDetails Component', () => {
  const mockOnBack = jest.fn();
  const mockOnNext = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  describe('Initial Rendering', () => {
    it('renders the component with title', () => {
      render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
      expect(screen.getByText('Policy Details')).toBeInTheDocument();
    });

    it('renders HeaderBar component', () => {
      render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
      expect(screen.getByTestId('header-bar')).toBeInTheDocument();
    });

    it('renders StepBar with correct props', () => {
      render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
      expect(screen.getByTestId('step-bar')).toBeInTheDocument();
      expect(screen.getByText('Application 40% completed')).toBeInTheDocument();
      expect(screen.getByText('Active: 3')).toBeInTheDocument();
    });

    it('renders all form field labels', () => {
      render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
      expect(screen.getByText('Desired Policy Start Date')).toBeInTheDocument();
      expect(screen.getByText(/Broker\/Agent Name/)).toBeInTheDocument();
      expect(screen.getByText('Additional Insured Parties')).toBeInTheDocument();
      expect(screen.getByText('Special Coverage Needs or Notes')).toBeInTheDocument();
    });
  });

  describe('Form Input Handling', () => {
    it('updates startDate input with formatting', () => {
      render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
      const input = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(input, { target: { value: '15122024' } });
      expect(input).toHaveValue('15/12/2024');
    });

    it('updates brokerName input', () => {
      render(<MemoryRouter><PolicyDetails /></MemoryRouter>);
      const input = screen.getByPlaceholderText('Enter broker/agent name');
      fireEvent.change(input, { target: { value: 'Test Broker' } });
      expect(input).toHaveValue('Test Broker');
    });
  });

  describe('Form Validation', () => {
    it('shows error when startDate is empty on submit', async () => {
      render(<MemoryRouter><PolicyDetails onNext={mockOnNext} /></MemoryRouter>);
      const submitBtn = screen.getByRole('button', { name: /Save & Continue/i });
      fireEvent.click(submitBtn);

      await waitFor(() => {
        expect(screen.getByText('Policy start date is required')).toBeInTheDocument();
      });
      expect(mockOnNext).not.toHaveBeenCalled();
    });
  });

  describe('Navigation', () => {
    it('calls onBack when Back button is clicked', () => {
      render(<MemoryRouter><PolicyDetails onBack={mockOnBack} /></MemoryRouter>);
      const backBtn = screen.getByRole('button', { name: /Back/i });
      fireEvent.click(backBtn);
      expect(mockOnBack).toHaveBeenCalledTimes(1);
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));