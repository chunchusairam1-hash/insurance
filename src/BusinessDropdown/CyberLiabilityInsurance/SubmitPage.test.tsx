import React, { useState } from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import ConsentSubmit from './SubmitPage';

// Mock useNavigate
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

// Mock FinalStepConditions
jest.mock('../../components/FinalStepConditions', () => {
  return function MockFinalStepConditions({ agreeConsent, agreeHipaa, onChangeConsent, onChangeHipaa }: any) {
    const React = require('react');
    return React.createElement('div', { 'data-testid': 'final-step-conditions' },
      React.createElement('input', {
        'data-testid': 'consent-checkbox',
        type: 'checkbox',
        checked: agreeConsent,
        onChange: (e: any) => onChangeConsent(e.target.checked)
      }),
      React.createElement('input', {
        'data-testid': 'hipaa-checkbox',
        type: 'checkbox',
        checked: agreeHipaa,
        onChange: (e: any) => onChangeHipaa(e.target.checked)
      })
    );
  };
});

// Setup global.fetch mock
global.fetch = jest.fn();

const renderComponent = (props = {}) => {
  return render(
    <MemoryRouter>
      <ConsentSubmit onBack={jest.fn()} onContinue={jest.fn()} {...props} />
    </MemoryRouter>
  );
};

describe('ConsentSubmit', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockClear();
  });

  test('renders component with title and subtitle', () => {
    renderComponent();
    expect(screen.getByText('Consent & Submit')).toBeInTheDocument();
    expect(screen.getByText('Review your details and Submit')).toBeInTheDocument();
  });

  test('renders all four review cards', () => {
    renderComponent();
    expect(screen.getByText('Business Information')).toBeInTheDocument();
    expect(screen.getByText('Data & Technology')).toBeInTheDocument();
    expect(screen.getByText('Cybersecurity Measures')).toBeInTheDocument();
    expect(screen.getByText('Coverage Preferences')).toBeInTheDocument();
  });

  test('renders consent checkboxes', () => {
    renderComponent();
    expect(screen.getByTestId('consent-checkbox')).toBeInTheDocument();
    expect(screen.getByTestId('hipaa-checkbox')).toBeInTheDocument();
  });

  test('renders submit button as disabled initially', () => {
    renderComponent();
    const submitBtn = screen.getByText('Save & Continue');
    expect(submitBtn).toBeDisabled();
  });

  test('displays mock business information when no formData provided', () => {
    renderComponent();
    expect(screen.getByText('Transnational AI')).toBeInTheDocument();
    expect(screen.getByText('Vijay Kolla')).toBeInTheDocument();
    expect(screen.getByText('vijaykolla@gmail.com')).toBeInTheDocument();
  });

  test('displays real business information when formData provided', () => {
    const formData = {
      businessInfo: {
        businessName: 'Test Company',
        contactName: 'John Doe',
        contactEmail: 'john@test.com',
        contactPhone: '(123) 456-7890',
        streetAddress: '456 Test St',
        city: 'TestCity',
        state: 'TS',
        zipCode: '12345',
      },
    };
    renderComponent({ formData });
    expect(screen.getByText('Test Company')).toBeInTheDocument();
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('john@test.com')).toBeInTheDocument();
  });

  test('enables submit button when both checkboxes are checked', () => {
    renderComponent();
    const submitBtn = screen.getByText('Save & Continue');
    expect(submitBtn).toBeDisabled();

    fireEvent.click(screen.getByTestId('consent-checkbox'));
    fireEvent.click(screen.getByTestId('hipaa-checkbox'));

    expect(submitBtn).not.toBeDisabled();
  });

  test('navigates to success page after submission', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ transaction_no: 'CYBER-123456' }),
    });

    renderComponent({
      formData: {
        businessInfo: { businessName: 'Test' }
      }
    });

    fireEvent.click(screen.getByTestId('consent-checkbox'));
    fireEvent.click(screen.getByTestId('hipaa-checkbox'));
    fireEvent.click(screen.getByText('Save & Continue'));

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith(
        expect.stringContaining('/insurance/cyber-quote-submitted?type=cyber&ref=CYBER-123456')
      );
    }, { timeout: 3000 });
  });

  test('navigates with fallback transaction number on API failure', async () => {
    jest.spyOn(console, 'error').mockImplementation();
    jest.spyOn(window, 'alert').mockImplementation();

    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

    renderComponent({
      formData: {
        businessInfo: { businessName: 'Test' }
      }
    });

    fireEvent.click(screen.getByTestId('consent-checkbox'));
    fireEvent.click(screen.getByTestId('hipaa-checkbox'));
    fireEvent.click(screen.getByText('Save & Continue'));

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith(
        expect.stringMatching(/\/insurance\/cyber-quote-submitted\?type=cyber&ref=CYBER-\d{8}-\d{6}/)
      );
    }, { timeout: 3000 });
  });

  test('calls onBack when back button clicked', () => {
    const onBack = jest.fn();
    renderComponent({ onBack });
    fireEvent.click(screen.getByText('Back'));
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});
