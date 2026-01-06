import React, { memo, useCallback, useMemo, useReducer } from "react";
import { ArrowRight, Info, Database } from "lucide-react";
import HeaderBar from "../../../../components/HeadersBar";
import StepBar from "../../../../components/StepBar";

/* =========================
   Utilities & Types
   ========================= */
const cx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

const SENSITIVE_OPTIONS = [
  "Personal Info (PII)",
  "Social Security Numbers",
  "Financial Account info",
  "Driver's License Numbers",
  "Tax Information",
  "Student Records (FERPA)",
  "Intellectual Property",
  "Email Addresses",
  "Geographic Location Data",
  "Payment Card info (PCI)",
  "Biometric Data",
  "Trade Secrets",
] as const;

type SensitiveKey = (typeof SENSITIVE_OPTIONS)[number];

type FormState = {
  recordsCount: string;
  sensitive: Record<SensitiveKey, boolean>;
  useCloud: "yes" | "no";
  cloudDetails: string;
  onlinePct: string;
};

type ValidationErrors = {
  recordsCount?: string;
  sensitive?: string;
  cloudDetails?: string;
  onlinePct?: string;
};

type Action =
  | { type: "set"; name: keyof FormState; value: FormState[keyof FormState] }
  | { type: "toggleSensitive"; key: SensitiveKey }
  | { type: "SET_ERRORS"; errors: ValidationErrors }
  | { type: "CLEAR_ERROR"; field: keyof ValidationErrors }
  | { type: "reset" };

const initialSensitive: Record<SensitiveKey, boolean> = SENSITIVE_OPTIONS.reduce(
  (acc, k) => ({ ...acc, [k]: false }),
  { /* Empty block */ } as Record<SensitiveKey, boolean>
);

const initialState = {
  form: {
    recordsCount: "",
    sensitive: initialSensitive,
    useCloud: "yes" as const,
    cloudDetails: "",
    onlinePct: "",
  } as FormState,
  errors: { /* Empty block */ } as ValidationErrors
};

function reducer(state: { form: FormState; errors: ValidationErrors }, action: Action): { form: FormState; errors: ValidationErrors } {
  switch (action.type) {
    case "set": {
      const newErrors = { ...state.errors };
      delete newErrors[action.name as keyof ValidationErrors];
      return { form: { ...state.form, [action.name]: action.value as unknown }, errors: newErrors };
    }
    case "toggleSensitive":
      return {
        ...state,
        form: {
          ...state.form,
          sensitive: { ...state.form.sensitive, [action.key]: !state.form.sensitive[action.key] },
        }
      };
    case "SET_ERRORS":
      return { ...state, errors: action.errors };
    case "CLEAR_ERROR": {
      const newErrors = { ...state.errors };
      delete newErrors[action.field];
      return { ...state, errors: newErrors };
    }
    case "reset":
      return initialState;
    default:
      return state;
  }
}

/* =========================
   Shared UI Components
   ========================= */
const Label = memo<{ children: React.ReactNode; htmlFor?: string; id?: string }>(function Label({ children, htmlFor, id }) {
  return (
    <label id={id} htmlFor={htmlFor} className="mb-2 block text-[12.3px] leading-[17.5px] text-[#364153] [font-family:'Segoe_UI_Symbol'] cursor-pointer">
      {children}
    </label>
  );
});

const ErrorMessage = memo(function ErrorMessage({ message }: { message: string }) {
  return (
    <div className="mt-1 text-xs text-red-600 font-medium">
      {message}
    </div>
  );
});

const BaseInput = memo<
  React.InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }
>(function BaseInput({ className, invalid, ...props }) {
  return (
    <input
      {...props}
      className={cx(
        "h-[33px] w-full rounded-[6.75px] border bg-white px-3 text-[12.3px] leading-[17.5px] text-[#717182] placeholder:text-[#99A1AF] focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20 outline-none",
        invalid ? "border-red-500" : "border-[#E5E7EB]",
        className
      )}
    />
  );
});

const BaseTextarea = memo<
  React.TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }
>(function BaseTextarea({ className, invalid, ...props }) {
  return (
    <textarea
      {...props}
      rows={2}
      className={cx(
        "w-full rounded-[6.75px] border bg-white px-3 py-2 text-[12.3px] leading-[17.5px] text-[#717182] placeholder:text-[#99A1AF] focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20 outline-none resize-none",
        invalid ? "border-red-500" : "border-[#E5E7EB]",
        className
      )}
    />
  );
});

const RadioPill = ({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) => {
  const base =
    "flex w-full h-[33px] items-center justify-between rounded-[6.75px] border bg-[#F9FAFB] px-[11px] pt-[6px] pb-[8px] text-[12.3px] leading-[17.5px] transition";
  return (
    <button
      type="button"
      onClick={onChange}
      aria-pressed={checked}
      className={cx(
        base,
        checked
          ? "border-[#8EC5FF] text-[#3D5FD1] bg-white"
          : "border-[#E5E7EB] text-[#717182]"
      )}
    >
      <span>{label}</span>
      <span
        className={cx(
          "inline-flex h-[18px] w-[18px] items-center justify-center rounded-full border",
          checked ? "border-[#3D5FD1]" : "border-[#D1D5DB]"
        )}
      >
        <span
          className={cx(
            "h-[10px] w-[10px] rounded-full",
            checked ? "bg-[#3D5FD1]" : "bg-transparent"
          )}
        />
      </span>
    </button>
  );
};

/* =========================
   Main Component
   ========================= */
export type DataTechnologyAssessmentProps = {
  className?: string;
  selectedCoverages?: string[];
  currentCoverageIndex?: number;
  onBack?: () => void;
  onNext?: (data: FormState) => void;
};

const DataTechnologyAssessment: React.FC<DataTechnologyAssessmentProps> = ({
  className,
  onBack,
  onNext,
}) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  const setField = useCallback(
    (name: keyof FormState, value: FormState[keyof FormState]) =>
      dispatch({ type: "set", name, value }),
    []
  );

  const validateForm = useCallback((form: FormState): ValidationErrors => {
    const errors: ValidationErrors = { /* Empty block */ };

    if (!form.recordsCount.trim()) {
      errors.recordsCount = "Number of records is required";
    } else if (parseInt(form.recordsCount) < 0) {
      errors.recordsCount = "Number of records must be positive";
    }

    const hasSensitiveData = Object.values(form.sensitive).some(Boolean);
    if (!hasSensitiveData) {
      errors.sensitive = "Please select at least one type of sensitive data";
    }

    if (form.useCloud === "yes" && !form.cloudDetails.trim()) {
      errors.cloudDetails = "Please provide cloud provider details";
    }

    if (!form.onlinePct.trim()) {
      errors.onlinePct = "Online business percentage is required";
    } else {
      const pct = parseInt(form.onlinePct);
      if (pct < 0 || pct > 100) {
        errors.onlinePct = "Percentage must be between 0 and 100";
      }
    }

    return errors;
  }, []);

  const ALL_STEPS = useMemo(
    () => [
      "Business Info",
      "Insurance History",
      "Select Coverages",
      "Cyber Liability Insurance",
      "Risk & Asset Details",
      "Coverage Preferences",
      "Additional Info",
      "Review & Submit",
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
    [onNext, state.form, validateForm]
  );

  return (
    <>
      <HeaderBar />
      <section className={cx("w-full bg-[#F6F8FB] min-h-screen", className)}>
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 pb-16 pt-10">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
            <div className="lg:sticky lg:top-10 lg:h-fit">
              <StepBar steps={ALL_STEPS} active={3} progressLabel="Application 40% completed" />
            </div>

            <div className="w-full">
              <h1 className="mb-6 text-center text-2xl sm:text-3xl text-[#101828]">
                Data & Technology Assessment
              </h1>

              <form
                onSubmit={submit}
                className="mx-auto w-full max-w-[588px] border border-[#E6EAF2] bg-white p-6 flex flex-col gap-4 rounded-[12.75px] shadow-[0_8px_10px_-6px_rgba(0,0,0,0.1)]"
              >
                <div className="flex items-center gap-2 border-b border-dashed border-[#EEF1F6] pb-1">
                  <Database className="h-4 w-4 text-[#3D5FD1]" />
                  <span className="text-[14px] text-[#0A0A0A] font-normal">
                    Data & Technology Assessment
                  </span>
                </div>

                {/* Records Count */}
                <div>
                  <Label htmlFor="recordsCount">Number of Records Stored (Customer Data)</Label>
                  <BaseInput
                    id="recordsCount"
                    value={state.form.recordsCount}
                    onChange={(e) => setField("recordsCount", e.target.value)}
                    placeholder="Enter number of records"
                    type="number"
                    min="0"
                    invalid={!!state.errors.recordsCount}
                  />
                  {state.errors.recordsCount && <ErrorMessage message={state.errors.recordsCount} />}
                </div>

                {/* Sensitive Data Types */}
                <div>
                  <Label>Types of Sensitive Data Collected</Label>
                  <div className={cx("grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3", state.errors.sensitive && "border border-red-500 rounded-md p-2")}>
                    {SENSITIVE_OPTIONS.map((opt) => (
                      <label
                        key={opt}
                        className={cx(
                          "flex items-center gap-2 rounded-[6.75px] border px-3 h-[33px] cursor-pointer",
                          state.form.sensitive[opt]
                            ? "border-[#3D5FD1] text-[#3D5FD1]"
                            : "border-[#E5E7EB] hover:border-[#3D5FD1]",
                          state.errors.sensitive && "border-red-500"
                        )}
                      >
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={state.form.sensitive[opt]}
                          onChange={() =>
                            dispatch({ type: "toggleSensitive", key: opt })
                          }
                        />
                        <span
                          className={cx(
                            "grid place-items-center w-[16px] h-[16px] rounded-[2px] border",
                            state.form.sensitive[opt]
                              ? "border-[#3D5FD1] bg-[#3D5FD1]"
                              : "border-gray-300 bg-white"
                          )}
                        >
                          <svg
                            viewBox="0 0 16 16"
                            className={cx(
                              "size-[12px]",
                              state.form.sensitive[opt] ? "opacity-100" : "opacity-0"
                            )}
                            fill="none"
                          >
                            <path
                              d="M3.5 8.5l2.5 2.5 6-6"
                              stroke="white"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </span>
                        <span className="text-[10.5px] [font-family:'Segoe_UI_Symbol']">
                          {opt}
                        </span>
                      </label>
                    ))}
                  </div>
                  {state.errors.sensitive && <ErrorMessage message={state.errors.sensitive} />}
                </div>

                {/* Cloud Usage */}
                <div>
                  <Label htmlFor="useCloud" id="label-useCloud">Use of Cloud Providers</Label>
                  <div id="useCloud" role="group" aria-labelledby="label-useCloud" className="flex gap-3">
                    <RadioPill
                      label="Yes"
                      checked={state.form.useCloud === "yes"}
                      onChange={() => setField("useCloud", "yes")}
                    />
                    <RadioPill
                      label="No"
                      checked={state.form.useCloud === "no"}
                      onChange={() => setField("useCloud", "no")}
                    />
                  </div>
                </div>

                {/* Cloud Details */}
                <div>
                  <div className="flex items-center gap-1">
                    <Label htmlFor="cloudDetails">Cloud Provider Details</Label>
                    <Info className="h-3 w-3 text-gray-400" />
                  </div>
                  <BaseTextarea
                    id="cloudDetails"
                    value={state.form.cloudDetails}
                    onChange={(e) => setField("cloudDetails", e.target.value)}
                    placeholder="List your cloud providers and services used"
                    invalid={!!state.errors.cloudDetails}
                  />
                  {state.errors.cloudDetails && <ErrorMessage message={state.errors.cloudDetails} />}
                </div>

                {/* Online Percentage */}
                <div>
                  <Label htmlFor="onlinePct">Percentage of Business Conducted Online</Label>
                  <BaseInput
                    id="onlinePct"
                    value={state.form.onlinePct}
                    onChange={(e) => setField("onlinePct", e.target.value)}
                    placeholder="Enter percentage (0–100)"
                    type="number"
                    min="0"
                    max="100"
                    invalid={!!state.errors.onlinePct}
                  />
                  {state.errors.onlinePct && <ErrorMessage message={state.errors.onlinePct} />}
                </div>

                {/* Buttons */}
                <button
                  type="submit"
                  className="w-full mt-4 h-[41px] bg-[#3D5FD1] text-white rounded-[6.75px] hover:bg-[#3453bf] active:bg-[#2d49ab] flex items-center justify-center gap-2"
                >
                  Save & Continue
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onBack?.()}
                  className="mt-2 mx-auto inline-flex w-full items-center justify-center text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#3D5FD1] underline-offset-2 hover:underline focus:outline-none"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 18"
                    className="h-[18px] w-[20px]"
                    aria-hidden="true"
                  >
                    <path
                      d="M8.977 9.001 12.619 5.55l-.561-.53L7.856 9l4.202 3.982.56-.531L8.977 9Z"
                      fill="currentColor"
                    />
                  </svg>
                  Back
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default memo(DataTechnologyAssessment);