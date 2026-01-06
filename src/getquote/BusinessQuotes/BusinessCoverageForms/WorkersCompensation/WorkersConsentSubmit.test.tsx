import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import WorkersConsentSubmit from './WorkersConsentSubmit';
import { MemoryRouter } from 'react-router-dom';

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

// Mock components
jest.mock('../../../../components/FinalStepConditions', () => {
  return function MockFinalStepConditions({ agreeConsent, agreeHipaa, onChangeConsent, onChangeHipaa }: any) {
    return require('react').createElement('div', { "data-testid": "final-step-conditions" }, [
      require('react').createElement('input', {
        key: 'consent',
        type: 'checkbox',
        "data-testid": "consent-checkbox",
        checked: agreeConsent,
        onChange: (e: any) => onChangeConsent(e.target.checked)
      }),
      require('react').createElement('input', {
        key: 'hipaa',
        type: 'checkbox',
        "data-testid": "hipaa-checkbox",
        checked: agreeHipaa,
        onChange: (e: any) => onChangeHipaa(e.target.checked)
      })
    ]);
  };
});

// Mock lucide-react icons
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}-icon`, ...props });
  }
}));

describe('WorkersConsentSubmit', () => {
  let user: any;

  beforeEach(() => {
    user = userEvent.setup();
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    test('renders without crashing', () => {
      render(<MemoryRouter><WorkersConsentSubmit /></MemoryRouter>);
      expect(document.body).toBeInTheDocument();
    });

    test('renders main title', () => {
      render(<MemoryRouter><WorkersConsentSubmit /></MemoryRouter>);
      expect(screen.getByText(/Review & Submit/i)).toBeInTheDocument();
    });

    test('submit button is disabled by default', () => {
      render(<MemoryRouter><WorkersConsentSubmit /></MemoryRouter>);
      const submitButton = screen.getByRole('button', { name: /Consent & Submit/i });
      expect(submitButton).toBeDisabled();
    });
  });

  describe('User Interactions', () => {
    test('enables submit button when checkboxes are checked', async () => {
      render(<MemoryRouter><WorkersConsentSubmit /></MemoryRouter>);

      const consentCheckbox = screen.getByTestId('consent-checkbox');
      const hipaaCheckbox = screen.getByTestId('hipaa-checkbox');

      await user.click(consentCheckbox);
      await user.click(hipaaCheckbox);

      const submitButton = screen.getByRole('button', { name: /Consent & Submit/i });
      expect(submitButton).not.toBeDisabled();
    });

    test('calls onSubmit when form is submitted', async () => {
      const onSubmit = jest.fn();
      render(<MemoryRouter><WorkersConsentSubmit onSubmit={onSubmit} /></MemoryRouter>);

      await user.click(screen.getByTestId('consent-checkbox'));
      await user.click(screen.getByTestId('hipaa-checkbox'));

      const submitButton = screen.getByRole('button', { name: /Consent & Submit/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(onSubmit).toHaveBeenCalled();
      });
    });
  });

  describe('Accessibility', () => {
    test('has proper heading hierarchy', () => {
      render(<MemoryRouter><WorkersConsentSubmit /></MemoryRouter>);
      expect(screen.getByRole('heading', { level: 1, name: /Review & Submit/i })).toBeInTheDocument();
    });
  });
});