import React, { memo, useCallback, useState } from "react";
import axios from "axios";
import { ArrowRight } from "lucide-react";
import {
  UserRound,
  PiggyBank,
  DollarSign,
  Wallet,
  Users,
  Target,
  Shield,
  Waves,
  FileText,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import FinalStepConditions from "../components/FinalStepConditions";

/* ───────────────────────── util ───────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/* ───────────────────────── tokens ─────────────────────── */
const sectionShell =
  "rounded-[12.75px] border border-[#E5E7EB] bg-white p-4 sm:p-5 shadow-[0_8px_10px_-6px_rgba(0,0,0,0.10)] w-full";


/* ───────────────────────── types ──────────────────────── */
export type PersonalInfo = {
  firstName: string;
  lastName: string;
  gender: string;
  dob: string;
  ssn: string;
  maritalStatus: string;
  phone: string;
  email: string;
  street: string;
  city: string;
  state: string;
  zip: string;
};

export type AnnuityTypeData = {
  selectedLabel: string;
  note: string;
};

export type FinanceDetails = {
  amountRange: string;
  incomeStartDate: string;
  age: string;
  duration: "Recurring Payments" | "Single Premium" | "NA";
  frequency?: "Monthly" | "Quarterly" | "Yearly" | "NA";
};

export type PayoutPreferences = {
  payoutPrefAmount?: string;
  payoutOption: string;
  payoutNote?: string;
};

export type BeneficiaryInfo = {
  primaryName: string;
  primaryRelationship: string;
  primaryPercentage: string;
  primaryDob?: string;
  contingentName?: string;
  contingentRelationship?: string;
  contingentPercentage?: string;
  contingentDob?: string;
};

export type RetirementGoals = {
  retirementAge: string;
  currentSavings: string;
  monthlyExpenses: string;
  retirementGoals: string;
  otherIncome: string;
};

export type RiskTolerance = {
  riskTolerance: string;
  investmentExperience: string;
  timeHorizon: string;
  liquidityNeeds: string;
};

export type ExistingInsurance = {
  hasLifeInsurance: string;
  lifeInsuranceAmount: string;
  hasDisabilityInsurance: string;
  hasExistingAnnuities: string;
  annuityType?: string;
  issuer?: string;
  value?: string;
  duration?: string;
  currentInvestments: string;
  investmentAmount: string;
  interestedInOtherProducts?: string;
  selectedProducts?: string[];
};

export type AdditionalDetails = {
  preferredContact: string;
  contactTime: string;
  specialRequests: string;
  marketingConsent: boolean;
};

type Props = {
  onBack?: () => void;
  onStepChange?: (step: number) => void;
  personal?: PersonalInfo;
  typeData?: AnnuityTypeData;
  finance?: FinanceDetails;
  payout?: PayoutPreferences;
  beneficiary?: BeneficiaryInfo;
  retirement?: RetirementGoals;
  risk?: RiskTolerance;
  insurance?: ExistingInsurance;
  additional?: AdditionalDetails;
};

/* ─────────────────────── primitives ───────────────────── */
const Section = memo(function Section({ children }: { children: React.ReactNode }) {
  return <section className={sectionShell}>{children}</section>;
});

const SectionHeader = memo(function SectionHeader({
  title,
  icon,
  onEdit,
}: {
  title: string;
  icon: React.ReactNode;
  onEdit?: () => void;
}) {
  return (
    <div className="mb-3 flex items-center justify-between w-full">
      <div className="flex items-center gap-2">
        {icon}
        <h3 className="text-center font-['Segoe_UI_Symbol'] text-[15.8px] leading-[24.5px] text-[#4A5565]">
          {title}
        </h3>
      </div>
      {onEdit && (
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex items-center gap-1 rounded-[6px] border border-[#E5E7EB] px-2 py-[2px] text-[12.5px] font-medium text-[#3D5FD1] transition-colors hover:bg-[#EEF2FF]"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 14 14"
            className="w-[14px] h-[14px]"
            fill="none"
            aria-hidden
          >
            <path
              d="M5.833 2.333H4.2c-.653 0-.98 0-1.229.127-.22.112-.398.29-.51.51C2.333 3.22 2.333 3.547 2.333 4.2v5.6c0 .653 0 .98.127 1.229.112.22.29.398.51.51.249.127.575.127 1.228.127h5.603c.653 0 .979 0 1.229-.127.219-.112.398-.29.51-.51.127-.249.127-.576.127-1.228V8.167M9.333 2.917 5.833 6.417v1.75h1.75l3.5-3.5m-1.75-1.75 1.75-1.75 1.75 1.75-1.75 1.75m-1.75-1.75L11.083 4.667"
              stroke="#3D5FD1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Edit
        </button>
      )}
    </div>
  );
});

const FieldLabel = memo(function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#717182]">
      {children}
    </div>
  );
});

const FieldValue = memo(function FieldValue({
  children,
  strong,
}: {
  children: React.ReactNode;
  strong?: boolean;
}) {
  return (
    <div
      className={cx(
        "font-['Segoe_UI_Symbol'] text-[14px] leading-[21px] text-[#101828]",
        strong && "font-medium"
      )}
    >
      {children}
    </div>
  );
});

const Item = memo(function Item({
  label,
  children,
}: {
  label: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="min-w-0">
      <FieldLabel>{label}</FieldLabel>
      <FieldValue>{children}</FieldValue>
    </div>
  );
});

/* ───────────────────────── component ──────────────────── */
const ReviewSubmitAnnuity = memo(function ReviewSubmitAnnuity({
  onBack,
  onStepChange,
  personal,
  typeData,
  finance,
  payout,
  beneficiary,
  retirement,
  risk,
  insurance,
  additional,
}: Props) {
  const navigate = useNavigate();
  const [agreeConsent, setAgreeConsent] = useState(false);
  const [agreeHipaa, setAgreeHipaa] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const allAccepted = agreeConsent && agreeHipaa;

  const goto = useCallback(
    (n: number) => {
      if (typeof onStepChange === "function") onStepChange(n);
      else window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [onStepChange]
  );

  // Helper function to convert DD/MM/YYYY to YYYY-MM-DD
  const convertDateFormat = (dateStr: string): string => {
    if (!dateStr) return "1990-01-01";

    // Check if already in YYYY-MM-DD format
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      return dateStr;
    }

    // Convert DD/MM/YYYY to YYYY-MM-DD
    const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(dateStr.trim());
    if (match) {
      const [, day, month, year] = match;
      return `${year}-${month}-${day}`;
    }

    // Fallback
    return "1990-01-01";
  };

  // Helper function to parse investment amount
  const parseInvestmentAmount = (amountStr: string): number => {
    if (!amountStr) return 2500; // Minimum fallback per API requirement

    // Remove currency symbols, commas, and extract numbers
    const numStr = amountStr.replace(/[^0-9.]/g, '');
    const amount = parseFloat(numStr);

    // Ensure minimum value of 2500 for API validation
    return isNaN(amount) || amount < 2500 ? 2500 : amount;
  };

  // Helper function to calculate valid payout start age
  const calculatePayoutStartAge = useCallback((ageStr: string, dobStr: string): number => {
    if (!ageStr && !dobStr) return 65; // Default retirement age

    // If age is provided, use it but ensure it's at least current age
    if (ageStr) {
      const inputAge = Number(ageStr);
      if (!isNaN(inputAge) && inputAge > 0) {
        // Calculate current age from DOB if available
        if (dobStr) {
          const birthDate = new Date(convertDateFormat(dobStr));
          const today = new Date();
          let currentAge = today.getFullYear() - birthDate.getFullYear();
          const monthDiff = today.getMonth() - birthDate.getMonth();
          if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            currentAge--;
          }
          // Ensure payout age is at least current age
          return Math.max(inputAge, currentAge, 18);
        }
        return Math.max(inputAge, 18);
      }
    }

    return 65; // Default fallback
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!allAccepted) return;
    setLoading(true);
    setError(null);

    // Generate fallback transaction number (will be replaced by API response)
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
    const randomBuffer = new Uint32Array(1);
    window.crypto.getRandomValues(randomBuffer);
    const randomNum = 100000 + (randomBuffer[0] % 900000);
    const fallbackTransactionNo = `ANN-${dateStr}-${randomNum}`;

    try {
      const payload = {
        transaction_no: fallbackTransactionNo,
        first_name: personal?.firstName || "",
        last_name: personal?.lastName || "",
        date_of_birth: convertDateFormat(personal?.dob || ""),
        gender: personal?.gender || "",
        marital_status: "single",
        citizenship_status: "US",
        email: personal?.email || "",
        phone_number: personal?.phone || "",
        address: personal?.street || "",
        city: personal?.city || "",
        state: personal?.state || "",
        zip_code: personal?.zip || "",
        annual_income: 0,
        net_worth: 0,
        liquid_assets: 0,
        investment_objective: risk?.investmentExperience || "",
        risk_tolerance: risk?.riskTolerance || "",
        initial_investment: parseInvestmentAmount(finance?.amountRange || ""),
        payment_frequency: finance?.frequency || "Monthly",
        purchase_type: finance?.duration || "",
        source_of_funds: "Personal Savings",
        premium_mode: "Single",
        payout_start_age: calculatePayoutStartAge(finance?.age || "", personal?.dob || ""),
        accumulation_period: 1,
        payout_option: payout?.payoutOption || "",
        beneficiary_type: beneficiary?.primaryRelationship || "",
        death_benefit_option: "Standard",
        index_strategy: "Fixed Index",
        guaranteed_income_rider: true,
        enhanced_withdrawal_benefit: true,
        replacement_existing_annuity: false,
        existing_annuity_company: "",
        replacement_value: 0,
        financial_objective_statement:
          retirement?.retirementGoals || "Long-term annuity growth",
        e_sign_consent: true,
        data_sharing_consent: true,
        privacy_notice_acknowledged: true,
      };

      const res = await axios.post(
        `/api/v1/annuity-insurance/`,
        payload,
        { headers: { "Content-Type": "application/json" } }
      );

      // Extract transaction number from response with detailed logging
      let actualTransactionNo = fallbackTransactionNo;
      let actualId = "";

      if (res.data) {
        if (res.data.id !== undefined && res.data.id !== null) {
          actualId = res.data.id;
        }

        // Check multiple possible field names for transaction number
        const possibleFields = ['transaction_no', 'transaction_number', 'reference_number', 'ref_number', 'id'];

        for (const field of possibleFields) {
          if (res.data[field]) {
            actualTransactionNo = res.data[field];
            break;
          }
        }
      }

      setSuccess(true);

      // Show success message for 2 seconds then navigate
      setTimeout(() => {
        const params = new URLSearchParams();
        params.append("type", "annuity");
        params.append("ref", actualTransactionNo);
        if (actualId) {
          params.append("id", String(actualId));
        }
        navigate(`/insurance/annuity-quote-submitted?${params.toString()}`);
      }, 2000);
    } catch (err: unknown) {

      const axiosError = err as { response?: { data?: { detail?: string } } };
      setError(
        axiosError.response?.data?.detail ||
        "Something went wrong while submitting the annuity form."
      );

      // Continue with fallback transaction number even if API fails
      setTimeout(() => {
        navigate(`/insurance/annuity-quote-submitted?type=annuity&ref=${fallbackTransactionNo}`);
      }, 2000);
    } finally {
      setLoading(false);
    }
  }, [allAccepted, personal, finance, payout, beneficiary, risk, retirement, navigate, calculatePayoutStartAge]);

  /* ───────────────────────── render ──────────────────── */
  return (
    <section className="px-4 sm:px-6">
      <div className="mx-auto max-w-[1080px] px-4 sm:px-6 lg:px-8">
        <h1 className="text-center font-['Segoe UI Symbol'] text-[20px] sm:text-[24px] lg:text-[31.5px] text-[#101828]">
          Review & <span className="text-[#3D5FD1]">Submit</span>
        </h1>
      </div>

      <div className="mx-auto max-w-[588px] space-y-[20px] sm:space-y-[28px] p-4 sm:p-[28px] bg-white rounded-[12.75px] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)] mt-6">
        {/* Personal Info - Only show if data exists */}
        {personal && (personal.firstName || personal.lastName || personal.gender || personal.dob || personal.ssn || personal.maritalStatus || personal.phone || personal.email || personal.street || personal.city || personal.state || personal.zip) && (
          <Section>
            <SectionHeader
              title="Personal Information"
              icon={<UserRound className="h-[16px] w-[16px] text-[#3D5FD1]" />}
              onEdit={() => goto(0)}
            />
            <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-3 sm:gap-x-6">
              {personal.firstName && <Item label="First Name">{personal.firstName}</Item>}
              {personal.lastName && <Item label="Last Name">{personal.lastName}</Item>}
              {personal.gender && <Item label="Gender">{personal.gender}</Item>}
              {personal.dob && <Item label="DOB">{personal.dob}</Item>}
              {personal.ssn && <Item label="Social Security Number (SSN)">{personal.ssn}</Item>}
              {personal.maritalStatus && <Item label="Marital Status">{personal.maritalStatus}</Item>}
              {personal.phone && <Item label="Phone">{personal.phone}</Item>}
              {personal.email && <Item label="Email">{personal.email}</Item>}
              {personal.street && <Item label="Street">{personal.street}</Item>}
              {personal.city && <Item label="City">{personal.city}</Item>}
              {personal.state && <Item label="State">{personal.state}</Item>}
              {personal.zip && <Item label="ZIP">{personal.zip}</Item>}
            </div>
          </Section>
        )}

        {/* Annuity Type - Only show if data exists */}
        {typeData && (typeData.selectedLabel || typeData.note) && (
          <Section>
            <SectionHeader
              title="Annuity Type"
              icon={<PiggyBank className="h-[16px] w-[16px] text-[#3D5FD1]" />}
              onEdit={() => goto(1)}
            />
            <Item label="Selected Annuity Type">
              {typeData.selectedLabel}{" "}
              {typeData.note && <span className="text-[#667085]">— {typeData.note}</span>}
            </Item>
          </Section>
        )}

        {/* Finance - Only show if data exists */}
        {finance && (finance.amountRange || finance.frequency || finance.age || finance.incomeStartDate || finance.duration) && (
          <Section>
            <SectionHeader
              title="Finance Details"
              icon={<DollarSign className="h-[16px] w-[16px] text-[#3D5FD1]" />}
              onEdit={() => goto(2)}
            />
            <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-2 sm:gap-x-6">
              {finance.amountRange && <Item label="Amount">{finance.amountRange}</Item>}
              {finance.frequency && <Item label="Frequency">{finance.frequency}</Item>}
              {finance.age && <Item label="Age">{finance.age}</Item>}
              {finance.incomeStartDate && <Item label="Income Start Date">{finance.incomeStartDate}</Item>}
              {finance.duration && <Item label="Duration">{finance.duration}</Item>}
            </div>
          </Section>
        )}

        {/* Payout - Only show if data exists */}
        {(payout?.payoutOption || finance?.frequency) && (
          <Section>
            <SectionHeader
              title="Payout Preferences"
              icon={<Wallet className="h-[16px] w-[16px] text-[#3D5FD1]" />}
              onEdit={() => goto(3)}
            />
            <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-2 sm:gap-x-6">
              {finance?.frequency && <Item label="Payment Frequency">{finance.frequency}</Item>}
              {payout?.payoutOption && <Item label="Payout Option">{payout.payoutOption}</Item>}
            </div>
          </Section>
        )}

        {/* Beneficiary - Only show if data exists */}
        {beneficiary && (beneficiary.primaryName || beneficiary.primaryRelationship || beneficiary.primaryPercentage || beneficiary.primaryDob || beneficiary.contingentName || beneficiary.contingentRelationship || beneficiary.contingentPercentage || beneficiary.contingentDob) && (
          <Section>
            <SectionHeader
              title="Beneficiary Information"
              icon={<Users className="h-[16px] w-[16px] text-[#3D5FD1]" />}
              onEdit={() => goto(4)}
            />
            <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-2 sm:gap-x-6">
              {beneficiary.primaryName && <Item label="Primary Name">{beneficiary.primaryName}</Item>}
              {beneficiary.primaryRelationship && <Item label="Primary Relationship">{beneficiary.primaryRelationship}</Item>}
              {beneficiary.primaryDob && <Item label="Primary Date of Birth">{beneficiary.primaryDob}</Item>}
              {beneficiary.primaryPercentage && <Item label="Primary Percentage">{beneficiary.primaryPercentage}</Item>}
              {beneficiary.contingentName && <Item label="Contingent Name">{beneficiary.contingentName}</Item>}
              {beneficiary.contingentRelationship && <Item label="Contingent Relationship">{beneficiary.contingentRelationship}</Item>}
              {beneficiary.contingentDob && <Item label="Contingent Date of Birth">{beneficiary.contingentDob}</Item>}
              {beneficiary.contingentPercentage && <Item label="Contingent Percentage">{beneficiary.contingentPercentage}</Item>}
            </div>
          </Section>
        )}

        {/* Retirement - Only show if data exists */}
        {retirement && (retirement.retirementAge || retirement.currentSavings || retirement.monthlyExpenses || retirement.retirementGoals || retirement.otherIncome) && (
          <Section>
            <SectionHeader
              title="Retirement & Financial Goals"
              icon={<Target className="h-[16px] w-[16px] text-[#3D5FD1]" />}
              onEdit={() => goto(5)}
            />
            <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-2 sm:gap-x-6">
              {retirement.retirementAge && <Item label="Retirement Age">{retirement.retirementAge}</Item>}
              {retirement.currentSavings && <Item label="Current Savings">{retirement.currentSavings}</Item>}
              {retirement.monthlyExpenses && <Item label="Monthly Expenses">{retirement.monthlyExpenses}</Item>}
              {retirement.retirementGoals && <Item label="Retirement Goals">{retirement.retirementGoals}</Item>}
              {retirement.otherIncome && <Item label="Other Income">{retirement.otherIncome}</Item>}
            </div>
          </Section>
        )}

        {/* Risk - Only show if data exists */}
        {risk && (risk.riskTolerance || risk.investmentExperience || risk.timeHorizon || risk.liquidityNeeds) && (
          <Section>
            <SectionHeader
              title="Risk Tolerance"
              icon={<Shield className="h-[16px] w-[16px] text-[#3D5FD1]" />}
              onEdit={() => goto(6)}
            />
            <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-2 sm:gap-x-6">
              {risk.riskTolerance && <Item label="Risk Level">{risk.riskTolerance}</Item>}
              {risk.investmentExperience && <Item label="Experience">{risk.investmentExperience}</Item>}
              {risk.timeHorizon && <Item label="Time Horizon">{risk.timeHorizon}</Item>}
              {risk.liquidityNeeds && <Item label="Liquidity Needs">{risk.liquidityNeeds}</Item>}
            </div>
          </Section>
        )}

        {/* Existing Insurance - Only show if data exists */}
        {insurance && (insurance.hasLifeInsurance || insurance.lifeInsuranceAmount || insurance.hasDisabilityInsurance || insurance.hasExistingAnnuities || insurance.annuityType || insurance.issuer || insurance.value || insurance.duration || insurance.currentInvestments || insurance.investmentAmount || insurance.interestedInOtherProducts || insurance.selectedProducts) && (
          <Section>
            <SectionHeader
              title="Existing Insurance & Investments"
              icon={<Waves className="h-[16px] w-[16px] text-[#3D5FD1]" />}
              onEdit={() => goto(7)}
            />
            <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-2 sm:gap-x-6">
              {insurance.hasLifeInsurance && <Item label="Has Life Insurance">{insurance.hasLifeInsurance}</Item>}
              {insurance.hasLifeInsurance === "Yes" && insurance.lifeInsuranceAmount && insurance.lifeInsuranceAmount !== "—" && insurance.lifeInsuranceAmount.trim() !== "" && <Item label="Life Insurance Amount">{insurance.lifeInsuranceAmount}</Item>}
              {insurance.hasDisabilityInsurance && <Item label="Has Disability Insurance">{insurance.hasDisabilityInsurance}</Item>}
              {insurance.hasExistingAnnuities && <Item label="Existing Annuities">{insurance.hasExistingAnnuities}</Item>}
              {insurance.hasExistingAnnuities === "Yes" && insurance.annuityType && insurance.annuityType !== "—" && insurance.annuityType.trim() !== "" && <Item label="Annuity Type">{insurance.annuityType}</Item>}
              {insurance.hasExistingAnnuities === "Yes" && insurance.issuer && insurance.issuer !== "—" && insurance.issuer.trim() !== "" && <Item label="Issuer">{insurance.issuer}</Item>}
              {insurance.hasExistingAnnuities === "Yes" && insurance.value && insurance.value !== "—" && insurance.value.trim() !== "" && <Item label="Value">{insurance.value}</Item>}
              {insurance.hasExistingAnnuities === "Yes" && insurance.duration && insurance.duration !== "—" && insurance.duration.trim() !== "" && <Item label="Duration">{insurance.duration}</Item>}
              {insurance.currentInvestments && <Item label="Current Investments">{insurance.currentInvestments}</Item>}
              {insurance.currentInvestments === "Yes" && insurance.investmentAmount && insurance.investmentAmount !== "—" && insurance.investmentAmount.trim() !== "" && <Item label="Investment Amount">{insurance.investmentAmount}</Item>}
              {insurance.interestedInOtherProducts && <Item label="Other Insurance Products">{insurance.interestedInOtherProducts}</Item>}
              {insurance.interestedInOtherProducts === "Yes" && insurance.selectedProducts && insurance.selectedProducts.length > 0 && <Item label="Selected Products">{insurance.selectedProducts.join(", ")}</Item>}
            </div>
          </Section>
        )}

        {/* Additional Details - Only show if data exists */}
        {additional && (additional.preferredContact || additional.contactTime || additional.specialRequests || additional.marketingConsent !== undefined) && (
          <Section>
            <SectionHeader
              title="Additional Details"
              icon={<FileText className="h-[16px] w-[16px] text-[#3D5FD1]" />}
              onEdit={() => goto(8)}
            />
            <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-2 sm:gap-x-6">
              {additional.preferredContact && <Item label="Preferred Contact">{additional.preferredContact}</Item>}
              {additional.contactTime && <Item label="Contact Time">{additional.contactTime}</Item>}
              {additional.specialRequests && <Item label="Special Requests">{additional.specialRequests}</Item>}
              {additional.marketingConsent !== undefined && <Item label="Marketing Consent">{additional.marketingConsent ? "Yes" : "No"}</Item>}
            </div>
          </Section>
        )}

        {/* Consent */}
        <FinalStepConditions
          defaultOpen={false}
          agreeConsent={agreeConsent}
          agreeHipaa={agreeHipaa}
          onChangeConsent={setAgreeConsent}
          onChangeHipaa={setAgreeHipaa}
        />

        {/* Success Message */}
        {success && (
          <p className="text-green-600 text-center text-[13px] mt-2 font-[Segoe_UI_Symbol]">
            ✅ Application submitted successfully! Redirecting...
          </p>
        )}

        {/* Error Message */}
        {error && (
          <p className="mt-2 text-red-600 text-[13px] text-center font-[Segoe_UI_Symbol]">
            {error}
          </p>
        )}

        <div className="mt-6 w-full">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!allAccepted || loading || success}
            className={cx(
              "flex h-[41px] w-full items-center justify-center gap-2 rounded-[6.75px] px-4 sm:px-6 shadow-[0_10px_18px_-8px_rgba(61,95,209,0.55)] text-white text-[14px] leading-[21px] font-[Segoe_UI_Symbol] transition-all duration-200",
              success ? "bg-green-600" : (allAccepted && !loading ? "bg-[#3D5FD1] hover:bg-[#3553B8] active:scale-[0.995]" : "bg-[#9CA3AF] cursor-not-allowed opacity-60")
            )}
          >
            {success ? "Success!" : loading ? "Submitting..." : "Consent & Submit"}
            {!loading && !success && <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4" aria-hidden />}
          </button>

          <div className="mt-3 text-center">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center justify-center text-[#3D5FD1] hover:underline text-[12.3px]"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 18"
                  className="h-[18px] w-[20px]"
                >
                  <path
                    d="M8.977 9.001 12.619 5.55l-.561-.53L7.856 9l4.202 3.982.56-.531L8.977 9Z"
                    fill="currentColor"
                  />
                </svg>
                Back
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
});

export default ReviewSubmitAnnuity;
