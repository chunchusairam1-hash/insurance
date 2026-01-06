import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import OceanMarineIntake from './OceanMarineIntake';
import { MemoryRouter } from 'react-router-dom';

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

// Mock components
// Mock components
jest.mock('../../../../components/HeadersBar', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "header-bar" }, "HeaderBar"),
}));

// Mock components
jest.mock('../../../../components/StepProgressBarLiability', () => ({
  MarineStepProgressBar: ({ step }: any) => require('react').createElement('div', { "data-testid": "step-bar" }, `Step: ${step}`),
}));

// Mock components
jest.mock('./CargoShipping', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "cargo-shipping" }, "CargoShipping"),
}));

// Mock lucide-react icons
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

describe('OceanMarineIntake', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  describe('Rendering', () => {
    test('renders without crashing', () => {
      render(<MemoryRouter><OceanMarineIntake /></MemoryRouter>);
      expect(document.body).toBeInTheDocument();
    });

    test('renders main title', () => {
      render(<MemoryRouter><OceanMarineIntake /></MemoryRouter>);
      expect(screen.getByText(/Who needs/i)).toBeInTheDocument();
      expect(screen.getByText(/Ocean Marine Insurance/i)).toBeInTheDocument();
    });

    test('renders form fields', () => {
      render(<MemoryRouter><OceanMarineIntake /></MemoryRouter>);
      expect(screen.getByText('Business Name')).toBeInTheDocument();
      expect(screen.getByText('Contact Name')).toBeInTheDocument();
      expect(screen.getByText('Type of Operation')).toBeInTheDocument();
    });
  });

  describe('User Interactions', () => {
    test('moves to next step when Get Started is clicked', () => {
      render(<MemoryRouter><OceanMarineIntake /></MemoryRouter>);

      const startButton = screen.getByRole('button', { name: /Get Started/i });
      fireEvent.click(startButton);

      expect(screen.getByTestId('cargo-shipping')).toBeInTheDocument();
    });
  });
});