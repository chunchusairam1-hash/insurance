import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import ProfessionalLiabilityStart from './ProfessionalLiabilityStart';
import { MemoryRouter } from 'react-router-dom';

jest.mock('../../../../components/HeadersBar', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "header-bar" }, "HeaderBar"),
}));

jest.mock('../../../../components/StepBar', () => ({
  __esModule: true,
  default: ({ active, progressLabel }: any) => require('react').createElement('div', { "data-testid": "step-bar" },
    require('react').createElement('div', null, progressLabel),
    require('react').createElement('div', null, `Active: ${active}`)
  ),
}));

jest.mock('./CoverageRequirements', () => ({
  __esModule: true,
  default: ({ onBack, onContinue }: any) => require('react').createElement('div', { "data-testid": "coverage-requirements" },
    require('react').createElement('button', { onClick: onBack }, "Back to Business"),
    require('react').createElement('button', { onClick: () => onContinue({}) }, "Continue to Risk")
  ),
}));

jest.mock('./RiskAssessment', () => ({
  __esModule: true,
  default: ({ onBack, onContinue }: any) => require('react').createElement('div', { "data-testid": "risk-assessment" },
    require('react').createElement('button', { onClick: onBack }, "Back to Coverage"),
    require('react').createElement('button', { onClick: () => onContinue({}) }, "Submit")
  ),
}));

jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

describe('ProfessionalLiabilityStart', () => {
  const mockOnBack = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  describe('Initial Rendering', () => {
    it('renders without crashing', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      expect(screen.getByText('Professional Liability Insurance')).toBeInTheDocument();
    });

    it('renders all form field labels', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);

      expect(screen.getByText('Business Name')).toBeInTheDocument();
      expect(screen.getByText('Contact Name')).toBeInTheDocument();
      expect(screen.getByText('Contact Email')).toBeInTheDocument();
      expect(screen.getByText('Contact Phone')).toBeInTheDocument();
    });

    it('renders Get Started button', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      expect(screen.getByText('Get Started')).toBeInTheDocument();
    });

    it('renders HeaderBar and StepBar', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      expect(screen.getByTestId('header-bar')).toBeInTheDocument();
      expect(screen.getByTestId('step-bar')).toBeInTheDocument();
    });
  });

  describe('Form Input Handling', () => {
    it('updates business name field', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      const input = screen.getByRole('textbox', { name: /business name/i });
      fireEvent.change(input, { target: { name: 'businessName', value: 'Test Corp' } });
      expect(input).toHaveValue('Test Corp');
    });

    it('updates contact name field', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      const input = screen.getByRole('textbox', { name: /contact name/i });
      fireEvent.change(input, { target: { name: 'contactName', value: 'John Doe' } });
      expect(input).toHaveValue('John Doe');
    });

    it('formats phone number correctly', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      const input = screen.getByPlaceholderText('(555) 123-6565');
      fireEvent.change(input, { target: { name: 'contactPhone', value: '5551234567' } });
      expect(input).toHaveValue('(555) 123-4567');
    });
  });

  describe('Form Validation', () => {
    it('shows error when business name is empty', async () => {
      render(<MemoryRouter><ProfessionalLiabilityStart /></MemoryRouter>);
      const submitButton = screen.getByText('Get Started');
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Business name is required')).toBeInTheDocument();
      });
    });
  });

  describe('Navigation', () => {
    it('calls onBack when Back button is clicked on step 0', () => {
      render(<MemoryRouter><ProfessionalLiabilityStart onBack={mockOnBack} /></MemoryRouter>);
      const backButton = screen.getByText('Back');
      fireEvent.click(backButton);
      expect(mockOnBack).toHaveBeenCalledTimes(1);
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));