import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import WorkersCompensationStart from './WorkersCompensationStart';
import { MemoryRouter } from 'react-router-dom';

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

// Mock sub-components
jest.mock('./EmployeeClassifications', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: () => React.createElement('div', { "data-testid": "employee-classifications" }, 'EmployeeClassifications'),
  };
});

jest.mock('../../../../components/HeadersBar', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: () => React.createElement('div', { "data-testid": "header-bar" }, 'HeaderBar'),
  };
});

jest.mock('../../../../components/StepProgressBarLiability', () => {
  const React = require('react');
  return {
    WorkersStepBar: ({ step }: any) => React.createElement('div', { "data-testid": "step-bar" }, `Step: ${step}`),
  };
});

jest.mock('../../../../components/StatsSatisfaction', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: () => React.createElement('div', { "data-testid": "stats-satisfaction" }, 'StatsSatisfaction'),
  };
});

// Mock lucide-react icons
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

describe('WorkersCompensationStart', () => {
  let user: any;

  beforeEach(() => {
    user = userEvent.setup();
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    test('renders without crashing', () => {
      render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
      expect(document.body).toBeInTheDocument();
    });

    test('renders main title', () => {
      render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
      expect(screen.getByText(/Who needs/i)).toBeInTheDocument();
      expect(screen.getByText(/Workers Compensation Insurance/i)).toBeInTheDocument();
    });

    test('renders start button', () => {
      render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
      expect(screen.getByRole('button', { name: /Get Started/i })).toBeInTheDocument();
    });
  });

  describe('User Interactions', () => {
    test('transitions to step 1 when get started button clicked', async () => {
      render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);

      const startButton = screen.getByRole('button', { name: /Get Started/i });
      await user.click(startButton);

      expect(screen.getByTestId('employee-classifications')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    test('has proper heading structure', () => {
      render(<MemoryRouter><WorkersCompensationStart /></MemoryRouter>);
      expect(screen.getByRole('heading', { level: 1, name: /Workers Compensation Insurance/i })).toBeInTheDocument();
    });
  });
});