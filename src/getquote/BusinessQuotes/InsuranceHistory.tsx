import React, { memo, useMemo, useReducer, useCallback } from "react";


import HeaderBar from "../../components/HeadersBar";
import StepBar from "../../components/StepBar";

/* =========================
   Types & State
   ========================= */
type HistoryState = {
  reason: string;
  hasInsurance: "" | "Yes" | "No";
  hasClaims5y: "" | "Yes" | "No";
};

type ValidationErrors = {
  reason?: string;
};

type CombinedState = {
  formData: HistoryState;
  errors: ValidationErrors;
};

type Action =
  | { type: "SET_REASON"; value: string }
  | { type: "SET_INSURANCE"; value: "Yes" | "No" }
  | { type: "SET_CLAIMS"; value: "Yes" | "No" }
  | { type: "SET_ERRORS"; errors: ValidationErrors };

const initialState: HistoryState = { reason: "", hasInsurance: "", hasClaims5y: "" };

const initialCombinedState: CombinedState = {
  formData: initialState,
  errors: { /* Empty block */ },
};

function reducer(state: CombinedState, action: Action): CombinedState {
  switch (action.type) {
    case "SET_REASON":
      return {
        ...state,
        formData: { ...state.formData, reason: action.value },
        errors: { ...state.errors, reason: undefined },
      };
    case "SET_INSURANCE":
      return {
        ...state,
        formData: { ...state.formData, hasInsurance: action.value },
      };
    case "SET_CLAIMS":
      return {
        ...state,
        formData: { ...state.formData, hasClaims5y: action.value },
      };
    case "SET_ERRORS":
      return { ...state, errors: action.errors };
    default:
      return state;
  }
}

// Validation function
const validateForm = (formData: HistoryState): ValidationErrors => {
  const errors: ValidationErrors = { /* Empty block */ };
  
  if (!formData.reason || formData.reason === "Select Reason") {
    errors.reason = "Please select a reason for this quote";
  }
  
  return errors;
};

export type InsuranceHistoryProps = {
  className?: string;
  onBack?: () => void;
  onNext?: (data: HistoryState) => void;
};

/* =========================
   Small helpers
   ========================= */
const cx = (...c: Array<string | false | undefined>) => c.filter(Boolean).join(" ");

/* =========================
   UI Atoms (memoized)
   ========================= */
const Label = memo<{ children: React.ReactNode }>(function Label({ children }) {
  return (
    <label className="mb-2 block self-stretch font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal text-[#364153]">
      {children}
    </label>
  );
});

const ErrorMessage = memo<{ error?: string }>(function ErrorMessage({ error }) {
  if (!error) return null;
  return (
    <div className="mt-1 text-[11px] leading-[14px] text-red-500 font-[Segoe_UI_Symbol]">
      {error}
    </div>
  );
});

const BaseSelect = memo<
  React.SelectHTMLAttributes<HTMLSelectElement>
>(function BaseSelect({ className, children, ...props }) {
  return (
    <div className="relative w-full">
      <select
        {...props}
        className={cx(
          "h-[33px] w-full shrink-0 self-stretch appearance-none",
          "rounded-[6.75px] border border-[#E5E7EB] bg-white",
          "px-[11.5px] text-left",
          "font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal text-[#717182]",
          "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20",
          className
        )}
      >
        {children}
      </select>

      {/* caret */}
      <svg
        className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2"
        width="14" height="14" viewBox="0 0 24 24" fill="none"
      >
        <path d="M6 9l6 6 6-6" stroke="#98A2B3" strokeWidth="2" />
      </svg>
    </div>
  );
});

type SegmentedProps = {
  value: "" | "Yes" | "No";
  onChange: (v: "Yes" | "No") => void;
  left: string;
  right: string;
};
const Segmented = memo<SegmentedProps>(function Segmented({
  value, onChange,
}) {
  const Btn = useCallback(({ label }: { label: "Yes" | "No" }) => {
    const active = value === label;
    return (
      <button
        type="button"
        onClick={() => onChange(label)}
        aria-pressed={active}
        className={cx(
          "flex w-full h-[33px] flex-1 basis-0 items-center justify-between",
          "pt-[6px] pr-[11px] pb-[8px] pl-[11px]",
          "rounded-[6.75px] border border-[#F3F3F5] bg-[#F9FAFB]",
          "font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal text-[#717182]",
          active && "border-[#3D5FD1] bg-[#F5F8FF] text-[#1F2A44]"
        )}
      >
        <span>{label}</span>
        <span
          className={cx(
            "grid h-4 w-4 place-items-center rounded-full border",
            active ? "border-[#3D5FD1]" : "border-[#CBD5E1]"
          )}
        >
          <span
            className={cx(
              "h-2 w-2 rounded-full",
              active ? "bg-[#3D5FD1]" : "bg-transparent"
            )}
          />
        </span>
      </button>
    );
  }, [onChange, value]);

  return (
    <div className="flex flex-col sm:flex-row w-full gap-3">
      <Btn label="Yes" />
      <Btn label="No" />
    </div>
  );
});

/* =========================
   Main Component
   ========================= */
const InsuranceHistory: React.FC<InsuranceHistoryProps> = memo(function InsuranceHistory({
  className,
  onBack,
  onNext,
}) {
  const [state, dispatch] = useReducer(reducer, initialCombinedState);
  const { formData, errors } = state;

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

  const reasons = useMemo(
    () => [
      "Select Reason",
      "Shopping for a better rate",
      "New business",
      "Required by landlord/client",
      "Policy canceled / non-renewed",
      "Adding coverage",
      "Other",
    ],
    []
  );

  const submit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const validationErrors = validateForm(formData);
      
      if (Object.keys(validationErrors).length > 0) {
        dispatch({ type: "SET_ERRORS", errors: validationErrors });
        return;
      }
      
      onNext?.(formData);
    },
    [onNext, formData]
  );

  return (
    <>
      <HeaderBar />
      <section className={cx("w-full bg-[#F6F8FB] min-h-screen", className)}>
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 pb-16 pt-10">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr] xl:grid-cols-[300px_1fr]">
            {/* Left rail */}
            <div className="lg:sticky lg:top-10 lg:h-fit">
              <StepBar steps={steps} active={1} progressLabel="Application 10% completed" />
            </div>

            {/* Right panel */}
            <div className="w-full">
              <h1 className="mb-6 text-center text-[#101828] font-[Segoe_UI_Symbol] text-2xl sm:text-3xl lg:text-[31.5px] leading-tight lg:leading-[35px] font-normal">
                Insurance History
              </h1>

              <form
                onSubmit={submit}
                className="mx-auto w-full max-w-[588px] border border-[#E6EAF2] rounded-[12.75px] bg-white shadow-[0_8px_10px_-6px_rgba(0,0,0,0.10)] flex flex-col items-start gap-4 lg:gap-[10px] p-4 sm:p-6 lg:pt-[27px] lg:pr-[28px] lg:pb-[28px] lg:pl-[28px]"
              >
                {/* Reason */}
                <div className="w-full">{/* 10px gap handled by form */}
                  <Label>What's the primary reason for this quote?</Label>
                  <BaseSelect
                    value={formData.reason}
                    onChange={(e) => dispatch({ type: "SET_REASON", value: e.target.value })}
                    className={errors.reason ? 'border-red-500' : ''}
                  >
                    {reasons.map((r) => (
                      <option key={r} value={r === "Select Reason" ? "" : r}>
                        {r}
                      </option>
                    ))}
                  </BaseSelect>
                  <ErrorMessage error={errors.reason} />
                </div>

                {/* Have insurance */}
                <div className="w-full">
                  <Label>
                    Do you currently have business insurance?{" "}
                    <span className="text-[#98A2B3]">(Optional)</span>
                  </Label>
                  <Segmented
                    value={formData.hasInsurance}
                    onChange={(v) => dispatch({ type: "SET_INSURANCE", value: v })}
                    left="Yes"
                    right="No"
                  />
                </div>

                {/* Claims in past 5 years */}
                <div className="w-full">
                  <Label>
                    Have you had any claims in the past 5 years?{" "}
                    <span className="text-[#98A2B3]">(Optional)</span>
                  </Label>
                  <Segmented
                    value={formData.hasClaims5y}
                    onChange={(v) => dispatch({ type: "SET_CLAIMS", value: v })}
                    left="Yes"
                    right="No"
                  />
                </div>

                {/* CTA */}
                <button
                  type="submit"
                  className="w-full flex h-[41px] items-center justify-center rounded-[6.75px] bg-[#3D5FD1] px-4 py-[10px] gap-2 font-[Segoe_UI_Symbol] text-[14px] leading-[21px] font-normal text-white hover:bg-[#3453bf] transition-colors"
                >
                  Save &amp; Continue
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <path d="M13 5l7 7-7 7M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={onBack}
                  className="mx-auto block text-[13px] text-[#3D5FD1] hover:underline"
                >
                  <span className="inline-flex items-center gap-1">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 18"
                      fill="none"
                      aria-hidden
                      className="w-[19px] h-[18px] aspect-[19/18]"
                    >
                      <path
                        d="M8.97699 9.00053L12.6187 5.55053L12.0582 5.01953L7.85599 9.00053L12.0582 12.9815L12.6187 12.4505L8.97699 9.00053Z"
                        fill="currentColor"
                      />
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

export default InsuranceHistory;
