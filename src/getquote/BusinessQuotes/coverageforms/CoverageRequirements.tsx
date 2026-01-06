// CoverageRequirements.tsx
import React, { memo, useCallback, useMemo, useReducer } from "react";

import HeaderBar from "../../../components/HeadersBar";
import StepBar from "../../../components/StepBar";



/* =========================
   Types & State
   ========================= */
type OptItem = { id: string; title: string; sub?: string };
type ValidationErrors = {
  features?: string;
};
type BopReqState = {
  options: Set<string>;
  features: Set<string>;
  additionalInsured: string;
  notes: string;
  errors: ValidationErrors;
};

type Action =
  | { type: "TOGGLE_OPT"; id: string }
  | { type: "TOGGLE_FEATURE"; id: string }
  | { type: "SET"; name: "additionalInsured" | "notes"; value: string }
  | { type: "SET_ERRORS"; errors: ValidationErrors }
  | { type: "CLEAR_ERROR"; field: keyof ValidationErrors }
  | { type: "RESET" };

const initial: BopReqState = {
  options: new Set<string>(),
  features: new Set<string>(),
  additionalInsured: "",
  notes: "",
  errors: { /* Empty block */ },
};

function reducer(state: BopReqState, action: Action): BopReqState {
  switch (action.type) {
    case "TOGGLE_OPT": {
      if (state.options.has(action.id)) {
        const next = new Set(state.options);
        next.delete(action.id);
        return { ...state, options: next };
      }
      return { ...state, options: new Set(state.options).add(action.id) };
    }
    case "TOGGLE_FEATURE": {
      const newErrors = { ...state.errors };
      delete newErrors.features;
      if (state.features.has(action.id)) {
        const next = new Set(state.features);
        next.delete(action.id);
        return { ...state, features: next, errors: newErrors };
      }
      return { ...state, features: new Set(state.features).add(action.id), errors: newErrors };
    }
    case "SET":
      if (state[action.name] === action.value) return state;
      return { ...state, [action.name]: action.value };
    case "SET_ERRORS":
      return { ...state, errors: action.errors };
    case "CLEAR_ERROR": {
      const newErrors = { ...state.errors };
      delete newErrors[action.field];
      return { ...state, errors: newErrors };
    }
    case "RESET":
      return initial;
    default:
      return state;
  }
}

/* =========================
   Data
   ========================= */
const COVERAGE_OPTIONS: OptItem[] = [
  {
    id: "business_interruption",
    title: "Business Interruption Coverage Needed?",
    sub: "Coverage for income loss during downtime",
  },
  {
    id: "cyber",
    title: "Cyber Liability Coverage Needed?",
    sub: "Protection against cyber attacks & breaches",
  },
  {
    id: "hired_non_owned_auto",
    title: "Hired/Non-Owned Auto Coverage?",
    sub: "Covers when drive personal/ rented vehicles",
  },
  {
    id: "crime",
    title: "Crime Coverage Needed?",
    sub: "Coverage for employee dishonesty, theft, etc.",
  },
];

const SAFETY_FEATURES: OptItem[] = [
  { id: "alarm", title: "Burglar/Fire Alarm" },
  { id: "sprinkler", title: "Sprinkler System" },
  { id: "cameras", title: "Security Cameras" },
  { id: "guards", title: "Security Guards" },
  { id: "extinguishers", title: "Fire Extinguishers" },
  { id: "smoke", title: "Smoke Detectors" },
];

/* =========================
   Small utils
   ========================= */
const cx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

const validateForm = (state: BopReqState): ValidationErrors => {
  const errors: ValidationErrors = { /* Empty block */ };

  if (state.features.size === 0) {
    errors.features = "Please select at least one security or safety feature";
  }

  return errors;
};

const ErrorMessage = memo(function ErrorMessage({ message }: { message: string }) {
  return (
    <div className="mt-1 text-xs text-red-600 font-medium">
      {message}
    </div>
  );
});

const FieldLabel = memo(function FieldLabel({
  children,
  optional,
}: {
  children: React.ReactNode;
  optional?: boolean;
}) {
  return (
    <div className="mb-2 flex items-center gap-2 self-stretch">
      <span
        className="[font-family:var(--font-family-Font-1,_'Segoe_UI_Symbol')] text-[12.3px] leading-[17.5px] [font-weight:var(--font-weight-400,400)] not-italic
               [color:var(--InsuranceBorder-Oxford-Blue,var(--color-azure-27,#364153))]"
      >
        {children}
      </span>

      {optional ? (
        <span
          className="[font-family:var(--font-family-Font-1,_'Segoe_UI_Symbol')] text-[12.3px] leading-[17.5px] [font-weight:var(--font-weight-400,400)] not-italic
                 [color:var(--InsuranceBorder-Gray-Chateau,var(--color-azure-64,#99A1AF))]"
        >
          (Optional)
        </span>
      ) : null}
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
        // exact CSS mapping
        "flex h-[55px] items-center self-stretch w-full rounded-[6.75px] border",
        "[border-color:var(--color-grey-91,_#E5E7EB)]",
        "py-3 px-3",
        "[background:var(--color-white-solid,_#FFF)]",
        "[color:var(--InsuranceBorder-Storm-Gray,var(--color-grey-48,#717182))]",
        "[font-family:var(--font-family-Font-1,_'Segoe_UI_Symbol')]",
        "text-[12.3px] leading-[17.5px] [font-weight:var(--font-weight-400,400)] not-italic",

        // keep your existing behavior
        "placeholder:text-[#98A2B3] focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20 outline-none ",
        invalid && "border-red-500 focus:border-red-500 ring-1 ring-red-200",
        className
      )}
    />

  );
});

// const BaseTextArea = memo<
//   React.TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }
// >(function BaseTextArea({ className, invalid, ...props }) {
//   return (
//     <textarea
//       {...props}
//       className={cx(
//         // exact CSS mapping
//         "h-[55px] w-full self-stretch rounded-[6.75px] border ",
//         "[border-color:var(--color-grey-91,_#E5E7EB)]",
//         "pt-[6px] pr-[275px] pb-[31px] pl-[10px]",
//         "[background:var(--color-white-solid,_#FFF)]",
//         "[color:var(--InsuranceBorder-Storm-Gray,var(--color-grey-48,#717182))]",
//         "[font-family:var(--font-family-Font-1,_'Segoe_UI_Symbol')]",
//         "text-[12.3px] leading-[17.5px] [font-weight:var(--font-weight-400,400)] not-italic",

//         // placeholder + focus/invalid behavior
//         "placeholder:[color:var(--InsuranceBorder-Gray-Chateau,var(--color-azure-64,#99A1AF))] placeholder:opacity-100",
//         "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20",
//         invalid && 'border-red-500 focus:border-red-500 ring-1 ring-red-200',
//         className
//       )}
//     />

//   );
// });

/** Checkbox pill with optional subtitle (button to avoid input re-renders) */
const PillCheck = memo(function PillCheck({
  active,
  title,
  sub,
  onToggle,
}: {
  active: boolean;
  title: string;
  sub?: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={active}
      className={cx(
        "flex w-full items-start gap-2 rounded-[8px] border px-3.5 py-3 text-left transition-colors",
        active ? "border-[#3D5FD1] bg-[#F5F8FF]" : "border-[#E6EAF2] bg-white hover:bg-[#FAFAFE]"
      )}
    >
      {/* square checkbox */}
      <span
        className={cx(
          "mt-[3px] grid h-[15px] w-[15px] shrink-0 place-items-center rounded-none border",
          active ? "border-[#3D5FD1] bg-[#3D5FD1]" : "border-[#CBD5E1] bg-white"
        )}
      >
        {active ? (
          <svg viewBox="0 0 16 16" className="h-[12px] w-[12px] text-white" fill="none">
            <path d="M4 8.5l2.5 2.5L12 5.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : null}
      </span>

      {/* text column */}
      <span className="flex  grow flex-col">
        {/* title: single line */}
        <span
          className="truncate text-left
        [color:var(--InsuranceBorder-Ebony,var(--color-azure-11,#101828))]
        [font-family:var(--font-family-Font-1,_'Segoe_UI_Symbol')]
        text-[11.723px] leading-[17.5px] [font-weight:var(--font-weight-400,400)] not-italic"
        >
          {title}
        </span>

        {/* subtitle (optional): single line too */}
        {sub ? (
          <span
            className="truncate
          [color:var(--InsuranceBorder-Storm-Gray,var(--color-grey-48,#717182))]
          [font-family:var(--font-family-Font-1,_'Segoe_UI_Symbol')]
          text-[10.5px] leading-[17.06px] [font-weight:var(--font-weight-400,400)] not-italic"
          >
            {sub}
          </span>
        ) : null}
      </span>
    </button>

  );
});
const Pill = memo(function PillCheck({
  active,
  title,
  sub,
  onToggle,
}: {
  active: boolean;
  title: string;
  sub?: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={active}
      className={cx(
        // exact CSS you provided
        "flex  pt-[6px] pr-[10px] pb-[6px] pl-[8px] flex-col items-start gap-2",
        "rounded-[8px] border [border-color:var(--color-grey-91,_#E5E7EB)]",
        "[background:var(--color-white-solid,_#FFF)]",
        "[color:var(--InsuranceBorder-Storm-Gray,var(--color-grey-48,#717182))] text-center",
        "[font-family:var(--font-family-Font-1,_'Segoe_UI_Symbol')] text-[11.723px] leading-[17.5px] [font-weight:var(--font-weight-400,400)] not-italic",
        "transition-colors",

        // your active/hover states
        active ? "border-[#3D5FD1] bg-[#F5F8FF]" : "hover:bg-[#FAFAFE]"
      )}
    >
      {/* row with checkbox + text */}
      <span className="flex w-full items-start gap-2">
        {/* square checkbox */}
        <span
          className={cx(
            "mt-[2px] grid h-[15px] w-[15px] shrink-0 place-items-center rounded-[5px] border",
            active ? "border-[#3D5FD1] bg-[#3D5FD1]" : "border-[#CBD5E1] bg-white"
          )}
        >
          {active ? (
            <svg viewBox="0 0 16 16" className="h-[12px] w-[12px] text-white" fill="none">
              <path d="M4 8.5l2.5 2.5L12 5.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : null}
        </span>

        {/* text column (one-line with ellipsis) */}
        <span className="flex  grow flex-col text-left">
          <span
            className="truncate
          [color:var(--InsuranceBorder-Ebony,var(--color-azure-11,#101828))]
          [font-family:var(--font-family-Font-1,_'Segoe_UI_Symbol')]
          text-[11.723px] leading-[17.5px] [font-weight:var(--font-weight-400,400)] not-italic"
            title={title}
          >
            {title}
          </span>

          {sub ? (
            <span
              className="truncate
            [color:var(--InsuranceBorder-Storm-Gray,var(--color-grey-48,#717182))]
            [font-family:var(--font-family-Font-1,_'Segoe_UI_Symbol')]
            text-[10.5px] leading-[17.06px] [font-weight:var(--font-weight-400,400)] not-italic"
              title={sub}
            >
              {sub}
            </span>
          ) : null}
        </span>
      </span>
    </button>


  );
});

/* =========================
   Main component
   ========================= */
// Coverage mapping utility

export type BopCoverageRequirementsProps = {
  className?: string;
  selectedCoverages?: string[];
  currentCoverageIndex?: number;
  onBack?: () => void;
  onNext?: (data: {
    options: string[];
    features: string[];
    additionalInsured: string;
    notes: string;
  }) => void;
};

const BopCoverageRequirements: React.FC<BopCoverageRequirementsProps> = ({
  className,
  onBack,
  onNext,
}) => {
  const [state, dispatch] = useReducer(reducer, initial);

  // StepBar with current coverage inserted
  const ALL_STEPS = useMemo(
    () => [
      "Business Info",
      "Insurance History",
      "Select Coverages",
      "Business Owners Policy (BOP)",
      "Risk & Asset Details",
      "Coverage Preferences",
      "Additional Info",
      "Review & Submit",
    ],
    []
  );


  // stable handlers
  const toggleOpt = useCallback(
    (id: string) => dispatch({ type: "TOGGLE_OPT", id }),
    []
  );
  const toggleFeature = useCallback(
    (id: string) => dispatch({ type: "TOGGLE_FEATURE", id }),
    []
  );
  const setVal = useCallback(
    (name: "additionalInsured" | "notes") =>
      (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        dispatch({ type: "SET", name, value: e.target.value }),
    []
  );

  const submit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const errors = validateForm(state);

      if (Object.keys(errors).length > 0) {
        dispatch({ type: "SET_ERRORS", errors });
        return;
      }

      onNext?.({
        options: Array.from(state.options),
        features: Array.from(state.features),
        additionalInsured: state.additionalInsured,
        notes: state.notes,
      });
    },
    [onNext, state]
  );

  // memoized UI lists
  const optionsList = useMemo(
    () =>
      COVERAGE_OPTIONS.map((o) => (
        <PillCheck
          key={o.id}
          title={o.title}
          sub={o.sub}
          active={state.options.has(o.id)}
          onToggle={() => toggleOpt(o.id)}
        />
      )),
    [toggleOpt, state.options]
  );

  const featuresList = useMemo(
    () =>
      SAFETY_FEATURES.map((f) => (
        <Pill
          key={f.id}
          title={f.title}
          active={state.features.has(f.id)}
          onToggle={() => toggleFeature(f.id)}
        />
      )),
    [toggleFeature, state.features]
  );

  return (
    <>
      <HeaderBar />
      <section className={cx("w-full bg-[#F6F8FB] min-h-screen", className)}>
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 pb-16 pt-10">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr] xl:grid-cols-[300px_1fr]">
            {/* Left rail */}
            <div className="lg:sticky lg:top-10 lg:h-fit">
              <StepBar
                steps={ALL_STEPS}
                active={3}
                progressLabel="Application 40% completed"
              />
            </div>

            {/* Right panel */}
            <div className="w-full">
              <h1
                className="mb-6 text-center text-2xl sm:text-3xl lg:text-[31.5px] leading-tight lg:leading-[35px] font-normal text-[#101828]"
              >
                Business Owners Policy (BOP)
              </h1>


              <form
                onSubmit={submit}
                className="mx-auto w-full max-w-[588px] border border-[#E6EAF2] bg-white flex flex-col items-start gap-4 lg:gap-[10px] rounded-[12.75px] shadow-[0_8px_10px_-6px_rgba(0,0,0,0.10)] p-4 sm:p-6 lg:pt-[15px] lg:pr-[28px] lg:pb-[28px] lg:pl-[28px]"
              >
                {/* Card heading */}
                <div className="mb-4  w-full flex items-center gap-2 border-b border-dashed border-[#EEF1F6] pb-1">
                  <svg xmlns="http://www.w3.org/2000/svg" width="13.6" height="12.777" viewBox="0 0 16 14" fill="none">
                    <path d="M10.4237 7.16667C8.80767 5.55067 7.19167 5.55067 5.57567 7.16667C3.91834 5.74667 2.99034 5.74667 1.33301 7.16667C1.33301 3.48467 4.31767 0.5 7.99967 0.5C11.6817 0.5 14.6663 3.48467 14.6663 7.16667C13.009 5.74667 12.081 5.74667 10.4237 7.16667Z" stroke="#3D5FD1" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M7.99967 6.16602V11.0147C7.99967 13.3607 4.33301 13.3607 4.33301 11.0147" stroke="#3D5FD1" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span
                    className="[color:var(--InsuranceBorder-Cod-Gray,var(--color-grey-4,#0A0A0A))] [font-family:var(--font-family-Font-1,_'Segoe_UI_Symbol')] text-[14px] leading-[21px] [font-weight:var(--font-weight-400,400)] not-italic"
                  >
                    Coverage Requirements
                  </span>

                </div>

                {/* Additional Coverage Options */}
                <div className="mb-4 w-full">
                  <FieldLabel optional>Additional Coverage Options</FieldLabel>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {optionsList}
                  </div>
                </div>

                {/* Security & Safety */}
                <div className="mb-4 w-full">
                  <FieldLabel>Security and Safety Features in Place</FieldLabel>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {featuresList}
                  </div>
                  {state.errors.features && <ErrorMessage message={state.errors.features} />}
                </div>

                {/* Additional Insured Parties */}
                <div className="mb-2 w-full">
                  <FieldLabel optional>Additional Insured Parties</FieldLabel>
                  <BaseInput
                    value={state.additionalInsured}
                    onChange={setVal("additionalInsured")}
                    placeholder="List any additional insured parties"
                  />
                </div>

                {/* Notes */}
                <div className="mb-2 w-full">
                  <FieldLabel optional>
                    Special Coverage Needs or Notes
                  </FieldLabel>
                  <BaseInput
                    value={state.notes}
                    onChange={setVal("notes")}
                    placeholder="Describe any special coverage needs or notes"
                  />
                </div>

                {/* CTAs */}
                <button
                  type="submit"
                  className="mb-2 flex h-[41px] w-full items-center justify-center gap-2 rounded-[6.75px] bg-[#3D5FD1] px-4 py-[10px] font-['Segoe_UI_Symbol'] text-[14px] font-normal leading-[21px] text-white hover:bg-[#3453bf] active:bg-[#2d49ab] transition-colors"
                >
                  Save &amp; Continue
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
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
                  className="mx-auto block text-center font-normal leading-[17.5px] text-[12.3px] [font-family:var(--font-family-Font-1,_'Segoe_UI_Symbol')] text-[color:var(--InsuranceBorder-Blue-Ribbon,_var(--color-azure-54,_#3D5FD1))] hover:underline"
                >
                  <span className="inline-flex items-center gap-1">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="18" viewBox="0 0 20 18" fill="none" className="inline-block">
                      <path d="M8.97747 9.00053L12.6191 5.55053L12.0586 5.01953L7.85647 9.00053L12.0586 12.9815L12.6191 12.4505L8.97747 9.00053Z" fill="#3D5FD1" />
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
};

export default memo(BopCoverageRequirements);
