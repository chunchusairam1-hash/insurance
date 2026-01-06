import React from 'react';
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import EmployeeCoverage from "./EmployeeCoverage";
import { MemoryRouter } from 'react-router-dom';

jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}-icon`, ...props });
  }
}));

describe("EmployeeCoverage Component", () => {
  const mockOnBack = jest.fn();
  const mockOnContinue = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  // ========== Initial Rendering ==========
  describe("Initial Rendering", () => {
    it("should render the component with title and subtitle", () => {
      render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByText("Employee & Coverage Details")).toBeInTheDocument();
      expect(screen.getByText("Employee details and coverage requirements")).toBeInTheDocument();
    });

    it("should render all form fields with correct labels", () => {
      render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByText("Number of Employees *")).toBeInTheDocument();
      expect(screen.getByText("Number of Employees to be Insured *")).toBeInTheDocument();
      expect(screen.getByText("Type of Coverage Requested *")).toBeInTheDocument();
      expect(screen.getByText("Desired Coverage Start Date *")).toBeInTheDocument();
      expect(screen.getByText("Current Insurance Carrier")).toBeInTheDocument();
      expect(screen.getByText("Current Plan Type *")).toBeInTheDocument();
    });

    it("should render all 11 coverage options", () => {
      render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByText("Medical")).toBeInTheDocument();
      expect(screen.getByText("Dental")).toBeInTheDocument();
      expect(screen.getByText("Vision")).toBeInTheDocument();
      expect(screen.getByText("Life")).toBeInTheDocument();
      expect(screen.getByText("Short-Term Disability")).toBeInTheDocument();
      expect(screen.getByText("Long-Term Disability")).toBeInTheDocument();
      expect(screen.getByText("Critical Illness")).toBeInTheDocument();
      expect(screen.getByText("Hospital Indemnity")).toBeInTheDocument();
      expect(screen.getByText("Cancer Insurance")).toBeInTheDocument();
      expect(screen.getByText("Accident Insurance")).toBeInTheDocument();
      expect(screen.getByText("Other")).toBeInTheDocument();
    });

    it("should render Save & Continue and Back buttons", () => {
      render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByRole("button", { name: /Save & Continue/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Back/i })).toBeInTheDocument();
    });

    it("should mark required fields with asterisk", () => {
      render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByText("Number of Employees *")).toBeInTheDocument();
      expect(screen.getByText("Number of Employees to be Insured *")).toBeInTheDocument();
      expect(screen.getByText("Type of Coverage Requested *")).toBeInTheDocument();
      expect(screen.getByText("Desired Coverage Start Date *")).toBeInTheDocument();
      expect(screen.getByText("Current Plan Type *")).toBeInTheDocument();
    });
  });

  // ========== Form Input Handling ==========
  describe("Form Input Handling", () => {
    it("should update numEmployees field on input", () => {
      render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText("# of employees");
      fireEvent.change(input, { target: { value: "50" } });
      expect(input).toHaveValue(50);
    });

    it("should update numInsured field on input", () => {
      render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText("Enter number to be insured");
      fireEvent.change(input, { target: { value: "40" } });
      expect(input).toHaveValue(40);
    });

    it("should update startDate field on input", () => {
      render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText("DD/MM/YYYY");
      fireEvent.change(input, { target: { value: "01/01/2024" } });
      expect(input).toHaveValue("01/01/2024");
    });

    it("should update currentCarrier field on input", () => {
      render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText("Enter current carrier name");
      fireEvent.change(input, { target: { value: "Blue Cross" } });
      expect(input).toHaveValue("Blue Cross");
    });

    it("should update planType field on selection", () => {
      render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const select = screen.getByRole("combobox");
      fireEvent.change(select, { target: { value: "PPO" } });
      expect(select).toHaveValue("PPO");
    });
  });

  // ========== Coverage Selection ==========
  describe("Coverage Selection", () => {
    it("should toggle coverage option when clicked", () => {
      render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const medicalBtn = screen.getByRole("button", { name: /Medical/i });
      expect(medicalBtn).toHaveAttribute("aria-pressed", "false");
      fireEvent.click(medicalBtn);
      expect(medicalBtn).toHaveAttribute("aria-pressed", "true");
    });

    it("should allow multiple coverage selections", () => {
      render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const medicalBtn = screen.getByRole("button", { name: /Medical/i });
      const dentalBtn = screen.getByRole("button", { name: /Dental/i });
      fireEvent.click(medicalBtn);
      fireEvent.click(dentalBtn);
      expect(medicalBtn).toHaveAttribute("aria-pressed", "true");
      expect(dentalBtn).toHaveAttribute("aria-pressed", "true");
    });

    it("should deselect coverage when clicked again", () => {
      render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const medicalBtn = screen.getByRole("button", { name: /Medical/i });
      fireEvent.click(medicalBtn);
      expect(medicalBtn).toHaveAttribute("aria-pressed", "true");
      fireEvent.click(medicalBtn);
      expect(medicalBtn).toHaveAttribute("aria-pressed", "false");
    });
  });

  // ========== Form Validation ==========
  describe("Form Validation", () => {
    it("should show error when numEmployees is empty", async () => {
      render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const submitBtn = screen.getByRole("button", { name: /Save & Continue/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(screen.getByText("Number of employees is required")).toBeInTheDocument();
      });
    });

    it("should show error when numEmployees is invalid", async () => {
      render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText("# of employees");
      fireEvent.change(input, { target: { value: "-5" } });
      const submitBtn = screen.getByRole("button", { name: /Save & Continue/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(screen.getByText("Please enter a valid number greater than 0")).toBeInTheDocument();
      });
    });

    it("should show error when numInsured is empty", async () => {
      render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const numEmployeesInput = screen.getByPlaceholderText("# of employees");
      fireEvent.change(numEmployeesInput, { target: { value: "50" } });
      const submitBtn = screen.getByRole("button", { name: /Save & Continue/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(screen.getByText("Number of employees to be insured is required")).toBeInTheDocument();
      });
    });

    it("should show error when numInsured exceeds numEmployees", async () => {
      render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const numEmployeesInput = screen.getByPlaceholderText("# of employees");
      const numInsuredInput = screen.getByPlaceholderText("Enter number to be insured");
      fireEvent.change(numEmployeesInput, { target: { value: "50" } });
      fireEvent.change(numInsuredInput, { target: { value: "60" } });
      const submitBtn = screen.getByRole("button", { name: /Save & Continue/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(screen.getByText("Cannot exceed total number of employees")).toBeInTheDocument();
      });
    });

    it("should show error when no coverage is selected", async () => {
      render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const numEmployeesInput = screen.getByPlaceholderText("# of employees");
      const numInsuredInput = screen.getByPlaceholderText("Enter number to be insured");
      fireEvent.change(numEmployeesInput, { target: { value: "50" } });
      fireEvent.change(numInsuredInput, { target: { value: "40" } });
      const submitBtn = screen.getByRole("button", { name: /Save & Continue/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(screen.getByText("Please select at least one coverage type")).toBeInTheDocument();
      });
    });

    it("should show error when startDate is empty", async () => {
      render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const numEmployeesInput = screen.getByPlaceholderText("# of employees");
      const numInsuredInput = screen.getByPlaceholderText("Enter number to be insured");
      fireEvent.change(numEmployeesInput, { target: { value: "50" } });
      fireEvent.change(numInsuredInput, { target: { value: "40" } });
      const medicalBtn = screen.getByRole("button", { name: /Medical/i });
      fireEvent.click(medicalBtn);
      const submitBtn = screen.getByRole("button", { name: /Save & Continue/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(screen.getByText("Coverage start date is required")).toBeInTheDocument();
      });
    });

    it("should show error when startDate format is invalid", async () => {
      render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const startDateInput = screen.getByPlaceholderText("DD/MM/YYYY");
      fireEvent.change(startDateInput, { target: { value: "2024-01-01" } });
      const submitBtn = screen.getByRole("button", { name: /Save & Continue/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(screen.getByText("Please enter date in DD/MM/YYYY format")).toBeInTheDocument();
      });
    });

    it("should show error when planType is not selected", async () => {
      render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const numEmployeesInput = screen.getByPlaceholderText("# of employees");
      const numInsuredInput = screen.getByPlaceholderText("Enter number to be insured");
      const startDateInput = screen.getByPlaceholderText("DD/MM/YYYY");
      fireEvent.change(numEmployeesInput, { target: { value: "50" } });
      fireEvent.change(numInsuredInput, { target: { value: "40" } });
      fireEvent.change(startDateInput, { target: { value: "01/01/2024" } });
      const medicalBtn = screen.getByRole("button", { name: /Medical/i });
      fireEvent.click(medicalBtn);
      const submitBtn = screen.getByRole("button", { name: /Save & Continue/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(screen.getByText("Please select a plan type")).toBeInTheDocument();
      });
    });

    it("should clear error when field is corrected", async () => {
      render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const submitBtn = screen.getByRole("button", { name: /Save & Continue/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(screen.getByText("Number of employees is required")).toBeInTheDocument();
      });
      const input = screen.getByPlaceholderText("# of employees");
      fireEvent.change(input, { target: { value: "50" } });
      await waitFor(() => {
        expect(screen.queryByText("Number of employees is required")).not.toBeInTheDocument();
      });
    });
  });

  // ========== Form Submission ==========
  describe("Form Submission", () => {
    it("should call onContinue with form data when validation passes", async () => {
      render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const numEmployeesInput = screen.getByPlaceholderText("# of employees");
      const numInsuredInput = screen.getByPlaceholderText("Enter number to be insured");
      const startDateInput = screen.getByPlaceholderText("DD/MM/YYYY");
      const carrierInput = screen.getByPlaceholderText("Enter current carrier name");
      const planTypeSelect = screen.getByRole("combobox");

      fireEvent.change(numEmployeesInput, { target: { value: "50" } });
      fireEvent.change(numInsuredInput, { target: { value: "40" } });
      fireEvent.change(startDateInput, { target: { value: "01/01/2024" } });
      fireEvent.change(carrierInput, { target: { value: "Blue Cross" } });
      fireEvent.change(planTypeSelect, { target: { value: "PPO" } });

      const medicalBtn = screen.getByRole("button", { name: /Medical/i });
      fireEvent.click(medicalBtn);

      const submitBtn = screen.getByRole("button", { name: /Save & Continue/i });
      fireEvent.click(submitBtn);

      await waitFor(() => {
        expect(mockOnContinue).toHaveBeenCalledWith({
          numEmployees: "50",
          numInsured: "40",
          coverages: ["Medical"],
          startDate: "01/01/2024",
          currentCarrier: "Blue Cross",
          planType: "PPO",
        });
      });
    });

    it("should not call onContinue when validation fails", async () => {
      render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const submitBtn = screen.getByRole("button", { name: /Save & Continue/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(mockOnContinue).not.toHaveBeenCalled();
      });
    });

    it("should submit with multiple coverages selected", async () => {
      render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const numEmployeesInput = screen.getByPlaceholderText("# of employees");
      const numInsuredInput = screen.getByPlaceholderText("Enter number to be insured");
      const startDateInput = screen.getByPlaceholderText("DD/MM/YYYY");
      const planTypeSelect = screen.getByRole("combobox");

      fireEvent.change(numEmployeesInput, { target: { value: "100" } });
      fireEvent.change(numInsuredInput, { target: { value: "80" } });
      fireEvent.change(startDateInput, { target: { value: "15/06/2024" } });
      fireEvent.change(planTypeSelect, { target: { value: "HMO" } });

      const medicalBtn = screen.getByRole("button", { name: /Medical/i });
      const dentalBtn = screen.getByRole("button", { name: /Dental/i });
      const visionBtn = screen.getByRole("button", { name: /Vision/i });
      fireEvent.click(medicalBtn);
      fireEvent.click(dentalBtn);
      fireEvent.click(visionBtn);

      const submitBtn = screen.getByRole("button", { name: /Save & Continue/i });
      fireEvent.click(submitBtn);

      await waitFor(() => {
        expect(mockOnContinue).toHaveBeenCalledWith(
          expect.objectContaining({
            coverages: expect.arrayContaining(["Medical", "Dental", "Vision"]),
          })
        );
      });
    });
  });

  // ========== Navigation ==========
  describe("Navigation", () => {
    it("should call onBack when Back button is clicked", () => {
      render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const backBtn = screen.getByRole("button", { name: /Back/i });
      fireEvent.click(backBtn);
      expect(mockOnBack).toHaveBeenCalledTimes(1);
    });

    it("should not crash when onBack is undefined", () => {
      render(<MemoryRouter><EmployeeCoverage onContinue={mockOnContinue} /></MemoryRouter>);
      const backBtn = screen.getByRole("button", { name: /Back/i });
      expect(() => fireEvent.click(backBtn)).not.toThrow();
    });

    it("should not crash when onContinue is undefined", async () => {
      render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} /></MemoryRouter>);
      const numEmployeesInput = screen.getByPlaceholderText("# of employees");
      const numInsuredInput = screen.getByPlaceholderText("Enter number to be insured");
      const startDateInput = screen.getByPlaceholderText("DD/MM/YYYY");
      const planTypeSelect = screen.getByRole("combobox");

      fireEvent.change(numEmployeesInput, { target: { value: "50" } });
      fireEvent.change(numInsuredInput, { target: { value: "40" } });
      fireEvent.change(startDateInput, { target: { value: "01/01/2024" } });
      fireEvent.change(planTypeSelect, { target: { value: "PPO" } });

      const medicalBtn = screen.getByRole("button", { name: /Medical/i });
      fireEvent.click(medicalBtn);

      const submitBtn = screen.getByRole("button", { name: /Save & Continue/i });
      expect(() => fireEvent.click(submitBtn)).not.toThrow();
    });
  });

  // ========== Edge Cases ==========
  describe("Edge Cases", () => {
    it("should handle zero value for numEmployees", async () => {
      render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText("# of employees");
      fireEvent.change(input, { target: { value: "0" } });
      const submitBtn = screen.getByRole("button", { name: /Save & Continue/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(screen.getByText("Please enter a valid number greater than 0")).toBeInTheDocument();
      });
    });

    it("should handle equal numEmployees and numInsured", async () => {
      render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const numEmployeesInput = screen.getByPlaceholderText("# of employees");
      const numInsuredInput = screen.getByPlaceholderText("Enter number to be insured");
      const startDateInput = screen.getByPlaceholderText("DD/MM/YYYY");
      const planTypeSelect = screen.getByRole("combobox");

      fireEvent.change(numEmployeesInput, { target: { value: "50" } });
      fireEvent.change(numInsuredInput, { target: { value: "50" } });
      fireEvent.change(startDateInput, { target: { value: "01/01/2024" } });
      fireEvent.change(planTypeSelect, { target: { value: "PPO" } });

      const medicalBtn = screen.getByRole("button", { name: /Medical/i });
      fireEvent.click(medicalBtn);

      const submitBtn = screen.getByRole("button", { name: /Save & Continue/i });
      fireEvent.click(submitBtn);

      await waitFor(() => {
        expect(mockOnContinue).toHaveBeenCalled();
      });
    });

    it("should handle empty currentCarrier (optional field)", async () => {
      render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const numEmployeesInput = screen.getByPlaceholderText("# of employees");
      const numInsuredInput = screen.getByPlaceholderText("Enter number to be insured");
      const startDateInput = screen.getByPlaceholderText("DD/MM/YYYY");
      const planTypeSelect = screen.getByRole("combobox");

      fireEvent.change(numEmployeesInput, { target: { value: "50" } });
      fireEvent.change(numInsuredInput, { target: { value: "40" } });
      fireEvent.change(startDateInput, { target: { value: "01/01/2024" } });
      fireEvent.change(planTypeSelect, { target: { value: "PPO" } });

      const medicalBtn = screen.getByRole("button", { name: /Medical/i });
      fireEvent.click(medicalBtn);

      const submitBtn = screen.getByRole("button", { name: /Save & Continue/i });
      fireEvent.click(submitBtn);

      await waitFor(() => {
        expect(mockOnContinue).toHaveBeenCalledWith(
          expect.objectContaining({
            currentCarrier: "",
          })
        );
      });
    });
  });

  // ========== Accessibility ==========
  describe("Accessibility", () => {
    it("should have proper aria-pressed attributes on coverage buttons", () => {
      render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const medicalBtn = screen.getByRole("button", { name: /Medical/i });
      expect(medicalBtn).toHaveAttribute("aria-pressed");
    });

    it("should render plan type select as combobox", () => {
      render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const select = screen.getByRole("combobox");
      expect(select).toBeInTheDocument();
    });

    it("should have all plan type options available", () => {
      render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const select = screen.getByRole("combobox");
      expect(select).toBeInTheDocument();
      const options = ["HMO", "PPO", "EPO", "POS", "HDHP/HSA", "HRA", "Self-Funded"];
      options.forEach(option => {
        expect(screen.getByRole("option", { name: option })).toBeInTheDocument();
      });
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
