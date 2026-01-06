import React, { memo, useCallback, useMemo, useReducer, useState } from "react";
import { ArrowRight, ChevronLeft } from "lucide-react";

/* =========================
   Types
   ========================= */
type PlanKey = "HMO" | "PPO" | "HDHP" | "EPO";

type CarrierKey =
  | "Blue Cross Blue Shield"
  | "United Healthcare"
  | "Anthem"
  | "Aetna"
  | "Sigma"
  | "Humana"
  | "Kaiser Permanente"
  | "Molina Healthcare"
  | "Other";

type ConcernKey =
  | "None"
  | "Diabetes"
  | "Heart Disease"
  | "Asthma"
  | "Mental Health"
  | "Cancer History"
  | "Pregnancy Planning"
  | "Chronic Pain"
  | "High Blood Pressure";

export type CoveragePreferencesPayload = {
  startDate: string;
  monthlyBudget: string;
  plans: Record<PlanKey, boolean>;
  carriers: Record<CarrierKey, boolean>;
  doctorName: string;
  concerns: Record<ConcernKey, boolean>;
};

export type CoveragePreferencesProps = {
  Header?: React.ComponentType;
  StepBar?: React.ComponentType<{ currentStep?: number }>;
  onBack?: () => void;
  onSubmit?: (data: CoveragePreferencesPayload) => void;
  className?: string;
  currentStep?: number;
};

/* =========================
   State
   ========================= */
type State = CoveragePreferencesPayload;

const initialState: State = {
  startDate: "",
  monthlyBudget: "50",
  plans: { HMO: false, PPO: false, HDHP: false, EPO: false },
  carriers: {
    "Blue Cross Blue Shield": false,
    "United Healthcare": false,
    Anthem: false,
    Aetna: false,
    Sigma: false,
    Humana: false,
    "Kaiser Permanente": false,
    "Molina Healthcare": false,
    Other: false,
  },
  doctorName: "",
  concerns: {
    None: false,
    Diabetes: false,
    "Heart Disease": false,
    Asthma: false,
    "Mental Health": false,
    "Cancer History": false,
    "Pregnancy Planning": false,
    "Chronic Pain": false,
    "High Blood Pressure": false,
  },
};

type Action =
  | { type: "setDate"; value: string }
  | { type: "setBudget"; value: string }
  | { type: "togglePlan"; key: PlanKey; value: boolean }
  | { type: "toggleCarrier"; key: CarrierKey; value: boolean }
  | { type: "setDoctor"; value: string }
  | { type: "toggleConcern"; key: ConcernKey; value: boolean };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "setDate":
      return { ...state, startDate: formatDate(action.value) };
    case "setBudget":
      return { ...state, monthlyBudget: formatBudget(action.value) };
    case "togglePlan":
      return { ...state, plans: { ...state.plans, [action.key]: action.value } };
    case "toggleCarrier":
      return { ...state, carriers: { ...state.carriers, [action.key]: action.value } };
    case "setDoctor": {
      const formattedName = action.value.replace(/[^A-Za-z\s.'-]/g, '').slice(0, 50);
      return { ...state, doctorName: formattedName };
    }
    case "toggleConcern":
      return { ...state, concerns: { ...state.concerns, [action.key]: action.value } };
    default:
      return state;
  }
}

/* =========================
   UI atoms (memoized)
   ========================= */
const Label = memo<{ children: React.ReactNode; htmlFor?: string }>(function Label({ children, htmlFor }) {
  return (
    <label htmlFor={htmlFor} className="mb-1 block self-stretch font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#364153]">
      {children}
    </label>
  );
});

const Input = memo<
  React.InputHTMLAttributes<HTMLInputElement> & { className?: string }
>(function Input({ className, id, ...props }) {
  return (
    <input
      {...props}
      id={id}
      className={[
        "h-[33px] w-full shrink-0 self-stretch rounded-[6.75px] border border-[#E5E7EB] bg-white px-[11px]",
        "font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#717182] outline-none",
        "focus:border-[#3D5FD1] focus:ring-0",
        className || "",
      ].join(" ")}
    />
  );
});

const CurrencyInput = memo<{ value: string; onChange: (v: string) => void }>(
  function CurrencyInput({ value, onChange }) {
    const handle = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value),
      [onChange]
    );
    return (
      <div className="relative w-full">
        <span className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 flex h-[31px] w-[29px] shrink-0 items-center justify-center rounded-l-[6.75px] border-r border-[#E5E7EB] bg-[#E5E7EB] text-center font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#99A1AF]">
          $
        </span>
        <Input
          id="monthlyBudget"
          value={value}
          onChange={handle}
          placeholder="50"
          inputMode="numeric"
          className="pl-[46px]"
        />
      </div>
    );
  }
);

/* ========== Shared square checkbox with tick ========== */
const SquareBox = memo<{ checked: boolean }>(function SquareBox({ checked }) {
  return (
    <span
      className={[
        "grid h-4 w-4 shrink-0 place-items-center rounded-[3px] border bg-white ",
        checked ? "border-[#3D5FD1]" : "border-[#C7CFDA]",
      ].join(" ")}
      aria-hidden
    >
      {checked ? (
        <svg viewBox="0 0 16 16" className="h-[14px] w-[14px]" fill="none">
          <rect x="0.5" y="0.5" width="15" height="15" rx="3" className="fill-[#3D5FD1]" />
          <path
            d="M4 8.2 6.6 11 12 5"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : null}
    </span>
  );
});

/* ========== PlanTypePill (h-43px) ========== */
const PlanTypePill = memo<{
  title: string;
  hint?: string;
  checked: boolean;
  onClick: () => void;
}>(function PlanTypePill({ title, hint, checked, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={checked}
      className={[
        "flex h-[43px] w-full items-center gap-[6px] rounded-[10px] bg-white px-[12px] text-left transition py-[18px]",
        checked
          ? "border border-[#3D5FD1] bg-[#F7F9FF]"
          : "border border-[#E6EAF2] hover:border-[#CBD5E1]",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3D5FD1]/30",
      ].join(" ")}
    >
      <SquareBox checked={checked} />
      <span className="flex min-w-0 flex-col  py-[8px] px-[4px]">
        <span
          className={[
            "font-[Segoe_UI_Symbol] text-[11.723px] leading-[17.5px] ",
            checked ? "text-[#3D5FD1]" : "text-[#101828]",
          ].join(" ")}
        >
          {title}
        </span>

        {hint ? (
          <span
            className={[
              "font-[Segoe_UI_Symbol] text-[9.516px] leading-[14px] whitespace-nowrap ",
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

/* ========== CarrierPill (h-33px) ========== */
const CarrierPill = memo<{
  label: string;
  checked: boolean;
  onClick: () => void;
}>(function CarrierPill({ label, checked, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={checked}
      className={[
        "flex h-[34px] w-full items-center gap-[8px] rounded-[10px] bg-white px-[12px] py-[12px] text-left transition",
        checked
          ? "border border-[#3D5FD1] bg-[#F7F9FF]"
          : "border border-[#E6EAF2] hover:border-[#CBD5E1]",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3D5FD1]/30",
      ].join(" ")}
    >
      <SquareBox checked={checked} />
      <span className="flex-1 min-w-0 mb-1">
        <span
          className={[
            "truncate text-center font-[Segoe_UI_Symbol] text-[11.723px] leading-[17.5px] font-normal not-italic mb-[5px]",
            checked ? "text-[#3D5FD1]" : "text-[#101828]",
          ].join(" ")}
          title={label}
        >
          {label}
        </span>
      </span>
    </button>
  );
});

/* =========================
   Validation (submit-only)
   ========================= */
type Errors = Partial<Record<"startDate" | "monthlyBudget" | "doctorName", string>>;

// Formatting functions
const formatDate = (value: string): string => {
  const digits = value.replace(/\D/g, "");
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4, 8)}`;
};

const formatBudget = (value: string): string => {
  const digits = value.replace(/[^\d]/g, "");
  if (!digits) return "";
  return parseInt(digits).toLocaleString('en-US');
};

// Validation functions
const onlyAlpha = (v: string) => /^[A-Za-z\s.'-]+$/.test(v.trim());
const numeric = (s: string) => Number(String(s).replace(/[^\d.]/g, "") || "0");
const parseDDMMYYYY = (s: string) => {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s.trim());
  if (!m) return null;
  const [, dd, mm, yyyy] = m;
  const d = Number(dd), mon = Number(mm) - 1, y = Number(yyyy);
  const dt = new Date(y, mon, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== mon || dt.getDate() !== d) return null;
  return dt;
};

function validateAll(state: State): Errors {
  const e: Errors = { /* Empty block */ };

  // Start date validation
  if (!state.startDate.trim()) {
    e.startDate = "Coverage start date is required.";
  } else if (!/^\d{2}\/\d{2}\/\d{4}$/.test(state.startDate)) {
    e.startDate = "Use DD/MM/YYYY format.";
  } else {
    const dt = parseDDMMYYYY(state.startDate);
    if (!dt) {
      e.startDate = "Enter a valid date.";
    } else {
      const today = new Date();
      const oneYearFromNow = new Date();
      oneYearFromNow.setFullYear(today.getFullYear() + 1);

      if (dt < today) {
        e.startDate = "Start date cannot be in the past.";
      } else if (dt > oneYearFromNow) {
        e.startDate = "Start date cannot be more than 1 year from now.";
      }
    }
  }

  // Monthly budget validation (optional but validated if provided)
  if (state.monthlyBudget.trim()) {
    const n = numeric(state.monthlyBudget);
    if (!(n > 0)) {
      e.monthlyBudget = "Enter a valid amount.";
    } else if (n < 10) {
      e.monthlyBudget = "Budget must be at least $10.";
    } else if (n > 10000) {
      e.monthlyBudget = "Budget cannot exceed $10,000.";
    }
  }

  // Doctor name validation (optional but validated if provided)
  if (state.doctorName.trim()) {
    if (state.doctorName.length < 2) {
      e.doctorName = "Doctor name must be at least 2 characters.";
    } else if (state.doctorName.length > 50) {
      e.doctorName = "Doctor name cannot exceed 50 characters.";
    } else if (!onlyAlpha(state.doctorName)) {
      e.doctorName = "Only letters, spaces, periods, hyphens and apostrophes allowed.";
    }
  }

  return e;
}

/* =========================
   Main Component
   ========================= */
const CoveragePreferencesForm: React.FC<CoveragePreferencesProps> = ({
  Header,
  StepBar,
  onBack,
  onSubmit,
  className,
  currentStep = 3,
}) => {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);

  const togglePlan = useCallback(
    (key: PlanKey) => dispatch({ type: "togglePlan", key, value: !state.plans[key] }),
    [state.plans]
  );

  const toggleCarrier = useCallback(
    (key: CarrierKey) => dispatch({ type: "toggleCarrier", key, value: !state.carriers[key] }),
    [state.carriers]
  );

  const toggleConcern = useCallback(
    (key: ConcernKey) => dispatch({ type: "toggleConcern", key, value: !state.concerns[key] }),
    [state.concerns]
  );

  const planMeta = useMemo(
    () => [
      { key: "HMO" as PlanKey, desc: "Lower cost, primary care doctor required" },
      { key: "PPO" as PlanKey, desc: "More flexibility, higher cost" },
      { key: "HDHP" as PlanKey, desc: "High deductible, HSA eligible" },
      { key: "EPO" as PlanKey, desc: "Network only, no referrals needed" },
    ],
    []
  );

  const carriers = useMemo(
    () => Object.keys(initialState.carriers) as CarrierKey[],
    []
  );

  const concerns = useMemo(
    () => Object.keys(initialState.concerns) as ConcernKey[],
    []
  );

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

  // helpers for error UI (only after submit click)
  const errClass = (key: keyof Errors) =>
    attemptedSubmit && errors[key]
      ? "border-red-500 focus:border-red-500 ring-1 ring-red-200"
      : "";
  const errText = (key: keyof Errors) =>
    attemptedSubmit && errors[key] ? (
      <p className="mt-1 text-[11px] leading-[14px] text-red-500">{errors[key]}</p>
    ) : null;

  return (
    <section className={["w-full bg-[#F6F8FB]", className || ""].join(" ")}>
      {Header ? <Header /> : null}

      {StepBar ? (
        <div className="mx-auto max-w-[1180px] px-4 pt-4">
          <StepBar currentStep={currentStep} />
        </div>
      ) : null}

      <div className="mt-3 text-center px-4">
        <h2 className="font-[Segoe_UI_Symbol] text-[31.5px] leading-[35px] text-[#101828]">
          Coverage Preferences
        </h2>
      </div>

      {/* Responsive card (caps at 588px) */}
      <div className="mx-auto mt-6 w-full max-w-[588px] px-4 pb-16">
        <form
          onSubmit={handleSubmit}
          className="mx-auto flex w-full flex-col items-start gap-[21px] self-stretch rounded-[12.75px] border border-[#E7ECF3] bg-white px-[28px] pb-[28px] pt-[27px] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),_0_8px_10px_-6px_rgba(0,0,0,0.10)]"
          noValidate
        >
          {/* Row: Start date + Monthly budget */}
          <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="startDate">Coverage Start Date</Label>
              <Input
                id="startDate"
                type="text"
                value={state.startDate}
                onChange={(e) => dispatch({ type: "setDate", value: e.target.value })}
                placeholder="01/01/2025"
                inputMode="numeric"
                className={errClass("startDate")}
                aria-invalid={!!(attemptedSubmit && errors.startDate)}
              />
              {errText("startDate")}
            </div>
            <div>
              <Label htmlFor="monthlyBudget">
                Monthly Budget for Premium <span className="text-[#9AA3AF]">(Optional)</span>
              </Label>
              <CurrencyInput
                value={state.monthlyBudget}
                onChange={(v) => dispatch({ type: "setBudget", value: v })}
              />
              {errText("monthlyBudget")}
            </div>
          </div>

          {/* Preferred Plan Type (Optional) */}
          <div className="w-full">
            <Label>
              Preferred Plan Type <span className="text-[#9AA3AF]">(Optional)</span>
            </Label>
            <div className="grid w-full grid-cols-1 items-start gap-3 md:grid-cols-2">
              {planMeta.map((p) => (
                <PlanTypePill
                  key={p.key}
                  title={p.key}
                  hint={p.desc}
                  checked={state.plans[p.key]}
                  onClick={() => togglePlan(p.key)}
                />
              ))}
            </div>
          </div>

          {/* Preferred Insurance Carriers (Optional) */}
          <div className="w-full">
            <Label>
              Preferred Insurance Carriers <span className="text-[#9AA3AF]">(Optional)</span>
            </Label>
            <div className="grid w-full grid-cols-1 items-start gap-3 md:grid-cols-3">
              {carriers.map((key) => (
                <CarrierPill
                  key={key}
                  label={key}
                  checked={state.carriers[key]}
                  onClick={() => toggleCarrier(key)}
                />
              ))}
            </div>
          </div>

          {/* Primary Doctor Name (Optional) */}
          <div className="w-full">
            <Label htmlFor="doctorName">
              Primary Doctor Name <span className="text-[#9AA3AF]">(Optional)</span>
            </Label>
            <div className="relative w-full">
              <span className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 flex h-[31px] w-[29px] shrink-0 items-center justify-center rounded-l-[6.75px] border-r border-[#E5E7EB] bg-[#E5E7EB] text-center font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#99A1AF]">
                Dr.
              </span>
              <Input
                id="doctorName"
                value={state.doctorName}
                onChange={(e) => dispatch({ type: "setDoctor", value: e.target.value })}
                placeholder="Sarah Lin"
                className={["pl-[46px]", errClass("doctorName")].join(" ")}
                aria-invalid={!!(attemptedSubmit && errors.doctorName)}
              />
              {errText("doctorName")}
            </div>
          </div>

          {/* Top Health Concerns (Optional) */}
          <div className="w-full">
            <Label>
              Top Health Concerns <span className="text-[#9AA3AF]">(Optional)</span>
            </Label>
            <div className="grid w-full grid-cols-1 items-start gap-3 md:grid-cols-3">
              {concerns.map((key) => (
                <CarrierPill
                  key={key}
                  label={key}
                  checked={state.concerns[key]}
                  onClick={() => toggleConcern(key)}
                />
              ))}
            </div>
          </div>

          {/* Footer CTA */}
          <div className="mt-3 w-full">
            {/* always enabled so first click reveals errors */}
            <button
              type="submit"
              className="flex h-[44px] w-full items-center justify-center gap-2 rounded-[8px] bg-[#3D5FD1] text-white transition hover:brightness-105"
            >
              Save &amp; Continue <ArrowRight className="h-4 w-4" />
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
                Please fix the highlighted fields to continue.
              </div>
            ) : null}
          </div>
        </form>
      </div>
    </section>
  );
};

export default memo(CoveragePreferencesForm);
