import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import ConsentSubmitLife from './ConsentSubmitLife';
import { MemoryRouter } from 'react-router-dom';

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

// Mock FinalStepConditions to make it easier to interact with checkboxes
jest.mock('../../../../components/FinalStepConditions', () => ({
  __esModule: true,
  default: ({ agreeConsent, agreeHipaa, onChangeConsent, onChangeHipaa }: any) => {
    const React = require('react');
    return React.createElement("div", { "data-testid": "final-conditions" },
      React.createElement("input", {
        type: "checkbox",
        "data-testid": "consent-checkbox",
        checked: agreeConsent,
        onChange: (e: any) => onChangeConsent(e.target.checked)
      }),
      React.createElement("input", {
        type: "checkbox",
        "data-testid": "hipaa-checkbox",
        checked: agreeHipaa,
        onChange: (e: any) => onChangeHipaa(e.target.checked)
      })
    );
  }
}));

describe('ConsentSubmitLife (Group Life)', () => {
  const mockOnBack = jest.fn();
  const mockOnSubmit = jest.fn();

  const defaultProps = {
    business: {
      businessName: 'Test Biz',
      industryType: 'Tech',
      federalTaxId: '12-3456789',
      typeOfGroup: 'Employer',
      contactName: 'John Doe',
      contactEmail: 'john@example.com',
      contactMobile: '1234567890',
      street: '123 Main St',
      city: 'Townsville',
      state: 'NY',
      zip: '12345'
    },
    summary: {
      eligibleEmployees: '100',
      employeesToInsure: '80',
      effectiveDate: '01/01/2024',
      waitingPeriod: '30 days',
      employeeLocations: 'NY, CA',
      coverageTypes: 'Basic Life, Dental'
    },
    benefits: {
      currentCarrier: 'Old Ins',
      monthlyPremium: '1000',
      employerContribution: '50',
      renewalMonth: 'January',
      benefitDesign: 'Standard',
      unionMix: 'All Non-Union',
      brokerName: 'Broker Bob'
    },
    onBack: mockOnBack,
    onSubmit: mockOnSubmit
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders all business information', () => {
    render(<MemoryRouter><ConsentSubmitLife {...defaultProps} /></MemoryRouter>);
    expect(screen.getByText('Test Biz')).toBeInTheDocument();
    expect(screen.getByText('12-3456789')).toBeInTheDocument();
  });

  test('navigates to the correct path on submit', async () => {
    render(<MemoryRouter><ConsentSubmitLife {...defaultProps} /></MemoryRouter>);

    // Check the checkboxes
    fireEvent.click(screen.getByTestId('consent-checkbox'));
    fireEvent.click(screen.getByTestId('hipaa-checkbox'));

    // Click submit button
    const submitBtn = screen.getByRole('button', { name: /Consent & Submit/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalled();
      const call = mockNavigate.mock.calls[0][0];
      expect(call).toContain('/insurance/group-life-quote-submitted');
      expect(call).toContain('type=group-life');
      expect(call).toContain('ref=GL-');
      expect(mockOnSubmit).toHaveBeenCalled();
    });
  });

  test('calls onBack when back button is clicked', () => {
    render(<MemoryRouter><ConsentSubmitLife {...defaultProps} /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: /Back/i }));
    expect(mockOnBack).toHaveBeenCalled();
  });
});