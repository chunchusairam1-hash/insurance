import React from 'react';
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import GroupLifeIntake from "./GroupLifeIntake";
import { MemoryRouter } from 'react-router-dom';

jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}-icon`, ...props });
  }
}));

jest.mock("../../components/HeadersBar", () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "header-bar" }),
}));

jest.mock("../../components/StatsSatisfaction", () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "stats-satisfaction" }),
}));

jest.mock("../../components/StepProgressBarLiability", () => ({
  StepProgressBarLife: ({ step }: { step: number }) => require('react').createElement('div', { "data-testid": "step-progress-bar" }, `Step ${step}`),
}));

jest.mock("./EmployeeCoverageLife", () => ({
  __esModule: true,
  default: ({ onBack, onContinue }: any) => (
    require('react').createElement('div', { "data-testid": "employee-coverage-life" }, [
      require('react').createElement('button', { key: 'back', onClick: onBack }, 'Back'),
      require('react').createElement('button', { key: 'continue', onClick: () => onContinue({ numEligible: '50', numInsured: '40' }) }, 'Continue')
    ])
  ),
}));

jest.mock("./CurrentBenefitsCoverage", () => ({
  __esModule: true,
  default: ({ onBack, onContinue }: any) => (
    require('react').createElement('div', { "data-testid": "current-benefits-coverage" }, [
      require('react').createElement('button', { key: 'back', onClick: onBack }, 'Back'),
      require('react').createElement('button', { key: 'continue', onClick: () => onContinue({ lifeCarrier: 'Test Carrier' }) }, 'Continue')
    ])
  ),
}));

jest.mock("./ConsentSubmitLife", () => ({
  __esModule: true,
  default: ({ onBack, onSubmit }: any) => (
    require('react').createElement('div', { "data-testid": "consent-submit-life" }, [
      require('react').createElement('button', { key: 'back', onClick: onBack }, 'Back'),
      require('react').createElement('button', { key: 'submit', onClick: () => onSubmit('TEST123') }, 'Submit')
    ])
  ),
}));

const renderWithRouter = (component: React.ReactElement) => {
  return render(<MemoryRouter>{component}</MemoryRouter>);
};

describe("GroupLifeIntake Component", () => {
  // ========== Initial Rendering ==========
  describe("Initial Rendering", () => {
    it("should render step 0 with company info form", () => {
      renderWithRouter(<GroupLifeIntake />);
      expect(screen.getByText(/Who needs/)).toBeInTheDocument();
      expect(screen.getByText(/Group Life Insurance/)).toBeInTheDocument();
    });

    it("should render all form fields", () => {
      renderWithRouter(<GroupLifeIntake />);
      expect(screen.getByText("Company Name")).toBeInTheDocument();
      expect(screen.getByText("Industry Type")).toBeInTheDocument();
      expect(screen.getByText("Type of Group")).toBeInTheDocument();
    });

    it("should render Get Started button", () => {
      renderWithRouter(<GroupLifeIntake />);
      expect(screen.getByRole("button", { name: /Get Started/i })).toBeInTheDocument();
    });
  });

  // ========== Form Input Handling ==========
  describe("Form Input Handling", () => {
    it("should update company name field", () => {
      renderWithRouter(<GroupLifeIntake />);
      const inputs = screen.getAllByRole("textbox");
      const companyInput = inputs[0];
      fireEvent.change(companyInput, { target: { value: "Test Company" } });
      expect(companyInput).toHaveValue("Test Company");
    });

    it("should format phone number correctly", () => {
      renderWithRouter(<GroupLifeIntake />);
      const phoneInput = screen.getByPlaceholderText("(555) 123-6565");
      fireEvent.change(phoneInput, { target: { value: "5551234567" } });
      expect(phoneInput).toHaveValue("(555) 123-4567");
    });

    it("should format EIN correctly", () => {
      renderWithRouter(<GroupLifeIntake />);
      const einInput = screen.getByPlaceholderText("XX-XXXXXXX");
      fireEvent.change(einInput, { target: { value: "123456789" } });
      expect(einInput).toHaveValue("12-3456789");
    });

    it("should update contact email field", () => {
      renderWithRouter(<GroupLifeIntake />);
      const input = screen.getByPlaceholderText("Enter Email");
      fireEvent.change(input, { target: { value: "test@example.com" } });
      expect(input).toHaveValue("test@example.com");
    });
  });

  // ========== Form Validation ==========
  describe("Form Validation", () => {
    it("should show error when company name is empty", async () => {
      renderWithRouter(<GroupLifeIntake />);
      const submitBtn = screen.getByRole("button", { name: /Get Started/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(screen.getByText("Company name is required")).toBeInTheDocument();
      });
    });

    it("should show error when company name is too short", async () => {
      renderWithRouter(<GroupLifeIntake />);
      const inputs = screen.getAllByRole("textbox");
      fireEvent.change(inputs[0], { target: { value: "A" } });
      const submitBtn = screen.getByRole("button", { name: /Get Started/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(screen.getByText("Company name must be at least 2 characters")).toBeInTheDocument();
      });
    });

    it("should show error when industry is not selected", async () => {
      renderWithRouter(<GroupLifeIntake />);
      const inputs = screen.getAllByRole("textbox");
      fireEvent.change(inputs[0], { target: { value: "Test Company" } });
      const submitBtn = screen.getByRole("button", { name: /Get Started/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(screen.getByText("Industry type is required")).toBeInTheDocument();
      });
    });

    it("should show error for invalid EIN format", async () => {
      renderWithRouter(<GroupLifeIntake />);
      const einInput = screen.getByPlaceholderText("XX-XXXXXXX");
      fireEvent.change(einInput, { target: { value: "123" } });
      const submitBtn = screen.getByRole("button", { name: /Get Started/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(screen.getByText("EIN must be in format XX-XXXXXXX")).toBeInTheDocument();
      });
    });

    it("should show error when email is invalid", async () => {
      renderWithRouter(<GroupLifeIntake />);
      const emailInput = screen.getByPlaceholderText("Enter Email");
      fireEvent.change(emailInput, { target: { value: "invalid-email" } });
      const submitBtn = screen.getByRole("button", { name: /Get Started/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(screen.getByText("Please enter a valid email address")).toBeInTheDocument();
      });
    });

    it("should show error when phone is incomplete", async () => {
      renderWithRouter(<GroupLifeIntake />);
      const phoneInput = screen.getByPlaceholderText("(555) 123-6565");
      fireEvent.change(phoneInput, { target: { value: "555" } });
      const submitBtn = screen.getByRole("button", { name: /Get Started/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(screen.getByText("Phone number must be 10 digits")).toBeInTheDocument();
      });
    });

    it("should clear error when field is corrected", async () => {
      renderWithRouter(<GroupLifeIntake />);
      const submitBtn = screen.getByRole("button", { name: /Get Started/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(screen.getByText("Company name is required")).toBeInTheDocument();
      });
      const inputs = screen.getAllByRole("textbox");
      fireEvent.change(inputs[0], { target: { value: "Test Company" } });
      await waitFor(() => {
        expect(screen.queryByText("Company name is required")).not.toBeInTheDocument();
      });
    });
  });

  // ========== Multi-Step Navigation ==========
  describe("Multi-Step Navigation", () => {
    const fillValidForm = () => {
      const inputs = screen.getAllByRole("textbox");
      fireEvent.change(inputs[0], { target: { value: "Test Company" } });
      const industrySelect = screen.getAllByRole("combobox")[0];
      fireEvent.change(industrySelect, { target: { value: "Technology" } });
      const groupTypeSelect = screen.getAllByRole("combobox")[1];
      fireEvent.change(groupTypeSelect, { target: { value: "LLC" } });
      fireEvent.change(screen.getByPlaceholderText("Street Address"), { target: { value: "123 Main St" } });
      fireEvent.change(screen.getByPlaceholderText("City"), { target: { value: "Test City" } });
      const stateSelect = screen.getAllByRole("combobox")[2];
      fireEvent.change(stateSelect, { target: { value: "CA" } });
      fireEvent.change(screen.getByPlaceholderText("Zip Code"), { target: { value: "12345" } });
      fireEvent.change(screen.getByPlaceholderText("Enter contact person name"), { target: { value: "John Doe" } });
      fireEvent.change(screen.getByPlaceholderText("Enter Email"), { target: { value: "john@test.com" } });
      fireEvent.change(screen.getByPlaceholderText("(555) 123-6565"), { target: { value: "5551234567" } });
    };

    it("should navigate to step 1 when form is valid", async () => {
      renderWithRouter(<GroupLifeIntake />);
      fillValidForm();
      const submitBtn = screen.getByRole("button", { name: /Get Started/i });
      fireEvent.click(submitBtn);
      await waitFor(() => {
        expect(screen.getByTestId("employee-coverage-life")).toBeInTheDocument();
      });
    });

    it("should navigate to step 2 from step 1", async () => {
      renderWithRouter(<GroupLifeIntake />);
      fillValidForm();
      fireEvent.click(screen.getByRole("button", { name: /Get Started/i }));
      await waitFor(() => {
        expect(screen.getByTestId("employee-coverage-life")).toBeInTheDocument();
      });
      const continueBtn = screen.getByRole("button", { name: /Continue/i });
      fireEvent.click(continueBtn);
      await waitFor(() => {
        expect(screen.getByTestId("current-benefits-coverage")).toBeInTheDocument();
      });
    });

    it("should navigate back from step 1 to step 0", async () => {
      renderWithRouter(<GroupLifeIntake />);
      fillValidForm();
      fireEvent.click(screen.getByRole("button", { name: /Get Started/i }));
      await waitFor(() => {
        expect(screen.getByTestId("employee-coverage-life")).toBeInTheDocument();
      });
      const backBtn = screen.getByRole("button", { name: /Back/i });
      fireEvent.click(backBtn);
      await waitFor(() => {
        expect(screen.getByRole("button", { name: /Get Started/i })).toBeInTheDocument();
      });
    });
  });

  // ========== Helper Functions ==========
  describe("Helper Functions", () => {
    it("should format phone with area code", () => {
      renderWithRouter(<GroupLifeIntake />);
      const phoneInput = screen.getByPlaceholderText("(555) 123-6565");
      fireEvent.change(phoneInput, { target: { value: "555" } });
      expect(phoneInput).toHaveValue("555");
      fireEvent.change(phoneInput, { target: { value: "5551234" } });
      expect(phoneInput).toHaveValue("(555) 123-4");
    });

    it("should format EIN with hyphen", () => {
      renderWithRouter(<GroupLifeIntake />);
      const einInput = screen.getByPlaceholderText("XX-XXXXXXX");
      fireEvent.change(einInput, { target: { value: "12" } });
      expect(einInput).toHaveValue("12");
      fireEvent.change(einInput, { target: { value: "123" } });
      expect(einInput).toHaveValue("12-3");
    });
  });

  // ========== Edge Cases ==========
  describe("Edge Cases", () => {
    it("should handle optional EIN field when empty", async () => {
      renderWithRouter(<GroupLifeIntake />);
      const inputs = screen.getAllByRole("textbox");
      fireEvent.change(inputs[0], { target: { value: "Test Company" } });
      const industrySelect = screen.getAllByRole("combobox")[0];
      fireEvent.change(industrySelect, { target: { value: "Technology" } });
      const groupTypeSelect = screen.getAllByRole("combobox")[1];
      fireEvent.change(groupTypeSelect, { target: { value: "LLC" } });
      fireEvent.change(screen.getByPlaceholderText("Street Address"), { target: { value: "123 Main St" } });
      fireEvent.change(screen.getByPlaceholderText("City"), { target: { value: "Test City" } });
      const stateSelect = screen.getAllByRole("combobox")[2];
      fireEvent.change(stateSelect, { target: { value: "CA" } });
      fireEvent.change(screen.getByPlaceholderText("Zip Code"), { target: { value: "12345" } });
      fireEvent.change(screen.getByPlaceholderText("Enter contact person name"), { target: { value: "John Doe" } });
      fireEvent.change(screen.getByPlaceholderText("Enter Email"), { target: { value: "john@test.com" } });
      fireEvent.change(screen.getByPlaceholderText("(555) 123-6565"), { target: { value: "5551234567" } });

      const submitBtn = screen.getByRole("button", { name: /Get Started/i });
      fireEvent.click(submitBtn);

      await waitFor(() => {
        expect(screen.getByTestId("employee-coverage-life")).toBeInTheDocument();
      });
    });

    it("should accept ZIP+4 format", async () => {
      renderWithRouter(<GroupLifeIntake />);
      const zipInput = screen.getByPlaceholderText("Zip Code");
      fireEvent.change(zipInput, { target: { value: "12345-6789" } });
      expect(zipInput).toHaveValue("12345-6789");
    });
  });

  // ========== Accessibility ==========
  describe("Accessibility", () => {
    it("should have proper labels for all inputs", () => {
      renderWithRouter(<GroupLifeIntake />);
      expect(screen.getByText("Company Name")).toBeInTheDocument();
      expect(screen.getAllByText("Industry Type")[0]).toBeInTheDocument();
      expect(screen.getByText("Contact Name")).toBeInTheDocument();
      expect(screen.getByText("Contact Email")).toBeInTheDocument();
    });

    it("should have proper input modes", () => {
      renderWithRouter(<GroupLifeIntake />);
      const emailInput = screen.getByPlaceholderText("Enter Email");
      expect(emailInput).toHaveAttribute("inputMode", "email");
      const phoneInput = screen.getByPlaceholderText("(555) 123-6565");
      expect(phoneInput).toHaveAttribute("inputMode", "tel");
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
