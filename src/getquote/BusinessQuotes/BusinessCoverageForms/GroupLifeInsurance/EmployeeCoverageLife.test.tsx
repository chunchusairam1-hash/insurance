import React from 'react';
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import EmployeeCoverageLife from "./EmployeeCoverageLife";
import { MemoryRouter } from 'react-router-dom';

jest.mock("../../../../components/HeadersBar", () => ({
  __esModule: true,
  default: () => require('react').createElement("div", { "data-testid": "header-bar" }, "HeaderBar"),
}));

jest.mock("../../../../components/StepBar", () => ({
  __esModule: true,
  default: ({ active, progressLabel }: any) => require('react').createElement("div", { "data-testid": "step-bar" },
    require('react').createElement("div", null, progressLabel),
    require('react').createElement("div", null, `Active: ${active}`)
  ),
}));

jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

describe("EmployeeCoverageLife Component", () => {
  const mockOnBack = jest.fn();
  const mockOnContinue = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  describe("Rendering", () => {
    it("renders HeaderBar and StepBar", () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByTestId("header-bar")).toBeInTheDocument();
      expect(screen.getByTestId("step-bar")).toBeInTheDocument();
    });

    it("renders title", () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByText("Employee & Coverage Details")).toBeInTheDocument();
    });

    it("renders all form fields", () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByText("Number of Eligible Employees")).toBeInTheDocument();
      expect(screen.getByText("Number of Employees to be Insured")).toBeInTheDocument();
      expect(screen.getByText("Employee Location(s)")).toBeInTheDocument();
      expect(screen.getByText("Requested Effective Date")).toBeInTheDocument();
      expect(screen.getByText("Waiting Period for Eligibility")).toBeInTheDocument();
      expect(screen.getByText("Coverage Type Requested")).toBeInTheDocument();
    });

    it("renders Save & Continue button", () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByRole("button", { name: /Save & Continue/i })).toBeInTheDocument();
    });

    it("renders Back button", () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByRole("button", { name: /Back/i })).toBeInTheDocument();
    });
  });

  describe("Number of Eligible Employees Field", () => {
    it("updates eligible employees field", () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText("# of employees");
      fireEvent.change(input, { target: { value: "50" } });
      expect(input).toHaveValue("50");
    });

    it("strips non-numeric characters", () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText("# of employees");
      fireEvent.change(input, { target: { value: "50abc" } });
      expect(input).toHaveValue("50");
    });

    it("has numeric inputMode", () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText("# of employees");
      expect(input).toHaveAttribute("inputMode", "numeric");
    });

    it("shows error when empty on submit", async () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      fireEvent.click(screen.getByRole("button", { name: /Save & Continue/i }));
      await waitFor(() => {
        expect(screen.getByText("Number of eligible employees is required")).toBeInTheDocument();
      });
    });

    it("shows error when less than 1", async () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText("# of employees");
      fireEvent.change(input, { target: { value: "0" } });
      fireEvent.click(screen.getByRole("button", { name: /Save & Continue/i }));
      await waitFor(() => {
        expect(screen.getByText("Must be at least 1 employee")).toBeInTheDocument();
      });
    });
  });

  describe("Number to be Insured Field", () => {
    it("updates insured employees field", () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText("Enter number to be insured");
      fireEvent.change(input, { target: { value: "30" } });
      expect(input).toHaveValue("30");
    });

    it("shows error when empty on submit", async () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      fireEvent.click(screen.getByRole("button", { name: /Save & Continue/i }));
      await waitFor(() => {
        expect(screen.getByText("Number to be insured is required")).toBeInTheDocument();
      });
    });

    it("validates cannot exceed eligible employees", async () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const eligibleInput = screen.getByPlaceholderText("# of employees");
      const insuredInput = screen.getByPlaceholderText("Enter number to be insured");

      fireEvent.change(eligibleInput, { target: { value: "50" } });
      fireEvent.change(insuredInput, { target: { value: "60" } });
      fireEvent.click(screen.getByRole("button", { name: /Save & Continue/i }));

      await waitFor(() => {
        expect(screen.getByText("Cannot exceed eligible employees")).toBeInTheDocument();
      });
    });
  });

  describe("Employee Locations Field", () => {
    it("renders default locations", () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByText("AL")).toBeInTheDocument();
      expect(screen.getByText("NY")).toBeInTheDocument();
      expect(screen.getByText("LA")).toBeInTheDocument();
    });

    it("removes location when X button clicked", () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const initialButtons = screen.getAllByLabelText(/Remove/i);
      expect(initialButtons).toHaveLength(3); // AL, NY, LA

      fireEvent.click(initialButtons[0]);

      const finalButtons = screen.queryAllByLabelText(/Remove/i);
      expect(finalButtons).toHaveLength(2);
    });
  });

  describe("Effective Date Field", () => {
    it("formats date correctly", () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText("DD/MM/YYYY");
      fireEvent.change(input, { target: { value: "15122024" } });
      expect(input).toHaveValue("15/12/2024");
    });

    it("shows error when empty on submit", async () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      fireEvent.click(screen.getByRole("button", { name: /Save & Continue/i }));
      await waitFor(() => {
        expect(screen.getByText("Effective date is required")).toBeInTheDocument();
      });
    });
  });

  describe("Waiting Period Field", () => {
    it("updates waiting period selection", () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const selects = screen.getAllByRole("combobox");
      const waitingSelect = selects.find(s => s.getAttribute("name") === "waitingPeriod");
      if (waitingSelect) {
        fireEvent.change(waitingSelect, { target: { value: "30 days" } });
        expect(waitingSelect).toHaveValue("30 days");
      }
    });

    it("shows error when not selected on submit", async () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      fireEvent.click(screen.getByRole("button", { name: /Save & Continue/i }));
      await waitFor(() => {
        expect(screen.getByText("Waiting period is required")).toBeInTheDocument();
      });
    });
  });

  describe("Coverage Type Checkboxes", () => {
    it("renders coverage options", () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByText("Basic Life Insurance")).toBeInTheDocument();
    });

    it("toggles coverage selection", () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const checkbox = screen.getByRole("button", { name: /Basic Life Insurance/i });
      expect(checkbox).toHaveAttribute("aria-pressed", "false");
      fireEvent.click(checkbox);
      expect(checkbox).toHaveAttribute("aria-pressed", "true");
    });
  });

  describe("Form Validation", () => {
    it("submits form with valid data", async () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

      fireEvent.change(screen.getByPlaceholderText("# of employees"), { target: { value: "50" } });
      fireEvent.change(screen.getByPlaceholderText("Enter number to be insured"), { target: { value: "30" } });
      fireEvent.change(screen.getByPlaceholderText("DD/MM/YYYY"), { target: { value: "15122024" } });

      const selects = screen.getAllByRole("combobox");
      const waitingSelect = selects.find(s => s.getAttribute("name") === "waitingPeriod");
      if (waitingSelect) {
        fireEvent.change(waitingSelect, { target: { value: "30 days" } });
      }

      fireEvent.click(screen.getByRole("button", { name: /Basic Life Insurance/i }));

      fireEvent.click(screen.getByRole("button", { name: /Save & Continue/i }));

      await waitFor(() => {
        expect(mockOnContinue).toHaveBeenCalledWith(expect.objectContaining({
          numEligible: "50",
          numInsured: "30",
          effectiveDate: "15/12/2024",
          waitingPeriod: "30 days",
          coverages: ["Basic Life Insurance"],
        }));
      });
    });
  });

  describe("Navigation", () => {
    it("calls onBack when Back button clicked", () => {
      render(<MemoryRouter><EmployeeCoverageLife onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      fireEvent.click(screen.getByRole("button", { name: /Back/i }));
      expect(mockOnBack).toHaveBeenCalledTimes(1);
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));