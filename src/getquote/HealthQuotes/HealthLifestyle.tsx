import React, { memo, useCallback, useMemo, useReducer, useState } from "react";
import { ArrowRight, ChevronLeft } from "lucide-react";

/* ============================
   Types
   ============================ */
type YesNo = "yes" | "no";

export type HealthLifestylePayload = {
  currentPlan: string;
  tobaccoUse: YesNo | "";
  rxMeds: YesNo | "";
};

export type HealthLifestyleProps = {
  Header?: React.ComponentType;                                // optional header (brand/help)
  StepBar?: React.ComponentType<{ currentStep?: number }>;     // optional step bar
  onBack?: () => void;
  onSubmit?: (data: HealthLifestylePayload) => void;
  className?: string;
  currentStep?: number; // this page is step index 1
};

/* ============================
   State
   ============================ */
type State = HealthLifestylePayload;
type Action =
  | { type: "SET"; name: keyof State; value: string }
  | { type: "SET_TOBACCO"; value: YesNo }
  | { type: "SET_RX"; value: YesNo };

const initialState: State = {
  currentPlan: "",
  tobaccoUse: "",
  rxMeds: "",
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "SET":
      return { ...state, [action.name]: action.value };
    case "SET_TOBACCO":
      return { ...state, tobaccoUse: action.value };
    case "SET_RX":
      return { ...state, rxMeds: action.value };
    default:
      return state;
  }
}

/* ============================
   Atoms (memoized)
   ============================ */
const Label = memo<{ children: React.ReactNode }>(function Label({ children }) {
  return (
    <label className="mb-1 block self-stretch font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal text-[#364153]">
      {children}
    </label>
  );
});

const Select = memo<{
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}>(function Select({ value, onChange, placeholder }) {
  const handle = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => onChange(e.target.value),
    [onChange]
  );
  return (
    <div className="relative w-full">
      <select
        value={value}
        onChange={handle}
        className="
          h-[33px] w-full appearance-none
          rounded-[6.75px] border border-[#E5E7EB] bg-white
          px-[11.5px] pr-9
          text-[#717182] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal not-italic
          outline-none focus:ring-0 focus:border-[#3D5FD1]
          [&::-ms-expand]:hidden
          truncate
        "
      >
        <option value="">{placeholder}</option>
        <option>HMO</option>
        <option>PPO</option>
        <option>EPO</option>
        <option>High-Deductible</option>
        <option>None</option>
      </select>

      {/* Custom chevron */}
      <svg
        className="pointer-events-none absolute right-3 top-1/2 h-[16px] w-[16px] -translate-y-1/2 text-[#98A2B3]"
        viewBox="0 0 24 24"
        fill="none"
      >
        <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" />
      </svg>
    </div>
  );
});

const RadioCard = memo<{
  title: string;
  hint?: string;
  checked: boolean;
  onChange: () => void;
}>(function RadioCard({ title, hint, checked, onChange }) {
  return (
    <button
      type="button"
      onClick={onChange}
      aria-pressed={checked}
      className={[
        // wrapper per your spec
        "flex w-full text-left transition",
        "px-[10px] py-[8px] items-start gap-[5px] self-stretch",
        "rounded-[10px] border bg-white",
        "focus:outline-none focus:ring-0 focus-visible:ring-0",
        // selected vs default
        checked ? "border-[#3D5FD1] bg-[#F7F9FF]" : "border-[#E5E7EB] hover:border-[#CBD5E1]",
      ].join(" ")}
    >
      {/* custom radio: 20x20, dot centered via flex */}
      <span
        className={[
          "mt-[2px] flex h-[20px] w-[20px] aspect-square items-center justify-center rounded-full border",
          checked ? "border-[#3D5FD1]" : "border-[#C7CFDA]",
        ].join(" ")}
        aria-hidden="true"
      >
        <span className={["h-[10px] w-[10px] rounded-full", checked ? "bg-[#3D5FD1]" : "hidden"].join(" ")} />
      </span>

      {/* text: blue when selected */}
      <span className="flex flex-col">
        <span
          className={[
            "font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal not-italic",
            checked ? "text-[#3D5FD1]" : "text-[#0A0A0A]",
          ].join(" ")}
        >
          {title}
        </span>

        {hint ? (
          <span
            className={[
              "font-[Segoe_UI_Symbol] text-[11.723px] leading-[17.5px] font-normal not-italic transition-colors",
              checked ? "text-[#3D5FD1]" : "text-[#717182]",
            ].join(" ")}
          >
            {hint}
          </span>
        ) : null}
      </span>
    </button>
  );
});

/* ============================
   Validation
   ============================ */
type Errors = Partial<Record<keyof State, string>>;
const validateAll = (s: State): Errors => {
  const e: Errors = { /* Empty block */ };
  if (!s.tobaccoUse) e.tobaccoUse = "Please select your tobacco use.";
  if (!s.rxMeds) e.rxMeds = "Please tell us if you take prescription meds.";
  return e;
};

/* ============================
   Main
   ============================ */
const HealthLifestyle: React.FC<HealthLifestyleProps> = ({
  Header,
  StepBar,
  onBack,
  onSubmit,
  className,
  currentStep = 1,
}) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Submit-only validation (like your previous step)
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);

  const setField = useCallback((name: keyof State, value: string) => dispatch({ type: "SET", name, value }), []);
  const setTobacco = useCallback((v: YesNo) => dispatch({ type: "SET_TOBACCO", value: v }), []);
  const setRx = useCallback((v: YesNo) => dispatch({ type: "SET_RX", value: v }), []);

  const errors = useMemo(() => validateAll(state), [state]);
  const canSubmit = useMemo(() => Object.keys(errors).length === 0, [errors]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setAttemptedSubmit(true);
      if (!canSubmit) return;
      onSubmit?.(state);
    },
    [canSubmit, onSubmit, state]
  );

  const errText = (key: keyof State) =>
    attemptedSubmit && errors[key] ? (
      <p className="mt-1 text-[11px] leading-[14px] text-red-500">{errors[key]}</p>
    ) : null;

  // Adds a red ring around the group container (RadioCards keep their own look)
  const groupErrClass = (key: keyof State) =>
    attemptedSubmit && errors[key] ? "ring-1 ring-red-500 rounded-[12px] ring-offset-0 p-0.5 -m-0.5" : "";

  return (
    <section className={"w-full bg-[#F6F8FB] " + (className ?? "")}>
      {Header ? <Header /> : null}

      {StepBar ? (
        <div className="mx-auto max-w-[1180px] px-4 pt-4">
          <StepBar currentStep={currentStep} />
        </div>
      ) : null}

      <div className="mt-2 text-center px-4">
        <h2 className="self-stretch text-center text-[#101828] font-[Segoe_UI_Symbol] text-[31.5px] leading-[35px] font-normal not-italic">
          Health & Lifestyle
        </h2>
      </div>

      {/* Card (responsive, caps at 588px) */}
      <div className="mx-auto mt-6 w-full max-w-[588px] px-4 pb-16">
        <form
          onSubmit={handleSubmit}
          className="
            mx-auto flex w-full max-w-[588px] flex-col items-start
            px-[28px] pt-[27px] pb-[28px] gap-[21px] self-stretch
            rounded-[12.75px] border border-[#E7ECF3] bg-white
            shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]
          "
        >
          {/* Current plan (optional) */}
          <div className="w-full">
            <Label>
              Current Health Plan <span className="ml-1 text-[#99A1AF]">(Optional)</span>
            </Label>
            <Select
              value={state.currentPlan}
              onChange={(v) => setField("currentPlan", v)}
              placeholder="Select current Health Plan"
            />
          </div>

          {/* Tobacco */}
          <div className="w-full">
            <Label>
              Tobacco Use <span className="ml-1 text-[#99A1AF]">(last 12 months)</span>
            </Label>
            <div className={["grid grid-cols-1 gap-3 md:grid-cols-2", groupErrClass("tobaccoUse")].join(" ")}>
              <RadioCard
                title="No"
                hint="I don’t use tobacco"
                checked={state.tobaccoUse === "no"}
                onChange={() => setTobacco("no")}
              />
              <RadioCard
                title="Yes"
                hint="I use tobacco products"
                checked={state.tobaccoUse === "yes"}
                onChange={() => setTobacco("yes")}
              />
            </div>
            {errText("tobaccoUse")}
          </div>

          {/* Rx meds */}
          <div className="w-full">
            <Label>
              Do you take prescription meds? <span className="ml-1 text-[#99A1AF]">(Required)</span>
            </Label>
            <div className={["grid grid-cols-1 gap-3 md:grid-cols-2", groupErrClass("rxMeds")].join(" ")}>
              <RadioCard
                title="No"
                hint="I don’t take regular medication"
                checked={state.rxMeds === "no"}
                onChange={() => setRx("no")}
              />
              <RadioCard
                title="Yes"
                hint="I take regular medication"
                checked={state.rxMeds === "yes"}
                onChange={() => setRx("yes")}
              />
            </div>
            {errText("rxMeds")}
          </div>

          {/* CTA */}
          <div className="mt-2 w-full">
            {/* always enabled so the first click reveals errors */}
            <button
              type="submit"
              className={[
                "flex h-[44px] w-full items-center justify-center gap-2 rounded-[8px] text-white transition",
                "focus:outline-none focus:ring-0 focus-visible:ring-0",
                canSubmit ? "bg-[#3D5FD1] hover:brightness-105" : "bg-[#3D5FD1]",
              ].join(" ")}
            >
              Save & Continue <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onBack}
              className="mx-auto mt-3 flex items-center justify-center gap-1 text-[13px] text-[#3354CC] hover:underline"
            >
              <ChevronLeft className="h-4 w-4" /> Back
            </button>

            {attemptedSubmit && !canSubmit ? (
              <div className="mt-3 text-center text-[12px] text-red-500">
                Please answer the required questions to continue.
              </div>
            ) : null}
          </div>
        </form>
      </div>
    </section>
  );
};

export default memo(HealthLifestyle);
