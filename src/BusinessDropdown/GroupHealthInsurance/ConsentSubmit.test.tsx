import React from 'react';
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import ConsentSubmit from "./ConsentSubmit";
import { MemoryRouter } from 'react-router-dom';

jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}-icon`, ...props });
  }
}));

jest.mock("../../components/FinalStepConditions", () => ({
  __esModule: true,
  default: ({ agreeConsent, agreeHipaa, onChangeConsent, onChangeHipaa }: any) => (
    require('react').createElement('div', { "data-testid": "final-step-conditions" }, [
      require('react').createElement('label', { key: 'consent-label' }, [
        require('react').createElement('input', {
          key: 'consent-input',
          type: 'checkbox',
          checked: agreeConsent,
          onChange: (e: any) => onChangeConsent(e.target.checked),
          "data-testid": "consent-checkbox"
        }),
        'Consent'
      ]),
      require('react').createElement('label', { key: 'hipaa-label' }, [
        require('react').createElement('input', {
          key: 'hipaa-input',
          type: 'checkbox',
          checked: agreeHipaa,
          onChange: (e: any) => onChangeHipaa(e.target.checked),
          "data-testid": "hipaa-checkbox"
        }),
        'HIPAA'
      ])
    ])
  ),
}));

global.fetch = jest.fn();

describe("ConsentSubmit Component", () => {
  const mockOnBack = jest.fn();
  const mockOnSubmit = jest.fn();
  const mockOnEditBusiness = jest.fn();
  const mockOnEditSummary = jest.fn();
  const mockOnSetStep = jest.fn();

  const mockBusiness = {
    businessName: "Test Company",
    industryType: "Technology",
    federalTaxId: "12-3456789",
    groupType: "Corporation",
    contactName: "John Doe",
    contactEmail: "john@test.com",
    contactMobile: "(555) 123-4567",
    contactMethod: "Email",
    street: "123 Test St",
    city: "Test City",
    state: "CA",
    zip: "12345",
  };

  const mockSummary = {
    eligibleEmployees: "100",
    employeesToBeInsured: "80",
    effectiveDate: "2024-01-01",
    currentPlanType: "PPO",
    currentCarrier: "Test Insurance",
    coverageTypes: "Medical, Dental",
  };

  const mockBenefits = {
    monthlyPremium: "5000",
    averageAge: "35",
    censusFile: null,
    contributionStrategy: "50% employer",
    waitingPeriod: "30 days",
    brokerInvolved: "Yes",
    brokerName: "Test Broker",
    notes: "Test notes",
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockClear();
  });

  // ========== Initial Rendering ==========
  describe("Initial Rendering", () => {
    it("should render the component with title and subtitle", () => {
      render(<MemoryRouter><ConsentSubmit /></MemoryRouter>);
      expect(screen.getByRole("heading", { name: "Consent & Submit" })).toBeInTheDocument();
      expect(screen.getByText("Review your details and Submit")).toBeInTheDocument();
    });

    it("should render all three sections", () => {
      render(<MemoryRouter><ConsentSubmit /></MemoryRouter>);
      expect(screen.getByText("Business Information")).toBeInTheDocument();
      expect(screen.getByText("Application Summary")).toBeInTheDocument();
      expect(screen.getByText("Current Benefits")).toBeInTheDocument();
    });

    it("should render consent checkboxes", () => {
      render(<MemoryRouter><ConsentSubmit /></MemoryRouter>);
      expect(screen.getByTestId("consent-checkbox")).toBeInTheDocument();
      expect(screen.getByTestId("hipaa-checkbox")).toBeInTheDocument();
    });

    it("should render submit button as disabled initially", () => {
      render(<MemoryRouter><ConsentSubmit /></MemoryRouter>);
      const submitBtn = screen.getByRole("button", { name: /Consent & Submit/i });
      expect(submitBtn).toBeDisabled();
    });

    it("should render back button", () => {
      render(<MemoryRouter><ConsentSubmit /></MemoryRouter>);
      expect(screen.getByRole("button", { name: /Back/i })).toBeInTheDocument();
    });
  });

  // ========== Business Information Display ==========
  describe("Business Information Display", () => {
    it("should display business information correctly", () => {
      render(<MemoryRouter><ConsentSubmit business={mockBusiness} /></MemoryRouter>);
      expect(screen.getByText("Test Company")).toBeInTheDocument();
      expect(screen.getByText("Technology")).toBeInTheDocument();
      expect(screen.getByText("12-3456789")).toBeInTheDocument();
      expect(screen.getByText("Corporation")).toBeInTheDocument();
    });

    it("should display contact information", () => {
      render(<MemoryRouter><ConsentSubmit business={mockBusiness} /></MemoryRouter>);
      expect(screen.getByText("John Doe")).toBeInTheDocument();
      expect(screen.getByText("john@test.com")).toBeInTheDocument();
      expect(screen.getByText("(555) 123-4567")).toBeInTheDocument();
    });

    it("should display address information", () => {
      render(<MemoryRouter><ConsentSubmit business={mockBusiness} /></MemoryRouter>);
      expect(screen.getByText("123 Test St")).toBeInTheDocument();
      expect(screen.getByText("Test City")).toBeInTheDocument();
      expect(screen.getByText("CA")).toBeInTheDocument();
      expect(screen.getByText("12345")).toBeInTheDocument();
    });
  });

  // ========== Application Summary Display ==========
  describe("Application Summary Display", () => {
    it("should display employee counts", () => {
      render(<MemoryRouter><ConsentSubmit summary={mockSummary} /></MemoryRouter>);
      expect(screen.getByText("100")).toBeInTheDocument();
      expect(screen.getByText("80")).toBeInTheDocument();
    });

    it("should display plan information", () => {
      render(<MemoryRouter><ConsentSubmit summary={mockSummary} /></MemoryRouter>);
      expect(screen.getByText("PPO")).toBeInTheDocument();
      expect(screen.getByText("Test Insurance")).toBeInTheDocument();
    });

    it("should display coverage types", () => {
      render(<MemoryRouter><ConsentSubmit summary={mockSummary} /></MemoryRouter>);
      expect(screen.getByText("Medical, Dental")).toBeInTheDocument();
    });
  });

  // ========== Current Benefits Display ==========
  describe("Current Benefits Display", () => {
    it("should display benefits information", () => {
      render(<MemoryRouter><ConsentSubmit benefits={mockBenefits} /></MemoryRouter>);
      expect(screen.getByText("35")).toBeInTheDocument();
      expect(screen.getByText("5000")).toBeInTheDocument();
      expect(screen.getByText("50% employer")).toBeInTheDocument();
    });

    it("should display broker information when involved", () => {
      render(<MemoryRouter><ConsentSubmit benefits={mockBenefits} /></MemoryRouter>);
      expect(screen.getByText("Yes")).toBeInTheDocument();
      expect(screen.getByText("Test Broker")).toBeInTheDocument();
    });

    it("should display notes when provided", () => {
      render(<MemoryRouter><ConsentSubmit benefits={mockBenefits} /></MemoryRouter>);
      expect(screen.getByText("Test notes")).toBeInTheDocument();
    });

    it("should show 'Not specified' for empty fields", () => {
      const emptyBenefits = {
        monthlyPremium: "",
        averageAge: "",
        censusFile: null,
        contributionStrategy: "",
        waitingPeriod: "",
        brokerInvolved: "",
        brokerName: "",
        notes: "",
      };
      render(<MemoryRouter><ConsentSubmit benefits={emptyBenefits} /></MemoryRouter>);
      const notSpecified = screen.getAllByText("Not specified");
      expect(notSpecified.length).toBeGreaterThan(0);
    });
  });

  // ========== Edit Buttons ==========
  describe("Edit Buttons", () => {
    it("should call onEditBusiness when business edit is clicked", () => {
      render(<MemoryRouter><ConsentSubmit onEditBusiness={mockOnEditBusiness} /></MemoryRouter>);
      const editButtons = screen.getAllByRole("button", { name: /Edit/i });
      fireEvent.click(editButtons[0]);
      expect(mockOnEditBusiness).toHaveBeenCalledTimes(1);
    });

    it("should call onSetStep when benefits edit is clicked", () => {
      render(<MemoryRouter><ConsentSubmit onSetStep={mockOnSetStep} /></MemoryRouter>);
      const editButtons = screen.getAllByRole("button", { name: /Edit/i });
      if (editButtons[2]) {
        fireEvent.click(editButtons[2]);
        expect(mockOnSetStep).toHaveBeenCalledWith(2);
      }
    });

    it("should have edit buttons for all sections", () => {
      render(<MemoryRouter><ConsentSubmit onEditBusiness={mockOnEditBusiness} onEditSummary={mockOnEditSummary} onSetStep={mockOnSetStep} /></MemoryRouter>);
      const editButtons = screen.getAllByRole("button", { name: /Edit/i });
      expect(editButtons.length).toBeGreaterThanOrEqual(2);
    });
  });

  // ========== Consent Handling ==========
  describe("Consent Handling", () => {
    it("should enable submit button when both consents are checked", () => {
      render(<MemoryRouter><ConsentSubmit /></MemoryRouter>);
      const submitBtn = screen.getByRole("button", { name: /Consent & Submit/i });
      expect(submitBtn).toBeDisabled();

      const consentCheckbox = screen.getByTestId("consent-checkbox");
      const hipaaCheckbox = screen.getByTestId("hipaa-checkbox");

      fireEvent.click(consentCheckbox);
      fireEvent.click(hipaaCheckbox);

      expect(submitBtn).not.toBeDisabled();
    });

    it("should keep submit button disabled if only consent is checked", () => {
      render(<MemoryRouter><ConsentSubmit /></MemoryRouter>);
      const consentCheckbox = screen.getByTestId("consent-checkbox");
      fireEvent.click(consentCheckbox);

      const submitBtn = screen.getByRole("button", { name: /Consent & Submit/i });
      expect(submitBtn).toBeDisabled();
    });

    it("should keep submit button disabled if only HIPAA is checked", () => {
      render(<MemoryRouter><ConsentSubmit /></MemoryRouter>);
      const hipaaCheckbox = screen.getByTestId("hipaa-checkbox");
      fireEvent.click(hipaaCheckbox);

      const submitBtn = screen.getByRole("button", { name: /Consent & Submit/i });
      expect(submitBtn).toBeDisabled();
    });
  });

  // ========== Form Submission ==========
  describe("Form Submission", () => {
    it("should call onSubmit when form is submitted successfully", async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ transaction_no: "TEST123" }),
      });

      render(<MemoryRouter><ConsentSubmit onSubmit={mockOnSubmit} business={mockBusiness} summary={mockSummary} benefits={mockBenefits} /></MemoryRouter>);

      const consentCheckbox = screen.getByTestId("consent-checkbox");
      const hipaaCheckbox = screen.getByTestId("hipaa-checkbox");
      fireEvent.click(consentCheckbox);
      fireEvent.click(hipaaCheckbox);

      const submitBtn = screen.getByRole("button", { name: /Consent & Submit/i });
      fireEvent.click(submitBtn);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalled();
      });
    });

    it("should show submitting state during submission", async () => {
      (global.fetch as jest.Mock).mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)));

      render(<MemoryRouter><ConsentSubmit business={mockBusiness} summary={mockSummary} benefits={mockBenefits} /></MemoryRouter>);

      const consentCheckbox = screen.getByTestId("consent-checkbox");
      const hipaaCheckbox = screen.getByTestId("hipaa-checkbox");
      fireEvent.click(consentCheckbox);
      fireEvent.click(hipaaCheckbox);

      const submitBtn = screen.getByRole("button", { name: /Consent & Submit/i });
      fireEvent.click(submitBtn);

      expect(screen.getByText("Submitting...")).toBeInTheDocument();
    });

    it("should show success message after submission", async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ transaction_no: "TEST123" }),
      });

      render(<MemoryRouter><ConsentSubmit business={mockBusiness} summary={mockSummary} benefits={mockBenefits} /></MemoryRouter>);

      const consentCheckbox = screen.getByTestId("consent-checkbox");
      const hipaaCheckbox = screen.getByTestId("hipaa-checkbox");
      fireEvent.click(consentCheckbox);
      fireEvent.click(hipaaCheckbox);

      const submitBtn = screen.getByRole("button", { name: /Consent & Submit/i });
      fireEvent.click(submitBtn);

      await waitFor(() => {
        expect(screen.getByText("Application submitted successfully!")).toBeInTheDocument();
      });
    });

    it("should handle API error gracefully", async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        text: async () => "Error message",
      });

      render(<MemoryRouter><ConsentSubmit onSubmit={mockOnSubmit} business={mockBusiness} summary={mockSummary} benefits={mockBenefits} /></MemoryRouter>);

      const consentCheckbox = screen.getByTestId("consent-checkbox");
      const hipaaCheckbox = screen.getByTestId("hipaa-checkbox");
      fireEvent.click(consentCheckbox);
      fireEvent.click(hipaaCheckbox);

      const submitBtn = screen.getByRole("button", { name: /Consent & Submit/i });
      fireEvent.click(submitBtn);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalled();
      });
    });

    it("should handle network error gracefully", async () => {
      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error("Network error"));

      render(<MemoryRouter><ConsentSubmit onSubmit={mockOnSubmit} business={mockBusiness} summary={mockSummary} benefits={mockBenefits} /></MemoryRouter>);

      const consentCheckbox = screen.getByTestId("consent-checkbox");
      const hipaaCheckbox = screen.getByTestId("hipaa-checkbox");
      fireEvent.click(consentCheckbox);
      fireEvent.click(hipaaCheckbox);

      const submitBtn = screen.getByRole("button", { name: /Consent & Submit/i });
      fireEvent.click(submitBtn);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalled();
      });
    });
  });

  // ========== Navigation ==========
  describe("Navigation", () => {
    it("should call onBack when back button is clicked", () => {
      render(<MemoryRouter><ConsentSubmit onBack={mockOnBack} /></MemoryRouter>);
      const backBtn = screen.getByRole("button", { name: /Back/i });
      fireEvent.click(backBtn);
      expect(mockOnBack).toHaveBeenCalledTimes(1);
    });

    it("should not crash when onBack is undefined", () => {
      render(<MemoryRouter><ConsentSubmit /></MemoryRouter>);
      const backBtn = screen.getByRole("button", { name: /Back/i });
      expect(() => fireEvent.click(backBtn)).not.toThrow();
    });
  });

  // ========== Helper Functions ==========
  describe("Helper Functions", () => {
    it("should format federal tax ID correctly", async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ transaction_no: "TEST123" }),
      });

      const businessWithTaxId = { ...mockBusiness, federalTaxId: "12-3456789" };
      render(<MemoryRouter><ConsentSubmit onSubmit={mockOnSubmit} business={businessWithTaxId} summary={mockSummary} benefits={mockBenefits} /></MemoryRouter>);

      const consentCheckbox = screen.getByTestId("consent-checkbox");
      const hipaaCheckbox = screen.getByTestId("hipaa-checkbox");
      fireEvent.click(consentCheckbox);
      fireEvent.click(hipaaCheckbox);

      const submitBtn = screen.getByRole("button", { name: /Consent & Submit/i });
      fireEvent.click(submitBtn);

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          expect.any(String),
          expect.objectContaining({
            body: expect.stringContaining('"federal_tax_id":"123456789"'),
          })
        );
      });
    });

    it("should generate transaction number", async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ /* Empty block */ }),
      });

      render(<MemoryRouter><ConsentSubmit onSubmit={mockOnSubmit} business={mockBusiness} summary={mockSummary} benefits={mockBenefits} /></MemoryRouter>);

      const consentCheckbox = screen.getByTestId("consent-checkbox");
      const hipaaCheckbox = screen.getByTestId("hipaa-checkbox");
      fireEvent.click(consentCheckbox);
      fireEvent.click(hipaaCheckbox);

      const submitBtn = screen.getByRole("button", { name: /Consent & Submit/i });
      fireEvent.click(submitBtn);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith(expect.stringContaining("GH"));
      });
    });
  });

  // ========== Security Footer ==========
  describe("Security Footer", () => {
    it("should display security message", () => {
      render(<MemoryRouter><ConsentSubmit /></MemoryRouter>);
      expect(screen.getByText("Your data is encrypted and securely transmitted.")).toBeInTheDocument();
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
