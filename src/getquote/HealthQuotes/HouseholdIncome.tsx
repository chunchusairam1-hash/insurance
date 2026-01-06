import React, { memo, useCallback, useMemo, useReducer, useState } from "react";
import { ArrowRight, ChevronLeft, Plus, Trash2 } from "lucide-react";

/* ============================
   Types
   ============================ */
type YesNo = "yes" | "no";
type Gender = "male" | "female";

type Dependent = {
  id: string;
  name: string;     // text
  dob: string;      // DD/MM/YYYY
  gender: Gender | "";
  relationship: string;
};

export type HouseholdIncomePayload = {
  income: string;
  householdSize: string;
  addDependents: YesNo | "";
  dependents: Dependent[];
};

export type HouseholdIncomeProps = {
  Header?: React.ComponentType;
  StepBar?: React.ComponentType<{ currentStep?: number }>;
  onBack?: () => void;
  onSubmit?: (data: HouseholdIncomePayload) => void;
  className?: string;
  currentStep?: number; // typically 2 (0-based)
};

/* ============================
   State
   ============================ */
type State = HouseholdIncomePayload;

type Action =
  | { type: "SET_FIELD"; name: keyof State; value: string | YesNo }
  | { type: "ADD_DEP" }
  | { type: "REMOVE_DEP"; id: string }
  | { type: "SET_DEP"; id: string; name: keyof Dependent; value: string }
  | { type: "SET_DEP_GENDER"; id: string; gender: Gender };

const initialState: State = {
  income: "",
  householdSize: "",
  addDependents: "",
  dependents: [],
};

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "SET_FIELD":
      return { ...state, [action.name]: action.value };
    case "ADD_DEP": {
      const d: Dependent = {
        id: newId(),
        name: "",
        dob: "",
        gender: "",
        relationship: "",
      };
      return { ...state, dependents: [...state.dependents, d] };
    }
    case "REMOVE_DEP":
      return {
        ...state,
        dependents: state.dependents.filter((d) => d.id !== action.id),
      };
    case "SET_DEP":
      return {
        ...state,
        dependents: state.dependents.map((d) =>
          d.id === action.id ? { ...d, [action.name]: action.value } : d
        ),
      };
    case "SET_DEP_GENDER":
      return {
        ...state,
        dependents: state.dependents.map((d) =>
          d.id === action.id ? { ...d, gender: action.gender } : d
        ),
      };
    default:
      return state;
  }
}

/* ============================
   UI atoms (memoized)
   ============================ */
const Label = memo<{ children: React.ReactNode; htmlFor?: string; id?: string }>(function Label({ children, htmlFor, id }) {
  return (
    <label id={id} htmlFor={htmlFor} className="mb-1 block self-stretch text-[#364153] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal not-italic">
      {children}
    </label>
  );
});

const Input = memo<
  React.InputHTMLAttributes<HTMLInputElement> & { className?: string }
>(function Input({ className, ...props }) {
  return (
    <input
      {...props}
      className={[
        "h-[33px] w-full rounded-[6.75px] shrink-0 self-stretch border border-[#E5E7EB] bg-white px-[11px]",
        "font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#717182] outline-none",
        "focus:border-[#3D5FD1] focus:ring-0",
        className || "",
      ].join(" ")}
    />
  );
});

const Select = memo<
  React.SelectHTMLAttributes<HTMLSelectElement> & {
    className?: string;
    activeWhenValue?: boolean; // if true, blue border when value != ""
  }
>(function Select({ className, children, activeWhenValue, value, ...props }) {
  const active = activeWhenValue && typeof value === "string" && value !== "";
  return (
    <div className="relative w-full">
      <select
        {...props}
        value={value}
        className={[
          "h-[33px] w-full appearance-none rounded-[6.75px] bg-white",
          "px-[11.5px] pr-9 text-[#717182] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] outline-none",
          active ? "border border-[#3D5FD1]" : "border border-[#E5E7EB]",
          "focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/30",
          "[&::-ms-expand]:hidden",
          className || "",
        ].join(" ")}
      >
        {children}
      </select>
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

/** Yes/No cards with custom radio + blue active border */
const RadioCard = memo<{
  id: string;
  name: string;
  title: string;
  hint?: string;
  checked: boolean;
  onClick: () => void;
}>(function RadioCard({ id, name, title, hint, checked, onClick }) {
  return (
    <label
      className={[
        "flex w-full text-left transition cursor-pointer",
        "px-[10px] py-[8px] items-start gap-[5px] self-stretch",
        "rounded-[10px] border bg-white",
        checked
          ? "border-[#3D5FD1] bg-[#F7F9FF]"
          : "border-[#E6EAF2] hover:border-[#CBD5E1]",
        "focus-within:ring-2 focus-within:ring-[#3D5FD1]/30",
      ].join(" ")}
    >
      <input
        type="radio"
        id={id}
        name={name}
        className="sr-only"
        checked={checked}
        onChange={onClick}
      />
      <span
        className={[
          "mt-[2px] flex h-[20px] w-[20px] items-center justify-center rounded-full border",
          checked ? "border-[#3D5FD1]" : "border-[#C7CFDA]",
        ].join(" ")}
      >
        <span
          className={[
            "h-[10px] w-[10px] rounded-full",
            checked ? "bg-[#3D5FD1]" : "hidden",
          ].join(" ")}
        />
      </span>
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
    </label>
  );
});

/** Gender chip with radio dot (right-aligned) */
const GenderChip = memo<{
  id: string;
  name: string;
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}>(function GenderChip({ id, name, active, onClick, children }) {
  return (
    <label
      className={[
        "flex h-[33px] w-full items-center justify-between gap-4 px-3 cursor-pointer",
        "rounded-[6.75px] border",
        "text-[#364153] bg-[#F9FAFB] border-[#E6EAF2]",
        active ? "bg-[#EEF2FF] border-[#3D5FD1] text-[#0A0A0A]" : "hover:border-[#CBD5E1]",
        "focus-within:ring-2 focus-within:ring-[#3D5FD1]/30",
        "font*[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px]",
      ].join(" ")}
    >
      <input
        type="radio"
        id={id}
        name={name}
        className="sr-only"
        checked={active}
        onChange={onClick}
      />
      <span>{children}</span>
      <span
        className={[
          "grid place-items-center h-5 w-5 rounded-full border",
          active ? "border-[#3D5FD1]" : "border-[#C7CFDA]",
        ].join(" ")}
        aria-hidden="true"
      >
        <span
          className={[
            "h-[10px] w-[10px] rounded-full",
            active ? "bg-[#3D5FD1]" : "bg-transparent",
          ].join(" ")}
        />
      </span>
    </label>
  );
});

/** Currency input with fixed `$` prefix area */
const CurrencyInput = memo<{
  id?: string;
  value: string;
  onChange: (v: string) => void;
}>(function CurrencyInput({ id, value, onChange }) {
  const handle = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value),
    [onChange]
  );
  return (
    <div className="relative w-full">
      <span
        className="
          pointer-events-none absolute left-0 top-1/2 -translate-y-1/2
          flex h-[31px] w-[29px] shrink-0 items-center justify-center
          rounded-l-[6.75px] bg-[#E5E7EB] border-r border-[#E5E7EB]
          text-center text-[#99A1AF] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px]
        "
      >
        $
      </span>
      <Input
        id={id}
        value={value}
        onChange={handle}
        placeholder="80,000"
        className="h-[33px] rounded-[6.75px] pl-[46px]"
        inputMode="numeric"
      />
    </div>
  );
});

/* ============================
   Validation helpers
   ============================ */
type Errors = Record<string, string>;

// Formatting functions
const formatIncome = (value: string): string => {
  const digits = value.replace(/[^\d]/g, "");
  if (!digits) return "";
  return parseInt(digits).toLocaleString('en-US');
};

const formatDate = (value: string): string => {
  const digits = value.replace(/\D/g, "");
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4, 8)}`;
};

// Validation functions
const onlyAlpha = (v: string) => /^[A-Za-z\s'-]+$/.test(v.trim());
const parseDDMMYYYY = (s: string) => {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s.trim());
  if (!m) return null;
  const [, dd, mm, yyyy] = m;
  const d = Number(dd), mon = Number(mm) - 1, y = Number(yyyy);
  const dt = new Date(y, mon, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== mon || dt.getDate() !== d) return null;
  return dt;
};

const ageFrom = (dob: Date) => {
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) age--;
  return age;
};

const numericIncome = (s: string) => Number(String(s).replace(/[^\d.]/g, "") || "0");

function validateAll(state: State): Errors {
  const e: Errors = { /* Empty block */ };

  // Income validation
  if (!state.income.trim()) {
    e.income = "Estimated income is required.";
  } else {
    const n = numericIncome(state.income);
    if (!(n > 0)) {
      e.income = "Enter a valid income amount.";
    } else if (n < 1000) {
      e.income = "Income must be at least $1,000.";
    } else if (n > 10000000) {
      e.income = "Income cannot exceed $10,000,000.";
    }
  }

  // Household size required
  if (!state.householdSize.trim()) {
    e.householdSize = "Please select a household size.";
  }

  // Require an answer to the dependents question
  if (!state.addDependents) {
    e.addDependents = "Please select Yes or No.";
  }

  // If adding dependents, validate each one
  if (state.addDependents === "yes") {
    if (state.dependents.length === 0) {
      e.addDependents = "Please add at least one dependent or select No.";
    }

    state.dependents.forEach((d, i) => {
      const idx = i + 1;

      // Name validation
      if (!d.name.trim()) {
        e[`dep-${d.id}-name`] = `Dependent ${idx}: Name is required.`;
      } else if (d.name.length < 2) {
        e[`dep-${d.id}-name`] = `Dependent ${idx}: Name must be at least 2 characters.`;
      } else if (d.name.length > 50) {
        e[`dep-${d.id}-name`] = `Dependent ${idx}: Name cannot exceed 50 characters.`;
      } else if (!onlyAlpha(d.name)) {
        e[`dep-${d.id}-name`] = `Dependent ${idx}: Only letters, spaces, hyphens and apostrophes allowed.`;
      }

      // Date of birth validation
      if (!d.dob.trim()) {
        e[`dep-${d.id}-dob`] = `Dependent ${idx}: Date of birth is required.`;
      } else if (!/^\d{2}\/\d{2}\/\d{4}$/.test(d.dob)) {
        e[`dep-${d.id}-dob`] = `Dependent ${idx}: Use DD/MM/YYYY format.`;
      } else {
        const dt = parseDDMMYYYY(d.dob);
        if (!dt) {
          e[`dep-${d.id}-dob`] = `Dependent ${idx}: Enter a valid date.`;
        } else {
          const age = ageFrom(dt);
          if (age < 0) {
            e[`dep-${d.id}-dob`] = `Dependent ${idx}: Birth date cannot be in the future.`;
          } else if (age > 100) {
            e[`dep-${d.id}-dob`] = `Dependent ${idx}: Age cannot exceed 100 years.`;
          }
        }
      }

      // Gender validation
      if (!d.gender) {
        e[`dep-${d.id}-gender`] = `Dependent ${idx}: Please select gender.`;
      }

      // Relationship validation
      if (!d.relationship.trim()) {
        e[`dep-${d.id}-relationship`] = `Dependent ${idx}: Please select relationship.`;
      }
    });
  }

  return e;
}

/* ============================
   Main
   ============================ */
const HouseholdIncome: React.FC<HouseholdIncomeProps> = ({
  Header,
  StepBar,
  onBack,
  onSubmit,
  className,
  currentStep = 2,
}) => {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);

  const setField = useCallback(
    (name: keyof State, value: string | YesNo) => {
      let formattedValue = value;

      // Apply formatting for income field
      if (name === 'income' && typeof value === 'string') {
        formattedValue = formatIncome(value);
      }

      dispatch({ type: "SET_FIELD", name, value: formattedValue });
    },
    []
  );

  const addDependent = useCallback(() => dispatch({ type: "ADD_DEP" }), []);
  const removeDependent = useCallback((id: string) => dispatch({ type: "REMOVE_DEP", id }), []);
  const setDep = useCallback(
    (id: string, name: keyof Dependent, value: string) => {
      let formattedValue = value;

      // Apply formatting based on field type
      switch (name) {
        case 'name':
          formattedValue = value.replace(/[^A-Za-z\s'-]/g, '').slice(0, 50);
          break;
        case 'dob':
          formattedValue = formatDate(value);
          break;
      }

      dispatch({ type: "SET_DEP", id, name, value: formattedValue });
    },
    []
  );
  const setDepGender = useCallback(
    (id: string, gender: Gender) => dispatch({ type: "SET_DEP_GENDER", id, gender }),
    []
  );

  const sizes = useMemo(
    () => ["1 Person", "2 People", "3 People", "4 People", "5 People", "6+ People"],
    []
  );
  const relationships = useMemo(() => ["Spouse", "Child", "Parent", "Other"], []);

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

  const showDependents = state.addDependents === "yes";

  // Error helpers (submit-only)
  const errClass = (key: string) =>
    attemptedSubmit && errors[key]
      ? "border-red-500 focus:border-red-500 ring-1 ring-red-200"
      : "";
  const errText = (key: string) =>
    attemptedSubmit && errors[key] ? (
      <p className="mt-1 text-[11px] leading-[14px] text-red-500">{errors[key]}</p>
    ) : null;
  const groupErrClass = (key: string) =>
    attemptedSubmit && errors[key] ? "ring-1 ring-red-500 rounded-[12px] ring-offset-0 p-0.5 -m-0.5" : "";

  return (
    <section className={"w-full bg-[#F6F8FB] " + (className ?? "")}>
      {Header ? <Header /> : null}

      {StepBar ? (
        <div className="mx-auto max-w-[1180px] px-4 pt-4">
          <StepBar currentStep={currentStep} />
        </div>
      ) : null}

      <div className="mt-3 text-center px-4">
        <h2 className="self-stretch text-center text-[#101828] font-[Segoe_UI_Symbol] text-[31.5px] leading-[35px] font-normal not-italic">
          Household & Income
        </h2>
      </div>

      {/* Card (responsive, caps at 588px) */}
      <div className="mx-auto mt-6 w-full max-w-[588px] px-4 pb-16">
        <form
          onSubmit={handleSubmit}
          className="mx-auto flex w-full flex-col items-start pt-[27px] pr-[28px] pb-[28px] pl-[28px] gap-[21px] self-stretch rounded-[12.75px] border border-[#E7ECF3] bg-white shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),_0_8px_10px_-6px_rgba(0,0,0,0.10)]"
          noValidate
        >
          {/* Row: income + size */}
          <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="income-input">Estimated Annual Income</Label>
              <CurrencyInput
                id="income-input"
                value={state.income}
                onChange={(v) => setField("income", v)}
              />
              {errText("income")}
            </div>
            <div>
              <Label htmlFor="household-size-select">Household Size</Label>
              <Select
                id="household-size-select"
                value={state.householdSize}
                onChange={(e) => setField("householdSize", (e.target as HTMLSelectElement).value)}
                activeWhenValue
                className={errClass("householdSize")}
              >
                <option value="">Select size</option>
                {sizes.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>
              {errText("householdSize")}
            </div>
          </div>

          {/* Dependents question */}
          <div className="mt-1 w-full">
            <Label id="add-dependents-label">Do you want to add Dependents?</Label>
            <div className={["grid w-full grid-cols-1 items-start gap-3 md:grid-cols-2", groupErrClass("addDependents")].join(" ")} role="group" aria-labelledby="add-dependents-label">
              <RadioCard
                id="add-dependents-yes"
                name="addDependents"
                title="Yes"
                hint="Add spouse/children"
                checked={state.addDependents === "yes"}
                onClick={() => {
                  setField("addDependents", "yes");
                  if (state.dependents.length === 0) addDependent();
                }}
              />
              <RadioCard
                id="add-dependents-no"
                name="addDependents"
                title="No"
                hint="Just coverage for me"
                checked={state.addDependents === "no"}
                onClick={() => setField("addDependents", "no")}
              />
            </div>
            {errText("addDependents")}
          </div>

          {/* Dependent header + add button */}
          {showDependents && (
            <div className="mt-2 flex w-full items-center justify-between">
              <div className="text-[#101828] font-[Segoe_UI_Symbol] text-[14px] leading-[21px] font-normal not-italic">
                Dependent Details
              </div>
              <button
                type="button"
                onClick={addDependent}
                className="inline-flex h-[28px] items-center justify-center gap-[5.25px] rounded-[6.75px] border border-[#F3E8FF] bg-white px-[9.75px] py-[1px] text-center text-[#3D5FD1] font-[Segoe_UI_Symbol] text-[10.5px] leading-[14px] font-normal"
              >
                <Plus className="h-[14px] w-[14px]" />
                Add Dependent
              </button>
            </div>
          )}

          {/* Dependent blocks */}
          {showDependents &&
            state.dependents.map((d, idx) => (
              <fieldset
                key={d.id}
                className="mt-2 w-full rounded-[12px] border border-[#E6EAF2] p-4 md:p-5"
              >
                <legend className="px-1 text-[#717182] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal not-italic">
                  Dependent {idx + 1}
                </legend>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <Label htmlFor={`dep-${d.id}-name-input`}>Name</Label>
                    <Input
                      id={`dep-${d.id}-name-input`}
                      value={d.name}
                      onChange={(e) => setDep(d.id, "name", e.target.value)}
                      placeholder="Full name"
                      className={errClass(`dep-${d.id}-name`)}
                    />
                    {errText(`dep-${d.id}-name`)}
                  </div>
                  <div>
                    <Label htmlFor={`dep-${d.id}-dob-input`}>Date of Birth</Label>
                    <Input
                      id={`dep-${d.id}-dob-input`}
                      value={d.dob}
                      onChange={(e) => setDep(d.id, "dob", e.target.value)}
                      placeholder="DD/MM/YYYY"
                      inputMode="numeric"
                      className={errClass(`dep-${d.id}-dob`)}
                    />
                    {errText(`dep-${d.id}-dob`)}
                  </div>

                  <div>
                    <Label id={`dep-${d.id}-gender-label`}>Gender</Label>
                    <div className={["flex gap-2", groupErrClass(`dep-${d.id}-gender`)].join(" ")} role="group" aria-labelledby={`dep-${d.id}-gender-label`}>
                      <GenderChip
                        id={`dep-${d.id}-gender-male`}
                        name={`dep-${d.id}-gender`}
                        active={d.gender === "male"}
                        onClick={() => setDepGender(d.id, "male")}
                      >
                        Male
                      </GenderChip>
                      <GenderChip
                        id={`dep-${d.id}-gender-female`}
                        name={`dep-${d.id}-gender`}
                        active={d.gender === "female"}
                        onClick={() => setDepGender(d.id, "female")}
                      >
                        Female
                      </GenderChip>
                    </div>
                    {errText(`dep-${d.id}-gender`)}
                  </div>

                  <div>
                    <Label htmlFor={`dep-${d.id}-relationship-select`}>Relationship</Label>
                    <Select
                      id={`dep-${d.id}-relationship-select`}
                      value={d.relationship}
                      onChange={(e) =>
                        setDep(
                          d.id,
                          "relationship",
                          (e.target as HTMLSelectElement).value
                        )
                      }
                      activeWhenValue
                      className={errClass(`dep-${d.id}-relationship`)}
                    >
                      <option value="">Select Relationship</option>
                      {relationships.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </Select>
                    {errText(`dep-${d.id}-relationship`)}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => removeDependent(d.id)}
                  className="mt-3 inline-flex items-center gap-2 text-[12.3px] text-[#8B95A7] hover:text-[#0F172A]"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete Dependent {idx + 1}
                </button>
              </fieldset>
            ))}

          {/* Footer CTA */}
          <div className="mt-7 w-full">
            {/* always enabled: first click reveals errors */}
            <button
              type="submit"
              className={[
                "flex h-[44px] w-full items-center justify-center gap-2 rounded-[8px] text-white transition",
                "bg-[#3D5FD1] hover:brightness-105",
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
                Please fix the highlighted fields to continue.
              </div>
            ) : null}
          </div>
        </form>
      </div>
    </section>
  );
};

export default memo(HouseholdIncome);
