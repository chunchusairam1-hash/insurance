import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import ConfirmAndSubmit from './ConfirmAndSubmit';
import { MemoryRouter } from 'react-router-dom';

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

// Mock components
// Mock components
jest.mock('../../../../components/FinalStepConditions', () => {
  return function MockFinalStepConditions({ agreeConsent, agreeHipaa, onChangeConsent, onChangeHipaa }: any) {
    return require('react').createElement('div', { "data-testid": "final-step-conditions" },
      require('react').createElement('input', {
        type: 'checkbox',
        "data-testid": "consent-checkbox",
        checked: agreeConsent,
        onChange: (e: any) => onChangeConsent(e.target.checked)
      }),
      require('react').createElement('input', {
        type: 'checkbox',
        "data-testid": "hipaa-checkbox",
        checked: agreeHipaa,
        onChange: (e: any) => onChangeHipaa(e.target.checked)
      })
    );
  };
});

// Mock lucide-react icons
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

describe('ConfirmAndSubmit', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  describe('Rendering', () => {
    test('renders without crashing', () => {
      render(<MemoryRouter><ConfirmAndSubmit /></MemoryRouter>);
      expect(document.body).toBeInTheDocument();
    });

    test('renders main title', () => {
      render(<MemoryRouter><ConfirmAndSubmit /></MemoryRouter>);
      expect(screen.getByText(/Confirm & Submit/i)).toBeInTheDocument();
    });

    test('submit button is disabled by default', () => {
      render(<MemoryRouter><ConfirmAndSubmit /></MemoryRouter>);
      const submitButton = screen.getByRole('button', { name: /Consent & Submit/i });
      expect(submitButton).toBeDisabled();
    });
  });

  describe('User Interactions', () => {
    test('enables submit button when conditions are accepted', () => {
      render(<MemoryRouter><ConfirmAndSubmit /></MemoryRouter>);

      const consentCheckbox = screen.getByTestId('consent-checkbox');
      const hipaaCheckbox = screen.getByTestId('hipaa-checkbox');

      fireEvent.click(consentCheckbox);
      fireEvent.click(hipaaCheckbox);

      const submitButton = screen.getByRole('button', { name: /Consent & Submit/i });
      expect(submitButton).not.toBeDisabled();
    });

    test('calls onSubmit when form is submitted', async () => {
      const onSubmit = jest.fn();
      render(<MemoryRouter><ConfirmAndSubmit onSubmit={onSubmit} /></MemoryRouter>);

      fireEvent.click(screen.getByTestId('consent-checkbox'));
      fireEvent.click(screen.getByTestId('hipaa-checkbox'));

      const submitButton = screen.getByRole('button', { name: /Consent & Submit/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(onSubmit).toHaveBeenCalled();
      });
    });
  });
});