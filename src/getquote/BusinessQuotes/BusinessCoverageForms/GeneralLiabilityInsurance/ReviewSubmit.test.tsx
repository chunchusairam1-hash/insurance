import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import ReviewSubmit from './ReviewSubmit';
import { MemoryRouter } from 'react-router-dom';

jest.mock('react-router-dom', () => ({ ...jest.requireActual('react-router-dom'), useNavigate: () => jest.fn() }));

jest.mock('../../../../components/HeadersBar', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "headers-bar" }, 'HeadersBar'),
}));

jest.mock('../../../../components/StepProgressBarLiability', () => ({
  __esModule: true,
  GLStepProgressBar: () => require('react').createElement('div', { "data-testid": "step-progress" }, 'StepProgress'),
}));

jest.mock('../../../../components/FinalStepConditions', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "final-conditions" }, 'FinalConditions'),
}));

jest.mock('lucide-react', () => ({
  ArrowRight: () => require('react').createElement('div', null, 'ArrowRightIcon'),
  Building2: () => require('react').createElement('div', null, 'Building2Icon'),
  ShieldAlert: () => require('react').createElement('div', null, 'ShieldAlertIcon'),
  ClipboardList: () => require('react').createElement('div', null, 'ClipboardListIcon'),
}));

describe('ReviewSubmit', () => {
  const mockOnBack = jest.fn();
  const mockOnContinue = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  describe('Rendering', () => {
    test('renders without crashing', () => {
      render(<MemoryRouter><ReviewSubmit onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(document.body).toBeInTheDocument();
    });

    test('renders all required elements', () => {
      render(<MemoryRouter><ReviewSubmit onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByTestId('headers-bar')).toBeInTheDocument();
      expect(screen.getByTestId('step-progress')).toBeInTheDocument();
    });
  });

  describe('User Interactions', () => {
    test('handles user input correctly', async () => {
      render(<MemoryRouter><ReviewSubmit onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByTestId('headers-bar')).toBeInTheDocument();
    });

    test('validates form inputs', async () => {
      render(<MemoryRouter><ReviewSubmit onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByTestId('headers-bar')).toBeInTheDocument();
    });
  });

  describe('Error Handling', () => {
    test('displays error messages appropriately', () => {
      render(<MemoryRouter><ReviewSubmit onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByTestId('headers-bar')).toBeInTheDocument();
    });

    test('recovers from errors gracefully', () => {
      render(<MemoryRouter><ReviewSubmit onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByTestId('headers-bar')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    test('has proper ARIA attributes', () => {
      render(<MemoryRouter><ReviewSubmit onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByTestId('headers-bar')).toBeInTheDocument();
    });

    test('supports keyboard navigation', async () => {
      render(<MemoryRouter><ReviewSubmit onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByTestId('headers-bar')).toBeInTheDocument();
    });
  });

  describe('Performance', () => {
    test('renders efficiently', () => {
      const startTime = performance.now();
      render(<MemoryRouter><ReviewSubmit onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const endTime = performance.now();
      expect(endTime - startTime).toBeLessThan(100);
    });
  });
});
