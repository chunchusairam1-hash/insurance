import React, { memo, useCallback, useMemo, useReducer, useState } from "react";
import { ArrowRight, Info } from "lucide-react";






import EmployeeCoverageLife, { type EmployeeCoverageLifeForm } from "./EmployeeCoverageLife";

import CurrentBenefitsCoverage, { type CurrentBenefitsCoverageForm } from "./CurrentBenefitsCoverage";
import HeaderBar from "../../../../components/HeadersBar";

import StepBar from "../../../../components/StepBar";


/* tiny util */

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

type ValidationErrors = {
  [K in keyof FormState]?: string;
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


const cardCls =
  "mx-auto w-full max-w-[588px] flex flex-col gap-3 rounded-[12.75px] bg-white " +
  "p-4 sm:p-[28px] sm:pt-[27px] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]";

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



/* ──────────────────────── atoms ───────────────────────── */
const SelectBox = memo(function SelectBox({
  id,
  value,
  onChange,
  options,
  placeholder,
  hasError,
}: {
  id?: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder?: string;
  hasError?: boolean;
}) {
  const cx = (...classes: (string | boolean | undefined)[]) => classes.filter(Boolean).join(' ');

  return (
    <div className="relative">
      <select
        id={id}
        className={cx(selectCls, hasError && "border-red-500")}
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
  id,
  value,
  onChange,
  placeholder,
  hasError,
}: {
  id?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  hasError?: boolean;
}) {
  const cx = (...classes: (string | boolean | undefined)[]) => classes.filter(Boolean).join(' ');

  return (
    <div className={cx("flex h-[33px] overflow-hidden rounded-[6.75px] border bg-white", hasError ? "border-red-500" : "border-[#E5E7EB]")}>      <span className="flex w-[36px] items-center justify-center border-r border-gray-200 bg-[#F9FAFB] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#99A1AF]">
      +1
    </span>
      <input
        id={id}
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
export type GroupLifeIntakeProps = {
  className?: string;
  selectedCoverages?: string[];
  currentCoverageIndex?: number;
  onBack?: () => void;
  onNext?: (data: unknown) => void;
};

const GroupLifeIntake = memo(function GroupLifeIntake({

  onBack,
  onNext,
}: GroupLifeIntakeProps) {
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [state, dispatch] = useReducer(reducer, initialForm);
  const [errors, setErrors] = useState<ValidationErrors>({ /* Empty block */ });
  const [allData, setAllData] = useState({
    companyInfo: initialForm,
    employeeCoverage: {
      numEligible: "",
      numInsured: "",
      locations: [] as string[],
      effectiveDate: "",
      waitingPeriod: "",
      coverages: [] as string[],
    },
    currentBenefits: {
      lifeCarrier: "",
      monthlyPremium: "",
      employerContribution: "",
      renewalMonth: "",
      currentDesign: "",
      desiredDesign: "",
      classStructure: "",
      unionMix: "",
      brokerName: "",
      notes: "",
      censusFile: null as File | null,
    },
  });

  const formatEIN = (value: string): string => {
    const digits = value.replace(/\D/g, '').slice(0, 9);
    if (digits.length <= 2) return digits;
    return `${digits.slice(0, 2)}-${digits.slice(2)}`;
  };

  const formatPhone = (value: string): string => {
    const digits = value.replace(/\D/g, '').slice(0, 10);
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  };

  const setField = useCallback(
    (name: keyof FormState, value: string) => {
      let formattedValue = value;

      if (name === 'ein') {
        formattedValue = formatEIN(value);
      } else if (name === 'contactPhone') {
        formattedValue = formatPhone(value);
      }

      dispatch({ type: "SET", name, value: formattedValue });
      if (errors[name]) {
        setErrors(prev => ({ ...prev, [name]: undefined }));
      }
    },
    [errors]
  );

  const onChange =
    (name: keyof FormState) =>
      (e: React.ChangeEvent<HTMLInputElement>) =>
        setField(name, e.target.value);

  const industries = [
    "Technology",
    "Healthcare",
    "Retail",
    "Manufacturing",
    "Logistics",
    "Finance",
  ];
  const groupTypes = ["Sole Proprietorship", "Partnership", "LLC", "Corporation", "Non-profit"];


  const validateForm = useCallback((): boolean => {
    const newErrors: ValidationErrors = { /* Empty block */ };

    if (!state.companyName.trim()) {
      newErrors.companyName = "Company name is required";
    }

    if (!state.industry) {
      newErrors.industry = "Industry type is required";
    }

    if (!state.groupType) {
      newErrors.groupType = "Group type is required";
    }

    if (state.ein && state.ein.replace(/\D/g, '').length > 0 && state.ein.replace(/\D/g, '').length !== 9) {
      newErrors.ein = "EIN must be 9 digits (XX-XXXXXXX)";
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

    if (!state.contactPerson.trim()) {
      newErrors.contactPerson = "Contact name is required";
    }

    if (!state.contactEmail.trim()) {
      newErrors.contactEmail = "Contact email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.contactEmail)) {
      newErrors.contactEmail = "Invalid email format";
    }

    if (!state.contactPhone.trim()) {
      newErrors.contactPhone = "Contact phone is required";
    } else if (state.contactPhone.replace(/\D/g, '').length !== 10) {
      newErrors.contactPhone = "Phone number must be 10 digits";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [state]);

  /* step handlers */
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

  const handleEmployeeCoverageContinue = useCallback((data: EmployeeCoverageLifeForm) => {
    setAllData(prev => ({ ...prev, employeeCoverage: data }));
    setStep(2);
  }, []);

  const handleCurrentBenefitsContinue = useCallback((data: CurrentBenefitsCoverageForm) => {
    const updatedData = { ...allData, currentBenefits: data };
    setAllData(updatedData);
    onNext?.(updatedData);
  }, [allData, onNext]);

  const handleBack = useCallback(() => {
    if (step === 0) {
      onBack?.();
    } else {
      setStep(prev => Math.max(0, prev - 1) as 0 | 1 | 2 | 3);
    }
  }, [step, onBack]);

  const ALL_STEPS = useMemo(
    () => [
      "Business Info",
      "Insurance History",
      "Select Coverages",
      "Group Life Insurance",
      "Risk & Asset Details",
      "Coverage Preferences",
      "Additional Info",
      "Review & Submit",
    ],
    []
  );



  /* render other steps */
  if (step === 1) {
    return (
      <div className="min-h-screen bg-[#F9FAFB]">


        <EmployeeCoverageLife onBack={handleBack} onContinue={handleEmployeeCoverageContinue} />

      </div>
    );
  }
  if (step === 2) {
    return (
      <div className="min-h-screen bg-[#F9FAFB]">


        <CurrentBenefitsCoverage onBack={handleBack} onContinue={handleCurrentBenefitsContinue} />

      </div>
    );
  }


  /* step 0 — company info (matches screenshot) */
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
                Group Life Insurance
              </h1>
              <div className={cardCls}>
                {/* Row 1 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="companyName" className={labelCls}>Company Name</label>
                    <input
                      id="companyName"
                      className={errors.companyName ? inputErrorCls : inputCls}
                      value={state.companyName}
                      onChange={onChange("companyName")}
                    />
                    {errors.companyName && (
                      <div className="mt-1 text-xs text-red-600">{errors.companyName}</div>
                    )}
                  </div>
                  <div>
                    <label htmlFor="industry" className={labelCls}>Industry Type</label>
                    <SelectBox
                      id="industry"
                      value={state.industry}
                      onChange={(v) => setField("industry", v)}
                      options={industries}
                      placeholder="Select industry Type"
                      hasError={!!errors.industry}
                    />
                    {errors.industry && (
                      <div className="mt-1 text-xs text-red-600">{errors.industry}</div>
                    )}
                  </div>
                </div>

                {/* Row 2 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <div className="flex items-center gap-1">
                      <label htmlFor="ein" className={labelCls}>Federal Tax ID (EIN)</label>
                      <span className="text-[12px] text-[#99A1AF] font-['Segoe_UI_Symbol']">
                        (Optional)
                      </span>
                    </div>
                    <input
                      id="ein"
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
                    <label htmlFor="groupType" className={labelCls}>Type of Group</label>
                    <SelectBox
                      id="groupType"
                      value={state.groupType}
                      onChange={(v) => setField("groupType", v)}
                      options={groupTypes}
                      placeholder="Select group type"
                      hasError={!!errors.groupType}
                    />
                    {errors.groupType && (
                      <div className="mt-1 text-xs text-red-600">{errors.groupType}</div>
                    )}
                  </div>
                </div>

                {/* Address */}
                <div>
                  <label id="companyAddressLabel" className={labelCls}>Company Address</label>
                  <div className="mt-1 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2" role="group" aria-labelledby="companyAddressLabel">
                    <div>
                      <input
                        id="street"
                        aria-label="Street Address"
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
                        id="city"
                        aria-label="City"
                        className={errors.city ? inputErrorCls : inputCls}
                        placeholder="City"
                        value={state.city}
                        onChange={onChange("city")}
                      />
                      {errors.city && (
                        <div className="mt-1 text-xs text-red-600">{errors.city}</div>
                      )}
                    </div>
                    <div>
                      <SelectBox
                        id="state"
                        aria-label="State"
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
                        <div className="mt-1 text-xs text-red-600">{errors.state}</div>
                      )}
                    </div>
                    <div>
                      <input
                        id="zip"
                        aria-label="Zip Code"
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

                {/* Row 3: Contact name */}
                <div>
                  <label htmlFor="contactPerson" className={labelCls}>Contact Name</label>
                  <input
                    id="contactPerson"
                    className={errors.contactPerson ? inputErrorCls : inputCls}
                    value={state.contactPerson}
                    onChange={onChange("contactPerson")}
                    placeholder="Enter contact person name"
                  />
                  {errors.contactPerson && (
                    <div className="mt-1 text-xs text-red-600">{errors.contactPerson}</div>
                  )}
                </div>

                {/* Row 4: Contact email + phone */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <div className="flex items-center gap-1">
                      <label htmlFor="contactEmail" className={labelCls}>Contact Email</label>
                      <Info data-testid="info-icon" className="h-3 w-3 text-gray-400" aria-hidden />
                    </div>
                    <input
                      id="contactEmail"
                      className={errors.contactEmail ? inputErrorCls : inputCls}
                      placeholder="Enter Email"
                      value={state.contactEmail}
                      onChange={onChange("contactEmail")}
                      inputMode="email"
                    />
                    {errors.contactEmail && (
                      <div className="mt-1 text-xs text-red-600">{errors.contactEmail}</div>
                    )}
                  </div>
                  <div>
                    <label htmlFor="contactPhone" className={labelCls}>Contact Phone</label>
                    <PhoneInput
                      id="contactPhone"
                      value={state.contactPhone}
                      onChange={(v) => setField("contactPhone", v)}
                      placeholder="(555) 123-6565"
                      hasError={!!errors.contactPhone}
                    />
                    {errors.contactPhone && (
                      <div className="mt-1 text-xs text-red-600">{errors.contactPhone}</div>
                    )}
                  </div>
                </div>

                {/* CTA */}
                <div className="mt-4 flex flex-col items-center gap-2 w-full">
                  {/* Full-width Review & Submit button */}
                  <button
                    type="button"
                    onClick={handleCompanyInfoContinue}
                    className="w-full h-[41px] rounded-[6.75px] bg-[#3D5FD1] 
               text-white font-['Segoe_UI_Symbol'] text-[14px] 
               leading-[19px] flex items-center justify-center gap-2 
               hover:bg-[#3453bf] active:bg-[#2d49ab] transition-colors"
                  >
                    Get Started
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  {/* Centered Back link */}
                  <button
                    type="button"
                    onClick={handleBack}
                    className="text-[#3D5FD1] text-[13px] leading-[18px] font-['Segoe_UI_Symbol'] 
               underline-offset-2 hover:underline flex items-center  mt-[2px]"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 18"
                      className="h-[18px] w-[18px]"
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
            </div>
          </div>
        </div>
      </section>
    </>
  );
});

export default GroupLifeIntake;
