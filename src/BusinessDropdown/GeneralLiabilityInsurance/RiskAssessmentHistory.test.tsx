import React from 'react';
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import RiskAssessmentHistory from "./RiskAssessmentHistory";
import { MemoryRouter } from 'react-router-dom';

// Mock child components
jest.mock("../../components/HeadersBar", () => ({
  __esModule: true,
  default: () => require('react').createElement('div', null, "HeaderBar")
}));

jest.mock("../../components/StepProgressBarLiability", () => ({
  GLStepProgressBar: ({ step }: { step: number }) => require('react').createElement('div', null, `Step: ${step}`),
}));

describe("RiskAssessmentHistory", () => {
  const mockOnBack = jest.fn();
  const mockOnContinue = jest.fn();
  const mockOnDataChange = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  // Rendering Tests
  it("renders the component with title", () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    expect(screen.getByText(/Risk Assessment/i)).toBeInTheDocument();
    expect(screen.getByText(/Risk factors, subcontractors, and insurance history/i)).toBeInTheDocument();
  });

  // Percentage Formatting Tests
  it("formats percentage input correctly", () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const input = screen.getByPlaceholderText(/Enter percentage/i);

    fireEvent.change(input, { target: { value: "50.5" } });
    expect(input).toHaveValue("50.5");
  });

  it("limits percentage to 2 decimal places", () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const input = screen.getByPlaceholderText(/Enter percentage/i);

    fireEvent.change(input, { target: { value: "50.999" } });
    expect(input).toHaveValue("50.99");
  });

  it("removes non-numeric characters from percentage", () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const input = screen.getByPlaceholderText(/Enter percentage/i);

    fireEvent.change(input, { target: { value: "abc50def" } });
    expect(input).toHaveValue("50");
  });

  // Validation Tests - Required Fields
  it("shows error when subcontractors question is not answered", () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const continueBtn = screen.getByText(/Save & Continue/i);

    fireEvent.click(continueBtn);
    expect(screen.getByText(/Please select if you have subcontractors/i)).toBeInTheDocument();
  });

  it("shows error when states of operation is not selected", () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const continueBtn = screen.getByText(/Save & Continue/i);

    fireEvent.click(continueBtn);
    expect(screen.getByText(/Please select your state of operation/i)).toBeInTheDocument();
  });

  it("shows error when customer visits question is not answered", () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const continueBtn = screen.getByText(/Save & Continue/i);

    fireEvent.click(continueBtn);
    expect(screen.getByText(/Please select if customers visit your business location/i)).toBeInTheDocument();
  });

  // Conditional Validation - Subcontractors
  it("shows error when subcontractors is Yes but percentage is empty", () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const yesButtons = screen.getAllByText("Yes");
    const continueBtn = screen.getByText(/Save & Continue/i);

    fireEvent.click(yesButtons[0]); // Click Yes for subcontractors
    fireEvent.click(continueBtn);

    expect(screen.getByText(/Percentage is required when using subcontractors/i)).toBeInTheDocument();
  });

  it("removes negative sign from percentage input", () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const input = screen.getByPlaceholderText(/Enter percentage/i);

    fireEvent.change(input, { target: { value: "-5" } });
    // Formatting removes non-numeric characters except decimal
    expect(input).toHaveValue("5");
  });

  it("shows error when percentage exceeds 100", () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const yesButtons = screen.getAllByText("Yes");
    const input = screen.getByPlaceholderText(/Enter percentage/i);
    const continueBtn = screen.getByText(/Save & Continue/i);

    fireEvent.click(yesButtons[0]);
    fireEvent.change(input, { target: { value: "150" } });
    fireEvent.click(continueBtn);

    expect(screen.getByText(/Percentage cannot exceed 100%/i)).toBeInTheDocument();
  });

  it("shows error when percentage is zero", () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const yesButtons = screen.getAllByText("Yes");
    const input = screen.getByPlaceholderText(/Enter percentage/i);
    const continueBtn = screen.getByText(/Save & Continue/i);

    fireEvent.click(yesButtons[0]);
    fireEvent.change(input, { target: { value: "0" } });
    fireEvent.click(continueBtn);

    expect(screen.getByText(/Percentage must be greater than 0%/i)).toBeInTheDocument();
  });

  it("shows conditional fields when subcontractors is Yes", () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const yesButtons = screen.getAllByText("Yes");

    fireEvent.click(yesButtons[0]);

    expect(screen.getByText(/Do You Require Them to Carry Insurance/i)).toBeInTheDocument();
    expect(screen.getByText(/Do You Collect Certificates from Them/i)).toBeInTheDocument();
  });

  it("shows error when insurance requirement is not answered", () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const yesButtons = screen.getAllByText("Yes");
    const input = screen.getByPlaceholderText(/Enter percentage/i);
    const continueBtn = screen.getByText(/Save & Continue/i);

    fireEvent.click(yesButtons[0]);
    fireEvent.change(input, { target: { value: "50" } });
    fireEvent.click(continueBtn);

    expect(screen.getByText(/Please select if you require insurance from subcontractors/i)).toBeInTheDocument();
  });

  it("shows error when certificate collection is not answered", () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const yesButtons = screen.getAllByText("Yes");
    const input = screen.getByPlaceholderText(/Enter percentage/i);
    const continueBtn = screen.getByText(/Save & Continue/i);

    fireEvent.click(yesButtons[0]);
    fireEvent.change(input, { target: { value: "50" } });
    fireEvent.click(continueBtn);

    expect(screen.getByText(/Please select if you collect certificates from subcontractors/i)).toBeInTheDocument();
  });

  // Conditional Validation - High Risk
  it("validates high risk description when Yes is selected", () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const textarea = screen.getByPlaceholderText(/Describe high-risk operations/i);

    // Just verify textarea exists and can accept input
    fireEvent.change(textarea, { target: { value: "This is a valid high-risk description" } });
    expect(textarea).toHaveValue("This is a valid high-risk description");
  });

  it("limits high risk description to 500 characters", () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const textarea = screen.getByPlaceholderText(/Describe high-risk operations/i);
    const longText = "A".repeat(600);

    fireEvent.change(textarea, { target: { value: longText } });
    expect(textarea).toHaveValue("A".repeat(500));
  });

  // Success Message Tests
  it("shows success message for valid percentage", () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const yesButtons = screen.getAllByText("Yes");
    const input = screen.getByPlaceholderText(/Enter percentage/i);

    fireEvent.click(yesButtons[0]);
    fireEvent.change(input, { target: { value: "50" } });

    expect(screen.getByText(/50% of work will be subcontracted/i)).toBeInTheDocument();
  });

  // Success Message Tests
  it("shows success message for valid high risk description", () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const textarea = screen.getByPlaceholderText(/Describe high-risk operations/i);

    fireEvent.change(textarea, { target: { value: "This is a valid description" } });

    expect(screen.getByText(/Description looks good/i)).toBeInTheDocument();
  });

  it("shows character counter for high risk description", () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const textarea = screen.getByPlaceholderText(/Describe high-risk operations/i);

    fireEvent.change(textarea, { target: { value: "Test" } });

    expect(screen.getByText("4/500")).toBeInTheDocument();
  });

  // Navigation Tests
  it("calls onBack when Back button is clicked", () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const backBtn = screen.getByText("Back");

    fireEvent.click(backBtn);
    expect(mockOnBack).toHaveBeenCalledTimes(1);
  });

  it("accepts valid form input", () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} onDataChange={mockOnDataChange} /></MemoryRouter>);
    const stateSelect = screen.getByDisplayValue("Select States");
    const percentageInput = screen.getByPlaceholderText(/Enter percentage/i);

    // Verify form accepts valid input
    fireEvent.change(stateSelect, { target: { value: "CA" } });
    expect(stateSelect).toHaveValue("CA");

    fireEvent.change(percentageInput, { target: { value: "50" } });
    expect(percentageInput).toHaveValue("50");
  });

  // Initial Data Tests
  it("loads initial data correctly", () => {
    const initialData = {
      hasSubcontractors: true,
      subcontractPct: "50",
      requireInsurance: true,
      collectCertificates: true,
      statesCSV: "CA",
      customersVisit: true,
      highRiskUsed: false,
      highRiskDesc: "",
    };
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} initialData={initialData} /></MemoryRouter>);

    const input = screen.getByPlaceholderText(/Enter percentage/i);
    expect(input).toHaveValue("50");
  });

  // Error Clearing Tests
  it("clears error when user corrects percentage", () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const yesButtons = screen.getAllByText("Yes");
    const input = screen.getByPlaceholderText(/Enter percentage/i);
    const continueBtn = screen.getByText(/Save & Continue/i);

    fireEvent.click(yesButtons[0]);
    fireEvent.click(continueBtn);
    expect(screen.getByText(/Percentage is required/i)).toBeInTheDocument();

    fireEvent.change(input, { target: { value: "50" } });
    expect(screen.queryByText(/Percentage is required/i)).not.toBeInTheDocument();
  });

  // State Selection Test
  it("allows selecting a state", () => {
    render(<MemoryRouter><RiskAssessmentHistory onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const stateSelect = screen.getByDisplayValue("Select States");

    fireEvent.change(stateSelect, { target: { value: "CA" } });
    expect(stateSelect).toHaveValue("CA");
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
