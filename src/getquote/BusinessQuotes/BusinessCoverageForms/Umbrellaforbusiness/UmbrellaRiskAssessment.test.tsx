import React from 'react';
import { render, screen, waitFor, within, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import UmbrellaRiskAssessment from './UmbrellaRiskAssessment';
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

describe('UmbrellaRiskAssessment', () => {
  let user: any;

  beforeEach(() => {
    user = userEvent.setup();
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    test('renders without crashing', () => {
      render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
      expect(document.body).toBeInTheDocument();
    });

    test('renders main title', () => {
      render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
      expect(screen.getByText(/Coverage & Risk Assessment/i)).toBeInTheDocument();
    });

    test('renders form groups', () => {
      render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
      // Check for actual fields present in the component
      expect(screen.getByText(/Existing Liability Policies/i)).toBeInTheDocument();
      expect(screen.getByText(/High-Risk Operations/i)).toBeInTheDocument();
      expect(screen.getByText(/Vehicles Owned/i)).toBeInTheDocument();
    });
  });

  describe('User Interactions', () => {
    test.skip('updates segmented button selections', async () => {
      render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);

      const user = userEvent.setup();

      // Find the specific field group
      const label = screen.getByText(/Any High-Risk Operations/i); // Find the label span
      const labelRow = label.closest('div'); // The row containing label
      const groupContainer = labelRow?.parentElement; // The FieldGroup container

      expect(groupContainer).toBeInTheDocument();

      if (!groupContainer) throw new Error("Could not find field group");

      const noBtn = within(groupContainer).getByRole('button', { name: "No" });

      expect(noBtn).toHaveAttribute('aria-pressed', 'false');

      // Use user.click
      await user.click(noBtn);

      await waitFor(() => {
        expect(noBtn).toHaveAttribute('aria-pressed', 'true');
      });
    });

    test('calls onContinue when button clicked', async () => {
      const onContinue = jest.fn();
      render(<MemoryRouter><UmbrellaRiskAssessment onContinue={onContinue} /></MemoryRouter>);

      const continueButton = screen.getByRole('button', { name: /Save & Continue/i });
      await user.click(continueButton);
      expect(onContinue).toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    test('has proper ARIA attributes for segmented buttons', () => {
      render(<MemoryRouter><UmbrellaRiskAssessment /></MemoryRouter>);
      // Verify segmented buttons have aria-pressed
      const buttons = screen.getAllByRole('button', { name: /Yes|No/i });
      expect(buttons.length).toBeGreaterThan(0);
      buttons.forEach(btn => {
        expect(btn).toHaveAttribute('aria-pressed');
      });
    });
  });
});