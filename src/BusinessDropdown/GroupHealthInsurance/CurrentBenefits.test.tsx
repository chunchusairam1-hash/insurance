import React from 'react';
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import CurrentBenefits from "./CurrentBenefits";
import { MemoryRouter } from 'react-router-dom';

jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}-icon`, ...props });
  }
}));

describe("CurrentBenefits Component", () => {
  const mockOnBack = jest.fn();
  const mockOnContinue = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  // ========== Initial Rendering ==========
  describe("Initial Rendering", () => {
    it("should render the component with title and subtitle", () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByText("Current Benefits & Employee Info")).toBeInTheDocument();
      expect(screen.getByText("Existing coverage and employee demographics")).toBeInTheDocument();
    });

    it("should render all form fields", () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByPlaceholderText("$0.00")).toBeInTheDocument();
      expect(screen.getByPlaceholderText("Enter average age")).toBeInTheDocument();
      expect(screen.getByText(/Upload employee census file/)).toBeInTheDocument();
    });

    it("should render Save & Continue and Back buttons", () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.getByRole("button", { name: /Save & Continue/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Back/i })).toBeInTheDocument();
    });

    it("should not show broker name field initially", () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      expect(screen.queryByPlaceholderText("Enter broker or agent name")).not.toBeInTheDocument();
    });
  });

  // ========== Form Input Handling ==========
  describe("Form Input Handling", () => {
    it("should update monthlyPremium with currency formatting", () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText("$0.00");
      fireEvent.change(input, { target: { value: "1234.56" } });
      expect(input).toHaveValue("1,234.56");
    });

    it("should update averageAge field", () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText("Enter average age");
      fireEvent.change(input, { target: { value: "35" } });
      expect(input).toHaveValue("35");
    });

    it("should update notes field", () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const textarea = screen.getByPlaceholderText(/Describe any special requirements/);
      fireEvent.change(textarea, { target: { value: "Special requirements here" } });
      expect(textarea).toHaveValue("Special requirements here");
    });

    it("should update contribution strategy", () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const select = screen.getAllByRole("combobox")[0];
      fireEvent.change(select, { target: { value: "Employer pays fixed % (e.g., 50%)" } });
      expect(select).toHaveValue("Employer pays fixed % (e.g., 50%)");
    });

    it("should update waiting period", () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const select = screen.getAllByRole("combobox")[1];
      fireEvent.change(select, { target: { value: "30 days" } });
      expect(select).toHaveValue("30 days");
    });
  });

  // ========== Broker Selection ==========
  describe("Broker Selection", () => {
    it("should select Yes for broker involved", () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const yesRadio = screen.getByRole("radio", { name: /Yes/i });
      fireEvent.click(yesRadio);
      expect(yesRadio).toBeChecked();
    });

    it("should show broker name field when Yes is selected", () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const yesRadio = screen.getByRole("radio", { name: /Yes/i });
      fireEvent.click(yesRadio);
      expect(screen.getByPlaceholderText("Enter broker or agent name")).toBeInTheDocument();
    });

    it("should select No for broker involved", () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const noRadio = screen.getByRole("radio", { name: /No/i });
      fireEvent.click(noRadio);
      expect(noRadio).toBeChecked();
    });

    it("should hide broker name field when No is selected", () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const yesRadio = screen.getByRole("radio", { name: /Yes/i });
      fireEvent.click(yesRadio);
      expect(screen.getByPlaceholderText("Enter broker or agent name")).toBeInTheDocument();
      const noRadio = screen.getByRole("radio", { name: /No/i });
      fireEvent.click(noRadio);
      expect(screen.queryByPlaceholderText("Enter broker or agent name")).not.toBeInTheDocument();
    });
  });

  // ========== File Upload ==========
  describe("File Upload", () => {
    it("should handle file upload", () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const file = new File(["census data"], "census.csv", { type: "text/csv" });
      const input = screen.getByTitle("Upload employee census file").querySelector("input[type='file']") as HTMLInputElement;
      fireEvent.change(input, { target: { files: [file] } });
      expect(screen.getByText("census.csv")).toBeInTheDocument();
    });

    it("should display file name after upload", () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const file = new File(["data"], "employees.xlsx", { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
      const input = screen.getByTitle("Upload employee census file").querySelector("input[type='file']") as HTMLInputElement;
      fireEvent.change(input, { target: { files: [file] } });
      expect(screen.getByText("employees.xlsx")).toBeInTheDocument();
    });
  });

  // ========== Form Validation ==========
  describe("Form Validation", () => {
    it("should show error when averageAge is empty", async () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const submitBtn = screen.getByRole("button", { name: /Save & Continue/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(screen.getByText("Average age of employees is required")).toBeInTheDocument();
      });
    });

    it("should show error when averageAge is invalid", async () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText("Enter average age");
      fireEvent.change(input, { target: { value: "150" } });
      const submitBtn = screen.getByRole("button", { name: /Save & Continue/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(screen.getByText("Please enter a valid age between 1 and 120")).toBeInTheDocument();
      });
    });

    it("should show error when averageAge is below 18", async () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText("Enter average age");
      fireEvent.change(input, { target: { value: "15" } });
      const submitBtn = screen.getByRole("button", { name: /Save & Continue/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(screen.getByText("Average age should be at least 18 for working employees")).toBeInTheDocument();
      });
    });

    it("should show error when brokerInvolved is not selected", async () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const ageInput = screen.getByPlaceholderText("Enter average age");
      fireEvent.change(ageInput, { target: { value: "35" } });
      const submitBtn = screen.getByRole("button", { name: /Save & Continue/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(screen.getByText("Please select if a broker is involved")).toBeInTheDocument();
      });
    });

    it("should show error when broker is Yes but name is empty", async () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const ageInput = screen.getByPlaceholderText("Enter average age");
      fireEvent.change(ageInput, { target: { value: "35" } });
      const yesRadio = screen.getByRole("radio", { name: /Yes/i });
      fireEvent.click(yesRadio);
      const submitBtn = screen.getByRole("button", { name: /Save & Continue/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(screen.getByText("Broker name is required when broker is involved")).toBeInTheDocument();
      });
    });

    it("should show error when broker name is too short", async () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const ageInput = screen.getByPlaceholderText("Enter average age");
      fireEvent.change(ageInput, { target: { value: "35" } });
      const yesRadio = screen.getByRole("radio", { name: /Yes/i });
      fireEvent.click(yesRadio);
      const brokerInput = screen.getByPlaceholderText("Enter broker or agent name");
      fireEvent.change(brokerInput, { target: { value: "A" } });
      const submitBtn = screen.getByRole("button", { name: /Save & Continue/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(screen.getByText("Broker name must be at least 2 characters")).toBeInTheDocument();
      });
    });

    it("should show error when notes are too short", async () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const ageInput = screen.getByPlaceholderText("Enter average age");
      fireEvent.change(ageInput, { target: { value: "35" } });
      const noRadio = screen.getByRole("radio", { name: /No/i });
      fireEvent.click(noRadio);
      const notesInput = screen.getByPlaceholderText(/Describe any special requirements/);
      fireEvent.change(notesInput, { target: { value: "abc" } });
      const submitBtn = screen.getByRole("button", { name: /Save & Continue/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(screen.getByText("Please provide more detailed information (minimum 5 characters)")).toBeInTheDocument();
      });
    });

    it("should show error when premium is too large", async () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const premiumInput = screen.getByPlaceholderText("$0.00");
      fireEvent.change(premiumInput, { target: { value: "2000000" } });
      const submitBtn = screen.getByRole("button", { name: /Save & Continue/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(screen.getByText("Amount seems too large, please verify")).toBeInTheDocument();
      });
    });

    it("should clear error when field is corrected", async () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const submitBtn = screen.getByRole("button", { name: /Save & Continue/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(screen.getByText("Average age of employees is required")).toBeInTheDocument();
      });
      const input = screen.getByPlaceholderText("Enter average age");
      fireEvent.change(input, { target: { value: "35" } });
      await waitFor(() => {
        expect(screen.queryByText("Average age of employees is required")).not.toBeInTheDocument();
      });
    });
  });

  // ========== Form Submission ==========
  describe("Form Submission", () => {
    it("should call onContinue with valid data when broker is No", async () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const ageInput = screen.getByPlaceholderText("Enter average age");
      fireEvent.change(ageInput, { target: { value: "35" } });
      const noRadio = screen.getByRole("radio", { name: /No/i });
      fireEvent.click(noRadio);
      const submitBtn = screen.getByRole("button", { name: /Save & Continue/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(mockOnContinue).toHaveBeenCalledWith(
          expect.objectContaining({
            averageAge: "35",
            brokerInvolved: "No",
          })
        );
      });
    });

    it("should call onContinue with valid data when broker is Yes", async () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const ageInput = screen.getByPlaceholderText("Enter average age");
      fireEvent.change(ageInput, { target: { value: "40" } });
      const yesRadio = screen.getByRole("radio", { name: /Yes/i });
      fireEvent.click(yesRadio);
      const brokerInput = screen.getByPlaceholderText("Enter broker or agent name");
      fireEvent.change(brokerInput, { target: { value: "John Doe" } });
      const submitBtn = screen.getByRole("button", { name: /Save & Continue/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(mockOnContinue).toHaveBeenCalledWith(
          expect.objectContaining({
            averageAge: "40",
            brokerInvolved: "Yes",
            brokerName: "John Doe",
          })
        );
      });
    });

    it("should not call onContinue when validation fails", async () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const submitBtn = screen.getByRole("button", { name: /Save & Continue/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(mockOnContinue).not.toHaveBeenCalled();
      });
    });

    it("should submit with all optional fields filled", async () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const premiumInput = screen.getByPlaceholderText("$0.00");
      fireEvent.change(premiumInput, { target: { value: "5000" } });
      const ageInput = screen.getByPlaceholderText("Enter average age");
      fireEvent.change(ageInput, { target: { value: "35" } });
      const contributionSelect = screen.getAllByRole("combobox")[0];
      fireEvent.change(contributionSelect, { target: { value: "Employer pays fixed % (e.g., 50%)" } });
      const waitingSelect = screen.getAllByRole("combobox")[1];
      fireEvent.change(waitingSelect, { target: { value: "30 days" } });
      const noRadio = screen.getByRole("radio", { name: /No/i });
      fireEvent.click(noRadio);
      const notesInput = screen.getByPlaceholderText(/Describe any special requirements/);
      fireEvent.change(notesInput, { target: { value: "Need telehealth coverage" } });
      const submitBtn = screen.getByRole("button", { name: /Save & Continue/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(mockOnContinue).toHaveBeenCalledWith(
          expect.objectContaining({
            monthlyPremium: "5,000",
            averageAge: "35",
            contributionStrategy: "Employer pays fixed % (e.g., 50%)",
            waitingPeriod: "30 days",
            brokerInvolved: "No",
            notes: "Need telehealth coverage",
          })
        );
      });
    });
  });

  // ========== Navigation ==========
  describe("Navigation", () => {
    it("should call onBack when Back button is clicked", () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const backBtn = screen.getByRole("button", { name: /Back/i });
      fireEvent.click(backBtn);
      expect(mockOnBack).toHaveBeenCalledTimes(1);
    });

    it("should not crash when onBack is undefined", () => {
      render(<MemoryRouter><CurrentBenefits onContinue={mockOnContinue} /></MemoryRouter>);
      const backBtn = screen.getByRole("button", { name: /Back/i });
      expect(() => fireEvent.click(backBtn)).not.toThrow();
    });

    it("should not crash when onContinue is undefined", async () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} /></MemoryRouter>);
      const ageInput = screen.getByPlaceholderText("Enter average age");
      fireEvent.change(ageInput, { target: { value: "35" } });
      const noRadio = screen.getByRole("radio", { name: /No/i });
      fireEvent.click(noRadio);
      const submitBtn = screen.getByRole("button", { name: /Save & Continue/i });
      expect(() => fireEvent.click(submitBtn)).not.toThrow();
    });
  });

  // ========== Currency Formatting ==========
  describe("Currency Formatting", () => {
    it("should format currency with commas", () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText("$0.00");
      fireEvent.change(input, { target: { value: "123456" } });
      expect(input).toHaveValue("123,456");
    });

    it("should format currency with decimals", () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText("$0.00");
      fireEvent.change(input, { target: { value: "1234.567" } });
      expect(input).toHaveValue("1,234.56");
    });

    it("should strip non-numeric characters from currency", () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const input = screen.getByPlaceholderText("$0.00");
      fireEvent.change(input, { target: { value: "$1,234.56abc" } });
      expect(input).toHaveValue("1,234.56");
    });
  });

  // ========== Edge Cases ==========
  describe("Edge Cases", () => {
    it("should handle age exactly 18", async () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const ageInput = screen.getByPlaceholderText("Enter average age");
      fireEvent.change(ageInput, { target: { value: "18" } });
      const noRadio = screen.getByRole("radio", { name: /No/i });
      fireEvent.click(noRadio);
      const submitBtn = screen.getByRole("button", { name: /Save & Continue/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(mockOnContinue).toHaveBeenCalled();
      });
    });

    it("should handle age exactly 120", async () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const ageInput = screen.getByPlaceholderText("Enter average age");
      fireEvent.change(ageInput, { target: { value: "120" } });
      const noRadio = screen.getByRole("radio", { name: /No/i });
      fireEvent.click(noRadio);
      const submitBtn = screen.getByRole("button", { name: /Save & Continue/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(mockOnContinue).toHaveBeenCalled();
      });
    });

    it("should handle empty optional fields", async () => {
      render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);
      const ageInput = screen.getByPlaceholderText("Enter average age");
      fireEvent.change(ageInput, { target: { value: "35" } });
      const noRadio = screen.getByRole("radio", { name: /No/i });
      fireEvent.click(noRadio);
      const submitBtn = screen.getByRole("button", { name: /Save & Continue/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(mockOnContinue).toHaveBeenCalledWith(
          expect.objectContaining({
            monthlyPremium: "",
            contributionStrategy: "",
            waitingPeriod: "",
            notes: "",
          })
        );
      });
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
