import React from 'react';
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import GeneralLiabilityIntake from "./GeneralLiabilityIntake";
import { MemoryRouter } from 'react-router-dom';

// Mock child components
jest.mock("../../components/HeadersBar", () => ({
  __esModule: true,
  default: () => require('react').createElement('div', null, "HeaderBar")
}));

jest.mock("../../components/StatsSatisfaction", () => ({
  __esModule: true,
  default: () => require('react').createElement('div', null, "StatsSatisfaction")
}));

jest.mock("../../components/StepProgressBarLiability", () => ({
  GLStepProgressBar: ({ step }: { step: number }) => require('react').createElement('div', null, `Step: ${step}`),
}));

jest.mock("./RiskAssessmentHistory", () => ({
  __esModule: true,
  default: ({ onBack, onContinue }: any) => (
    require('react').createElement('div', null, [
      require('react').createElement('div', { key: 'title' }, "RiskAssessmentHistory"),
      require('react').createElement('button', { key: 'back', onClick: onBack }, "Back"),
      require('react').createElement('button', { key: 'continue', onClick: onContinue }, "Continue")
    ])
  )
}));

jest.mock("./CoverageRequirements", () => ({
  __esModule: true,
  default: ({ onBack, onContinue }: any) => (
    require('react').createElement('div', null, [
      require('react').createElement('div', { key: 'title' }, "CoverageRequirements"),
      require('react').createElement('button', { key: 'back', onClick: onBack }, "Back"),
      require('react').createElement('button', { key: 'continue', onClick: onContinue }, "Continue")
    ])
  )
}));

jest.mock("./ReviewSubmit", () => ({
  __esModule: true,
  default: ({ onBack, onEditBusiness }: any) => (
    require('react').createElement('div', null, [
      require('react').createElement('div', { key: 'title' }, "ReviewSubmit"),
      require('react').createElement('button', { key: 'back', onClick: onBack }, "Back"),
      require('react').createElement('button', { key: 'edit', onClick: onEditBusiness }, "Edit Business")
    ])
  )
}));

// Mock lucide-react icons
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}-icon`, ...props });
  }
}));

describe("GeneralLiabilityIntake", () => {
  // Rendering Tests
  it("renders the component with initial form", () => {
    render(<MemoryRouter><GeneralLiabilityIntake /></MemoryRouter>);
    expect(screen.getByText(/Who needs/i)).toBeInTheDocument();
    expect(screen.getByText(/General Liability Insurance/i)).toBeInTheDocument();
  });

  // Phone Formatting Tests
  it("formats phone number as user types", () => {
    render(<MemoryRouter><GeneralLiabilityIntake /></MemoryRouter>);
    const phoneInput = screen.getByPlaceholderText("(555) 123-6565");

    fireEvent.change(phoneInput, { target: { value: "5551234567" } });
    expect(phoneInput).toHaveValue("(555) 123-4567");
  });

  it("formats phone with partial input", () => {
    render(<MemoryRouter><GeneralLiabilityIntake /></MemoryRouter>);
    const phoneInput = screen.getByPlaceholderText("(555) 123-6565");

    fireEvent.change(phoneInput, { target: { value: "555" } });
    expect(phoneInput).toHaveValue("555");

    fireEvent.change(phoneInput, { target: { value: "555123" } });
    expect(phoneInput).toHaveValue("(555) 123");
  });

  // FEIN Formatting Tests
  it("formats FEIN as user types", () => {
    render(<MemoryRouter><GeneralLiabilityIntake /></MemoryRouter>);
    const feinInput = screen.getByPlaceholderText("XX-XXXXXXX");

    fireEvent.change(feinInput, { target: { value: "123456789" } });
    expect(feinInput).toHaveValue("12-3456789");
  });

  it("formats FEIN with partial input", () => {
    render(<MemoryRouter><GeneralLiabilityIntake /></MemoryRouter>);
    const feinInput = screen.getByPlaceholderText("XX-XXXXXXX");

    fireEvent.change(feinInput, { target: { value: "12" } });
    expect(feinInput).toHaveValue("12");

    fireEvent.change(feinInput, { target: { value: "123" } });
    expect(feinInput).toHaveValue("12-3");
  });

  // Validation Tests - Required Fields
  it("shows validation errors when form is submitted empty", () => {
    render(<MemoryRouter><GeneralLiabilityIntake /></MemoryRouter>);
    const submitBtn = screen.getByText(/Get Started/i);

    fireEvent.click(submitBtn);

    expect(screen.getByText("Business name is required")).toBeInTheDocument();
    expect(screen.getByText("Contact name is required")).toBeInTheDocument();
    expect(screen.getByText("Contact email is required")).toBeInTheDocument();
    expect(screen.getByText("Contact phone is required")).toBeInTheDocument();
  });

  it("shows error when phone has less than 10 digits", () => {
    render(<MemoryRouter><GeneralLiabilityIntake /></MemoryRouter>);
    const phoneInput = screen.getByPlaceholderText("(555) 123-6565");
    const submitBtn = screen.getByText(/Get Started/i);

    fireEvent.change(phoneInput, { target: { value: "555123" } });
    fireEvent.click(submitBtn);
    expect(screen.getByText("Phone number must be 10 digits")).toBeInTheDocument();
  });

  it("shows error when street address is empty", () => {
    render(<MemoryRouter><GeneralLiabilityIntake /></MemoryRouter>);
    const submitBtn = screen.getByText(/Get Started/i);

    fireEvent.click(submitBtn);
    expect(screen.getByText("Street address is required")).toBeInTheDocument();
  });

  it("shows error when city is empty", () => {
    render(<MemoryRouter><GeneralLiabilityIntake /></MemoryRouter>);
    const submitBtn = screen.getByText(/Get Started/i);

    fireEvent.click(submitBtn);
    expect(screen.getByText("City is required")).toBeInTheDocument();
  });

  it("shows error when state is not selected", () => {
    render(<MemoryRouter><GeneralLiabilityIntake /></MemoryRouter>);
    const submitBtn = screen.getByText(/Get Started/i);

    fireEvent.click(submitBtn);
    expect(screen.getByText("State selection is required")).toBeInTheDocument();
  });

  it("shows error when ZIP code is empty", () => {
    render(<MemoryRouter><GeneralLiabilityIntake /></MemoryRouter>);
    const submitBtn = screen.getByText(/Get Started/i);

    fireEvent.click(submitBtn);
    expect(screen.getByText("ZIP code is required")).toBeInTheDocument();
  });

  it("shows error when ZIP code format is invalid", () => {
    render(<MemoryRouter><GeneralLiabilityIntake /></MemoryRouter>);
    const input = screen.getByPlaceholderText("Zip Code");
    const submitBtn = screen.getByText(/Get Started/i);

    fireEvent.change(input, { target: { value: "123" } });
    fireEvent.click(submitBtn);
    expect(screen.getByText(/ZIP code must be 5 digits/i)).toBeInTheDocument();
  });

  it("shows error when business type is not selected", () => {
    render(<MemoryRouter><GeneralLiabilityIntake /></MemoryRouter>);
    const submitBtn = screen.getByText(/Get Started/i);

    fireEvent.click(submitBtn);
    expect(screen.getByText("Business type selection is required")).toBeInTheDocument();
  });

  it("shows error when years in operation is empty", () => {
    render(<MemoryRouter><GeneralLiabilityIntake /></MemoryRouter>);
    const submitBtn = screen.getByText(/Get Started/i);

    fireEvent.click(submitBtn);
    expect(screen.getByText("Years in operation is required")).toBeInTheDocument();
  });

  it("shows error when FEIN is empty", () => {
    render(<MemoryRouter><GeneralLiabilityIntake /></MemoryRouter>);
    const submitBtn = screen.getByText(/Get Started/i);

    fireEvent.click(submitBtn);
    expect(screen.getByText("FEIN is required")).toBeInTheDocument();
  });

  it("shows error when number of employees is not selected", () => {
    render(<MemoryRouter><GeneralLiabilityIntake /></MemoryRouter>);
    const submitBtn = screen.getByText(/Get Started/i);

    fireEvent.click(submitBtn);
    expect(screen.getByText("Number of employees selection is required")).toBeInTheDocument();
  });

  it("shows error when annual revenue is empty", () => {
    render(<MemoryRouter><GeneralLiabilityIntake /></MemoryRouter>);
    const submitBtn = screen.getByText(/Get Started/i);

    fireEvent.click(submitBtn);
    expect(screen.getByText("Annual gross revenue is required")).toBeInTheDocument();
  });

  it("shows error when primary activities is empty", () => {
    render(<MemoryRouter><GeneralLiabilityIntake /></MemoryRouter>);
    const submitBtn = screen.getByText(/Get Started/i);

    fireEvent.click(submitBtn);
    expect(screen.getByText("Primary business activities description is required")).toBeInTheDocument();
  });

  it("shows error when premises ownership is not selected", () => {
    render(<MemoryRouter><GeneralLiabilityIntake /></MemoryRouter>);
    const submitBtn = screen.getByText(/Get Started/i);

    fireEvent.click(submitBtn);
    expect(screen.getByText("Premises ownership status selection is required")).toBeInTheDocument();
  });

  // ZIP Code Format Tests
  it("accepts 5-digit ZIP code", () => {
    render(<MemoryRouter><GeneralLiabilityIntake /></MemoryRouter>);
    const input = screen.getByPlaceholderText("Zip Code");

    fireEvent.change(input, { target: { value: "12345" } });
    expect(input).toHaveValue("12345");
  });

  // ZIP Code Format Tests
  it("accepts ZIP+4 format", () => {
    render(<MemoryRouter><GeneralLiabilityIntake /></MemoryRouter>);
    const input = screen.getByPlaceholderText("Zip Code");

    fireEvent.change(input, { target: { value: "12345-6789" } });
    expect(input).toHaveValue("12345-6789");
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));