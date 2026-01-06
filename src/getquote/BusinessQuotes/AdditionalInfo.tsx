import React, { memo, useReducer, useMemo, useCallback } from "react";
import HeaderBar from "../../components/HeadersBar";
import StepBar from "../../components/StepBar";

/* ─────────────────────────────────────────────
   Types & State
───────────────────────────────────────────── */
type AdditionalInfoState = {
  startDate: string;
  propertyLimit: string;
  liabilityLimit: string;
  deductible: string;
  securityFeatures: string[];
  additionalParties: string;
  specialNotes: string;
};

type ValidationErrors = {
  startDate?: string;
  propertyLimit?: string;
  liabilityLimit?: string;
};

type Action =
  | { type: "SET_FIELD"; key: keyof AdditionalInfoState; value: string }
  | { type: "TOGGLE_SECURITY"; feature: string }
  | { type: "SET_ERRORS"; errors: ValidationErrors }
  | { type: "CLEAR_ERROR"; field: keyof ValidationErrors };

const initial = {
  form: {
    startDate: "",
    propertyLimit: "",
    liabilityLimit: "",
    deductible: "",
    securityFeatures: [],
    additionalParties: "",
    specialNotes: "",
  } as AdditionalInfoState,
  errors: { /* Empty block */ } as ValidationErrors
};

function reducer(state: { form: AdditionalInfoState; errors: ValidationErrors }, action: Action): { form: AdditionalInfoState; errors: ValidationErrors } {
  switch (action.type) {
    case "SET_FIELD": {
      const newErrors = { ...state.errors };
      delete newErrors[action.key as keyof ValidationErrors];
      return { form: { ...state.form, [action.key]: action.value }, errors: newErrors };
    }
    case "TOGGLE_SECURITY":
      return {
        ...state,
        form: {
          ...state.form,
          securityFeatures: state.form.securityFeatures.includes(action.feature)
            ? state.form.securityFeatures.filter((f) => f !== action.feature)
            : [...state.form.securityFeatures, action.feature],
        }
      };
    case "SET_ERRORS":
      return { ...state, errors: action.errors };
    case "CLEAR_ERROR": {
      const newErrors = { ...state.errors };
      delete newErrors[action.field];
      return { ...state, errors: newErrors };
    }
    default:
      return state;
  }
}

/* ─────────────────────────────────────────────
   Helpers
───────────────────────────────────────────── */
const cx = (...c: Array<string | false | undefined>) => c.filter(Boolean).join(" ");

const ErrorMessage = memo(function ErrorMessage({ message }: { message: string }) {
  return (
    <div className="mt-1 text-xs sm:text-xs text-red-600 font-medium">
      {message}
    </div>
  );
});

const formatDate = (value: string): string => {
  const digits = value.replace(/\D/g, '');
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4, 8)}`;
};

const validateDate = (date: string): boolean => {
  if (!date) return false;
  const match = date.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return false;
  const [, day, month, year] = match;
  const d = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return d.getDate() == parseInt(day) && d.getMonth() == parseInt(month) - 1 && d.getFullYear() == parseInt(year) && d >= today;
};

const validateForm = (form: AdditionalInfoState): ValidationErrors => {
  const errors: ValidationErrors = { /* Empty block */ };

  if (!form.startDate.trim()) {
    errors.startDate = "Coverage start date is required";
  } else if (!validateDate(form.startDate)) {
    errors.startDate = "Please enter a valid future date (DD/MM/YYYY)";
  }

  if (!form.propertyLimit) {
    errors.propertyLimit = "Property coverage limit is required";
  }

  if (!form.liabilityLimit) {
    errors.liabilityLimit = "Liability coverage limit is required";
  }

  return errors;
};

/* ─────────────────────────────────────────────
   UI Atoms (memoized)
───────────────────────────────────────────── */
const Label = memo<{ children: React.ReactNode }>(function Label({ children }) {
  return (
    <label className="mb-1 block font-['Segoe_UI_Symbol'] text-[13px] sm:text-[12.3px] leading-[18px] sm:leading-[17.5px] font-normal text-[#364153]">
      {children}
    </label>
  );
});

const BaseSelect = memo<
  React.SelectHTMLAttributes<HTMLSelectElement> & { hasError?: boolean }
>(function BaseSelect({ className, children, hasError, ...props }) {
  return (
    <div className="relative w-full">
      <select
        {...props}
        className={cx(
          "h-[40px] sm:h-[36px] lg:h-[33px] w-full shrink-0 self-stretch appearance-none",
          "rounded-[6.75px] border bg-white",
          hasError ? "border-red-500" : "border-[#E5E7EB]",
          "px-3 sm:px-[11.5px] text-left text-[#717182]",
          "font-['Segoe_UI_Symbol'] text-[13px] sm:text-[12.3px] leading-[18px] sm:leading-[17.5px] font-normal",
          "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20",
          className
        )}
      >
        {children}
      </select>

      <svg
        className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2"
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
      >
        <path d="M6 9l6 6 6-6" stroke="#98A2B3" strokeWidth="2" />
      </svg>
    </div>
  );
});

const TextInput = memo<
  React.InputHTMLAttributes<HTMLInputElement> & { hasError?: boolean; isDate?: boolean }
>(function TextInput({ className, hasError, isDate, onChange, ...props }) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    if (isDate) {
      const formatted = formatDate(newValue);
      onChange?.({ ...e, target: { ...e.target, value: formatted } });
    } else {
      onChange?.(e);
    }
  };

  return (
    <input
      {...props}
      onChange={handleChange}
      maxLength={isDate ? 10 : undefined}
      className={cx(
        "h-[40px] sm:h-[36px] lg:h-[33px] w-full rounded-[6.75px] border bg-white",
        hasError ? "border-red-500" : "border-[#E5E7EB]",
        "px-3 sm:px-[11.5px] text-[#111827] placeholder-[#9CA3AF]",
        "font-['Segoe_UI_Symbol'] text-[13px] sm:text-[12.3px] leading-[18px] sm:leading-[17.5px] font-normal outline-none",
        "focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20",
        className
      )}
    />
  );
});

const TextArea = memo<
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(function TextArea({ className, ...props }) {
  return (
    <textarea
      {...props}
      className={cx(
        "h-[70px] sm:h-[65px] lg:h-[60px] w-full resize-none rounded-[6.75px] border border-[#E5E7EB] bg-white px-3 sm:px-[10px] py-2 sm:py-[6px]",
        "font-['Segoe_UI_Symbol'] text-[13px] sm:text-[12.3px] leading-[18px] sm:leading-[17.5px] text-[#111827] placeholder:text-[#99A1AF]",
        "focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20 outline-none",
        className
      )}
    />
  );
});

type SecurityPillProps = {
  label: string;
  checked: boolean;
  onToggle: () => void;
};
const SecurityPill = memo<SecurityPillProps>(function SecurityPill({
  label,
  checked,
  onToggle,
}) {
  return (
    <label
      className={cx(
        "flex h-[40px] sm:h-[36px] lg:h-[33px] items-center gap-2 rounded-[6.75px] border bg-white px-3 cursor-pointer",
        "font-['Segoe_UI_Symbol'] text-[13px] sm:text-[12.3px] leading-[18px] sm:leading-[17.5px]",
        checked
          ? "border-[#3D5FD1] text-[#3D5FD1]"
          : "border-[#E5E7EB] text-[#4A5565] hover:border-[#3D5FD1]"
      )}
    >
      <input
        type="checkbox"
        className="sr-only"
        checked={checked}
        onChange={onToggle}
      />
      <span
        className={cx(
          "inline-flex h-[16px] w-[16px] rounded-[3px] border items-center justify-center",
          checked ? "bg-[#3D5FD1] border-[#3D5FD1]" : "border-gray-300 bg-white"
        )}
      >
        {checked && (
          <svg
            className="h-3 w-3 text-white"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
              clipRule="evenodd"
            />
          </svg>
        )}
      </span>
      {label}
    </label>
  );
});

/* ─────────────────────────────────────────────
   Main Component
───────────────────────────────────────────── */
export type AdditionalInfoProps = {
  className?: string;
  onBack?: () => void;
  onNext?: (data: AdditionalInfoState) => void;
};

const AdditionalInfo: React.FC<AdditionalInfoProps> = memo(function AdditionalInfo({
  className,
  onBack,
  onNext,
}) {
  const [state, dispatch] = useReducer(reducer, initial);

  const steps = useMemo(
    () => [
      "Business Info",
      "Insurance History",
      "Select Coverages",
      "Risk & Asset Details",
      "Coverage Preferences",
      "Additional Info",
      "Review & Submit",
    ],
    []
  );

  const propertyLimits = useMemo(
    () => ["$1,000,000", "$2,000,000", "$3,000,000", "$5,000,000"],
    []
  );
  const liabilityLimits = useMemo(
    () => ["$1,000,000", "$2,000,000", "$5,000,000"],
    []
  );
  const deductibles = useMemo(
    () => ["$500", "$1,000", "$2,000", "$5,000"],
    []
  );

  const securityItems = useMemo(
    () => [
      "Burglar/Fire Alarm",
      "Sprinkler System",
      "Security Cameras",
      "Security Guards",
      "Fire Extinguishers",
      "Smoke Detectors",
      "Perimeter Fencing",
      "Motion Detectors",
      "Access Control System",
    ],
    []
  );

  const submit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const errors = validateForm(state.form);

      if (Object.keys(errors).length > 0) {
        dispatch({ type: "SET_ERRORS", errors });
        return;
      }

      onNext?.(state.form);
    },
    [onNext, state.form]
  );

  const toggleSecurity = useCallback(
    (label: string) => dispatch({ type: "TOGGLE_SECURITY", feature: label }),
    []
  );

  return (
    <>
      <HeaderBar />
      <section className={cx("w-full bg-[#F6F8FB] min-h-screen", className)}>
        <div className="mx-auto max-w-[1200px] px-2 sm:px-4 lg:px-6 xl:px-8 pb-8 sm:pb-16 pt-6 sm:pt-10">
          <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-[300px_1fr]">
            {/* Sidebar */}
            <StepBar steps={steps} active={5} progressLabel="Application 90% completed" />

            {/* Form area */}
            <div className="w-full lg:ml-[-80px]">
              <h1 className="mb-1 text-center font-['Segoe_UI_Symbol'] text-[20px] sm:text-[24px] md:text-[28px] lg:text-[31.5px] leading-[24px] sm:leading-[28px] md:leading-[32px] lg:leading-[35px] font-normal text-[#101828] px-4">
                Additional Information
              </h1>
              <p className="mb-5 text-center font-['Segoe_UI_Symbol'] text-[13px] sm:text-[12.3px] leading-[18px] sm:leading-[17.5px] text-[#009689] px-4">
                Coverage limits and additional requirements
              </p>

              <form
                onSubmit={submit}
                className="mx-auto w-full max-w-[588px] border border-[#E6EAF2] rounded-[12.75px] bg-white shadow-[0_8px_10px_-6px_rgba(0,0,0,0.10)] 
                           flex flex-col items-start gap-3 sm:gap-[10px] pt-4 sm:pt-6 lg:pt-[27px] pr-4 sm:pr-6 lg:pr-[28px] pb-4 sm:pb-6 lg:pb-[28px] pl-4 sm:pl-6 lg:pl-[28px]"
              >
                {/* Coverage Start Date & Property Limit */}
                <div className="grid w-full grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <Label>Desired Coverage Start Date</Label>
                    <TextInput
                      placeholder="DD/MM/YYYY"
                      value={state.form.startDate}
                      onChange={(e) =>
                        dispatch({ type: "SET_FIELD", key: "startDate", value: e.target.value })
                      }
                      hasError={!!state.errors.startDate}
                      isDate
                    />
                    {state.errors.startDate && <ErrorMessage message={state.errors.startDate} />}
                  </div>
                  <div>
                    <Label>Desired Property Coverage Limit</Label>
                    <BaseSelect
                      value={state.form.propertyLimit}
                      onChange={(e) =>
                        dispatch({ type: "SET_FIELD", key: "propertyLimit", value: e.target.value })
                      }
                      hasError={!!state.errors.propertyLimit}
                    >
                      <option value="">Select limit</option>
                      {propertyLimits.map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                    </BaseSelect>
                    {state.errors.propertyLimit && <ErrorMessage message={state.errors.propertyLimit} />}
                  </div>
                </div>

                {/* Liability & Deductible */}
                <div className="grid w-full grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <Label>Desired General Liability Coverage Limit</Label>
                    <BaseSelect
                      value={state.form.liabilityLimit}
                      onChange={(e) =>
                        dispatch({ type: "SET_FIELD", key: "liabilityLimit", value: e.target.value })
                      }
                      hasError={!!state.errors.liabilityLimit}
                    >
                      <option value="">Select limit</option>
                      {liabilityLimits.map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                    </BaseSelect>
                    {state.errors.liabilityLimit && <ErrorMessage message={state.errors.liabilityLimit} />}
                  </div>
                  <div>
                    <Label>
                      Deductible Preference{" "}
                      <span className="text-[#98A2B3]">(Optional)</span>
                    </Label>
                    <BaseSelect
                      value={state.form.deductible}
                      onChange={(e) =>
                        dispatch({ type: "SET_FIELD", key: "deductible", value: e.target.value })
                      }
                    >
                      <option value="">Select deductible</option>
                      {deductibles.map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                    </BaseSelect>
                  </div>
                </div>

                {/* Security & Safety */}
                <div className="w-full">
                  <Label>
                    Security and Safety Features in Place{" "}
                    <span className="text-[#98A2B3]">(Optional)</span>
                  </Label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-2">
                    {securityItems.map((item) => (
                      <SecurityPill
                        key={item}
                        label={item}
                        checked={state.form.securityFeatures.includes(item)}
                        onToggle={() => toggleSecurity(item)}
                      />
                    ))}
                  </div>
                </div>

                {/* Additional Insured Parties */}
                <div className="w-full">
                  <Label>
                    Additional Insured Parties{" "}
                    <span className="text-[#98A2B3]">(Optional)</span>
                  </Label>
                  <TextArea
                    placeholder="List any additional insured parties"
                    value={state.form.additionalParties}
                    onChange={(e) =>
                      dispatch({ type: "SET_FIELD", key: "additionalParties", value: e.target.value })
                    }
                  />
                </div>

                {/* Notes */}
                <div className="w-full">
                  <Label>
                    Special Coverage Needs or Notes{" "}
                    <span className="text-[#98A2B3]">(Optional)</span>
                  </Label>
                  <TextArea
                    placeholder="Describe any special coverage needs or notes"
                    value={state.form.specialNotes}
                    onChange={(e) =>
                      dispatch({ type: "SET_FIELD", key: "specialNotes", value: e.target.value })
                    }
                  />
                </div>

                {/* CTA Buttons */}
                <button
                  type="submit"
                  className="w-full flex h-[44px] sm:h-[41px] items-center justify-center rounded-[6.75px] bg-[#3D5FD1] px-4 sm:px-6 lg:px-[194px] py-[10px] gap-[4px] 
                             font-['Segoe_UI_Symbol'] text-[15px] sm:text-[14px] leading-[22px] sm:leading-[21px] font-normal text-white hover:bg-[#3553B8]"
                >
                  Save &amp; Continue
                  <svg
                    className="ml-1 h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M13 5l7 7-7 7M5 12h14"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={onBack}
                  className="mx-auto block text-[#3D5FD1] text-[13px] sm:text-[12.3px] leading-[18px] sm:leading-[17.5px] font-['Segoe_UI_Symbol'] hover:underline mt-2"
                >
                  <span className="inline-flex items-center gap-[6px]">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 19 18"
                      fill="currentColor"
                      className="w-[19px] h-[18px] aspect-[19/18]"
                    >
                      <path d="M8.47747 9.00053L12.1191 5.55053L11.5586 5.01953L7.35647 9.00053L11.5586 12.9815L12.1191 12.4505L8.47747 9.00053Z" />
                    </svg>
                    Back
                  </span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
});

export default AdditionalInfo;
