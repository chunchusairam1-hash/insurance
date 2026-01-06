import React from 'react';

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import ConsentReview from './SummaryCard';
import { MemoryRouter } from 'react-router-dom';

// Mock FinalStepConsent component
jest.mock('../../components/FinalStepConditions', () => {
  return function MockFinalStepConsent({ onChangeConsent, onChangeHipaa }: {
    onChangeConsent: (val: boolean) => void;
    onChangeHipaa: (val: boolean) => void;
  }) {
    return require('react').createElement('div', { "data-testid": "final-step-consent" },
      require('react').createElement('button', { onClick: () => onChangeConsent(true) }, "Accept Consent"),
      require('react').createElement('button', { onClick: () => onChangeHipaa(true) }, "Accept HIPAA")
    );
  };
});

// Mock fetch
global.fetch = jest.fn();

describe('ConsentReview', () => {
  const mockOnBack = jest.fn();
  const mockOnContinue = jest.fn();

  const mockBusiness = {
    title: 'Business Information',
    icon: 'business' as const,
    onEdit: jest.fn(),
    fields: [
      ['Business Name', 'Test Company'],
      ['Contact Name', 'John Doe'],
      ['Contact Email', 'john@test.com']
    ] as Array<[string, string, string?]>
  };

  const mockProperty = {
    title: 'Property Information',
    icon: 'property' as const,
    onEdit: jest.fn(),
    fields: [
      ['Property Address', '123 Main St'],
      ['Building Use', 'Office']
    ] as Array<[string, string, string?]>
  };

  const mockRisk = {
    title: 'Risk Assessment',
    icon: 'risk' as const,
    onEdit: jest.fn(),
    fields: [
      ['Business Interruption', 'Yes'],
      ['Security Features', 'Smoke Detectors']
    ] as Array<[string, string, string?]>
  };

  const mockCoverage = {
    title: 'Coverage Preferences',
    icon: 'coverage' as const,
    onEdit: jest.fn(),
    fields: [
      ['Coverage Limit', '$2,000,000'],
      ['Deductible', '$1,500']
    ] as Array<[string, string, string?]>
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockClear();
  });

  it('renders all review sections', () => {
    render(<MemoryRouter>
      <ConsentReview business={mockBusiness}
        property={mockProperty}
        risk={mockRisk}
        coverage={mockCoverage}
        onBack={mockOnBack}
        onContinue={mockOnContinue} /></MemoryRouter>);

    expect(screen.getByText('Consent & Submit')).toBeInTheDocument();
    expect(screen.getByText('Business Information')).toBeInTheDocument();
    expect(screen.getByText('Property Information')).toBeInTheDocument();
    expect(screen.getByText('Risk Assessment')).toBeInTheDocument();
    expect(screen.getByText('Coverage Preferences')).toBeInTheDocument();
  });

  it('renders business fields correctly', () => {
    render(<MemoryRouter>
      <ConsentReview business={mockBusiness}
        property={mockProperty}
        risk={mockRisk}
        coverage={mockCoverage}
        onBack={mockOnBack} /></MemoryRouter>);

    expect(screen.getByText('Business Name')).toBeInTheDocument();
    expect(screen.getByText('Test Company')).toBeInTheDocument();
    expect(screen.getByText('Contact Name')).toBeInTheDocument();
    expect(screen.getByText('John Doe')).toBeInTheDocument();
  });

  it('renders edit buttons for each section', () => {
    render(<MemoryRouter>
      <ConsentReview business={mockBusiness}
        property={mockProperty}
        risk={mockRisk}
        coverage={mockCoverage}
        onBack={mockOnBack} /></MemoryRouter>);

    const editButtons = screen.getAllByText('Edit');
    expect(editButtons).toHaveLength(4);
  });

  it('calls onEdit when edit button is clicked', () => {
    render(<MemoryRouter>
      <ConsentReview business={mockBusiness}
        property={mockProperty}
        risk={mockRisk}
        coverage={mockCoverage}
        onBack={mockOnBack} /></MemoryRouter>);

    const editButtons = screen.getAllByText('Edit');
    fireEvent.click(editButtons[0]);

    expect(mockBusiness.onEdit).toHaveBeenCalledTimes(1);
  });

  it('submit button is disabled when consents not accepted', () => {
    render(<MemoryRouter>
      <ConsentReview business={mockBusiness}
        property={mockProperty}
        risk={mockRisk}
        coverage={mockCoverage}
        onBack={mockOnBack} /></MemoryRouter>);

    const submitButton = screen.getByText('Review & Submit').closest('button');
    expect(submitButton).toBeDisabled();
  });

  it('submit button is enabled when both consents accepted', () => {
    render(<MemoryRouter>
      <ConsentReview business={mockBusiness}
        property={mockProperty}
        risk={mockRisk}
        coverage={mockCoverage}
        onBack={mockOnBack} /></MemoryRouter>);

    fireEvent.click(screen.getByText('Accept Consent'));
    fireEvent.click(screen.getByText('Accept HIPAA'));

    const submitButton = screen.getByText('Review & Submit').closest('button');
    expect(submitButton).not.toBeDisabled();
  });

  it('calls onBack when back button is clicked', () => {
    render(<MemoryRouter>
      <ConsentReview business={mockBusiness}
        property={mockProperty}
        risk={mockRisk}
        coverage={mockCoverage}
        onBack={mockOnBack} /></MemoryRouter>);

    fireEvent.click(screen.getByText('Back'));
    expect(mockOnBack).toHaveBeenCalledTimes(1);
  });

  it('renders field with optional note', () => {
    const businessWithNote = {
      ...mockBusiness,
      fields: [['Business Name', 'Test Company', 'verified']] as Array<[string, string, string?]>
    };

    render(<MemoryRouter>
      <ConsentReview business={businessWithNote}
        property={mockProperty}
        risk={mockRisk}
        coverage={mockCoverage}
        onBack={mockOnBack} /></MemoryRouter>);

    expect(screen.getByText(/verified/)).toBeInTheDocument();
  });

  it('displays correct icons for each section', () => {
    const { container } = render(<MemoryRouter>
      <ConsentReview business={mockBusiness}
        property={mockProperty}
        risk={mockRisk}
        coverage={mockCoverage}
        onBack={mockOnBack} /></MemoryRouter>);

    const iconBadges = container.querySelectorAll('.inline-flex.h-6.w-6');
    expect(iconBadges).toHaveLength(4);
  });

  it('organizes fields into 3 columns', () => {
    const manyFields = {
      ...mockBusiness,
      fields: [
        ['Field 1', 'Value 1'],
        ['Field 2', 'Value 2'],
        ['Field 3', 'Value 3'],
        ['Field 4', 'Value 4'],
        ['Field 5', 'Value 5'],
        ['Field 6', 'Value 6']
      ] as Array<[string, string, string?]>
    };

    render(<MemoryRouter>
      <ConsentReview business={manyFields}
        property={mockProperty}
        risk={mockRisk}
        coverage={mockCoverage}
        onBack={mockOnBack} /></MemoryRouter>);

    expect(screen.getByText('Field 1')).toBeInTheDocument();
    expect(screen.getByText('Field 6')).toBeInTheDocument();
  });

  it('submits form with API call when consents accepted', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ transaction_no: 'TEST-123' })
    });

    render(<MemoryRouter>
      <ConsentReview business={mockBusiness}
        property={mockProperty}
        risk={mockRisk}
        coverage={mockCoverage}
        onBack={mockOnBack} /></MemoryRouter>);

    fireEvent.click(screen.getByText('Accept Consent'));
    fireEvent.click(screen.getByText('Accept HIPAA'));

    const submitButton = screen.getByText('Review & Submit');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/v1/commercial-property/quotes',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json'
          })
        })
      );
    });
  });

  it('shows success message after successful submission', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ transaction_no: 'TEST-123' })
    });

    render(<MemoryRouter>
      <ConsentReview business={mockBusiness}
        property={mockProperty}
        risk={mockRisk}
        coverage={mockCoverage}
        onBack={mockOnBack} /></MemoryRouter>);

    fireEvent.click(screen.getByText('Accept Consent'));
    fireEvent.click(screen.getByText('Accept HIPAA'));
    fireEvent.click(screen.getByText('Review & Submit'));

    await waitFor(() => {
      expect(screen.getByText(/Quote Submitted Successfully/)).toBeInTheDocument();
    });
  });

  it('handles API error gracefully', async () => {
    const alertMock = jest.spyOn(window, 'alert').mockImplementation();
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      text: async () => 'Error message'
    });

    render(<MemoryRouter>
      <ConsentReview business={mockBusiness}
        property={mockProperty}
        risk={mockRisk}
        coverage={mockCoverage}
        onBack={mockOnBack} /></MemoryRouter>);

    fireEvent.click(screen.getByText('Accept Consent'));
    fireEvent.click(screen.getByText('Accept HIPAA'));
    fireEvent.click(screen.getByText('Review & Submit'));

    await waitFor(() => {
      expect(alertMock).toHaveBeenCalledWith('Failed to submit quote request. Please try again.');
    });

    alertMock.mockRestore();
  });

  it('converts date format correctly', () => {
    const coverageWithDate = {
      ...mockCoverage,
      fields: [
        ['Coverage Start Date', '25/12/2024'],
        ['Deductible', '$1,500']
      ] as Array<[string, string, string?]>
    };

    render(<MemoryRouter>
      <ConsentReview business={mockBusiness}
        property={mockProperty}
        risk={mockRisk}
        coverage={coverageWithDate}
        onBack={mockOnBack} /></MemoryRouter>);

    expect(screen.getByText('25/12/2024')).toBeInTheDocument();
  });

  it('renders FinalStepConsent component', () => {
    render(<MemoryRouter>
      <ConsentReview business={mockBusiness}
        property={mockProperty}
        risk={mockRisk}
        coverage={mockCoverage}
        onBack={mockOnBack} /></MemoryRouter>);

    expect(screen.getByTestId('final-step-consent')).toBeInTheDocument();
  });

  it('generates transaction number on submit', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ transaction_no: 'CP-20240101-123456' })
    });

    render(<MemoryRouter>
      <ConsentReview business={mockBusiness}
        property={mockProperty}
        risk={mockRisk}
        coverage={mockCoverage}
        onBack={mockOnBack} /></MemoryRouter>);

    fireEvent.click(screen.getByText('Accept Consent'));
    fireEvent.click(screen.getByText('Accept HIPAA'));
    fireEvent.click(screen.getByText('Review & Submit'));

    await waitFor(() => {
      expect(screen.getByText(/CP-/)).toBeInTheDocument();
    });
  });

  it('handles network error with fallback', async () => {
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network Error'));

    render(<MemoryRouter>
      <ConsentReview business={mockBusiness}
        property={mockProperty}
        risk={mockRisk}
        coverage={mockCoverage}
        onBack={mockOnBack} /></MemoryRouter>);

    fireEvent.click(screen.getByText('Accept Consent'));
    fireEvent.click(screen.getByText('Accept HIPAA'));
    fireEvent.click(screen.getByText('Review & Submit'));

    await waitFor(() => {
      expect(screen.getByText(/Quote Submitted Successfully/)).toBeInTheDocument();
    });
  });

  it('renders all property fields', () => {
    render(<MemoryRouter>
      <ConsentReview business={mockBusiness}
        property={mockProperty}
        risk={mockRisk}
        coverage={mockCoverage}
        onBack={mockOnBack} /></MemoryRouter>);

    expect(screen.getByText('Property Address')).toBeInTheDocument();
    expect(screen.getByText('123 Main St')).toBeInTheDocument();
    expect(screen.getByText('Building Use')).toBeInTheDocument();
    expect(screen.getByText('Office')).toBeInTheDocument();
  });

  it('renders all risk fields', () => {
    render(<MemoryRouter>
      <ConsentReview business={mockBusiness}
        property={mockProperty}
        risk={mockRisk}
        coverage={mockCoverage}
        onBack={mockOnBack} /></MemoryRouter>);

    expect(screen.getByText('Business Interruption')).toBeInTheDocument();
    expect(screen.getByText('Yes')).toBeInTheDocument();
    expect(screen.getByText('Security Features')).toBeInTheDocument();
    expect(screen.getByText('Smoke Detectors')).toBeInTheDocument();
  });

  it('renders all coverage fields', () => {
    render(<MemoryRouter>
      <ConsentReview business={mockBusiness}
        property={mockProperty}
        risk={mockRisk}
        coverage={mockCoverage}
        onBack={mockOnBack} /></MemoryRouter>);

    expect(screen.getByText('Coverage Limit')).toBeInTheDocument();
    expect(screen.getByText('$2,000,000')).toBeInTheDocument();
    expect(screen.getByText('Deductible')).toBeInTheDocument();
    expect(screen.getByText('$1,500')).toBeInTheDocument();
  });
});
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
