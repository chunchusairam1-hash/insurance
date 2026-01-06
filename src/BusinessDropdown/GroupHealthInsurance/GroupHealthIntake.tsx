import React, { memo, useCallback, useReducer, useState } from "react";
import { formatPhoneNumber, formatFEIN, formatZip } from "../../components/shared/ReviewUtils";
import { ArrowRight, Info } from "lucide-react";
import { HealthStepProgressBar } from "../../components/StepProgressBarLiability";
import StatsSatisfaction from "../../components/StatsSatisfaction";
import HeaderBar from "../../components/HeadersBar";
import EmployeeCoverage, { type EmployeeCoverageForm } from "./EmployeeCoverage";
import CurrentBenefits, { type CurrentBenefitsForm } from "./CurrentBenefits";
import ConsentSubmit, { type BusinessInfo, type ApplicationSummary } from "./ConsentSubmit";
import { useNavigate } from "react-router-dom";



/** tiny util */
const cx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");


/* ───────────────────────── state ───────────────────────── */
type FormState = {
  companyName: string;
  industry: string;
  ein: string;
  contactPerson: string;
  contactPhone: string;
  contactEmail: string;
  contactMethod: "Phone" | "Email" | "Phone & Email";
  street: string;
  city: string;
  state: string;
  zip: string;
};

type ValidationErrors = {
  companyName?: string;
  industry?: string;
  ein?: string;
  contactPerson?: string;
  contactPhone?: string;
  contactEmail?: string;
  street?: string;
  city?: string;
  state?: string;
  zip?: string;
};

type AllFormData = {
  companyInfo: FormState;
  employeeCoverage: EmployeeCoverageForm;
  currentBenefits: CurrentBenefitsForm;
};

type Action =
  | { type: "SET"; name: keyof FormState; value: string }
  | { type: "RESET" };

const initialForm: FormState = {
  companyName: "",
  industry: "",
  ein: "",
  contactPerson: "",
  contactPhone: "",
  contactEmail: "",
  contactMethod: "Phone",
  street: "",
  city: "",
  state: "",
  zip: "",
};

function reducer(state: FormState, action: Action): FormState {
  switch (action.type) {
    case "SET":
      return { ...state, [action.name]: action.value };
    case "RESET":
      return initialForm;
    default:
      return state;
  }
}

/* ───────────────────── design tokens ───────────────────── */
const cardCls =
  "mx-auto w-full max-w-[588px] flex flex-col gap-3 rounded-[12.75px] bg-white " +
  "p-4 sm:p-[28px] sm:pt-[27px] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]";

const titleCls =
  "text-center font-['Segoe_UI_Symbol'] text-[22px] sm:text-[26px] lg:text-[31.5px] " +
  "leading-[26px] sm:leading-[30px] lg:leading-[35px] text-[#101828]";

const labelCls =
  "mb-1 block font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#364153]";

const inputCls =
  "h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white px-3 " +
  "font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] " +
  "outline-none placeholder:text-[#99A1AF] focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

const getInputCls = (hasError?: boolean) => cx(
  inputCls,
  hasError ? "border-red-500" : ""
);

const selectCls =
  "h-[33px] w-full appearance-none [-moz-appearance:none] bg-white bg-none " +
  "rounded-[6.75px] border border-[#E5E7EB] px-[11.5px] pr-[36px] text-left " +
  "font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#364153] " +
  "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

const getSelectCls = (hasError?: boolean) => cx(
  selectCls,
  hasError ? "border-red-500" : ""
);

const caretBase =
  "pointer-events-none absolute right-[11.5px] top-1/2 -translate-y-1/2 h-[14px] w-[14px] text-[#717182] opacity-50";

/* chip/radio */
const chip =
  "flex h-[33px] items-center justify-between rounded-[6.75px] border px-3 " +
  "text-[13px] font-['Segoe_UI_Symbol'] transition-colors";
const chipOn =
  "border-[#96A3F1] bg-[#F5F7FF] text-[#3D5FD1] shadow-[0_2px_6px_rgba(61,95,209,0.20)]";
const chipOff = "border-[#F3F3F5] bg-[#F9FAFB] text-[#717182]";

const CTA =
  "mt-2 flex h-[41px] w-full items-center justify-center gap-[6px] rounded-[6.75px] " +
  "bg-[#3D5FD1] px-4 py-[10px] font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] " +
  "leading-[19px] sm:leading-[21px] text-white transition-colors hover:bg-[#3553B7] " +
  "focus:outline-none focus:ring-2 focus:ring-blue-100";

/* ──────────────────────── atoms ───────────────────────── */
const SelectBox = memo(function SelectBox({
  value,
  onChange,
  options,
  placeholder,
  error,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder?: string;
  error?: boolean;
}) {
  return (
    <div className="relative">
      <select
        className={getSelectCls(error)}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="" disabled hidden>
          {placeholder || "Select"}
        </option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      {/* caret */}
      <svg className={caretBase} viewBox="0 0 15 15" fill="none" aria-hidden="true">
        <path
          d="M4 5.75L7.5 9.25L11 5.75"
          stroke="currentColor"
          strokeWidth="1.16667"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
});

const ChipRadio = memo(function ChipRadio({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cx(chip, active ? chipOn : chipOff)}
    >
      <span>{label}</span>
      <span
        className={cx(
          "inline-flex h-[14px] w-[14px] items-center justify-center rounded-full border",
          active ? "border-[#3D5FD1]" : "border-gray-300"
        )}
      >
        <span
          className={cx(
            "block h-[8px] w-[8px] rounded-full",
            active ? "bg-[#3D5FD1]" : "bg-transparent"
          )}
        />
      </span>
    </button>
  );
});

/* ───────────────────────── page ───────────────────────── */
const GroupHealthIntake = memo(function GroupHealthIntake() {
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [state, dispatch] = useReducer(reducer, initialForm);
  const [errors, setErrors] = useState<ValidationErrors>({ /* Empty block */ });
  const [allData, setAllData] = useState<AllFormData>({
    companyInfo: initialForm,
    employeeCoverage: {
      numEmployees: "",
      numInsured: "",
      coverages: [],
      startDate: "",
      currentCarrier: "",
      planType: "",
    },
    currentBenefits: {
      monthlyPremium: "",
      averageAge: "",
      censusFile: null,
      contributionStrategy: "",
      waitingPeriod: "",
      brokerInvolved: "",
      brokerName: "",
      notes: "",
    },
  });

  const setField = useCallback(
    (name: keyof FormState, value: string) => {
      dispatch({ type: "SET", name, value });
      if (errors[name as keyof ValidationErrors]) {
        setErrors(prev => ({ ...prev, [name]: undefined }));
      }
    },
    [errors]
  );

  const onChange =
    (name: keyof FormState) =>
      (e: React.ChangeEvent<HTMLInputElement>) => {
        let value = e.target.value;
        if (name === "contactPhone") {
          value = formatPhoneNumber(value);
        } else if (name === "ein") {
          value = formatFEIN(value);
        } else if (name === "zip") {
          value = formatZip(value);
        }
        setField(name, value);
      };

  const industries = [
    "Technology",
    "Healthcare",
    "Retail",
    "Manufacturing",
    "Logistics",
    "Finance",
  ];

  const validateForm = useCallback((): boolean => {
    const newErrors: ValidationErrors = { /* Empty block */ };

    // Company name validation
    if (!state.companyName.trim()) {
      newErrors.companyName = "Company name is required";
    } else if (state.companyName.length < 2) {
      newErrors.companyName = "Company name must be at least 2 characters";
    } else if (state.companyName.length > 100) {
      newErrors.companyName = "Company name must be less than 100 characters";
    }

    // Industry validation
    if (!state.industry) {
      newErrors.industry = "Industry selection is required";
    }

    // EIN validation (optional but must be valid if provided)
    if (state.ein.trim() && !/^\d{2}-\d{7}$/.test(state.ein)) {
      newErrors.ein = "EIN must be in format XX-XXXXXXX";
    }

    // Contact person validation
    if (!state.contactPerson.trim()) {
      newErrors.contactPerson = "Contact person name is required";
    } else if (state.contactPerson.length < 2) {
      newErrors.contactPerson = "Contact name must be at least 2 characters";
    } else if (!/^[a-zA-Z\s.'-]+$/.test(state.contactPerson)) {
      newErrors.contactPerson = "Contact name can only contain letters, spaces, periods, apostrophes, and hyphens";
    }

    // Phone validation
    if (!state.contactPhone.trim()) {
      newErrors.contactPhone = "Contact phone is required";
    } else {
      const phoneDigits = state.contactPhone.replace(/\D/g, "");
      if (phoneDigits.length !== 10) {
        newErrors.contactPhone = "Phone number must be 10 digits";
      }
    }

    // Email validation
    if (!state.contactEmail.trim()) {
      newErrors.contactEmail = "Contact email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.contactEmail)) {
      newErrors.contactEmail = "Please enter a valid email address";
    } else if (state.contactEmail.length > 100) {
      newErrors.contactEmail = "Email address must be less than 100 characters";
    }

    // Address validations
    if (!state.street.trim()) {
      newErrors.street = "Street address is required";
    } else if (state.street.length < 5) {
      newErrors.street = "Please provide a complete street address";
    }

    if (!state.city.trim()) {
      newErrors.city = "City is required";
    } else if (state.city.length < 2) {
      newErrors.city = "Please provide a valid city name";
    } else if (!/^[a-zA-Z\s.'-]+$/.test(state.city)) {
      newErrors.city = "City name can only contain letters, spaces, periods, apostrophes, and hyphens";
    }

    if (!state.state) {
      newErrors.state = "State selection is required";
    }

    if (!state.zip.trim()) {
      newErrors.zip = "ZIP code is required";
    } else if (!/^\d{5}(-\d{4})?$/.test(state.zip)) {
      newErrors.zip = "ZIP code must be 5 digits or 5+4 format (12345 or 12345-6789)";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [state]);

  const handleCompanyInfoContinue = useCallback(() => {
    if (validateForm()) {
      setAllData(prev => ({ ...prev, companyInfo: state }));
      setStep(1);
    }
  }, [validateForm, state]);

  const handleEmployeeCoverageContinue = useCallback((data: EmployeeCoverageForm) => {
    setAllData(prev => ({ ...prev, employeeCoverage: data }));
    setStep(2);
  }, []);

  const handleCurrentBenefitsContinue = useCallback((data: CurrentBenefitsForm) => {
    setAllData(prev => ({ ...prev, currentBenefits: data }));
    setStep(3);
  }, []);

  const navigate = useNavigate();

  const handleSubmit = useCallback((transactionNo?: string, recordId?: string) => {
    const params = new URLSearchParams();
    if (transactionNo) {
      params.set("ref", transactionNo);
    }
    if (recordId) {
      params.set("id", recordId);
    }
    params.set("type", "group-health");
    const finalUrl = `/insurance/group-health-quote-submitted?${params.toString()}`;
    navigate(finalUrl);
  }, [navigate]);

  const handleEditBusiness = useCallback(() => {
    setStep(0);
  }, []);

  const handleEditSummary = useCallback(() => {
    setStep(1);
  }, []);

  const handleEditBenefits = useCallback(() => {
    setStep(2);
  }, []);

  const handleBack = useCallback(() => {
    setStep(prev => Math.max(0, prev - 1) as 0 | 1 | 2 | 3);
  }, []);

  const handleSetStep = useCallback((step: number) => {
    setStep(step as 0 | 1 | 2 | 3);
  }, []);

  if (step === 1) {
    return (
      <div className="min-h-screen bg-[#F9FAFB]">
        <HeaderBar />
        <HealthStepProgressBar step={step} />
        <EmployeeCoverage
          onBack={handleBack}
          onContinue={handleEmployeeCoverageContinue}
        />
        <StatsSatisfaction />
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className="min-h-screen bg-[#F9FAFB]">
        <HeaderBar />
        <HealthStepProgressBar step={step} />
        <CurrentBenefits
          onBack={handleBack}
          onContinue={handleCurrentBenefitsContinue}
        />
        <StatsSatisfaction />
      </div>
    );
  }

  if (step === 3) {
    const businessInfo: BusinessInfo = {
      businessName: allData.companyInfo.companyName,
      industryType: allData.companyInfo.industry,
      federalTaxId: allData.companyInfo.ein,
      groupType: "Corporation",
      contactName: allData.companyInfo.contactPerson,
      contactEmail: allData.companyInfo.contactEmail,
      contactMobile: allData.companyInfo.contactPhone,
      contactMethod: allData.companyInfo.contactMethod,
      street: allData.companyInfo.street,
      city: allData.companyInfo.city,
      state: allData.companyInfo.state,
      zip: allData.companyInfo.zip,
    };

    const applicationSummary: ApplicationSummary = {
      eligibleEmployees: allData.employeeCoverage.numEmployees,
      employeesToBeInsured: allData.employeeCoverage.numInsured,
      effectiveDate: allData.employeeCoverage.startDate,
      currentPlanType: allData.employeeCoverage.planType,
      currentCarrier: allData.employeeCoverage.currentCarrier,
      coverageTypes: allData.employeeCoverage.coverages.join(", "),
    };

    return (
      <div className="min-h-screen bg-[#F9FAFB]">
        <HeaderBar />
        <HealthStepProgressBar step={step} />
        <ConsentSubmit
          business={businessInfo}
          summary={applicationSummary}
          benefits={allData.currentBenefits}
          onBack={handleBack}
          onSubmit={handleSubmit}
          onEditBusiness={handleEditBusiness}
          onEditSummary={handleEditSummary}
          onEditBenefits={handleEditBenefits}
          onSetStep={handleSetStep}
        />
      </div>
    );
  }

  return (
    <div className="min-h-[1248px] bg-[#F9FAFB]">
      <HeaderBar />
      <HealthStepProgressBar step={step} />

      {/* Title */}
      <div className="mx-auto max-w-[1080px] px-4 sm:px-6 lg:px-8">
        <h1 className={titleCls}>
          Who needs <span className="text-[#3D5FD1]">Group Health Insurance?</span>
        </h1>
        <p className="mt-1 flex items-center justify-center gap-1 text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#009689]">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12" className="h-3 w-3" fill="none">
            <g clipPath="url(#clip0)">
              <path d="M6 3V6L8 7M11 6C11 8.761 8.761 11 6 11S1 8.761 1 6 3.239 1 6 1s5 2.239 5 5Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
            </g>
            <defs><clipPath id="clip0"><rect width="12" height="12" /></clipPath></defs>
          </svg>
          Est. 2 minutes
        </p>
      </div>

      {/* Card */}
      <main className="mx-auto w-full max-w-[1080px] px-4 sm:px-6 lg:px-8 pb-10 pt-3">
        <div className={cardCls}>
          {/* Row 1 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Company Name *</label>
              <input
                className={getInputCls(!!errors.companyName)}
                value={state.companyName}
                onChange={onChange("companyName")}
                placeholder="Enter company name"
              />
              {errors.companyName && (
                <p className="mt-1 text-[12px] text-red-500">{errors.companyName}</p>
              )}
            </div>
            <div>
              <label className={labelCls}>Industry / SIC Code *</label>
              <SelectBox
                value={state.industry}
                onChange={(v) => setField("industry", v)}
                options={industries}
                placeholder="Select industry type"
                error={!!errors.industry}
              />
              {errors.industry && (
                <p className="mt-1 text-[12px] text-red-500">{errors.industry}</p>
              )}
            </div>
          </div>

          {/* Row 2 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center gap-2">
                <label className={labelCls}>Federal Tax ID (EIN)</label>
                <span className="text-[12px] text-[#99A1AF] font-['Segoe_UI_Symbol']">
                  (Optional)
                </span>
              </div>
              <input
                className={getInputCls(!!errors.ein)}
                placeholder="XX-XXXXXXX"
                value={state.ein}
                onChange={onChange("ein")}
              />
              {errors.ein && (
                <p className="mt-1 text-[12px] text-red-500">{errors.ein}</p>
              )}
            </div>
            <div>
              <label className={labelCls}>Contact Person Name *</label>
              <input
                className={getInputCls(!!errors.contactPerson)}
                value={state.contactPerson}
                onChange={onChange("contactPerson")}
                placeholder="Enter contact person name"
              />
              {errors.contactPerson && (
                <p className="mt-1 text-[12px] text-red-500">{errors.contactPerson}</p>
              )}
            </div>
          </div>

          {/* Row 3 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Contact Phone *</label>
              <input
                className={getInputCls(!!errors.contactPhone)}
                placeholder="(123) 456-7890"
                value={state.contactPhone}
                onChange={onChange("contactPhone")}
              />
              {errors.contactPhone && (
                <p className="mt-1 text-[12px] text-red-500">{errors.contactPhone}</p>
              )}
            </div>
            <div>
              <div className="flex items-center gap-1">
                <label className={labelCls}>Contact Email *</label>
                <Info className="h-3 w-3 text-gray-400" aria-hidden />
              </div>
              <input
                className={getInputCls(!!errors.contactEmail)}
                placeholder="Enter Email"
                value={state.contactEmail}
                onChange={onChange("contactEmail")}
                type="email"
              />
              {errors.contactEmail && (
                <p className="mt-1 text-[12px] text-red-500">{errors.contactEmail}</p>
              )}
            </div>
          </div>

          {/* Preferred Contact Method */}
          <div className="w-full">
            <label className={labelCls}>Preferred Contact Method</label>
            <div className="mt-1 grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(["Phone", "Email", "Phone & Email"] as const).map((m) => (
                <ChipRadio
                  key={m}
                  label={m}
                  active={state.contactMethod === m}
                  onClick={() => setField("contactMethod", m)}
                />
              ))}
            </div>
          </div>

          {/* Address */}
          <div className="w-full">
            <label className={labelCls}>Company Address *</label>
            <div className="mt-1 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
              <div>
                <input
                  className={getInputCls(!!errors.street)}
                  placeholder="Street Address"
                  value={state.street}
                  onChange={onChange("street")}
                />
                {errors.street && (
                  <p className="mt-1 text-[12px] text-red-500">{errors.street}</p>
                )}
              </div>
              <div>
                <input
                  className={getInputCls(!!errors.city)}
                  placeholder="City"
                  value={state.city}
                  onChange={onChange("city")}
                />
                {errors.city && (
                  <p className="mt-1 text-[12px] text-red-500">{errors.city}</p>
                )}
              </div>
              <div className="relative">
                <SelectBox
                  value={state.state}
                  onChange={(v) => setField("state", v)}
                  options={[
                    "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA", "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA",
                    "ME", "MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ", "NM", "NY", "NC", "ND", "OH", "OK",
                    "OR", "PA", "RI", "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY",
                  ]}
                  placeholder="Select State"
                  error={!!errors.state}
                />
                {errors.state && (
                  <p className="mt-1 text-[12px] text-red-500">{errors.state}</p>
                )}
              </div>
              <div>
                <input
                  className={getInputCls(!!errors.zip)}
                  placeholder="Zip Code"
                  value={state.zip}
                  onChange={onChange("zip")}
                />
                {errors.zip && (
                  <p className="mt-1 text-[12px] text-red-500">{errors.zip}</p>
                )}
              </div>
            </div>
          </div>

          {/* CTA */}
          <button type="button" className={CTA} onClick={handleCompanyInfoContinue}>
            Get Started <ArrowRight className="h-4 w-4" />
          </button>

          <p className="mt-1 flex items-center justify-center gap-1 text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#009689]">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" className="h-4 w-4" aria-hidden>
              <path d="M10.318 8.594 11.328 14.278c.011.067.002.136-.026.197a.36.36 0 0 1-.134.147.34.34 0 0 1-.194.044.34.34 0 0 1-.185-.075L8.401 12.8a.67.67 0 0 0-.399-.133.67.67 0 0 0-.399.133L5.212 14.59a.34.34 0 0 1-.216.074.34.34 0 0 1-.194-.044.36.36 0 0 1-.134-.147.39.39 0 0 1-.026-.197L5.682 8.594" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M8 9.334a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Only certified expert will assist you
          </p>
        </div>

        {/* Legal */}
        <p className="mx-auto mt-4 max-w-[720px] px-4 text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#009689]">
          By clicking, you agree to our{" "}
          <a className="text-[#3D5FD1] underline" href="#">Privacy Policy</a>,{" "}
          <a className="text-[#3D5FD1] underline" href="#">Terms of Use</a> &amp;{" "}
          <a className="text-[#3D5FD1] underline" href="#">Disclaimers</a>.
        </p>
      </main>
      <StatsSatisfaction />
    </div>
  );
});

export default GroupHealthIntake;
