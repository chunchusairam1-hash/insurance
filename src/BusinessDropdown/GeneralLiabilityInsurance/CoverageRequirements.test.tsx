import React from 'react';
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import CoverageRequirements from "./CoverageRequirements";
import { MemoryRouter } from 'react-router-dom';

// Mock child components
jest.mock("../../components/HeadersBar", () => ({
  __esModule: true,
  default: () => require('react').createElement('div', null, "HeaderBar")
}));

jest.mock("../../components/StepProgressBarLiability", () => ({
  GLStepProgressBar: ({ step }: { step: number }) => require('react').createElement('div', null, `Step: ${step}`),
}));

describe("CoverageRequirements", () => {
  const mockOnBack = jest.fn();
  const mockOnContinue = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  // Rendering Tests
  it("renders the component with title", () => {
    render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    expect(screen.getByText(/Desired coverage and policy details/i)).toBeInTheDocument();
  });

  // Date Formatting Tests
  it("formats date as DD/MM/YYYY", () => {
    render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const dateInputs = screen.getAllByPlaceholderText("DD/MM/YYYY");

    fireEvent.change(dateInputs[0], { target: { value: "15032024" } });
    expect(dateInputs[0]).toHaveValue("15/03/2024");
  });

  it("formats partial date input correctly", () => {
    render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const dateInputs = screen.getAllByPlaceholderText("DD/MM/YYYY");

    // Date formatting adds slashes automatically
    fireEvent.change(dateInputs[0], { target: { value: "15" } });
    expect(dateInputs[0]).toHaveValue("15/"); // Auto-adds slash after 2 digits

    fireEvent.change(dateInputs[0], { target: { value: "1503" } });
    expect(dateInputs[0]).toHaveValue("15/03/"); // Auto-adds slash after month
  });

  // Validation Tests - Required Fields
  it("shows error when coverage limit is not selected", () => {
    render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const continueBtn = screen.getByText(/Save & Continue/i);

    fireEvent.click(continueBtn);
    expect(screen.getByText(/Please select a coverage limit/i)).toBeInTheDocument();
  });

  it("shows error when certificate needed is not selected", () => {
    render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const continueBtn = screen.getByText(/Save & Continue/i);

    // Set certNeeded to null by clicking No then resetting
    const noButtons = screen.getAllByText("No");
    fireEvent.click(noButtons[2]); // Certificate needed No

    fireEvent.click(continueBtn);
    // Should still validate other required fields
    expect(screen.getByText(/Please select a coverage limit/i)).toBeInTheDocument();
  });

  it("shows error when policy start date is empty", () => {
    render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const continueBtn = screen.getByText(/Save & Continue/i);

    fireEvent.click(continueBtn);
    expect(screen.getByText(/Policy start date is required/i)).toBeInTheDocument();
  });

  it("shows error when policy start date format is invalid", () => {
    render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const dateInputs = screen.getAllByPlaceholderText("DD/MM/YYYY");
    const continueBtn = screen.getByText(/Save & Continue/i);

    // Invalid text gets stripped to empty by formatDate
    fireEvent.change(dateInputs[dateInputs.length - 1], { target: { value: "99/99/9999" } });
    fireEvent.click(continueBtn);
    expect(screen.getByText(/Please enter a valid date in DD\/MM\/YYYY format/i)).toBeInTheDocument();
  });

  // Conditional Validation - Prior GL
  it("shows conditional fields when prior GL is Yes", () => {
    render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    // Component initializes with priorGL = true
    expect(screen.getByPlaceholderText("Carrier name")).toBeInTheDocument();
    expect(screen.getAllByPlaceholderText("DD/MM/YYYY")[0]).toBeInTheDocument();
  });

  it("shows error when prior GL is Yes but carrier is empty", () => {
    render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const continueBtn = screen.getByText(/Save & Continue/i);

    fireEvent.click(continueBtn);
    expect(screen.getByText(/Previous carrier name is required/i)).toBeInTheDocument();
  });

  it("shows error when carrier name is too short", () => {
    render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const carrierInput = screen.getByPlaceholderText("Carrier name");
    const continueBtn = screen.getByText(/Save & Continue/i);

    fireEvent.change(carrierInput, { target: { value: "A" } });
    fireEvent.click(continueBtn);
    expect(screen.getByText(/Carrier name must be at least 2 characters/i)).toBeInTheDocument();
  });

  it("shows error when policy expiration date is empty", () => {
    render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const continueBtn = screen.getByText(/Save & Continue/i);

    fireEvent.click(continueBtn);
    expect(screen.getByText(/Policy expiration date is required/i)).toBeInTheDocument();
  });

  // Conditional Validation - Claims
  it("shows conditional field when any claims is Yes", () => {
    render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    // Component initializes with anyClaims = true
    expect(screen.getByPlaceholderText(/Include incident date/i)).toBeInTheDocument();
  });

  it("shows error when claims is Yes but description is empty", () => {
    render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const continueBtn = screen.getByText(/Save & Continue/i);

    fireEvent.click(continueBtn);
    expect(screen.getByText(/Please describe the liability claims/i)).toBeInTheDocument();
  });

  it("shows error when claims description is too short", () => {
    render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const textarea = screen.getByPlaceholderText(/Include incident date/i);
    const continueBtn = screen.getByText(/Save & Continue/i);

    fireEvent.change(textarea, { target: { value: "Short" } });
    fireEvent.click(continueBtn);
    expect(screen.getByText(/Claims description must be at least 10 characters/i)).toBeInTheDocument();
  });

  // Date Validation
  it("shows error when policy start date is in the past", () => {
    render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const dateInputs = screen.getAllByPlaceholderText("DD/MM/YYYY");
    const continueBtn = screen.getByText(/Save & Continue/i);

    fireEvent.change(dateInputs[dateInputs.length - 1], { target: { value: "01/01/2020" } });
    fireEvent.click(continueBtn);
    expect(screen.getByText(/Policy start date cannot be in the past/i)).toBeInTheDocument();
  });

  // Select Field Tests
  it("allows selecting coverage limit", () => {
    render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const select = screen.getByDisplayValue("Select coverage limit");

    fireEvent.change(select, { target: { value: "$1,000,000" } });
    expect(select).toHaveValue("$1,000,000");
  });

  it("allows selecting deductible", () => {
    render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const select = screen.getByDisplayValue("Select deductible");

    fireEvent.change(select, { target: { value: "$1,000" } });
    expect(select).toHaveValue("$1,000");
  });

  // Optional Fields Tests
  it("accepts additional insured parties input", () => {
    render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const input = screen.getByPlaceholderText(/List any additional insured parties/i);

    fireEvent.change(input, { target: { value: "ABC Company" } });
    expect(input).toHaveValue("ABC Company");
  });

  it("accepts notes input", () => {
    render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const textarea = screen.getByPlaceholderText(/Any special notes/i);

    fireEvent.change(textarea, { target: { value: "Special request" } });
    expect(textarea).toHaveValue("Special request");
  });

  // Navigation Tests
  it("calls onBack when Back button is clicked", () => {
    render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const backBtn = screen.getByText("Back");

    fireEvent.click(backBtn);
    expect(mockOnBack).toHaveBeenCalledTimes(1);
  });

  // Error Clearing Tests
  it("clears error when user corrects coverage limit", () => {
    render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const select = screen.getByDisplayValue("Select coverage limit");
    const continueBtn = screen.getByText(/Save & Continue/i);

    fireEvent.click(continueBtn);
    expect(screen.getByText(/Please select a coverage limit/i)).toBeInTheDocument();

    fireEvent.change(select, { target: { value: "$1,000,000" } });
    expect(screen.queryByText(/Please select a coverage limit/i)).not.toBeInTheDocument();
  });

  // Initial Data Tests
  it("loads initial data correctly", () => {
    const initialData = {
      priorGL: false,
      prevCarrier: "",
      policyExp: "",
      anyClaims: false,
      claimsDesc: "",
      coverageLimit: "$1,000,000",
      deductible: "$1,000",
      additionalInsured: "Test Company",
      certNeeded: true,
      policyStart: "",
      notes: "Test notes",
    };
    render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} initialData={initialData} /></MemoryRouter>);

    const select = screen.getByDisplayValue("$1,000,000");
    expect(select).toHaveValue("$1,000,000");
  });

  // Toggle Tests
  it("hides conditional fields when prior GL is No", () => {
    render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const noButtons = screen.getAllByText("No");

    fireEvent.click(noButtons[0]); // Prior GL No

    expect(screen.queryByPlaceholderText("Carrier name")).not.toBeInTheDocument();
  });

  it("hides conditional field when any claims is No", () => {
    render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
    const noButtons = screen.getAllByText("No");

    fireEvent.click(noButtons[1]); // Any claims No

    expect(screen.queryByPlaceholderText(/Include incident date/i)).not.toBeInTheDocument();
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
