import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import RiskAssessment from './RiskAssessment';
import { MemoryRouter } from 'react-router-dom';

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

// Mock components
// Mock components
// Mock lucide-react icons
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

describe('RiskAssessment', () => {
  let user: any;

  beforeEach(() => {
    user = userEvent.setup();
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    test('renders without crashing', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      expect(document.body).toBeInTheDocument();
    });

    test('renders main title', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      expect(screen.getByText(/Coverage & Risk Assessment/i)).toBeInTheDocument();
    });

    test('renders safety questions', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      expect(screen.getByText('Safety Program in Place?')).toBeInTheDocument();
    });
  });

  describe('User Interactions', () => {
    test('calls onContinue when form is submitted', async () => {
      const onContinue = jest.fn();
      render(<MemoryRouter><RiskAssessment onContinue={onContinue} /></MemoryRouter>);

      const continueButton = screen.getByRole('button', { name: /Save & Continue/i });
      await user.click(continueButton);
      expect(onContinue).toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    test('has proper form structure', () => {
      render(<MemoryRouter><RiskAssessment /></MemoryRouter>);
      expect(screen.getByRole('heading', { level: 1, name: /Coverage & Risk Assessment/i })).toBeInTheDocument();
    });
  });
});