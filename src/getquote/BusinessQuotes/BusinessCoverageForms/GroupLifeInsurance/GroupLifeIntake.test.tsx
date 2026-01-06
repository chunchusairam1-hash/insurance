import React from 'react';
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import GroupLifeIntake from "./GroupLifeIntake";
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

jest.mock("./EmployeeCoverageLife", () => ({
  __esModule: true,
  default: ({ onBack, onContinue }: any) => require('react').createElement("div", { "data-testid": "employee-coverage-life" },
    require('react').createElement("button", { onClick: onBack }, "Back"),
    require('react').createElement("button", { onClick: () => onContinue({}) }, "Continue")
  ),
}));

jest.mock("./CurrentBenefitsCoverage", () => ({
  __esModule: true,
  default: ({ onBack, onContinue }: any) => require('react').createElement("div", { "data-testid": "current-benefits-coverage" },
    require('react').createElement("button", { onClick: onBack }, "Back"),
    require('react').createElement("button", { onClick: () => onContinue({}) }, "Continue")
  ),
}));

describe("GroupLifeIntake Component", () => {
  const mockOnBack = jest.fn();
  const mockOnNext = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  describe("Rendering", () => {
    it("renders HeaderBar and StepBar", () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      expect(screen.getByTestId("header-bar")).toBeInTheDocument();
      expect(screen.getByTestId("step-bar")).toBeInTheDocument();
    });

    it("renders title", () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      expect(screen.getByText("Group Life Insurance")).toBeInTheDocument();
    });

    it("renders Get Started button", () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      expect(screen.getByRole("button", { name: /Get Started/i })).toBeInTheDocument();
    });

    it("renders Back button", () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      expect(screen.getByRole("button", { name: /Back/i })).toBeInTheDocument();
    });

    it("renders info icon", () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      expect(screen.getByTestId("info-icon")).toBeInTheDocument();
    });

    it("displays certified expert message", () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      expect(screen.getByText("Only certified expert will assist you")).toBeInTheDocument();
    });
  });

  describe("Company Name Field", () => {
    it("updates company name field", () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      const inputs = screen.getAllByDisplayValue("");
      fireEvent.change(inputs[0], { target: { value: "Acme Corp" } });
      expect(inputs[0]).toHaveValue("Acme Corp");
    });

    it("shows error when company name is empty on submit", async () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      fireEvent.click(screen.getByRole("button", { name: /Get Started/i }));
      await waitFor(() => {
        expect(screen.getByText("Company name is required")).toBeInTheDocument();
      });
    });

    it("clears error when company name is entered", async () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      fireEvent.click(screen.getByRole("button", { name: /Get Started/i }));
      await waitFor(() => {
        expect(screen.getByText("Company name is required")).toBeInTheDocument();
      });
      const inputs = screen.getAllByDisplayValue("");
      fireEvent.change(inputs[0], { target: { value: "Acme Corp" } });
      await waitFor(() => {
        expect(screen.queryByText("Company name is required")).not.toBeInTheDocument();
      });
    });
  });

  describe("Industry Type Field", () => {
    it("renders industry dropdown", () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      const selects = screen.getAllByRole("combobox");
      expect(selects.length).toBeGreaterThan(0);
    });

    it("updates industry selection", () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      const selects = screen.getAllByRole("combobox");
      fireEvent.change(selects[0], { target: { value: "Technology" } });
      expect(selects[0]).toHaveValue("Technology");
    });

    it("shows error when industry is not selected on submit", async () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      fireEvent.click(screen.getByRole("button", { name: /Get Started/i }));
      await waitFor(() => {
        expect(screen.getByText("Industry type is required")).toBeInTheDocument();
      });
    });
  });

  describe("EIN Field", () => {
    it("formats EIN correctly", () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      const input = screen.getByPlaceholderText("XX-XXXXXXX");
      fireEvent.change(input, { target: { value: "123456789" } });
      expect(input).toHaveValue("12-3456789");
    });

    it("limits EIN to 9 digits", () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      const input = screen.getByPlaceholderText("XX-XXXXXXX");
      fireEvent.change(input, { target: { value: "12345678901234" } });
      expect(input).toHaveValue("12-3456789");
    });

    it("shows (Optional) label", () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      expect(screen.getByText("(Optional)")).toBeInTheDocument();
    });

    it("validates partial EIN", async () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      const input = screen.getByPlaceholderText("XX-XXXXXXX");
      fireEvent.change(input, { target: { value: "12345" } });
      fireEvent.click(screen.getByRole("button", { name: /Get Started/i }));
      await waitFor(() => {
        expect(screen.getByText("EIN must be 9 digits (XX-XXXXXXX)")).toBeInTheDocument();
      });
    });
  });

  describe("Group Type Field", () => {
    it("renders group type dropdown", () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      const selects = screen.getAllByRole("combobox");
      expect(selects.length).toBeGreaterThan(1);
    });

    it("shows error when group type is not selected", async () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      fireEvent.click(screen.getByRole("button", { name: /Get Started/i }));
      await waitFor(() => {
        expect(screen.getByText("Group type is required")).toBeInTheDocument();
      });
    });
  });

  describe("Address Fields", () => {
    it("renders all address fields", () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      expect(screen.getByPlaceholderText("Street Address")).toBeInTheDocument();
      expect(screen.getByPlaceholderText("City")).toBeInTheDocument();
      expect(screen.getByPlaceholderText("Zip Code")).toBeInTheDocument();
    });

    it("updates street address", () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      const input = screen.getByPlaceholderText("Street Address");
      fireEvent.change(input, { target: { value: "123 Main St" } });
      expect(input).toHaveValue("123 Main St");
    });

    it("updates city", () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      const input = screen.getByPlaceholderText("City");
      fireEvent.change(input, { target: { value: "Boston" } });
      expect(input).toHaveValue("Boston");
    });

    it("updates zip code", () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      const input = screen.getByPlaceholderText("Zip Code");
      fireEvent.change(input, { target: { value: "02101" } });
      expect(input).toHaveValue("02101");
    });

    it("shows error for missing street", async () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      fireEvent.click(screen.getByRole("button", { name: /Get Started/i }));
      await waitFor(() => {
        expect(screen.getByText("Street address is required")).toBeInTheDocument();
      });
    });

    it("shows error for missing city", async () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      fireEvent.click(screen.getByRole("button", { name: /Get Started/i }));
      await waitFor(() => {
        expect(screen.getByText("City is required")).toBeInTheDocument();
      });
    });

    it("shows error for missing state", async () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      fireEvent.click(screen.getByRole("button", { name: /Get Started/i }));
      await waitFor(() => {
        expect(screen.getByText("State is required")).toBeInTheDocument();
      });
    });

    it("shows error for missing zip", async () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      fireEvent.click(screen.getByRole("button", { name: /Get Started/i }));
      await waitFor(() => {
        expect(screen.getByText("ZIP code is required")).toBeInTheDocument();
      });
    });

    it("validates zip code format", async () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      const input = screen.getByPlaceholderText("Zip Code");
      fireEvent.change(input, { target: { value: "123" } });
      fireEvent.click(screen.getByRole("button", { name: /Get Started/i }));
      await waitFor(() => {
        expect(screen.getByText("Invalid ZIP code format")).toBeInTheDocument();
      });
    });

    it("accepts 5-digit zip code", () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      const input = screen.getByPlaceholderText("Zip Code");
      fireEvent.change(input, { target: { value: "02101" } });
      expect(input).toHaveValue("02101");
    });

    it("accepts ZIP+4 format", () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      const input = screen.getByPlaceholderText("Zip Code");
      fireEvent.change(input, { target: { value: "02101-1234" } });
      expect(input).toHaveValue("02101-1234");
    });
  });

  describe("Contact Name Field", () => {
    it("updates contact name", () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      const input = screen.getByPlaceholderText("Enter contact person name");
      fireEvent.change(input, { target: { value: "John Doe" } });
      expect(input).toHaveValue("John Doe");
    });

    it("shows error when contact name is empty", async () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      fireEvent.click(screen.getByRole("button", { name: /Get Started/i }));
      await waitFor(() => {
        expect(screen.getByText("Contact name is required")).toBeInTheDocument();
      });
    });
  });

  describe("Contact Email Field", () => {
    it("renders email input with info icon", () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      expect(screen.getByPlaceholderText("Enter Email")).toBeInTheDocument();
      expect(screen.getByTestId("info-icon")).toBeInTheDocument();
    });

    it("updates email field", () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      const input = screen.getByPlaceholderText("Enter Email");
      fireEvent.change(input, { target: { value: "test@example.com" } });
      expect(input).toHaveValue("test@example.com");
    });

    it("has email inputMode", () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      const input = screen.getByPlaceholderText("Enter Email");
      expect(input).toHaveAttribute("inputMode", "email");
    });

    it("shows error when email is empty", async () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      fireEvent.click(screen.getByRole("button", { name: /Get Started/i }));
      await waitFor(() => {
        expect(screen.getByText("Contact email is required")).toBeInTheDocument();
      });
    });

    it("validates email format", async () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      const input = screen.getByPlaceholderText("Enter Email");
      fireEvent.change(input, { target: { value: "invalid-email" } });
      fireEvent.click(screen.getByRole("button", { name: /Get Started/i }));
      await waitFor(() => {
        expect(screen.getByText("Invalid email format")).toBeInTheDocument();
      });
    });

    it("accepts valid email", () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      const input = screen.getByPlaceholderText("Enter Email");
      fireEvent.change(input, { target: { value: "user@example.com" } });
      expect(input).toHaveValue("user@example.com");
    });
  });

  describe("Contact Phone Field", () => {
    it("renders phone input with +1 prefix", () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      expect(screen.getByText("+1")).toBeInTheDocument();
    });

    it("formats phone number correctly", () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      const input = screen.getByPlaceholderText(/\(555\) 123-6565/i);
      fireEvent.change(input, { target: { value: "5551234567" } });
      expect(input).toHaveValue("(555) 123-4567");
    });

    it("limits phone to 10 digits", () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      const input = screen.getByPlaceholderText(/\(555\) 123-6565/i);
      fireEvent.change(input, { target: { value: "55512345678901234" } });
      expect(input).toHaveValue("(555) 123-4567");
    });

    it("has tel inputMode", () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      const input = screen.getByPlaceholderText(/\(555\) 123-6565/i);
      expect(input).toHaveAttribute("inputMode", "tel");
    });

    it("shows error when phone is empty", async () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      fireEvent.click(screen.getByRole("button", { name: /Get Started/i }));
      await waitFor(() => {
        expect(screen.getByText("Contact phone is required")).toBeInTheDocument();
      });
    });

    it("validates phone length", async () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      const input = screen.getByPlaceholderText(/\(555\) 123-6565/i);
      fireEvent.change(input, { target: { value: "555123" } });
      fireEvent.click(screen.getByRole("button", { name: /Get Started/i }));
      await waitFor(() => {
        expect(screen.getByText("Phone number must be 10 digits")).toBeInTheDocument();
      });
    });
  });

  describe("Form Validation", () => {
    it("prevents submission with empty form", async () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      fireEvent.click(screen.getByRole("button", { name: /Get Started/i }));
      await waitFor(() => {
        expect(screen.getByText("Company name is required")).toBeInTheDocument();
        expect(screen.getByText("Industry type is required")).toBeInTheDocument();
        expect(screen.getByText("Group type is required")).toBeInTheDocument();
      });
      expect(mockOnNext).not.toHaveBeenCalled();
    });
  });

  describe("Navigation", () => {
    it("calls onBack when Back button is clicked", () => {
      render(<MemoryRouter><GroupLifeIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
      fireEvent.click(screen.getByRole("button", { name: /Back/i }));
      expect(mockOnBack).toHaveBeenCalledTimes(1);
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));