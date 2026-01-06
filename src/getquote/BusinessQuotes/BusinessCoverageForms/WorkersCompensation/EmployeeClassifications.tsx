import React, { memo, useCallback, useMemo, useReducer, useRef, useEffect, useState } from "react";
import { Plus, Trash2, Info, ChevronDown, ArrowRight } from "lucide-react";
import HeaderBar from "../../../../components/HeadersBar";
import StepBar from "../../../../components/StepBar";

/* ─────────────────────────────────────────────────────────
   Utilities
   ───────────────────────────────────────────────────────── */
const cx = (...cls: Array<string | false | null | undefined>) => cls.filter(Boolean).join(" ");
const cryptoRandomId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2, 10);

/* ─────────────────────────────────────────────────────────
   Types
   ───────────────────────────────────────────────────────── */
export type JobClass = {
  id: string;
  role: string;
  count: string;
  payroll: string;
  description: string;
  states: string[];
};

type State = {
  jobs: JobClass[];
  has1099: "Yes" | "No";
  indepCount: string;
  seasonal: "Yes" | "No";
};

type ValidationErrors = {
  jobs?: Record<string, {
    role?: string;
    count?: string;
    payroll?: string;
    description?: string;
    states?: string;
  }>;
  indepCount?: string;
};

type Action =
  | { type: "SET"; name: keyof State; value: string | "Yes" | "No" }
  | { type: "ADD_JOB" }
  | { type: "REMOVE_JOB"; id: string }
  | { type: "SET_JOB"; id: string; name: keyof JobClass; value: string | string[] }
  | { type: "SET_ERRORS"; errors: ValidationErrors }
  | { type: "CLEAR_ERROR"; field: string };

const initial = {
  form: {
    jobs: [
      {
        id: cryptoRandomId(),
        role: "",
        count: "",
        payroll: "",
        description: "",
        states: [],
      },
    ],
    has1099: "Yes" as const,
    indepCount: "",
    seasonal: "Yes" as const,
  } as State,
  errors: { /* Empty block */ } as ValidationErrors
};

/* ─────────────────────────────────────────────────────────
   Reducer
   ───────────────────────────────────────────────────────── */
function reducer(state: { form: State; errors: ValidationErrors }, action: Action): { form: State; errors: ValidationErrors } {
  switch (action.type) {
    case "SET": {
      const newErrors = { ...state.errors };
      if (action.name === "indepCount") delete newErrors.indepCount;
      return { form: { ...state.form, [action.name]: action.value as unknown }, errors: newErrors };
    }
    case "ADD_JOB":
      return {
        ...state,
        form: {
          ...state.form,
          jobs: [
            ...state.form.jobs,
            {
              id: cryptoRandomId(),
              role: "",
              count: "",
              payroll: "",
              description: "",
              states: [],
            },
          ],
        },
      };
    case "REMOVE_JOB": {
      const newErrors = { ...state.errors };
      if (newErrors.jobs) delete newErrors.jobs[action.id];
      return {
        form: { ...state.form, jobs: state.form.jobs.filter((j) => j.id !== action.id) },
        errors: newErrors
      };
    }
    case "SET_JOB": {
      const newErrors = { ...state.errors };
      if (newErrors.jobs?.[action.id] && action.name !== 'id') {
        const jobErrors = newErrors.jobs[action.id] as Record<string, string>;
        delete jobErrors[action.name];
      }
      return {
        form: {
          ...state.form,
          jobs: state.form.jobs.map((j) => (j.id === action.id ? { ...j, [action.name]: action.value } : j)),
        },
        errors: newErrors
      };
    }
    case "SET_ERRORS":
      return { ...state, errors: action.errors };
    case "CLEAR_ERROR": {
      const newErrors = { ...state.errors };
      const [jobId, field] = action.field.split('.');
      if (field && newErrors.jobs?.[jobId]) {
        const jobErrors = newErrors.jobs[jobId] as Record<string, string>;
        delete jobErrors[field];
      } else {
        const errors = newErrors as Record<string, unknown>;
        delete errors[action.field];
      }
      return { ...state, errors: newErrors };
    }
    default:
      return state;
  }
}

/* ─────────────────────────────────────────────────────────
   Style tokens (BOP-aligned)
   ───────────────────────────────────────────────────────── */
const title = "pt-2 text-center font-['Segoe_UI_Symbol'] text-[31.5px] leading-[35px] text-[#101828]";
const subtitle = "mt-1 text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#009689]";
const card = "mx-auto mt-4 w-full max-w-[588px] rounded-[12.75px] bg-white p-4 sm:p-6 shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),_0_8px_10px_-6px_rgba(0,0,0,0.10)]";
const sectionTitle = "flex items-center justify-between pb-2 font-['Segoe_UI_Symbol'] text-[15px] leading-[20px] text-[#101828]";
const addBtn = "inline-flex items-center gap-2 rounded-[8px] border border-[#E5E7EB] px-3 py-[6px] text-[12.5px] font-medium text-[#3D5FD1] hover:bg-[#EEF2FF]";
const groupWrap = "relative mt-3 w-full bg-white flex flex-col items-start px-[28px] pt-[10px] pb-[28px] rounded-[20px] border border-[#E5E7EB]";
const legendLabel = "absolute -top-2 left-[20px] px-2 bg-white text-[#717182] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px]";
const label = "mb-1 block font-['Segoe_UI_Symbol'] text-[13.8px] leading-[17.5px] text-[#364153]";
const optional = "ml-1 text-[12px] text-[#99A1AF] font-['Segoe_UI_Symbol']";
const primaryBtn = "flex h-[41px] w-full items-center justify-center gap-[6px] rounded-[6.75px] bg-[#3D5FD1] px-6 py-[12px] font-['Segoe_UI_Symbol'] text-[14px] leading-[21px] text-white transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-blue-100";

/* ─────────────────────────────────────────────────────────
   Shared UI Components
   ───────────────────────────────────────────────────────── */
const ErrorMessage = memo(function ErrorMessage({ message }: { message: string }) {
  return (
    <div className="mt-1 text-xs text-red-600 font-medium">
      {message}
    </div>
  );
});

const Label = memo<{ children: React.ReactNode }>(function Label({ children }) {
  return (
    <label className={label}>{children}</label>
  );
});

const BaseInput = function BaseInput({
  className,
  hasError,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { hasError?: boolean }) {
  return (
    <input
      {...props}
      className={cx(
        "h-[33px] w-full rounded-[6.75px] border bg-white px-[11.5px] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#101828] placeholder:text-[#99A1AF] outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200",
        hasError ? "border-red-500" : "border-[#E5E7EB]",
        className
      )}
    />
  );
};

const PrefixInput = function PrefixInput({
  value,
  onChange,
  prefix,
  placeholder,
  hasError,
  "data-testid": testId,
}: {
  value: string;
  onChange: (v: string) => void;
  prefix: string;
  placeholder?: string;
  hasError?: boolean;
  "data-testid"?: string;
}) {
  return (
    <div className={cx(
      "flex h-[33px] overflow-hidden rounded-[6.75px] border border-[#E5E7EB] bg-white",
      hasError ? "border-red-500" : "border-[#E5E7EB]"
    )}>
      <span className="flex w-[40px] items-center justify-center border-r border-gray-200 bg-[#F9FAFB] font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#99A1AF]">
        {prefix}
      </span>
      <input
        className="h-full flex-1 border-0 bg-transparent px-3 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] outline-none"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        inputMode="numeric"
        data-testid={testId}
      />
    </div>
  );
};

const Select = function Select({
  value,
  onChange,
  placeholder,
  options,
  hasError,
  "data-testid": testId,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  options: string[];
  hasError?: boolean;
  "data-testid"?: string;
}) {
  const selectBox = cx(
    "h-[33px] w-full appearance-none rounded-[6.75px] border bg-white px-[11.5px] pr-[36px] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#717182] outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200",
    hasError ? "border-red-500" : "border-[#E5E7EB]"
  );
  const caret = "pointer-events-none absolute right-[11.5px] top-1/2 h-[14px] w-[14px] -translate-y-1/2 text-[#B7BBC4]";

  return (
    <div className="relative">
      <select className={selectBox} value={value} onChange={(e) => onChange(e.target.value)} data-testid={testId}>
        <option value="" hidden>
          {placeholder}
        </option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      <svg className={caret} viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

const SegmentedYN = function SegmentedYN({
  value,
  onChange,
  name,
}: {
  value: "Yes" | "No";
  onChange: (v: "Yes" | "No") => void;
  name?: string;
}) {
  const Btn = ({ label, active }: { label: "Yes" | "No"; active: boolean }) => (
    <button
      type="button"
      onClick={() => onChange(label)}
      className={cx(
        "flex h-[33px] w-full items-center justify-between rounded-[6.75px] border px-3 transition-colors",
        active ? "border-[#3D5FD1] bg-white shadow-[0_0_0_2px_rgba(61,95,209,0.10)]" : "border-[#E5E7EB] bg-[#F9FAFB] hover:bg-[#F8FAFF]"
      )}
      aria-pressed={active}
      data-testid={name ? `${name}-${label.toLowerCase()}` : undefined}
    >
      <span className={cx("font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px]", active ? "text-[#3D5FD1]" : "text-[#111827]")}>{label}</span>
      <span className={cx("grid h-[18px] w-[18px] place-items-center rounded-full border bg-white", active ? "border-[#3D5FD1]" : "border-[#CFD5E1]")}>
        <span className={cx("block h-[8px] w-[8px] rounded-full", active ? "bg-[#3D5FD1]" : "bg-transparent")} />
      </span>
    </button>
  );
  return (
    <div className="grid grid-cols-2 gap-3">
      <Btn label="Yes" active={value === "Yes"} />
      <Btn label="No" active={value === "No"} />
    </div>
  );
};

/* ─────────────────────────────────────────────────────────
   States Selector (Chips + Dropdown)
   ───────────────────────────────────────────────────────── */
const allStates = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA", "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA",
  "ME", "MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ", "NM", "NY", "NC", "ND", "OH", "OK",
  "OR", "PA", "RI", "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY",
];

const validateForm = (form: State): ValidationErrors => {
  const errors: ValidationErrors = { /* Empty block */ };

  // Validate jobs
  const jobErrors: Record<string, Record<string, string>> = { /* Empty block */ };
  form.jobs.forEach(job => {
    const jobError: Record<string, string> = { /* Empty block */ };

    if (!job.role.trim()) {
      jobError.role = "Job role is required";
    }

    if (!job.count.trim()) {
      jobError.count = "Employee count is required";
    } else if (parseInt(job.count) <= 0) {
      jobError.count = "Employee count must be greater than 0";
    }

    if (!job.payroll.trim()) {
      jobError.payroll = "Annual payroll is required";
    } else {
      const p = parseFloat(job.payroll.replace(/,/g, ''));
      if (isNaN(p) || p <= 0) {
        jobError.payroll = "Payroll must be greater than 0";
      }
    }

    if (!job.description.trim()) {
      jobError.description = "Job description is required";
    }

    if (job.states.length === 0) {
      jobError.states = "At least one state must be selected";
    }

    if (Object.keys(jobError).length > 0) {
      jobErrors[job.id] = jobError;
    }
  });

  if (Object.keys(jobErrors).length > 0) {
    errors.jobs = jobErrors;
  }

  // Validate independent contractors count
  if (form.has1099 === "Yes" && !form.indepCount.trim()) {
    errors.indepCount = "Number of independent contractors is required";
  } else if (form.has1099 === "Yes" && parseInt(form.indepCount) < 0) {
    errors.indepCount = "Number must be 0 or greater";
  }

  return errors;
};

const StatesInlineSelect = function StatesInlineSelect({
  values,
  onAdd,
  onRemove,
  hasError,
}: {
  values: string[];
  onAdd: (code: string) => void;
  onRemove: (code: string) => void;
  hasError?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  const remaining = useMemo(() => allStates.filter((c) => !values.includes(c)), [values]);

  const toggle = useCallback(() => setOpen((o) => !o), []);
  const close = useCallback(() => setOpen(false), []);

  const handleClickAway = useCallback(
    (e: MouseEvent) => {
      if (!ref.current) return;
      if (!ref.current.contains(e.target as Node)) close();
    },
    [close]
  );

  useEffect(() => {
    document.addEventListener("mousedown", handleClickAway);
    return () => document.removeEventListener("mousedown", handleClickAway);
  }, [handleClickAway]);

  return (
    <div className="relative" ref={ref}>
      <div
        role="button"
        tabIndex={0}
        onClick={toggle}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggle();
          }
        }}
        className={cx(
          "flex h-[33px] w-full items-center justify-between rounded-[6.75px] border bg-white px-2 focus:outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20 cursor-pointer",
          hasError ? "border-red-500" : "border-[#E5E7EB]"
        )}
      >
        <div className="flex flex-wrap items-center gap-2">
          {values.length === 0 && (
            <span className="text-[#99A1AF] text-[12px]">Select States</span>
          )}
          {values.map((code) => (
            <span
              key={code}
              className="inline-flex items-center gap-1 rounded-full bg-[#F8FAFC] border border-[#E5E7EB] px-2 py-[3px] text-[12px] text-[#374151]"
            >
              {code}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove(code);
                }}
                className="text-[#8A94A6] hover:text-[#4B5563]"
              >
                ×
              </button>
            </span>
          ))}
        </div>
        <ChevronDown className="h-4 w-4 text-[#98A2B3]" />
      </div>

      {open && (
        <div className="absolute z-10 mt-1 w-full rounded-[8px] border border-[#E5E7EB] bg-white shadow">
          <div className="max-h-[200px] overflow-auto py-1">
            {remaining.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => {
                  onAdd(code);
                  close();
                }}
                className="w-full text-left px-3 py-2 hover:bg-[#F8FAFF] text-[13px] text-[#111827]"
              >
                {code}
              </button>
            ))}
            {remaining.length === 0 && (
              <div className="px-3 py-2 text-[12px] text-[#9AA4B2]">All states selected</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/* ─────────────────────────────────────────────────────────
   Main Component
   ───────────────────────────────────────────────────────── */
const EmployeeClassifications = ({
  onNext,
  onBack,
}: {
  onNext?: (data: State) => void;
  onBack?: () => void;
}) => {
  const [state, dispatch] = useReducer(reducer, initial);

  const validateAndSubmit = useCallback(() => {
    const errors = validateForm(state.form);

    if (Object.keys(errors).length > 0) {
      dispatch({ type: "SET_ERRORS", errors });
      return;
    }

    onNext?.(state.form);
  }, [state.form, onNext]);

  const set = useCallback(
    (name: keyof State) =>
      (e: React.ChangeEvent<HTMLInputElement>) => {
        let value = e.target.value;
        if (name === "indepCount") {
          value = value.replace(/\D/g, '');
        }
        dispatch({ type: "SET", name, value });
      },
    []
  );

  const setJob = useCallback(
    (id: string, name: keyof JobClass) =>
      (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        let value = e.target.value;
        if (name === "count") {
          value = value.replace(/\D/g, '');
        } else if (name === "payroll") {
          // Allow digits and commas
          value = value.replace(/[^0-9,]/g, '');
        }
        dispatch({ type: "SET_JOB", id, name, value });
      },
    []
  );


  const roleOptions = ["Driver", "Clerical", "Sales", "Technician", "Construction", "Other"];

  return (
    <>
      <HeaderBar />
      <section className="w-full bg-[#F6F8FB] min-h-screen">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 pb-16 pt-10">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
            <div className="lg:sticky lg:top-10 lg:h-fit">
              <StepBar
                steps={[
                  "Business Info",
                  "Insurance History",
                  "Select Coverages",
                  "Worker's Compensation Insurance",
                  "Risk & Asset Details",
                  "Coverage Preferences",
                  "Additional Info",
                  "Review & Submit",
                ]}
                active={3}
                progressLabel="Application 40% completed"
              />
            </div>

            <div className="w-full">
              <h1 className={title}>
                Employee Classifications
              </h1>
              <p className={subtitle}>Job roles, payroll, and employee details</p>

              <div className={card}>
                <div className={sectionTitle}>
                  <span>Job Classifications</span>
                  <button
                    type="button"
                    onClick={() => dispatch({ type: "ADD_JOB" })}
                    className={addBtn}
                  >
                    <Plus className="h-[14px] w-[14px]" />
                    Add Classification
                  </button>
                </div>

                {state.form.jobs.map((j, i) => (
                  <div key={j.id} className={groupWrap}>
                    <span className={legendLabel}>Job {i + 1} Info</span>

                    <button
                      type="button"
                      onClick={() => dispatch({ type: "REMOVE_JOB", id: j.id })}
                      disabled={state.form.jobs.length === 1}
                      className="absolute right-[10px] top-[6px] inline-flex items-center justify-center text-[#EF4444] hover:text-[#B91C1C]"
                      title="Remove classification"
                      aria-label="Remove classification"
                    >
                      <Trash2 className="h-[16px] w-[16px]" />
                    </button>

                    <div className="w-full pt-[5px] space-y-[13px]">
                      <div className="grid sm:grid-cols-3 gap-[13px] text-left">
                        <div>
                          <Label>Job Role</Label>
                          <Select
                            value={j.role}
                            onChange={(v) => dispatch({ type: "SET_JOB", id: j.id, name: "role", value: v })}
                            placeholder="Select Job Role"
                            options={roleOptions}
                            hasError={!!state.errors.jobs?.[j.id]?.role}
                            data-testid={`job-role-${i}`}
                          />
                          {state.errors.jobs?.[j.id]?.role && <ErrorMessage message={state.errors.jobs[j.id].role!} />}
                        </div>
                        <div>
                          <Label>Employee Count</Label>
                          <BaseInput
                            value={j.count}
                            onChange={setJob(j.id, "count")}
                            placeholder="# of employees"
                            inputMode="numeric"
                            hasError={!!state.errors.jobs?.[j.id]?.count}
                            data-testid={`employee-count-${i}`}
                          />
                          {state.errors.jobs?.[j.id]?.count && <ErrorMessage message={state.errors.jobs[j.id].count!} />}
                        </div>
                        <div>
                          <Label>Annual Payroll</Label>
                          <PrefixInput
                            value={j.payroll}
                            onChange={(v) => dispatch({ type: "SET_JOB", id: j.id, name: "payroll", value: v })}
                            prefix="$"
                            placeholder="120,000"
                            hasError={!!state.errors.jobs?.[j.id]?.payroll}
                            data-testid={`annual-payroll-${i}`}
                          />
                          {state.errors.jobs?.[j.id]?.payroll && <ErrorMessage message={state.errors.jobs[j.id].payroll!} />}
                        </div>
                      </div>

                      <div>
                        <Label>Job Description</Label>
                        <textarea
                          className={cx(
                            "min-h-[80px] w-full rounded-[6.75px] border bg-white p-[11.5px] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[18px] text-[#101828] placeholder:text-[#99A1AF] outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200",
                            state.errors.jobs?.[j.id]?.description ? "border-red-500" : "border-[#E5E7EB]"
                          )}
                          value={j.description}
                          onChange={setJob(j.id, "description")}
                          placeholder="Describe the specific duties and responsibilities for this role"
                          data-testid={`job-description-${i}`}
                        />
                        {state.errors.jobs?.[j.id]?.description && <ErrorMessage message={state.errors.jobs[j.id].description!} />}
                      </div>

                      <div>
                        <Label>States of Operation</Label>
                        <StatesInlineSelect
                          values={j.states}
                          onAdd={(code) => !j.states.includes(code) && dispatch({
                            type: "SET_JOB",
                            id: j.id,
                            name: "states",
                            value: [...j.states, code],
                          })}
                          onRemove={(code) =>
                            dispatch({
                              type: "SET_JOB",
                              id: j.id,
                              name: "states",
                              value: j.states.filter((s) => s !== code),
                            })
                          }
                          hasError={!!state.errors.jobs?.[j.id]?.states}
                        />
                        {state.errors.jobs?.[j.id]?.states && <ErrorMessage message={state.errors.jobs[j.id].states!} />}
                      </div>
                    </div>
                  </div>
                ))}

                <div className="mt-4">
                  <Label>Any 1099 Independent Contractors?</Label>
                  <SegmentedYN
                    value={state.form.has1099}
                    onChange={(v) => dispatch({ type: "SET", name: "has1099", value: v })}
                    name="has1099"
                  />
                </div>

                <div className="mt-3">
                  <Label>
                    Number of Independent Contractors
                    <Info className="ml-1 inline h-[13px] w-[13px] text-[#9AA4B2]" aria-hidden />
                  </Label>
                  <BaseInput
                    value={state.form.indepCount}
                    onChange={set("indepCount")}
                    placeholder="# of Independent Contractors"
                    inputMode="numeric"
                    hasError={!!state.errors.indepCount}
                    data-testid="independent-contractors-count"
                  />
                  {state.errors.indepCount && <ErrorMessage message={state.errors.indepCount} />}
                </div>

                <div className="mt-3">
                  <Label>
                    Any Temporary, Seasonal, or Volunteer Workers?
                    <span className={optional}>(Optional)</span>
                  </Label>
                  <SegmentedYN
                    value={state.form.seasonal}
                    onChange={(v) => dispatch({ type: "SET", name: "seasonal", value: v })}
                    name="seasonal"
                  />
                </div>

                <div className="mt-5">
                  <button type="button" onClick={validateAndSubmit} className={primaryBtn}>
                    Save & Continue <ArrowRight className="h-[16px] w-[16px]" />
                  </button>

                  <button
                    type="button"
                    onClick={onBack}
                    className="mx-auto mt-2 inline-flex w-full items-center justify-center text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#3D5FD1] underline-offset-2 hover:underline focus:outline-none"
                  >
                    <svg viewBox="0 0 20 18" className="h-[18px] w-[20px]" aria-hidden>
                      <path d="M8.977 9.001 12.619 5.55l-.561-.53L7.856 9l4.202 3.982.56-.531L8.977 9Z" fill="currentColor" />
                    </svg>
                    Back
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default memo(EmployeeClassifications);
