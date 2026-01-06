import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import ClaimsInsuranceHistory from './Claims&InsuranceHistory';
import { MemoryRouter } from 'react-router-dom';

describe('ClaimsInsuranceHistory Component', () => {
  // Test 1: Component renders successfully
  it('should render the component with all form fields', () => {
    render(<MemoryRouter><ClaimsInsuranceHistory /></MemoryRouter>);

    expect(screen.getByText('Claims & Insurance History')).toBeInTheDocument();
    expect(screen.getByText('Past claims and current coverage information')).toBeInTheDocument();
    expect(screen.getByText('MVR Violations (past 3 years)?')).toBeInTheDocument();
    expect(screen.getByText('Any Accidents or Claims in Past 5 Years?')).toBeInTheDocument();
    expect(screen.getByText('Do You Currently Have Auto Insurance?')).toBeInTheDocument();
  });

  // Test 2: Validation - All required fields empty
  it('should show validation errors when required fields are empty', async () => {
    render(<MemoryRouter><ClaimsInsuranceHistory /></MemoryRouter>);

    const continueButton = screen.getByRole('button', { name: /continue|save & continue/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(screen.getByText('Please select yes or no for MVR violations')).toBeInTheDocument();
      expect(screen.getByText('Please select yes or no for accidents/claims')).toBeInTheDocument();
      expect(screen.getByText('Please select yes or no for current insurance')).toBeInTheDocument();
    });
  });

  // Test 3: MVR Violations - Yes selected without description
  it('should require violation description when MVR violations is Yes', async () => {
    render(<MemoryRouter><ClaimsInsuranceHistory /></MemoryRouter>);

    const yesRadios = screen.getAllByRole('radio', { name: /yes/i });
    fireEvent.click(yesRadios[0]); // MVR violations Yes

    const continueButton = screen.getByRole('button', { name: /continue|save & continue/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(screen.getByText('Please describe the violations')).toBeInTheDocument();
    });
  });

  // Test 4: MVR Violations - No selected, description not required
  it('should not require violation description when MVR violations is No', async () => {
    const onContinue = jest.fn();
    render(<MemoryRouter><ClaimsInsuranceHistory onContinue={onContinue} /></MemoryRouter>);

    const noRadios = screen.getAllByRole('radio', { name: /no/i });
    fireEvent.click(noRadios[0]); // MVR violations No
    fireEvent.click(noRadios[1]); // Accidents No
    fireEvent.click(noRadios[2]); // Current insurance No

    const continueButton = screen.getByRole('button', { name: /continue|save & continue/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(screen.queryByText('Please describe the violations')).not.toBeInTheDocument();
      expect(onContinue).toHaveBeenCalled();
    });
  });

  // Test 5: Accidents/Claims - Yes selected without description
  it('should require accidents description when accidents/claims is Yes', async () => {
    render(<MemoryRouter><ClaimsInsuranceHistory /></MemoryRouter>);

    const yesRadios = screen.getAllByRole('radio', { name: /yes/i });
    fireEvent.click(yesRadios[1]); // Accidents Yes

    const continueButton = screen.getByRole('button', { name: /continue|save & continue/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(screen.getByText('Please describe the accidents/claims')).toBeInTheDocument();
    });
  });

  // Test 6: Policy expiry date validation - Invalid format
  it('should validate policy expiry date format', async () => {
    render(<MemoryRouter><ClaimsInsuranceHistory /></MemoryRouter>);

    const policyExpiryInput = screen.getByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(policyExpiryInput, { target: { value: '12-12-2024' } });

    const continueButton = screen.getByRole('button', { name: /continue|save & continue/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(screen.getByText('Please enter date in DD/MM/YYYY format')).toBeInTheDocument();
    });
  });

  // Test 7: Policy expiry date validation - Valid format
  it('should accept valid policy expiry date format', async () => {
    const onContinue = jest.fn();
    render(<MemoryRouter><ClaimsInsuranceHistory onContinue={onContinue} /></MemoryRouter>);

    const noRadios = screen.getAllByRole('radio', { name: /no/i });
    fireEvent.click(noRadios[0]); // MVR violations No
    fireEvent.click(noRadios[1]); // Accidents No
    fireEvent.click(noRadios[2]); // Current insurance No

    const policyExpiryInput = screen.getByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(policyExpiryInput, { target: { value: '31/12/2024' } });

    const continueButton = screen.getByRole('button', { name: /continue|save & continue/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(screen.queryByText('Please enter date in DD/MM/YYYY format')).not.toBeInTheDocument();
      expect(onContinue).toHaveBeenCalled();
    });
  });

  // Test 8: Complete form submission with all Yes answers
  it('should submit successfully with all Yes answers and descriptions', async () => {
    const onContinue = jest.fn();
    render(<MemoryRouter><ClaimsInsuranceHistory onContinue={onContinue} /></MemoryRouter>);

    const yesRadios = screen.getAllByRole('radio', { name: /yes/i });
    fireEvent.click(yesRadios[0]); // MVR violations Yes
    fireEvent.click(yesRadios[1]); // Accidents Yes
    fireEvent.click(yesRadios[2]); // Current insurance Yes

    const textareas = screen.getAllByRole('textbox');
    fireEvent.change(textareas[0], { target: { value: 'Speeding ticket on 01/01/2023' } });
    fireEvent.change(textareas[1], { target: { value: 'Minor fender bender on 05/05/2022' } });

    const currentCarrierInput = screen.getByPlaceholderText('Enter current carrier');
    fireEvent.change(currentCarrierInput, { target: { value: 'State Farm' } });

    const policyExpiryInput = screen.getByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(policyExpiryInput, { target: { value: '31/12/2024' } });

    const continueButton = screen.getByRole('button', { name: /continue|save & continue/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(onContinue).toHaveBeenCalledWith({
        mvrViolations: 'yes',
        violationDescription: 'Speeding ticket on 01/01/2023',
        accidentsClaims: 'yes',
        accidentsDescription: 'Minor fender bender on 05/05/2022',
        hasCurrentAutoInsurance: 'yes',
        currentCarrier: 'State Farm',
        policyExpiry: '31/12/2024'
      });
    });
  });

  // Test 9: Error clearing on field update
  it('should clear error when field is updated', async () => {
    render(<MemoryRouter><ClaimsInsuranceHistory /></MemoryRouter>);

    const continueButton = screen.getByRole('button', { name: /continue|save & continue/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(screen.getByText('Please select yes or no for MVR violations')).toBeInTheDocument();
    });

    const noRadios = screen.getAllByRole('radio', { name: /no/i });
    fireEvent.click(noRadios[0]); // MVR violations No

    await waitFor(() => {
      expect(screen.queryByText('Please select yes or no for MVR violations')).not.toBeInTheDocument();
    });
  });

  // Test 10: Back button functionality
  it('should call onBack when back button is clicked', () => {
    const onBack = jest.fn();
    render(<MemoryRouter><ClaimsInsuranceHistory onBack={onBack} /></MemoryRouter>);

    const backButton = screen.getByRole('button', { name: /back/i });
    fireEvent.click(backButton);

    expect(onBack).toHaveBeenCalledTimes(1);
  });

  // Test 11: Optional fields can be empty
  it('should allow submission with optional fields empty', async () => {
    const onContinue = jest.fn();
    render(<MemoryRouter><ClaimsInsuranceHistory onContinue={onContinue} /></MemoryRouter>);

    const noRadios = screen.getAllByRole('radio', { name: /no/i });
    fireEvent.click(noRadios[0]); // MVR violations No
    fireEvent.click(noRadios[1]); // Accidents No
    fireEvent.click(noRadios[2]); // Current insurance No

    const continueButton = screen.getByRole('button', { name: /continue|save & continue/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(onContinue).toHaveBeenCalledWith({
        mvrViolations: 'no',
        violationDescription: '',
        accidentsClaims: 'no',
        accidentsDescription: '',
        hasCurrentAutoInsurance: 'no',
        currentCarrier: '',
        policyExpiry: ''
      });
    });
  });

  // Test 12: Text input updates state correctly
  it('should update current carrier field correctly', () => {
    render(<MemoryRouter><ClaimsInsuranceHistory /></MemoryRouter>);

    const currentCarrierInput = screen.getByPlaceholderText('Enter current carrier');
    fireEvent.change(currentCarrierInput, { target: { value: 'Geico' } });

    expect(currentCarrierInput).toHaveValue('Geico');
  });

  // Test 13: Textarea updates state correctly
  it('should update violation description textarea correctly', () => {
    render(<MemoryRouter><ClaimsInsuranceHistory /></MemoryRouter>);

    const textareas = screen.getAllByRole('textbox');
    const violationTextarea = textareas[0];
    fireEvent.change(violationTextarea, { target: { value: 'Test violation' } });

    expect(violationTextarea).toHaveValue('Test violation');
  });

  // Test 14: Radio button selection updates correctly
  it('should toggle between Yes and No for MVR violations', () => {
    render(<MemoryRouter><ClaimsInsuranceHistory /></MemoryRouter>);

    const yesRadios = screen.getAllByRole('radio', { name: /yes/i });
    const noRadios = screen.getAllByRole('radio', { name: /no/i });

    fireEvent.click(yesRadios[0]); // Select Yes
    expect(yesRadios[0]).toBeChecked();
    expect(noRadios[0]).not.toBeChecked();

    fireEvent.click(noRadios[0]); // Select No
    expect(noRadios[0]).toBeChecked();
    expect(yesRadios[0]).not.toBeChecked();
  });

  // Test 15: Whitespace-only description should fail validation
  it('should reject whitespace-only violation description', async () => {
    render(<MemoryRouter><ClaimsInsuranceHistory /></MemoryRouter>);

    const yesRadios = screen.getAllByRole('radio', { name: /yes/i });
    fireEvent.click(yesRadios[0]); // MVR violations Yes

    const textareas = screen.getAllByRole('textbox');
    fireEvent.change(textareas[0], { target: { value: '   ' } });

    const continueButton = screen.getByRole('button', { name: /continue|save & continue/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(screen.getByText('Please describe the violations')).toBeInTheDocument();
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
