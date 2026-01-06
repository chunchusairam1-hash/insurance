import { ArrowRight } from "lucide-react";
import React, { memo, useCallback, useMemo, useReducer } from "react";
import HeaderBar from "../../components/HeadersBar";
import StepBar from "../../components/StepBar";

// -----------------------------------------------------------------------------
// Utilities
const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

// -----------------------------------------------------------------------------
// Shared UI (matching Insurance screens)
const FieldLabel = memo(function FieldLabel({ id, label, hint, htmlFor }: { id?: string; label: string; hint?: string; htmlFor?: string }) {
  return (
    <div id={id} className="mb-2 flex items-baseline gap-2 self-stretch">
      <label
        htmlFor={htmlFor}
        className="self-stretch text-[15px] sm:text-[14px] leading-[18px] sm:leading-[17.5px] font-normal [font-family:var(--font-family-Font-1,_'Segoe_UI_Symbol')] text-[var(--InsuranceBorder-Oxford-Blue,_var(--color-azure-27,_#364153))]"
      >
        {label}
      </label>
      {hint ? (
        <span className="self-stretch text-[15px] sm:text-[14px] leading-[18px] sm:leading-[17.5px] font-normal [font-family:var(--font-family-Font-1,_'Segoe_UI_Symbol')] text-[var(--InsuranceBorder-Gray-Chateau,_var(--color-azure-64,_#99A1AF))]">
          {hint}
        </span>
      ) : null}
    </div>
  );
});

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

const TextInput = memo(function TextInput({
  id,
  value,
  onChange,
  placeholder,
  type = "text",
  inputMode,
  hasError,
  isDate,
}: {
  id?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  hasError?: boolean;
  isDate?: boolean;
}) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    if (isDate) {
      onChange(formatDate(newValue));
    } else {
      onChange(newValue);
    }
  };

  return (
    <input
      id={id}
      value={value}
      onChange={handleChange}
      placeholder={placeholder}
      type={type}
      inputMode={inputMode as never}
      maxLength={isDate ? 10 : undefined}
      className={[
        "block w-full min-w-0 h-[40px] sm:h-[36px] lg:h-[33px]",
        "pt-[7px] pb-[8px] pl-[10px] pr-[10px]",
        "rounded-[6.75px] border",
        hasError ? "border-red-500" : "border-[var(--color-grey-91,_#E5E7EB)]",
        "bg-[var(--color-white-solid,_#FFF)]",
        "text-[var(--InsuranceBorder-Storm-Gray,_var(--color-grey-48,_#717182))]",
        "[font-family:var(--font-family-Font-1,_'Segoe_UI_Symbol')]",
        "text-[13px] sm:text-[12.3px] leading-[18px] sm:leading-[17.5px] font-normal",
      ].join(" ")}
    />
  );
});

const TextArea = memo(function TextArea({
  id,
  value,
  onChange,
  placeholder,
  hasError,
}: { id?: string; value: string; onChange: (v: string) => void; placeholder?: string; hasError?: boolean }) {
  return (
    <textarea
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={3}
      className={[
        "flex w-full items-center self-stretch",
        "pt-[8px] sm:pt-[6px] pr-[10px] pb-[8px] sm:pb-[6px] pl-[10px]",
        "rounded-[6.75px] border",
        hasError ? "border-red-500" : "border-[var(--color-grey-91,_#E5E7EB)]",
        "bg-[var(--color-white-solid,_#FFF)]",
        "text-[var(--InsuranceBorder-Storm-Gray,_var(--color-grey-48,_#717182))]",
        "[font-family:var(--font-family-Font-1,_'Segoe_UI_Symbol')]",
        "text-[13px] sm:text-[12.3px] leading-[18px] sm:leading-[17.5px] font-normal",
        "resize-none",
      ].join(" ")}
    />
  );
});

// Segmented Yes/No with the exact SegRadio styling
const SegmentedYesNo = memo(function SegmentedYesNo({ value, onChange, name, hasError, labelId }: { value: "yes" | "no" | null; onChange: (v: "yes" | "no") => void; name: string; hasError?: boolean; labelId?: string }) {
  const base =
    "flex h-[40px] sm:h-[36px] lg:h-[33px] w-full items-start justify-between rounded-[6.75px] border bg-[#F9FAFB] px-3 sm:px-[11px] pt-[8px] sm:pt-[6px] pb-[10px] sm:pb-[8px] font-['Segoe_UI_Symbol'] text-[13px] sm:text-[12.3px] leading-[18px] sm:leading-[17.5px] transition focus-within:ring-2 focus-within:ring-[#3D5FD1]/20 cursor-pointer";
  const active = "border-[#8EC5FF] text-[#3D5FD1] bg-white";
  const idle = "border-[#E5E7EB] text-[#717182]";

  return (
    <div className={cx("grid grid-cols-2 gap-[13px]", hasError && "border-red-500")} role="group" aria-labelledby={labelId}>
      {["yes", "no"].map((v) => (
        <label
          key={v}
          className={cx(base, value === v ? active : idle, hasError && "border-red-500")}
        >
          <input
            type="radio"
            name={name}
            className="sr-only"
            checked={value === v}
            aria-checked={value === v}
            onChange={() => onChange(v as "yes" | "no")}
          />
          <span className="select-none capitalize">{v}</span>
          <span className={cx("inline-flex h-[18px] w-[18px] items-center justify-center rounded-full border", value === v ? "border-[#3D5FD1]" : "border-[#D1D5DB]")}
          >
            <span className={cx("h-[10px] w-[10px] rounded-full", value === v ? "bg-[#3D5FD1]" : "bg-transparent")} />
          </span>
        </label>
      ))}
    </div>
  );
});

// -----------------------------------------------------------------------------
// State
type YesNo = "yes" | "no";

type CoverageState = {
  priorPolicy: YesNo | null;
  priorCarrier: string;
  policyExpiry: string;
  pastClaims: YesNo | null;
  claimsDesc: string;
  oshaViolations: YesNo | null;
  safetyProgram: YesNo | null;
  effectiveDate: string;
  additionalNotes: string;
};

type ValidationErrors = {
  priorCarrier?: string;
  policyExpiry?: string;
  claimsDesc?: string;
  effectiveDate?: string;
  additionalNotes?: string;
};

type Action =
  | { type: "SET_FIELD"; field: keyof CoverageState; value: string | YesNo | null }
  | { type: "SET_ERRORS"; errors: ValidationErrors }
  | { type: "CLEAR_ERROR"; field: keyof ValidationErrors };

const initial = {
  form: {
    priorPolicy: null,
    priorCarrier: "",
    policyExpiry: "",
    pastClaims: null,
    claimsDesc: "",
    oshaViolations: null,
    safetyProgram: null,
    effectiveDate: "",
    additionalNotes: "",
  } as CoverageState,
  errors: { /* Empty block */ } as ValidationErrors
};

function reducer(state: { form: CoverageState; errors: ValidationErrors }, action: Action): { form: CoverageState; errors: ValidationErrors } {
  switch (action.type) {
    case "SET_FIELD": {
      const newErrors = { ...state.errors };
      delete newErrors[action.field as keyof ValidationErrors];
      return { form: { ...state.form, [action.field]: action.value }, errors: newErrors };
    }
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

const validateForm = (form: CoverageState): ValidationErrors => {
  const errors: ValidationErrors = { /* Empty block */ };

  if (!form.effectiveDate.trim()) {
    errors.effectiveDate = "Effective date is required";
  } else if (!validateDate(form.effectiveDate)) {
    errors.effectiveDate = "Please enter a valid future date (DD/MM/YYYY)";
  }

  if (form.pastClaims === "yes" && !form.claimsDesc.trim()) {
    errors.claimsDesc = "Please describe the past claims";
  }

  return errors;
};

// -----------------------------------------------------------------------------
// Component
type Props = {
  className?: string;
  onBack?: () => void;
  onNext?: (data: CoverageState) => void;
};

const CoveragePreferences: React.FC<Props> = memo(function CoveragePreferences({ className, onBack, onNext }) {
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

  const setField = useCallback((field: keyof CoverageState) => (value: string | YesNo | null) =>
    dispatch({ type: "SET_FIELD", field, value }), []);

  const submit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateForm(state.form);

    if (Object.keys(errors).length > 0) {
      dispatch({ type: "SET_ERRORS", errors });
      return;
    }

    onNext?.(state.form);
  }, [state.form, onNext]);

  return (
    <>
      <HeaderBar />
      <section className={cx("w-full bg-[#F6F8FB] min-h-screen", className)}>
        <div className="mx-auto max-w-[1200px] px-2 sm:px-4 lg:px-6 xl:px-8 pb-8 sm:pb-16 pt-6 sm:pt-10">
          <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-[280px_1fr]">
            {/* Left Side Navigation */}
            <div className="lg:sticky lg:top-10 lg:h-fit">
              <StepBar steps={steps} active={4} progressLabel="Application 70% completed" />
            </div>

            {/* Main Form Panel */}
            <div className="w-full">
              <div className="min-h-screen w-full">
                <div className="mx-auto w-full max-w-[588px] px-2 sm:px-4">
                  <h1 className="self-stretch text-center font-['Segoe_UI_Symbol'] text-[20px] sm:text-[24px] md:text-[28px] lg:text-[31.5px] leading-[24px] sm:leading-[28px] md:leading-[32px] lg:leading-[35px] font-normal text-[#101828] px-4">
                    Coverage Preferences
                  </h1>
                  <p className="mt-1 text-center font-['Segoe_UI_Symbol'] text-[13px] sm:text-[12.3px] leading-[18px] sm:leading-[17.5px] font-normal text-[#009689] px-4">
                    Desired coverage and final details
                  </p>

                  <form
                    onSubmit={submit}
                    className="mt-5 w-full max-w-[588px] flex flex-col items-start gap-3 sm:gap-[10px] self-stretch rounded-[12.75px] bg-white p-4 sm:p-6 lg:p-[28px] lg:pt-[27px] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]"
                  >
                    <div className="w-full">
                      <FieldLabel id="priorPolicy-label" label="Prior Workers' Compensation Policy?" hint="(Optional)" />
                      <SegmentedYesNo
                        value={state.form.priorPolicy}
                        onChange={setField("priorPolicy")}
                        name="priorPolicy"
                        labelId="priorPolicy-label"
                      />
                    </div>

                    <div className="grid w-full grid-cols-1 gap-4 sm:gap-4 md:grid-cols-2">
                      <div>
                        <FieldLabel htmlFor="priorCarrier" label="Prior Insurance Carrier" hint="(Optional)" />
                        <TextInput
                          id="priorCarrier"
                          value={state.form.priorCarrier}
                          onChange={setField("priorCarrier")}
                          placeholder="Enter previous carrier name"
                          hasError={!!state.errors.priorCarrier}
                        />
                        {state.errors.priorCarrier && <ErrorMessage message={state.errors.priorCarrier} />}
                      </div>
                      <div>
                        <FieldLabel htmlFor="policyExpiry" label="Current Policy Expiration Date" hint="(Optional)" />
                        <TextInput
                          id="policyExpiry"
                          value={state.form.policyExpiry}
                          onChange={setField("policyExpiry")}
                          placeholder="DD/MM/YYYY"
                          inputMode="numeric"
                          hasError={!!state.errors.policyExpiry}
                          isDate
                        />
                        {state.errors.policyExpiry && <ErrorMessage message={state.errors.policyExpiry} />}
                      </div>
                    </div>

                    <div className="w-full">
                      <FieldLabel id="pastClaims-label" label="Any Past Workers' Compensation Claims?" hint="(Optional)" />
                      <SegmentedYesNo
                        value={state.form.pastClaims}
                        onChange={setField("pastClaims")}
                        name="pastClaims"
                        labelId="pastClaims-label"
                      />
                    </div>

                    <div className="w-full">
                      <FieldLabel htmlFor="claimsDesc" label="Description of Prior Claims" />
                      <TextArea
                        id="claimsDesc"
                        value={state.form.claimsDesc}
                        onChange={setField("claimsDesc")}
                        placeholder="Describe the workers' compensation claims including dates, nature of injuries, amounts paid, and outcomes"
                        hasError={!!state.errors.claimsDesc}
                      />
                      {state.errors.claimsDesc && <ErrorMessage message={state.errors.claimsDesc} />}
                    </div>

                    <div className="w-full">
                      <FieldLabel id="oshaViolations-label" label="OSHA Violations in Past 3 Years?" hint="(Optional)" />
                      <SegmentedYesNo
                        value={state.form.oshaViolations}
                        onChange={setField("oshaViolations")}
                        name="oshaViolations"
                        labelId="oshaViolations-label"
                      />
                    </div>

                    <div className="w-full">
                      <FieldLabel id="safetyProgram-label" label="Safety Program in Place?" hint="(Optional)" />
                      <SegmentedYesNo
                        value={state.form.safetyProgram}
                        onChange={setField("safetyProgram")}
                        name="safetyProgram"
                        labelId="safetyProgram-label"
                      />
                    </div>

                    <div className="w-full">
                      <FieldLabel htmlFor="effectiveDate" label="Desired Effective Date" />
                      <TextInput
                        id="effectiveDate"
                        value={state.form.effectiveDate}
                        onChange={setField("effectiveDate")}
                        placeholder="DD/MM/YYYY"
                        inputMode="numeric"
                        hasError={!!state.errors.effectiveDate}
                        isDate
                      />
                      {state.errors.effectiveDate && <ErrorMessage message={state.errors.effectiveDate} />}
                    </div>

                    <div className="w-full">
                      <FieldLabel htmlFor="additionalNotes" label="Additional Notes or Coverage Requests" hint="(Optional)" />
                      <TextArea
                        id="additionalNotes"
                        value={state.form.additionalNotes}
                        onChange={setField("additionalNotes")}
                        placeholder="Any special coverage requests, owner/officer inclusion, out-of-state employee coverage, or other notes"
                        hasError={!!state.errors.additionalNotes}
                      />
                      {state.errors.additionalNotes && <ErrorMessage message={state.errors.additionalNotes} />}
                    </div>

                    <div className="mt-6 w-full">
                      <button
                        type="submit"
                        className="w-full h-[44px] sm:h-[41px] rounded-[6.75px] bg-[#3D5FD1] 
                                 text-white font-['Segoe_UI_Symbol'] text-[15px] sm:text-[14px] 
                                 leading-[20px] sm:leading-[19px] flex items-center justify-center gap-2 
                                 hover:bg-[#3553B8] active:bg-[#2E48A5] transition-colors"
                      >
                        Save &amp; Continue <ArrowRight className="ml-2 h-[16px] w-[16px]" />
                      </button>

                      <button
                        type="button"
                        onClick={onBack}
                        className="mx-auto mt-2 inline-flex w-full items-center justify-center text-center font-['Segoe_UI_Symbol'] text-[13px] sm:text-[12.3px] leading-[18px] sm:leading-[17.5px] font-normal text-[#3D5FD1] underline-offset-2 hover:underline focus:outline-none"
                      >
                        <svg viewBox="0 0 20 18" className="h-[18px] w-[20px]" aria-hidden="true">
                          <path d="M8.97699 9.00053L12.6187 5.55053L12.0582 5.01953L7.85599 9.00053L12.0582 12.9815L12.6187 12.4505L8.97699 9.00053Z" fill="currentColor" />
                        </svg>
                        Back
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
});

export default CoveragePreferences;