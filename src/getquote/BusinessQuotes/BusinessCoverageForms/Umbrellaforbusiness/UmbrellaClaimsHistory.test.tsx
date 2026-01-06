import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import UmbrellaClaimsHistory from './UmbrellaClaimsHistory';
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

describe('UmbrellaClaimsHistory Component', () => {
  const mockOnBack = jest.fn();
  const mockOnNext = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  describe('Initial Rendering', () => {
    it('renders the component with title', () => {
      render(<MemoryRouter><UmbrellaClaimsHistory /></MemoryRouter>);
      expect(screen.getByText('Claims & Legal History')).toBeInTheDocument();
    });

    it('renders HeaderBar component', () => {
      render(<MemoryRouter><UmbrellaClaimsHistory /></MemoryRouter>);
      expect(screen.getByTestId('header-bar')).toBeInTheDocument();
    });

    it('renders StepBar with correct props', () => {
      render(<MemoryRouter><UmbrellaClaimsHistory /></MemoryRouter>);
      expect(screen.getByTestId('step-bar')).toBeInTheDocument();
      expect(screen.getByText('Application 40% completed')).toBeInTheDocument();
      expect(screen.getByText('Active: 3')).toBeInTheDocument();
    });

    it('renders form groups', () => {
      render(<MemoryRouter><UmbrellaClaimsHistory /></MemoryRouter>);
      expect(screen.getByText(/Prior Umbrella Coverage/)).toBeInTheDocument();
      expect(screen.getByText('Any Liability Claims in Last 5 Years?')).toBeInTheDocument();
      expect(screen.getByText('Any Lawsuits or Legal Actions Pending?')).toBeInTheDocument();
    });
  });

  describe('Radio Button Interactions', () => {
    it('toggles selection', () => {
      render(<MemoryRouter><UmbrellaClaimsHistory /></MemoryRouter>);
      const buttons = screen.getAllByRole('button', { name: /^(Yes|No)$/ });
      const noButtons = buttons.filter(btn => btn.textContent === 'No');

      fireEvent.click(noButtons[0]);
      expect(noButtons[0]).toHaveAttribute('aria-pressed', 'true');
    });
  });

  describe('Navigation', () => {
    it('calls onBack when Back button is clicked', () => {
      render(<MemoryRouter><UmbrellaClaimsHistory onBack={mockOnBack} /></MemoryRouter>);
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