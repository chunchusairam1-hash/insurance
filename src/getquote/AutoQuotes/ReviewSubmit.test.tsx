import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import ReviewSubmit from './ReviewSubmit';

// Mock react-router-dom
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

// Mock lucide-react icons
jest.mock('lucide-react', () => {
  const React = require('react');
  return {
    __esModule: true,
    ArrowRight: () => React.createElement('div', { 'data-testid': 'arrow-right-icon' }),
    ShieldCheck: () => React.createElement('div', { 'data-testid': 'shield-check-icon' }),
    Car: () => React.createElement('div', { 'data-testid': 'car-icon' }),
    User: () => React.createElement('div', { 'data-testid': 'user-icon' }),
    Shield: () => React.createElement('div', { 'data-testid': 'shield-icon' }),
    CheckCircle2: () => React.createElement('div', { 'data-testid': 'check-circle-icon' }),
    Info: () => React.createElement('div', { 'data-testid': 'info-icon' }),
    DollarSign: () => React.createElement('div', { 'data-testid': 'dollar-sign-icon' })
  };
});

// Mock FinalStepConditions component
jest.mock('../../components/FinalStepConditions', () => {
  const React = require('react');
  return function MockFinalStepConditions({
    agreeConsent,
    agreeHipaa,
    onChangeConsent,
    onChangeHipaa
  }: any) {
    return React.createElement(
      'div',
      { 'data-testid': 'final-step-conditions' },
      React.createElement('label', null,
        React.createElement('input', {
          type: 'checkbox',
          checked: agreeConsent,
          onChange: (e: any) => onChangeConsent(e.target.checked),
          'data-testid': 'consent-checkbox',
        }),
        'Consent Agreement'
      ),
      React.createElement('label', null,
        React.createElement('input', {
          type: 'checkbox',
          checked: agreeHipaa,
          onChange: (e: any) => onChangeHipaa(e.target.checked),
          'data-testid': 'hipaa-checkbox',
        }),
        'HIPAA Agreement'
      )
    );
  };
});

// Mock fetch
global.fetch = jest.fn();

// Mock alert
global.alert = jest.fn();

describe('ReviewSubmit Component', () => {
  const mockSummary = {
    vehicle: 'Honda Civic',
    licensePlate: 'ABC123',
    make: 'Honda',
    model: 'Civic',
    year: '2023',
    vin: '1HGBH41JXMN109186',
    state: 'California',
    primaryUse: 'Personal',
    drivingHistory: 'Clean',
    ownerName: 'John Doe',
    dateOfBirth: '01/15/1990',
    location: 'Los Angeles, CA, 90001',
    phone: '(555) 123-4567',
    email: 'john.doe@example.com',
    coverageType: 'Standard',
    addons: 'Roadside Assist, Rental Car'
  };

  const mockPremium = {
    baseLabel: 'Base Coverage',
    baseAmount: '$150.00',
    addons: [
      { label: 'Roadside Assist', amount: '$8.00' },
      { label: 'Rental Car', amount: '$6.00' }
    ],
    total: '$164.00'
  };

  const mockProps = {
    summary: mockSummary,
    premium: mockPremium,
    onEditSummary: jest.fn(),
    onEditPremium: jest.fn(),
    onBack: jest.fn(),
    onSubmit: jest.fn()
  };

  const renderWithRouter = (component: React.ReactElement) => {
    return render(<MemoryRouter>{component}</MemoryRouter>);
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (fetch as jest.Mock).mockClear();
    (alert as jest.Mock).mockClear();
  });

  describe('Component Rendering', () => {
    it('renders the main heading', () => {
      renderWithRouter(<ReviewSubmit {...mockProps} />);
      expect(screen.getByText('Review Application & Submit')).toBeInTheDocument();
    });

    it('renders all card sections', () => {
      renderWithRouter(<ReviewSubmit {...mockProps} />);
      expect(screen.getByText('Vehicle')).toBeInTheDocument();
      expect(screen.getByText('About You')).toBeInTheDocument();
      expect(screen.getByText('Coverage')).toBeInTheDocument();
      expect(screen.getByText('Monthly Premium Breakdown')).toBeInTheDocument();
    });

    it('renders vehicle information correctly', () => {
      renderWithRouter(<ReviewSubmit {...mockProps} />);
      expect(screen.getByText('Honda')).toBeInTheDocument();
      expect(screen.getByText('Civic')).toBeInTheDocument();
      expect(screen.getByText('2023')).toBeInTheDocument();
    });
  });

  describe('Form Submission', () => {
    beforeEach(() => {
      (fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({ transaction_no: 'AUTO12345678ABCDEF', id: 'record123' })
      });
    });

    it('submits correctly on button click', async () => {
      renderWithRouter(<ReviewSubmit {...mockProps} />);

      // Accept conditions and submit
      fireEvent.click(screen.getByTestId('consent-checkbox'));
      fireEvent.click(screen.getByTestId('hipaa-checkbox'));
      fireEvent.click(screen.getByRole('button', { name: /review & submit/i }));

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith(
          '/insurance/auto-quote-submitted?type=auto&ref=AUTO12345678ABCDEF&id=record123',
          { state: { id: 'record123', transactionNo: 'AUTO12345678ABCDEF' } }
        );
      }, { timeout: 2000 });
    });

    it('handles API error gracefully', async () => {
      (fetch as jest.Mock).mockResolvedValue({
        ok: false,
        text: () => Promise.resolve('API Error')
      });

      renderWithRouter(<ReviewSubmit {...mockProps} />);

      // Accept conditions and submit
      fireEvent.click(screen.getByTestId('consent-checkbox'));
      fireEvent.click(screen.getByTestId('hipaa-checkbox'));
      fireEvent.click(screen.getByRole('button', { name: /review & submit/i }));

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith(
          expect.stringMatching(/\/insurance\/auto-quote-submitted\?ref=AUTO\d+[A-Z0-9]+/)
        );
      }, { timeout: 2000 });
    });
  });

  describe('Back Button', () => {
    it('calls onBack when back button is clicked', () => {
      renderWithRouter(<ReviewSubmit {...mockProps} />);

      const backButton = screen.getByRole('button', { name: /back/i });
      fireEvent.click(backButton);

      expect(mockProps.onBack).toHaveBeenCalledTimes(1);
    });
  });

  describe('Location Parsing', () => {
    it('parses location correctly', async () => {
      renderWithRouter(<ReviewSubmit {...mockProps} />);

      // Accept conditions and submit
      fireEvent.click(screen.getByTestId('consent-checkbox'));
      fireEvent.click(screen.getByTestId('hipaa-checkbox'));
      fireEvent.click(screen.getByRole('button', { name: /review & submit/i }));

      await waitFor(() => {
        const fetchCall = (fetch as jest.Mock).mock.calls[0];
        const payload = JSON.parse(fetchCall[1].body);
        expect(payload.city).toBe('Los Angeles');
        expect(payload.zip_code).toBe('90001');
      });
    });
  });
});
