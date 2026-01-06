// EmployeeClassifications.tsx
import { memo, useCallback, useMemo, useState, useEffect, useRef } from "react";
import { Plus, Trash2, ArrowRight, Info } from "lucide-react";

/* ─────────────────────────────────────────────────────────
   Small utility
   ───────────────────────────────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

/* ─────────────────────────────────────────────────────────
   Tokens (kept from your base + minor tweaks)
   ───────────────────────────────────────────────────────── */
const pageWrap = "min-h-screen bg-[#F9FAFB]";
const container = "mx-auto w-full max-w-[1080px] px-4 sm:px-6 lg:px-8";

const title = "pt-2 text-center font-['Segoe_UI_Symbol'] text-[31.5px] leading-[35px] text-[#101828]";
const subtitle = "mt-1 text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#009689]";

const card =
  "mx-auto mt-4 w-full max-w-[588px] rounded-[12.75px] bg-white p-4 sm:p-6 " +
  "shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),_0_8px_10px_-6px_rgba(0,0,0,0.10)]";

const sectionTitle =
  "flex items-center justify-between pb-2 font-['Segoe_UI_Symbol'] text-[15px] leading-[20px] text-[#101828]";
const addBtn =
  "inline-flex items-center gap-2 rounded-[8px] border border-[#E5E7EB] px-3 py-[6px] text-[12.5px] font-medium text-[#3D5FD1] hover:bg-[#EEF2FF]";

/* legend-like group wrap (matches your Property Address example) */
const groupWrap =
  "relative mt-3 w-full bg-white flex flex-col items-start " +
  "px-[28px] pt-[10px] pb-[28px] rounded-[20px] border border-[#E5E7EB]";

const legendLabel =
  "absolute -top-2 left-[20px] px-2 bg-white text-[#717182] " +
  "font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px]";

const label =
  "mb-1 block font-['Segoe_UI_Symbol'] text-[13.8px] leading-[17.5px] text-[#364153]";
const optional = "ml-1 text-[12px] text-[#99A1AF] font-['Segoe_UI_Symbol']";

const input =
  "h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white px-[11.5px] " +
  "font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#101828] " +
  "placeholder:text-[#99A1AF] outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";

const selectBox =
  "h-[33px] w-full appearance-none rounded-[6.75px] border border-[#E5E7EB] bg-white " +
  "px-[11.5px] pr-[36px] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#717182] " +
  "outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";
const caret =
  "pointer-events-none absolute right-[11.5px] top-1/2 h-[14px] w-[14px] -translate-y-1/2 text-[#B7BBC4]";

const textArea =
  "min-h-[80px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white p-[11.5px] " +
  "font-['Segoe_UI_Symbol'] text-[12.3px] leading-[18px] text-[#101828] placeholder:text-[#99A1AF] " +
  "outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";

const primaryBtn =
  "flex h-[41px] w-full items-center justify-center gap-[6px] rounded-[6.75px] " +
  "bg-[#3D5FD1] px-6 py-[12px] font-['Segoe_UI_Symbol'] text-[14px] leading-[21px] text-white " +
  "transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-blue-100";

const errorText = "mt-1 text-[12px] leading-[16px] text-red-600 font-['Segoe_UI_Symbol']";

/* Helper Functions */
const getInputCls = (hasError: boolean) =>
  hasError
    ? input.replace("border-[#E5E7EB]", "border-red-500").replace("focus:border-indigo-500", "focus:border-red-500").replace("focus:ring-indigo-200", "focus:ring-red-100")
    : input;

const getSelectCls = (hasError: boolean) =>
  hasError
    ? selectBox.replace("border-[#E5E7EB]", "border-red-500").replace("focus:border-indigo-500", "focus:border-red-500").replace("focus:ring-indigo-200", "focus:ring-red-100")
    : selectBox;

const getTextareaCls = (hasError: boolean) =>
  hasError
    ? textArea.replace("border-[#E5E7EB]", "border-red-500").replace("focus:border-indigo-500", "focus:border-red-500").replace("focus:ring-indigo-200", "focus:ring-red-100")
    : textArea;

// Format payroll with commas
const formatPayroll = (value: string): string => {
  const cleaned = value.replace(/[^0-9]/g, '');
  if (!cleaned) return '';
  return parseInt(cleaned).toLocaleString('en-US');
};

// Format employee count (numbers only)
const formatEmployeeCount = (value: string): string => {
  return value.replace(/\D/g, '');
};

/* ─────────────────────────────────────────────────────────
   Atoms
   ───────────────────────────────────────────────────────── */
const Select = memo(function Select({
  value,
  onChange,
  placeholder,
  options,
  hasError,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  options: string[];
  hasError?: boolean;
}) {
  return (
    <div className="relative">
      <select className={getSelectCls(!!hasError)} value={value} onChange={(e) => onChange(e.target.value)}>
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
});

const PrefixInput = memo(function PrefixInput({
  value,
  onChange,
  prefix,
  placeholder,
  hasError,
}: {
  value: string;
  onChange: (v: string) => void;
  prefix: string;
  placeholder?: string;
  hasError?: boolean;
}) {
  return (
    <div className={`flex h-[33px] overflow-hidden rounded-[6.75px] border bg-white ${hasError ? "border-red-500" : "border-[#E5E7EB]"
      }`}>
      <span className="flex w-[32px] items-center justify-center border-r border-gray-200 bg-[#F9FAFB] font-['Segoe_UI_Symbol'] text-[13px] text-[#99A1AF]">
        {prefix}
      </span>
      <input
        className="h-full flex-1 border-0 bg-transparent px-3 font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#101828] outline-none"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        inputMode="numeric"
      />
    </div>
  );
});

const SegmentedYN = memo(function SegmentedYN({
  value,
  onChange,
}: {
  value: "Yes" | "No";
  onChange: (v: "Yes" | "No") => void;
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
});

/** “States of Operation” = single input with chips on the left + chevron on the right; dropdown list */
const StatesInlineSelect = memo(function StatesInlineSelect({
  values,
  options,
  onAdd,
  onRemove,
}: {
  values: string[];
  options: string[];
  onAdd: (code: string) => void;
  onRemove: (code: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  const remaining = useMemo(() => options.filter((c) => !values.includes(c)), [options, values]);

  const toggle = useCallback(() => setOpen((o) => !o), []);
  const close = useCallback(() => setOpen(false), []);
  const onClickAway = useCallback((e: MouseEvent) => {
    if (!wrapRef.current) return;
    if (!wrapRef.current.contains(e.target as Node)) setOpen(false);
  }, []);
  useEffect(() => {
    document.addEventListener("mousedown", onClickAway);
    return () => document.removeEventListener("mousedown", onClickAway);
  }, [onClickAway]);

  return (
    <div className="relative" ref={wrapRef}>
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
        className="flex h-[33px] w-full items-center justify-between rounded-[6.75px] border border-[#E5E7EB] bg-white px-2 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
      >
        <div className="flex min-h-[26px] flex-1 flex-wrap items-center gap-2">
          {values.map((code) => (
            <span
              key={code}
              className="inline-flex items-center gap-2 rounded-full bg-[#F8FAFC] px-[10px] py-[4px] border border-[#E5E7EB] shadow-[0_1px_0_rgba(0,0,0,0.02)] font-['Segoe_UI_Symbol'] text-[12px] leading-[16px] text-[#374151]"
            >
              {code}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove(code);
                }}
                aria-label={`Remove ${code}`}
                className="grid h-[16px] w-[16px] place-items-center rounded-full border border-[#D8DEE7] text-[#8A94A6] text-[11px] leading-none hover:text-[#4B5563]"
              >
                ×
              </button>
            </span>
          ))}
        </div>
        <svg className="ml-2 h-[14px] w-[14px] text-[#B7BBC4]" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      {open && (
        <div className="absolute z-10 mt-1 w-full overflow-hidden rounded-[8px] border border-[#E5E7EB] bg-white shadow-[0_8px_24px_rgba(16,24,40,0.08)]" role="listbox">
          <div className="max-h-[240px] overflow-auto py-1">
            {values.length > 0 && (
              <>
                <div className="px-3 pb-1 pt-2 text-[11px] font-['Segoe_UI_Symbol'] text-[#9AA4B2]">Selected</div>
                {values.map((code) => (
                  <div key={`sel-${code}`} className="flex cursor-default items-center justify-between px-3 py-2 text-[#111827] opacity-70">
                    <span className="font-['Segoe_UI_Symbol'] text-[13px]">{code}</span>
                    <svg width="14" height="14" viewBox="0 0 20 20" fill="none" aria-hidden>
                      <path d="M16.667 5.833l-8.334 8.334L3.333 9.167" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                ))}
                <div className="my-1 h-px bg-[#EEF1F6]" />
              </>
            )}
            <div className="px-3 pb-1 pt-2 text-[11px] font-['Segoe_UI_Symbol'] text-[#9AA4B2]">Available</div>
            {remaining.map((code) => (
              <button
                type="button"
                key={`opt-${code}`}
                onClick={() => {
                  onAdd(code);
                  close();
                }}
                className="flex w-full items-center justify-between px-3 py-2 text-left hover:bg-[#F8FAFF]"
                role="option"
              >
                <span className="font-['Segoe_UI_Symbol'] text-[13px] text-[#111827]">{code}</span>
              </button>
            ))}
            {remaining.length === 0 && <div className="px-3 py-2 text-[12px] font-['Segoe_UI_Symbol'] text-[#9AA4B2]">All states selected</div>}
          </div>
        </div>
      )}
    </div>
  );
});

/* ─────────────────────────────────────────────────────────
   Validation Types
   ───────────────────────────────────────────────────────── */
type ValidationErrors = {
  jobs: { [jobId: string]: { [field: string]: string | undefined } };
  indepCount?: string;
};

/* ─────────────────────────────────────────────────────────
   Types
   ───────────────────────────────────────────────────────── */
export type JobClass = {
  id: string;
  label: string;
  role: string;
  count: string;
  payroll: string;
  description: string;
  states: string[];
};

type Props = {
  initial?: JobClass[];
  onBack?: () => void;
  onContinue?: (data: JobClass[], has1099?: "Yes" | "No", indepCount?: string, seasonal?: "Yes" | "No") => void;
};

/* ─────────────────────────────────────────────────────────
   Data
   ───────────────────────────────────────────────────────── */
const allStates = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA", "HI", "ID", "IL", "IN", "IA", "KS", "KY",
  "LA", "ME", "MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ", "NM", "NY", "NC", "ND",
  "OH", "OK", "OR", "PA", "RI", "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY",
];

const roleOptions = ["Driver", "Clerical", "Sales", "Construction Worker", "Technician", "Other"];

/* ─────────────────────────────────────────────────────────
   MAIN
   ───────────────────────────────────────────────────────── */
export default function EmployeeClassifications({ initial, onBack, onContinue }: Props) {
  const [jobs, setJobs] = useState<JobClass[]>(
    initial?.length
      ? initial
      : [{ id: "j1", label: "Job 1 Info", role: "", count: "", payroll: "120,000", description: "", states: ["AL", "NY", "LA"] }]
  );

  const [has1099, setHas1099] = useState<"Yes" | "No">("Yes");
  const [seasonal, setSeasonal] = useState<"Yes" | "No">("Yes");
  const [indepCount, setIndepCount] = useState("");
  const [errors, setErrors] = useState<ValidationErrors>({ jobs: { /* Empty block */ } });
  const [touched, setTouched] = useState<{ [jobId: string]: { [field: string]: boolean } }>({ /* Empty block */ });

  const validateForm = useCallback((): boolean => {
    const newErrors: ValidationErrors = { jobs: { /* Empty block */ } };

    jobs.forEach((job) => {
      const jobErrors: { [field: string]: string | undefined } = { /* Empty block */ };

      if (!job.role.trim()) {
        jobErrors.role = "Job role is required";
      }

      if (!job.count.trim()) {
        jobErrors.count = "Employee count is required";
      } else if (!/^\d+$/.test(job.count) || parseInt(job.count) <= 0 || parseInt(job.count) > 10000) {
        jobErrors.count = "Please enter a valid number of employees (1-10,000)";
      }

      if (!job.payroll.trim()) {
        jobErrors.payroll = "Annual payroll is required";
      } else {
        const cleanPayroll = job.payroll.replace(/[^0-9]/g, '');
        if (!cleanPayroll || parseInt(cleanPayroll) < 1000 || parseInt(cleanPayroll) > 100000000) {
          jobErrors.payroll = "Please enter a valid payroll amount ($1,000 - $100,000,000)";
        }
      }

      if (!job.description.trim()) {
        jobErrors.description = "Job description is required";
      } else if (job.description.trim().length < 10) {
        jobErrors.description = "Job description must be at least 10 characters";
      } else if (job.description.trim().length > 500) {
        jobErrors.description = "Job description must be less than 500 characters";
      }

      if (job.states.length === 0) {
        jobErrors.states = "At least one state is required";
      }

      if (Object.keys(jobErrors).length > 0) {
        newErrors.jobs[job.id] = jobErrors;
      }
    });

    if (has1099 === "Yes") {
      if (!indepCount.trim()) {
        newErrors.indepCount = "Number of independent contractors is required";
      } else if (!/^\d+$/.test(indepCount) || parseInt(indepCount) <= 0 || parseInt(indepCount) > 1000) {
        newErrors.indepCount = "Please enter a valid number (1-1,000)";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors.jobs).length === 0 && !newErrors.indepCount;
  }, [jobs, has1099, indepCount]);

  const setJob = useCallback(
    <K extends keyof JobClass>(id: string, k: K, v: JobClass[K]) => {
      setJobs((prev) => prev.map((j) => (j.id === id ? (j[k] === v ? j : { ...j, [k]: v }) : j)));
      // Clear error when user interacts with field
      if (touched[id]?.[k as string] && errors.jobs[id]?.[k as string]) {
        setErrors((prev) => ({
          ...prev,
          jobs: {
            ...prev.jobs,
            [id]: {
              ...prev.jobs[id],
              [k]: undefined,
            },
          },
        }));
      }
    },
    [touched, errors]
  );

  const addJob = useCallback(() => {
    setJobs((p) => [
      ...p,
      { id: Math.random().toString(36).slice(2, 8), label: `Job ${p.length + 1} Info`, role: "", count: "", payroll: "", description: "", states: [] },
    ]);
  }, []);

  const removeJob = useCallback((id: string) => setJobs((p) => (p.length > 1 ? p.filter((j) => j.id !== id) : p)), []);

  const handleFieldTouch = useCallback((jobId: string, field: string) => {
    setTouched((prev) => ({
      ...prev,
      [jobId]: {
        ...prev[jobId],
        [field]: true,
      },
    }));
  }, []);

  const save = useCallback(() => {
    // Mark all fields as touched
    const allTouched: { [jobId: string]: { [field: string]: boolean } } = { /* Empty block */ };
    jobs.forEach((job) => {
      allTouched[job.id] = {
        role: true,
        count: true,
        payroll: true,
        description: true,
        states: true,
      };
    });
    setTouched(allTouched);

    if (validateForm()) {
      onContinue?.(jobs, has1099, indepCount, seasonal);
    }
  }, [jobs, has1099, indepCount, seasonal, onContinue, validateForm]);

  return (
    <div className={pageWrap}>
      <div className={container}>
        <h1 className={title}>Employee Classifications</h1>
        <p className={subtitle}>Job roles, payroll, and employee details</p>

        <div className={card}>
          <div className={sectionTitle}>
            <span>Job Classifications</span>
            <button type="button" onClick={addJob} className={addBtn}>
              <Plus className="h-[14px] w-[14px]" />
              Add Classification
            </button>
          </div>

          {jobs.map((j) => (
            <div key={j.id}>
              <div className={groupWrap}>
                {/* legend text inside border */}
                <span className={legendLabel}>{j.label}</span>

                {/* remove icon top-right (rests just inside border) */}
                <button
                  type="button"
                  onClick={() => removeJob(j.id)}
                  className="absolute right-[10px] top-[6px] inline-flex items-center justify-center text-[#EF4444] hover:text-[#B91C1C]"
                  title="Remove classification"
                  aria-label="Remove classification"
                >
                  <Trash2 className="h-[16px] w-[16px]" />
                </button>

                {/* content */}
                <div className="w-full pt-[5px] space-y-[13px]">
                  {/* row: role / count / payroll */}
                  <div className="grid sm:grid-cols-3 gap-[13px] text-left">
                    <div>
                      <label className={label}>Job Role</label>
                      <Select
                        value={j.role}
                        onChange={(v) => {
                          setJob(j.id, "role", v);
                          handleFieldTouch(j.id, "role");
                        }}
                        placeholder="Select Job Role"
                        options={roleOptions}
                        hasError={!!errors.jobs[j.id]?.role}
                      />
                      {errors.jobs[j.id]?.role && <div className={errorText}>{errors.jobs[j.id].role}</div>}
                    </div>
                    <div>
                      <label className={label}>Employee Count</label>
                      <input
                        className={getInputCls(!!errors.jobs[j.id]?.count)}
                        value={j.count}
                        onChange={(e) => {
                          const formatted = formatEmployeeCount(e.target.value);
                          setJob(j.id, "count", formatted);
                          handleFieldTouch(j.id, "count");
                        }}
                        onBlur={() => handleFieldTouch(j.id, "count")}
                        placeholder="# of employees"
                        inputMode="numeric"
                        maxLength={5}
                      />
                      {errors.jobs[j.id]?.count && <div className={errorText}>{errors.jobs[j.id].count}</div>}
                    </div>
                    <div>
                      <label className={label}>Annual Payroll</label>
                      <PrefixInput
                        value={j.payroll}
                        onChange={(v) => {
                          const formatted = formatPayroll(v);
                          setJob(j.id, "payroll", formatted);
                          handleFieldTouch(j.id, "payroll");
                        }}
                        prefix="$"
                        placeholder="120,000"
                        hasError={!!errors.jobs[j.id]?.payroll}
                      />
                      {errors.jobs[j.id]?.payroll && <div className={errorText}>{errors.jobs[j.id].payroll}</div>}
                    </div>
                  </div>

                  {/* description */}
                  <div>
                    <label className={label}>Job Description</label>
                    <textarea
                      className={getTextareaCls(!!errors.jobs[j.id]?.description)}
                      value={j.description}
                      onChange={(e) => {
                        setJob(j.id, "description", e.target.value);
                        handleFieldTouch(j.id, "description");
                      }}
                      onBlur={() => handleFieldTouch(j.id, "description")}
                      placeholder="Describe the specific duties and responsibilities for this role"
                      maxLength={500}
                      rows={3}
                    />
                    <div className="mt-1 text-right text-[11px] text-[#9AA4B2]">
                      {j.description.length}/500 characters
                    </div>
                    {errors.jobs[j.id]?.description && <div className={errorText}>{errors.jobs[j.id].description}</div>}
                  </div>

                  {/* states of operation — single input style with chips + chevron */}

                </div>
              </div>
              <div>
                <label className={label}>States of Operation</label>
                <StatesInlineSelect
                  values={j.states}
                  options={allStates}
                  onAdd={(code) => {
                    if (!j.states.includes(code)) {
                      setJob(j.id, "states", [...j.states, code]);
                      handleFieldTouch(j.id, "states");
                    }
                  }}
                  onRemove={(code) => {
                    setJob(j.id, "states", j.states.filter((s) => s !== code));
                    handleFieldTouch(j.id, "states");
                  }}
                />
                {errors.jobs[j.id]?.states && <div className={errorText}>{errors.jobs[j.id].states}</div>}
              </div>
            </div>
          ))}

          {/* 1099 contractors */}
          <div className="mt-4">
            <label className={label}>Any 1099 Independent Contractors?</label>
            <SegmentedYN value={has1099} onChange={(value) => {
              setHas1099(value);
              if (value === "No") {
                setIndepCount("");
                setErrors((prev) => ({ ...prev, indepCount: undefined }));
              }
            }} />
          </div>

          <div className="mt-3">
            <label className={label}>
              Number of Independent Contractors
              <Info className="ml-1 inline h-[13px] w-[13px] text-[#9AA4B2]" aria-hidden />
            </label>
            <input
              className={getInputCls(!!errors.indepCount)}
              value={indepCount}
              onChange={(e) => {
                const formatted = formatEmployeeCount(e.target.value);
                setIndepCount(formatted);
                if (errors.indepCount) {
                  setErrors((prev) => ({ ...prev, indepCount: undefined }));
                }
              }}
              placeholder="# of Independent Contractors"
              inputMode="numeric"
              maxLength={4}
              disabled={has1099 === "No"}
            />
            {errors.indepCount && <div className={errorText}>{errors.indepCount}</div>}
          </div>

          {/* Seasonal/volunteer */}
          <div className="mt-3">
            <label className={label}>
              Any Temporary, Seasonal, or Volunteer Workers?
              <span className={optional}>(Optional)</span>
            </label>
            <SegmentedYN value={seasonal} onChange={setSeasonal} />
          </div>

          {/* Actions */}
          <div className="mt-5">
            <button type="button" onClick={save} className={primaryBtn}>
              Save &amp; Continue <ArrowRight className="h-[16px] w-[16px]" />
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
  );
}
