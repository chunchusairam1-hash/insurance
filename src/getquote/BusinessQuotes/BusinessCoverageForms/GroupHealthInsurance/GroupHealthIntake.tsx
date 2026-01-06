import React, { memo, useCallback, useReducer, useState } from "react";
import { ArrowRight, Info } from "lucide-react";

import EmployeeCoverage, { type EmployeeCoverageForm } from "./EmployeeCoverage";
import CurrentBenefits, { type CurrentBenefitsForm } from "./CurrentBenefits";


import HeaderBar from "../../../../components/HeadersBar";

import StepBar from "../../../../components/StepBar";
import StatsSatisfaction from "../../../../components/StatsSatisfaction";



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
  [K in keyof FormState]?: string;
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

const labelCls =
  "mb-1 block font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#364153]";

const inputCls =
  "h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white px-3 " +
  "font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] " +
  "outline-none placeholder:text-[#99A1AF] focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

const inputErrorCls =
  "h-[33px] w-full rounded-[6.75px] border border-red-500 bg-white px-3 " +
  "font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] " +
  "outline-none placeholder:text-[#99A1AF] focus:border-red-500 focus:ring-2 focus:ring-red-100";

const selectCls =
  "h-[33px] w-full appearance-none [-moz-appearance:none] bg-white bg-none " +
  "rounded-[6.75px] border border-[#E5E7EB] px-[11.5px] pr-[36px] text-left " +
  "font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#364153] " +
  "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

const caretBase =
  "pointer-events-none absolute right-[11.5px] top-1/2 -translate-y-1/2 h-[14px] w-[14px] text-[#717182] opacity-50";

/* chip/radio */
const chip =
  "flex h-[33px] items-center justify-between rounded-[6.75px] border px-3 " +
  "text-[13px] font-['Segoe_UI_Symbol'] transition-colors";
const chipOn =
  "border-[#96A3F1] bg-[#F5F7FF] text-[#3D5FD1] shadow-[0_2px_6px_rgba(61,95,209,0.20)]";
const chipOff = "border-[#F3F3F5] bg-[#F9FAFB] text-[#717182]";


/* ──────────────────────── atoms ───────────────────────── */
const SelectBox = memo(function SelectBox({
  value,
  onChange,
  options,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder?: string;
}) {
  return (
    <div className="relative">
      <select
        className={selectCls}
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
export type GroupHealthIntakeProps = {
  className?: string;
  selectedCoverages?: string[];
  currentCoverageIndex?: number;
  onBack?: () => void;
  onNext?: (data: unknown) => void;
};

const GroupHealthIntake = memo(function GroupHealthIntake({

  selectedCoverages,
  currentCoverageIndex,
  onBack,
  onNext,
}: GroupHealthIntakeProps) {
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

  const handleInputChange = useCallback(
    (name: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const inputValue = e.target.value;
      let formattedValue = inputValue;
      
      if (name === 'ein') {
        // Allow backspace and deletion
        const digits = inputValue.replace(/\D/g, '');
        if (digits.length === 0) {
          formattedValue = '';
        } else if (digits.length <= 2) {
          formattedValue = digits;
        } else if (digits.length <= 9) {
          formattedValue = `${digits.slice(0, 2)}-${digits.slice(2)}`;
        } else {
          // Prevent more than 9 digits
          return;
        }
      } else if (name === 'contactPhone') {
        // Allow backspace and deletion
        const digits = inputValue.replace(/\D/g, '');
        if (digits.length === 0) {
          formattedValue = '';
        } else if (digits.length <= 3) {
          formattedValue = digits;
        } else if (digits.length <= 6) {
          formattedValue = `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
        } else if (digits.length <= 10) {
          formattedValue = `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
        } else {
          // Prevent more than 10 digits
          return;
        }
      }
      
      dispatch({ type: "SET", name, value: formattedValue });
      if (errors[name]) {
        setErrors(prev => ({ ...prev, [name]: undefined }));
      }
    },
    [errors]
  );

  const setField = useCallback(
    (name: keyof FormState, value: string) => {
      dispatch({ type: "SET", name, value });
      if (errors[name]) {
        setErrors(prev => ({ ...prev, [name]: undefined }));
      }
    },
    [errors]
  );

  const validateForm = useCallback((): boolean => {
    const newErrors: ValidationErrors = { /* Empty block */ };
    
    if (!state.companyName.trim()) {
      newErrors.companyName = "Company name is required";
    }
    
    if (!state.industry) {
      newErrors.industry = "Industry is required";
    }
    
    if (state.ein && state.ein.replace(/\D/g, '').length > 0 && state.ein.replace(/\D/g, '').length !== 9) {
      newErrors.ein = "EIN must be 9 digits (XX-XXXXXXX)";
    }
    
    if (!state.contactPerson.trim()) {
      newErrors.contactPerson = "Contact person is required";
    }
    
    if (!state.contactPhone.trim()) {
      newErrors.contactPhone = "Contact phone is required";
    } else if (state.contactPhone.replace(/\D/g, '').length !== 10) {
      newErrors.contactPhone = "Phone number must be 10 digits";
    }
    
    if (!state.contactEmail.trim()) {
      newErrors.contactEmail = "Contact email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.contactEmail)) {
      newErrors.contactEmail = "Invalid email format";
    }
    
    if (!state.street.trim()) {
      newErrors.street = "Street address is required";
    }
    
    if (!state.city.trim()) {
      newErrors.city = "City is required";
    }
    
    if (!state.state) {
      newErrors.state = "State is required";
    }
    
    if (!state.zip.trim()) {
      newErrors.zip = "ZIP code is required";
    } else if (!/^\d{5}(-\d{4})?$/.test(state.zip)) {
      newErrors.zip = "Invalid ZIP code format";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [state]);

  const onChange = (name: keyof FormState) => {
    if (name === 'ein' || name === 'contactPhone') {
      return handleInputChange(name);
    }
    return (e: React.ChangeEvent<HTMLInputElement>) => setField(name, e.target.value);
  };

  const industries = [
    "Technology",
    "Healthcare",
    "Retail",
    "Manufacturing",
    "Logistics",
    "Finance",
  ];

  const handleCompanyInfoContinue = useCallback(() => {
    if (!validateForm()) {
      return;
    }
    
    if (step === 0) {
      setAllData(prev => ({ ...prev, companyInfo: state }));
      setStep(1);
    } else {
      onNext?.(state);
    }
  }, [state, step, onNext, validateForm]);

  const handleEmployeeCoverageContinue = useCallback((data: EmployeeCoverageForm) => {
    setAllData(prev => ({ ...prev, employeeCoverage: data }));
    setStep(2);
  }, []);

  const handleCurrentBenefitsContinue = useCallback((data: CurrentBenefitsForm) => {
    const updatedData = { ...allData, currentBenefits: data };
    setAllData(updatedData);
    // Always call onNext with the complete form data
    onNext?.(updatedData);
  }, [allData, onNext]);

 

  

  const handleBack = useCallback(() => {
    if (step === 0) {
      onBack?.();
    } else {
      setStep(prev => Math.max(0, prev - 1) as 0 | 1 | 2 | 3);
    }
  }, [step, onBack]);

  if (step === 1) {
    return (
      <div className="min-h-screen bg-[#F9FAFB]">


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


        <CurrentBenefits
          onBack={handleBack}
          onContinue={handleCurrentBenefitsContinue}
          selectedCoverages={selectedCoverages}
          currentCoverageIndex={currentCoverageIndex}
        />
        <StatsSatisfaction />
      </div>
    );
  }



  const ALL_STEPS = [
    "Business Info",
    "Insurance History",
    "Select Coverages",
    "Group Health Insurance",
    "Risk & Asset Details",
    "Coverage Preferences",
    "Additional Info",
    "Review & Submit",
  ];

  return (
    <>
      <HeaderBar />
      <section className="w-full bg-[#F6F8FB] min-h-screen">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 pb-16 pt-10">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
            <div className="lg:sticky lg:top-10 lg:h-fit">
              <StepBar
                steps={ALL_STEPS}
                active={3}
                progressLabel="Application 40% completed"
              />
            </div>

            <div className="w-full">
              <h1 className="mb-6 text-center text-2xl sm:text-3xl text-[#101828]">
                Group Health Insurance
              </h1>

              <form className="mx-auto w-full max-w-[588px] border border-[#E6EAF2] bg-white p-6 flex flex-col gap-4 rounded-[12.75px] shadow-[0_8px_10px_-6px_rgba(0,0,0,0.1)]">
                {/* Row 1 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className={labelCls}>Company Name</label>
                    <input
                      className={errors.companyName ? inputErrorCls : inputCls}
                      value={state.companyName}
                      onChange={onChange("companyName")}
                    />
                    {errors.companyName && (
                      <div className="mt-1 text-xs text-red-600">{errors.companyName}</div>
                    )}
                  </div>
                  <div>
                    <label className={labelCls}>Industry / SIC Code</label>
                    <SelectBox
                      value={state.industry}
                      onChange={(v) => setField("industry", v)}
                      options={industries}
                      placeholder="Select industry type"
                    />
                    {errors.industry && (
                      <div className="mt-1 text-xs text-red-600">{errors.industry}</div>
                    )}
                  </div>
                </div>

                {/* Row 2 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className={labelCls}>Federal Tax ID (EIN) (Optional)</label>
                    <input
                      className={errors.ein ? inputErrorCls : inputCls}
                      placeholder="XX-XXXXXXX"
                      value={state.ein}
                      onChange={onChange("ein")}
                    />
                    {errors.ein && (
                      <div className="mt-1 text-xs text-red-600">{errors.ein}</div>
                    )}
                  </div>
                  <div>
                    <label className={labelCls}>Contact Person Name</label>
                    <input
                      className={errors.contactPerson ? inputErrorCls : inputCls}
                      value={state.contactPerson}
                      onChange={onChange("contactPerson")}
                    />
                    {errors.contactPerson && (
                      <div className="mt-1 text-xs text-red-600">{errors.contactPerson}</div>
                    )}
                  </div>
                </div>

                {/* Row 3 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className={labelCls}>Contact Phone</label>
                    <input
                      className={errors.contactPhone ? inputErrorCls : inputCls}
                      placeholder="(123) 456-7890"
                      value={state.contactPhone}
                      onChange={onChange("contactPhone")}
                    />
                    {errors.contactPhone && (
                      <div className="mt-1 text-xs text-red-600">{errors.contactPhone}</div>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-1">
                      <label className={labelCls}>Contact Email</label>
                      <Info data-testid="info-icon" className="h-3 w-3 text-gray-400" aria-hidden />
                    </div>
                    <input
                      className={errors.contactEmail ? inputErrorCls : inputCls}
                      placeholder="Enter Email"
                      value={state.contactEmail}
                      onChange={onChange("contactEmail")}
                    />
                    {errors.contactEmail && (
                      <div className="mt-1 text-xs text-red-600">{errors.contactEmail}</div>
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
                  <label className={labelCls}>Company Address</label>
                  <div className="mt-1 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
                    <div>
                      <input
                        className={errors.street ? inputErrorCls : inputCls}
                        placeholder="Street Address"
                        value={state.street}
                        onChange={onChange("street")}
                      />
                      {errors.street && (
                        <div className="mt-1 text-xs text-red-600">{errors.street}</div>
                      )}
                    </div>
                    <div>
                      <input
                        className={errors.city ? inputErrorCls : inputCls}
                        placeholder="City"
                        value={state.city}
                        onChange={onChange("city")}
                      />
                      {errors.city && (
                        <div className="mt-1 text-xs text-red-600">{errors.city}</div>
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
                      />
                      {errors.state && (
                        <div className="mt-1 text-xs text-red-600">{errors.state}</div>
                      )}
                    </div>
                    <div>
                      <input
                        className={errors.zip ? inputErrorCls : inputCls}
                        placeholder="Zip Code"
                        value={state.zip}
                        onChange={onChange("zip")}
                      />
                      {errors.zip && (
                        <div className="mt-1 text-xs text-red-600">{errors.zip}</div>
                      )}
                    </div>
                  </div>
                </div>

                {/* CTA */}
                <div className="mt-4 flex flex-col items-center gap-2 w-full">
                  {/* Full-width primary button */}
                  <button
                    type="button"
                    onClick={handleCompanyInfoContinue}
                    className="w-full h-[41px] rounded-[6.75px] bg-[#3D5FD1] 
               text-white font-['Segoe_UI_Symbol'] text-[14px] 
               leading-[19px] flex items-center justify-center gap-2 
               hover:bg-[#3453bf] active:bg-[#2d49ab] transition-colors"
                  >
                    Save & Continue
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  {/* Centered Back link */}
                  <button
                    type="button"
                    onClick={handleBack}
                    className="text-[#3D5FD1] text-[13px] leading-[18px] font-['Segoe_UI_Symbol'] 
               underline-offset-2 hover:underline flex items-center gap-1 mt-[2px]"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 18"
                      className="h-[14px] w-[14px]"
                      aria-hidden="true"
                    >
                      <path
                        d="M8.977 9.001 12.619 5.55l-.561-.53L7.856 9l4.202 3.982.56-.531L8.977 9Z"
                        fill="currentColor"
                      />
                    </svg>
                    Back
                  </button>
                </div>

              </form>
            </div>
          </div>
        </div>
      </section>
    </>

  );
});

export default GroupHealthIntake;
