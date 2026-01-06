import React, { memo, useCallback, useReducer, useState } from "react";
import { formatPhoneNumber, formatFEIN, formatZip } from "../../components/shared/ReviewUtils";
import { ArrowRight, Info } from "lucide-react";

import HeaderBar from "../../components/HeadersBar";
import StatsSatisfaction from "../../components/StatsSatisfaction";


import { useNavigate } from "react-router-dom";


import { StepProgressBarLife } from "../../components/StepProgressBarLiability";
import EmployeeCoverageLife, { type EmployeeCoverageLifeForm } from "./EmployeeCoverageLife";

import ConsentSubmitLife, { type BusinessInfo, type ApplicationSummary, type CurrentBenefitsInfo } from "./ConsentSubmitLife";
import CurrentBenefitsCoverage, { type CurrentBenefitsCoverageForm } from "./CurrentBenefitsCoverage";

/* tiny util */
type ValidationErrors = {
  [K in keyof FormState]?: string;
};


/* ───────────────────────── state ───────────────────────── */
type FormState = {
  companyName: string;
  industry: string;
  groupType: string;
  ein: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  contactPerson: string;
  contactEmail: string;
  contactPhone: string;
};

type Action =
  | { type: "SET"; name: keyof FormState; value: string }
  | { type: "RESET" };

const initialForm: FormState = {
  companyName: "",
  industry: "",
  groupType: "",
  ein: "",
  street: "",
  city: "",
  state: "",
  zip: "",
  contactPerson: "",
  contactEmail: "",
  contactPhone: "",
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
const titleCls =
  "text-center font-['Segoe_UI_Symbol'] text-[22px] sm:text-[26px] lg:text-[31.5px] " +
  "leading-[26px] sm:leading-[30px] lg:leading-[35px] text-[#101828]";

const cardCls =
  "mx-auto w-full max-w-[588px] flex flex-col gap-3 rounded-[12.75px] bg-white " +
  "p-4 sm:p-[28px] sm:pt-[27px] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]";

const labelCls =
  "mb-1 block font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#364153]";

const getInputCls = (hasError: boolean) =>
  "h-[33px] w-full rounded-[6.75px] border bg-white px-3 " +
  "font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] " +
  "outline-none placeholder:text-[#99A1AF] focus:ring-2 focus:ring-blue-100 " +
  (hasError
    ? "border-red-500 focus:border-red-500"
    : "border-[#E5E7EB] focus:border-[#3D5FD1]");

const getSelectCls = (hasError: boolean) =>
  "h-[33px] w-full border appearance-none [-moz-appearance:none] bg-white bg-none " +
  "rounded-[6.75px] px-[11.5px] pr-[36px] text-left " +
  "font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#364153] " +
  "outline-none focus:ring-2 focus:ring-blue-100 " +
  (hasError
    ? "border-red-500 focus:border-red-500"
    : "border-[#E5E7EB] focus:border-[#3D5FD1]");

const getPhoneCls = (hasError: boolean) =>
  "flex h-[33px] overflow-hidden rounded-[6.75px] bg-white " +
  (hasError ? "border border-red-500" : "border border-[#E5E7EB]");

const caretBase =
  "pointer-events-none absolute right-[11.5px] top-1/2 -translate-y-1/2 h-[14px] w-[14px] text-[#717182] opacity-50";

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
  hasError,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder?: string;
  hasError?: boolean;
}) {
  return (
    <div className="relative">
      <select
        className={getSelectCls(hasError || false)}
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
      <svg className={caretBase} viewBox="0 0 15 15" fill="none" aria-hidden>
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

const PhoneInput = memo(function PhoneInput({
  value,
  onChange,
  placeholder,
  hasError,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  hasError?: boolean;
}) {
  return (
    <div className={getPhoneCls(hasError || false)}>
      <span className="flex w-[36px] items-center justify-center border-r border-gray-200 bg-[#F9FAFB] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#99A1AF]">
        +1
      </span>
      <input
        className="h-full flex-1 border-0 bg-transparent px-3 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] outline-none placeholder:text-[#99A1AF]"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        inputMode="tel"
      />
    </div>
  );
});

/* ───────────────────────── page ───────────────────────── */
const GroupLifeIntake = memo(function GroupLifeIntake() {
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [state, dispatch] = useReducer(reducer, initialForm);
  const [errors, setErrors] = useState<ValidationErrors>({ /* Empty block */ });
  const [employeeData, setEmployeeData] = useState<EmployeeCoverageLifeForm | null>(null);
  const [benefitsData, setBenefitsData] = useState<CurrentBenefitsCoverageForm | null>(null);

  const setField = useCallback(
    (name: keyof FormState, value: string) => {
      dispatch({ type: "SET", name, value });
      if (errors[name]) {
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

  const validateForm = useCallback(() => {
    const newErrors: ValidationErrors = { /* Empty block */ };

    // Company name validation
    if (!state.companyName.trim()) {
      newErrors.companyName = "Company name is required";
    } else if (state.companyName.length < 2) {
      newErrors.companyName = "Company name must be at least 2 characters";
    }

    // Industry validation
    if (!state.industry) newErrors.industry = "Industry type is required";

    // Group type validation
    if (!state.groupType) newErrors.groupType = "Group type is required";

    // EIN validation (optional but must be valid if provided)
    if (state.ein.trim() && !/^\d{2}-\d{7}$/.test(state.ein)) {
      newErrors.ein = "EIN must be in format XX-XXXXXXX";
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
    }

    if (!state.state) newErrors.state = "State is required";

    if (!state.zip.trim()) {
      newErrors.zip = "ZIP code is required";
    } else if (!/^\d{5}(-\d{4})?$/.test(state.zip)) {
      newErrors.zip = "ZIP code must be 5 digits or 5+4 format (12345 or 12345-6789)";
    }

    // Contact person validation
    if (!state.contactPerson.trim()) {
      newErrors.contactPerson = "Contact name is required";
    } else if (state.contactPerson.length < 2) {
      newErrors.contactPerson = "Contact name must be at least 2 characters";
    } else if (!/^[a-zA-Z\s.'-]+$/.test(state.contactPerson)) {
      newErrors.contactPerson = "Contact name can only contain letters, spaces, periods, apostrophes, and hyphens";
    }

    // Email validation
    if (!state.contactEmail.trim()) {
      newErrors.contactEmail = "Contact email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.contactEmail)) {
      newErrors.contactEmail = "Please enter a valid email address";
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

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [state]);

  const industries = [
    "Technology",
    "Healthcare",
    "Retail",
    "Manufacturing",
    "Logistics",
    "Finance",
  ];
  const groupTypes = ["Sole Proprietorship", "Partnership", "LLC", "Corporation", "Non-profit"];

  const navigate = useNavigate();

  /* step handlers */
  const goNextToEmployee = useCallback(() => {
    if (validateForm()) {
      setStep(1);
    }
  }, [validateForm]);
  const backOne = useCallback(
    () => setStep((p) => Math.max(0, p - 1) as 0 | 1 | 2 | 3),
    []
  );

  const onEmployeeContinue = useCallback((data: EmployeeCoverageLifeForm) => {
    setEmployeeData(data);
    setStep(2);
  }, []);
  const onBenefitsContinue = useCallback((data: CurrentBenefitsCoverageForm) => {
    setBenefitsData(data);
    setStep(3);
  }, []);
  const onSubmit = useCallback((transactionNo?: string) => {
    const params = new URLSearchParams();
    if (transactionNo) {
      params.set("ref", transactionNo);
    }
    params.set("type", "group-life");
    const finalUrl = `/insurance/group-life-quote-submitted?${params.toString()}`;
    navigate(finalUrl);
  }, [navigate]);

  const onEditBusiness = useCallback(() => setStep(0), []);
  const onEditSummary = useCallback(() => setStep(1), []);

  /* render other steps */
  if (step === 1) {
    return (
      <div className="min-h-screen bg-[#F9FAFB]">
        <HeaderBar />
        <StepProgressBarLife step={step} />
        <EmployeeCoverageLife onBack={backOne} onContinue={onEmployeeContinue} />
        <StatsSatisfaction />
      </div>
    );
  }
  if (step === 2) {
    return (
      <div className="min-h-screen bg-[#F9FAFB]">
        <HeaderBar />
        <StepProgressBarLife step={step} />
        <CurrentBenefitsCoverage onBack={backOne} onContinue={onBenefitsContinue} />

      </div>
    );
  }
  if (step === 3) {
    const business: BusinessInfo = {
      businessName: state.companyName,
      industryType: state.industry,
      federalTaxId: state.ein,
      typeOfGroup: state.groupType || "Corporation",
      contactName: state.contactPerson,
      contactEmail: state.contactEmail,
      contactMobile: state.contactPhone,
      street: state.street,
      city: state.city,
      state: state.state,
      zip: state.zip,
    };
    const summary: ApplicationSummary = {
      eligibleEmployees: employeeData?.numEligible || "—",
      employeesToInsure: employeeData?.numInsured || "—",
      effectiveDate: employeeData?.effectiveDate || "—",
      waitingPeriod: employeeData?.waitingPeriod || "—",
      employeeLocations: employeeData?.locations?.join(", ") || "—",
      coverageTypes: employeeData?.coverages?.join(", ") || "—",
    };
    const benefits: CurrentBenefitsInfo = {
      currentCarrier: benefitsData?.lifeCarrier || "—",
      monthlyPremium: benefitsData?.monthlyPremium || "—",
      employerContribution: benefitsData?.employerContribution || "—",
      renewalMonth: benefitsData?.renewalMonth || "—",
      benefitDesign: benefitsData?.currentDesign || benefitsData?.desiredDesign || "—",
      unionMix: benefitsData?.unionMix || "—",
      brokerName: benefitsData?.brokerName || "—",
    };
    return (
      <div className="min-h-screen bg-[#F9FAFB]">
        <HeaderBar />
        <StepProgressBarLife step={step} />
        <ConsentSubmitLife
          business={business}
          summary={summary}
          benefits={benefits}
          onBack={backOne}
          onSubmit={onSubmit}
          onEditBusiness={onEditBusiness}
          onEditSummary={onEditSummary}
          onEditBenefits={() => setStep(2)}
        />
      </div>
    );
  }

  /* step 0 — company info (matches screenshot) */
  return (
    <div className="min-h-screen bg-[#F9FAFB]">
      <HeaderBar />
      <StepProgressBarLife step={0} />

      {/* Title */}
      <div className="mx-auto max-w-[1080px] px-4 sm:px-6 lg:px-8">
        <h1 className={titleCls}>
          Who needs <span className="text-[#3D5FD1]">Group Life Insurance?</span>
        </h1>
        <p className="mt-1 flex items-center justify-center gap-1 text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#009689]">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 12 12"
            className="h-3 w-3"
            fill="none"
          >
            <path
              d="M6 3V6L8 7M11 6A5 5 0 1 1 1 6a5 5 0 0 1 10 0Z"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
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
              <label className={labelCls}>Company Name</label>
              <input
                className={getInputCls(!!errors.companyName)}
                value={state.companyName}
                onChange={onChange("companyName")}
              />
              {errors.companyName && (
                <p className="mt-1 text-sm text-red-600">{errors.companyName}</p>
              )}
            </div>
            <div>
              <label className={labelCls}>Industry Type</label>
              <SelectBox
                value={state.industry}
                onChange={(v) => setField("industry", v)}
                options={industries}
                placeholder="Select industry Type"
                hasError={!!errors.industry}
              />
              {errors.industry && (
                <p className="mt-1 text-sm text-red-600">{errors.industry}</p>
              )}
            </div>
          </div>

          {/* Row 2 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center gap-1">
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
                <p className="mt-1 text-sm text-red-600">{errors.ein}</p>
              )}
            </div>
            <div>
              <label className={labelCls}>Type of Group</label>
              <SelectBox
                value={state.groupType}
                onChange={(v) => setField("groupType", v)}
                options={groupTypes}
                placeholder="Select group type"
                hasError={!!errors.groupType}
              />
              {errors.groupType && (
                <p className="mt-1 text-sm text-red-600">{errors.groupType}</p>
              )}
            </div>
          </div>

          {/* Address */}
          <div>
            <label className={labelCls}>Company Address</label>
            <div className="mt-1 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
              <div>
                <input
                  className={getInputCls(!!errors.street)}
                  placeholder="Street Address"
                  value={state.street}
                  onChange={onChange("street")}
                />
                {errors.street && (
                  <p className="mt-1 text-sm text-red-600">{errors.street}</p>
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
                  <p className="mt-1 text-sm text-red-600">{errors.city}</p>
                )}
              </div>
              <div>
                <SelectBox
                  value={state.state}
                  onChange={(v) => setField("state", v)}
                  options={[
                    "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA", "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA",
                    "ME", "MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ", "NM", "NY", "NC", "ND", "OH", "OK",
                    "OR", "PA", "RI", "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY",
                  ]}
                  placeholder="Select State"
                  hasError={!!errors.state}
                />
                {errors.state && (
                  <p className="mt-1 text-sm text-red-600">{errors.state}</p>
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
                  <p className="mt-1 text-sm text-red-600">{errors.zip}</p>
                )}
              </div>
            </div>
          </div>

          {/* Row 3: Contact name */}
          <div>
            <label className={labelCls}>Contact Name</label>
            <input
              className={getInputCls(!!errors.contactPerson)}
              value={state.contactPerson}
              onChange={onChange("contactPerson")}
              placeholder="Enter contact person name"
            />
            {errors.contactPerson && (
              <p className="mt-1 text-sm text-red-600">{errors.contactPerson}</p>
            )}
          </div>

          {/* Row 4: Contact email + phone */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center gap-1">
                <label className={labelCls}>Contact Email</label>
                <Info className="h-3 w-3 text-gray-400" aria-hidden />
              </div>
              <input
                className={getInputCls(!!errors.contactEmail)}
                placeholder="Enter Email"
                value={state.contactEmail}
                onChange={onChange("contactEmail")}
                inputMode="email"
              />
              {errors.contactEmail && (
                <p className="mt-1 text-sm text-red-600">{errors.contactEmail}</p>
              )}
            </div>
            <div>
              <label className={labelCls}>Contact Phone</label>
              <PhoneInput
                value={state.contactPhone}
                onChange={(v) => setField("contactPhone", formatPhoneNumber(v))}
                placeholder="(555) 123-6565"
                hasError={!!errors.contactPhone}
              />
              {errors.contactPhone && (
                <p className="mt-1 text-sm text-red-600">{errors.contactPhone}</p>
              )}
            </div>
          </div>

          {/* CTA */}
          <button type="button" className={CTA} onClick={goNextToEmployee}>
            Get Started <ArrowRight className="h-4 w-4" />
          </button>

          <p className="mt-1 flex items-center justify-center gap-1 text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#009689]">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 16 16"
              fill="none"
              className="h-4 w-4"
              aria-hidden
            >
              <path
                d="M10.318 8.594 11.328 14.278c.011.067.002.136-.026.197a.36.36 0 0 1-.134.147.34.34 0 0 1-.194.044.34.34 0 0 1-.185-.075L8.401 12.8a.67.67 0 0 0-.399-.133.67.67 0 0 0-.399.133L5.212 14.59a.34.34 0 0 1-.216.074.34.34 0 0 1-.194-.044.36.36 0 0 1-.134-.147.39.39 0 0 1-.026-.197L5.682 8.594"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M8 9.334a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Only certified expert will assist you
          </p>
        </div>

        {/* Legal */}
        <p className="mx-auto mt-4 max-w-[720px] px-4 text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#009689]">
          By clicking, you agree to our{" "}
          <a className="text-[#3D5FD1] underline" href="#">
            Privacy Policy
          </a>
          ,{" "}
          <a className="text-[#3D5FD1] underline" href="#">
            Terms of Use
          </a>{" "}
          &amp;{" "}
          <a className="text-[#3D5FD1] underline" href="#">
            Disclaimers
          </a>
          .
        </p>
      </main>

      <StatsSatisfaction />
    </div>
  );
});

export default GroupLifeIntake;
