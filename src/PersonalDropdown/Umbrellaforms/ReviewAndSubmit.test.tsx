import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import ReviewAndSubmit from './ReviewAndSubmit';

// Mock dependencies
jest.mock('axios');
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

// Mock scrollIntoView
window.HTMLElement.prototype.scrollIntoView = jest.fn();

describe('ReviewAndSubmit', () => {
  const defaultProps = {
    personalData: {
      firstName: 'John',
      lastName: 'Doe',
      dob: '01/01/1990',
      gender: 'male' as const,
      email: 'john@example.com',
      phone: '(555) 123-4567',
      street: '123 Main St',
      city: 'New York',
      state: 'NY',
      zip: '10001'
    },
    propertyData: {
      homeStatus: 'own' as const,
      homeProvider: 'Provider A',
      rentalOwns: 'no' as const,
      vehiclesCount: '1',
      autoProvider: 'Provider B',
      recVehicles: 'no' as const
    },
    riskData: {
      teenDrivers: 'no' as const,
      highRiskPets: 'no' as const,
      liabilityClaims: 'no' as const
    },
    financialData: {
      annualIncome: '100000',
      netWorth: '500000',
      umbrellaAmount: '1000000'
    }
  };

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  const renderComponent = (props = { /* Empty block */ }) => {
    return render(
      <MemoryRouter>
        <ReviewAndSubmit {...defaultProps} {...props} />
      </MemoryRouter>
    );
  };

  describe('Rendering', () => {
    test('renders without crashing', () => {
      renderComponent();
      expect(screen.getByText(/Review & Submit/i)).toBeInTheDocument();
    });

    test('renders all required elements', () => {
      renderComponent();
      expect(screen.getByText(/Applicant/i)).toBeInTheDocument();
      expect(screen.getByText(/John Doe/i)).toBeInTheDocument();
      expect(screen.getByText(/Property & Assets/i)).toBeInTheDocument();
      expect(screen.getByText(/Financial Overview/i)).toBeInTheDocument();
    });
  });

  describe('User Interactions', () => {
    test('handles user input correctly', async () => {
      renderComponent();
      // Add specific interaction tests if inputs are present
      // For read-only review page, mainly checking buttons
    });
  });
});