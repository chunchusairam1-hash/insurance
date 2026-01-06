import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '@testing-library/jest-dom';
import OceanMarineWizard from './OceanMarineWizard';

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

// Mock child components
jest.mock('./CargoShipping', () => {
  return function MockCargoShipping() {
    return require('react').createElement('div', { "data-testid": "cargo-shipping" }, 'Cargo Shipping Step');
  };
});

// Mock lucide-react
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

describe('OceanMarineWizard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    test('renders without crashing', () => {
      render(
        <MemoryRouter>
          <OceanMarineWizard />
        </MemoryRouter>
      );
      // Depending on the default step, adjust expectations
      expect(screen.getByTestId('cargo-shipping')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    test('renders main container', () => {
      const { container } = render(
        <MemoryRouter>
          <OceanMarineWizard />
        </MemoryRouter>
      );
      expect(container.firstChild).toBeInTheDocument();
    });
  });
});