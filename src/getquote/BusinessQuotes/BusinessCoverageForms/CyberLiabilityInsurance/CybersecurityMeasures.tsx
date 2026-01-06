import React, { memo, useCallback, useMemo, useReducer } from "react";
import { ArrowRight, Shield } from "lucide-react";
import HeaderBar from "../../../../components/HeadersBar";
import StepBar from "../../../../components/StepBar";

/* =========================
   Utilities & Types
   ========================= */
const cx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

const FRAMEWORKS = [
  "NIST Framework",
  "SOC 2",
  "PCI DSS",
  "CCPA Compliance",
  "COSO",
  "ITIL",
  "FAIR",
  "ISO 27001",
  "HIPAA Security Rule",
  "GDPR Compliance",
  "None Implemented",
  "Other",
] as const;

type FrameworkKey = (typeof FRAMEWORKS)[number];
type MaybeYesNo = "yes" | "no" | null;

type FormState = {
  frameworks: Record<FrameworkKey, boolean>;
  mfa: MaybeYesNo;
  encryption: MaybeYesNo;
  endpoint: MaybeYesNo;
  training: MaybeYesNo;
};

type ValidationErrors = {
  frameworks?: string;
  mfa?: string;
  encryption?: string;
  endpoint?: string;
  training?: string;
};

type Action =
  | { type: "toggleFramework"; key: FrameworkKey }
  | { type: "set"; name: keyof FormState; value: FormState[keyof FormState] }
  | { type: "SET_ERRORS"; errors: ValidationErrors }
  | { type: "CLEAR_ERROR"; field: keyof ValidationErrors }
  | { type: "reset" };

const initialFrameworks = FRAMEWORKS.reduce(
  (acc, key) => ({ ...acc, [key]: false }),
  { /* Empty block */ } as Record<FrameworkKey, boolean>
);

const initialState = {
  form: {
    frameworks: initialFrameworks,
    mfa: null,
    encryption: null,
    endpoint: null,
    training: null,
  } as FormState,
  errors: { /* Empty block */ } as ValidationErrors
};

function reducer(state: { form: FormState; errors: ValidationErrors }, action: Action): { form: FormState; errors: ValidationErrors } {
  switch (action.type) {
    case "toggleFramework":
      return {
        ...state,
        form: {
          ...state.form,
          frameworks: {
            ...state.form.frameworks,
            [action.key]: !state.form.frameworks[action.key],
          },
        },
        errors: { ...state.errors, frameworks: undefined }
      };
    case "set": {
      const newErrors = { ...state.errors };
      delete newErrors[action.name as keyof ValidationErrors];
      return { form: { ...state.form, [action.name]: action.value as unknown }, errors: newErrors };
    }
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
const ErrorMessage = memo(function ErrorMessage({ message }: { message: string }) {
  return (
    <div className="mt-1 text-xs text-red-600 font-medium">
      {message}
    </div>
  );
});

const Label = memo<{ children: React.ReactNode; htmlFor?: string; id?: string }>(function Label({ children, htmlFor, id }) {
  return (
    <label id={id} htmlFor={htmlFor} className="mb-2 block text-[12.3px] leading-[17.5px] text-[#364153] [font-family:'Segoe_UI_Symbol'] cursor-pointer">
      {children}
    </label>
  );
});

const validateForm = (form: FormState): ValidationErrors => {
  const errors: ValidationErrors = { /* Empty block */ };

  const hasFramework = Object.values(form.frameworks).some(Boolean);
  if (!hasFramework) {
    errors.frameworks = "Please select at least one cybersecurity framework";
  }

  if (form.mfa === null) {
    errors.mfa = "Please specify if MFA is used";
  }

  if (form.encryption === null) {
    errors.encryption = "Please specify if data encryption is used";
  }

  if (form.endpoint === null) {
    errors.endpoint = "Please specify if endpoint protection is in place";
  }

  if (form.training === null) {
    errors.training = "Please specify if cybersecurity training is conducted";
  }

  return errors;
};

const ChipCheckbox = memo(function ChipCheckbox({
  id,
  label,
  checked,
  onToggle,
}: {
  id?: string;
  label: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <label
      htmlFor={id}
      className={cx(
        "inline-flex h-[33px] items-center gap-2 rounded-[6.75px] border px-3 cursor-pointer bg-white",
        checked
          ? "border-[#3D5FD1] text-[#3D5FD1]"
          : "border-[#E5E7EB] hover:border-[#3D5FD1] hover:bg-[#F9FAFB]"
      )}
    >
      <input id={id} type="checkbox" className="sr-only" checked={checked} onChange={onToggle} />
      <span
        className={cx(
          "grid place-items-center w-[16px] h-[16px] rounded-[2px] border",
          checked ? "border-[#3D5FD1] bg-[#3D5FD1]" : "border-gray-300 bg-white"
        )}
      >
        <svg
          viewBox="0 0 16 16"
          className={cx("size-[12px]", checked ? "opacity-100" : "opacity-0")}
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
      <span className="text-[12.3px] [font-family:'Segoe_UI_Symbol'] truncate">{label}</span>
    </label>
  );
});

const RadioPill = ({
  id,
  label,
  checked,
  onChange,
}: {
  id?: string;
  label: string;
  checked: boolean;
  onChange: () => void;
}) => {
  const base =
    "flex w-full h-[33px] items-center justify-between rounded-[6.75px] border bg-[#F9FAFB] px-[11px] pt-[6px] pb-[8px] text-[12.3px] leading-[17.5px] transition";
  return (
    <button
      id={id}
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
export type CybersecurityMeasuresProps = {
  className?: string;
  selectedCoverages?: string[];
  currentCoverageIndex?: number;
  onBack?: () => void;
  onNext?: (data: FormState) => void;
};

const CybersecurityMeasures: React.FC<CybersecurityMeasuresProps> = ({
  className,
  onBack,
  onNext,
}) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  const toggleFramework = useCallback(
    (key: FrameworkKey) => () => dispatch({ type: "toggleFramework", key }),
    []
  );

  const setField = useCallback(
    (name: keyof FormState, value: FormState[keyof FormState]) =>
      dispatch({ type: "set", name, value }),
    []
  );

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
    [onNext, state.form]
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
                Cybersecurity Measures
              </h1>

              <form
                onSubmit={submit}
                className="mx-auto w-full max-w-[588px] border border-[#E6EAF2] bg-white p-6 flex flex-col gap-4 rounded-[12.75px] shadow-[0_8px_10px_-6px_rgba(0,0,0,0.1)]"
              >
                <div className="flex items-center gap-2 border-b border-dashed border-[#EEF1F6] pb-1">
                  <Shield className="h-4 w-4 text-[#3D5FD1]" />
                  <span className="text-[14px] text-[#0A0A0A] font-normal">
                    Cybersecurity Measures
                  </span>
                </div>

                {/* Frameworks */}
                <div>
                  <Label>Cybersecurity Frameworks Followed</Label>
                  <div className={cx("grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3", state.errors.frameworks && "border border-red-500 rounded-md p-2")}>
                    {FRAMEWORKS.map((fw) => (
                      <ChipCheckbox
                        key={fw}
                        id={`fw-${fw.replace(/\s+/g, '-').toLowerCase()}`}
                        label={fw}
                        checked={state.form.frameworks[fw]}
                        onToggle={toggleFramework(fw)}
                      />
                    ))}
                  </div>
                  {state.errors.frameworks && <ErrorMessage message={state.errors.frameworks} />}
                </div>

                {/* MFA */}
                <div>
                  <Label id="label-mfa">MFA (Multi-Factor Authentication) Used?</Label>
                  <div role="group" aria-labelledby="label-mfa" className={cx("flex gap-3", state.errors.mfa && "border border-red-500 rounded-md p-2")}>
                    <RadioPill
                      label="Yes"
                      checked={state.form.mfa === "yes"}
                      onChange={() => setField("mfa", "yes")}
                    />
                    <RadioPill
                      label="No"
                      checked={state.form.mfa === "no"}
                      onChange={() => setField("mfa", "no")}
                    />
                  </div>
                  {state.errors.mfa && <ErrorMessage message={state.errors.mfa} />}
                </div>

                {/* Encryption */}
                <div>
                  <Label id="label-encryption">Data Encryption Used?</Label>
                  <div role="group" aria-labelledby="label-encryption" className={cx("flex gap-3", state.errors.encryption && "border border-red-500 rounded-md p-2")}>
                    <RadioPill
                      label="Yes"
                      checked={state.form.encryption === "yes"}
                      onChange={() => setField("encryption", "yes")}
                    />
                    <RadioPill
                      label="No"
                      checked={state.form.encryption === "no"}
                      onChange={() => setField("encryption", "no")}
                    />
                  </div>
                  {state.errors.encryption && <ErrorMessage message={state.errors.encryption} />}
                </div>

                {/* Endpoint Protection */}
                <div>
                  <Label id="label-endpoint">Endpoint Protection in Place?</Label>
                  <div role="group" aria-labelledby="label-endpoint" className={cx("flex gap-3", state.errors.endpoint && "border border-red-500 rounded-md p-2")}>
                    <RadioPill
                      label="Yes"
                      checked={state.form.endpoint === "yes"}
                      onChange={() => setField("endpoint", "yes")}
                    />
                    <RadioPill
                      label="No"
                      checked={state.form.endpoint === "no"}
                      onChange={() => setField("endpoint", "no")}
                    />
                  </div>
                  {state.errors.endpoint && <ErrorMessage message={state.errors.endpoint} />}
                </div>

                {/* Training */}
                <div>
                  <Label id="label-training">Cybersecurity Awareness Training Conducted?</Label>
                  <div role="group" aria-labelledby="label-training" className={cx("flex gap-3", state.errors.training && "border border-red-500 rounded-md p-2")}>
                    <RadioPill
                      label="Yes"
                      checked={state.form.training === "yes"}
                      onChange={() => setField("training", "yes")}
                    />
                    <RadioPill
                      label="No"
                      checked={state.form.training === "no"}
                      onChange={() => setField("training", "no")}
                    />
                  </div>
                  {state.errors.training && <ErrorMessage message={state.errors.training} />}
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

export default memo(CybersecurityMeasures);