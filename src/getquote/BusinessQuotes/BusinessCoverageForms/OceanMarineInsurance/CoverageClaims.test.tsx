import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import CoverageClaims from './CoverageClaims';
import { MemoryRouter } from 'react-router-dom';

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

// Mock lucide-react icons
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

describe('CoverageClaims', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    test('renders without crashing', () => {
      render(<MemoryRouter><CoverageClaims /></MemoryRouter>);
      expect(document.body).toBeInTheDocument();
    });

    test('renders main title', () => {
      render(<MemoryRouter><CoverageClaims /></MemoryRouter>);
      expect(screen.getByText(/Coverage & Claims/i)).toBeInTheDocument();
    });

    test('renders form groups', () => {
      render(<MemoryRouter><CoverageClaims /></MemoryRouter>);
      expect(screen.getByText(/Past Claims History/i)).toBeInTheDocument();
      expect(screen.getByText(/Desired Coverage Types/i)).toBeInTheDocument();
    });
  });

  describe('User Interactions', () => {
    test('calls onContinue when form is submitted', async () => {
      const onContinue = jest.fn();
      render(<MemoryRouter><CoverageClaims onContinue={onContinue} /></MemoryRouter>);

      const continueButton = screen.getByRole('button', { name: /Save & Continue/i });
      fireEvent.click(continueButton);
      expect(onContinue).toHaveBeenCalled();
    });
  });
});