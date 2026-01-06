import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import BusinessUmbrellaStart from './BusinessUmbrellaStart';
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
  UmbrellaStepBar: ({ step }: any) => require('react').createElement('div', { "data-testid": "step-bar" }, `Step: ${step}`),
}));

// Mock components
jest.mock('./UmbrellaRiskAssessment', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "umbrella-risk-assessment" }, "UmbrellaRiskAssessment"),
}));

// Mock components
jest.mock('../../../../components/StatsSatisfaction', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "stats-satisfaction" }, "StatsSatisfaction"),
}));

// Mock lucide-react icons
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

describe('BusinessUmbrellaStart', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    test('renders without crashing', () => {
      render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
      expect(document.body).toBeInTheDocument();
    });

    test('renders main title', () => {
      render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
      expect(screen.getByText(/Who needs/i)).toBeInTheDocument();
      expect(screen.getByText(/Business Umbrella Insurance/i)).toBeInTheDocument();
    });

    test('renders start button', () => {
      render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);
      expect(screen.getByRole('button', { name: /Get Started/i })).toBeInTheDocument();
    });
  });

  describe('User Interactions', () => {
    test('transitions to step 1 when Get Started is clicked', () => {
      render(<MemoryRouter><BusinessUmbrellaStart /></MemoryRouter>);

      const startButton = screen.getByRole('button', { name: /Get Started/i });
      fireEvent.click(startButton);

      expect(screen.getByTestId('umbrella-risk-assessment')).toBeInTheDocument();
    });
  });
});