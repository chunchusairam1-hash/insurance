// CoverageRequirements.tsx
import { Info } from "lucide-react";
import { memo, useCallback, useMemo, useState } from "react";
import StepBar from "../../../../components/StepBar";

/* ─────────────────────────────────────────────────────────
   Tiny utils
   ───────────────────────────────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/* ─────────────────────────────────────────────────────────
   Tokens (kept close to your existing design system)
   ───────────────────────────────────────────────────────── */

const card =
  "mx-auto mt-4 w-full max-w-[588px] rounded-[12.75px] bg-white p-5 sm:p-7 " +
  "shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),_0_8px_10px_-6px_rgba(0,0,0,0.10)]";

const label =
  "mb-1 block font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#364153]";
const optional =
  "ml-1 mt-[-2px] align-middle font-['Segoe_UI_Symbol'] text-[12px] leading-[16px] text-[#99A1AF]";
const input =
  "h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white px-3 " +
  "font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] placeholder:text-[#99A1AF] " +
  "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";
const inputError =
  "h-[33px] w-full rounded-[6.75px] border border-red-500 bg-white px-3 " +
  "font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] placeholder:text-[#99A1AF] " +
  "outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100";
const selectBase =
  "h-[33px] w-full appearance-none rounded-[6.75px] border border-[#E5E7EB] bg-white " +
  "px-[11.5px] pr-[36px] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#717182] " +
  "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";
const selectError =
  "h-[33px] w-full appearance-none rounded-[6.75px] border border-red-500 bg-white " +
  "px-[11.5px] pr-[36px] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#717182] " +
  "outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100";
const fieldWrap = "relative";
const chevron =
  "pointer-events-none absolute right-[11.5px] top-1/2 h-[14px] w-[14px] -translate-y-1/2 text-[#717182] opacity-50";

/* ─────────────────────────────────────────────────────────
   Icons (memoized)
   ───────────────────────────────────────────────────────── */
const ChevronDown = memo(function ChevronDown() {
  return (
    <svg className={chevron} viewBox="0 0 15 15" fill="none" aria-hidden>
      <path
        d="M4 5.75L7.5 9.25L11 5.75"
        stroke="currentColor"
        strokeWidth="1.16667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
});

/* ─────────────────────────────────────────────────────────
   Small atoms
   ───────────────────────────────────────────────────────── */
type SelectProps = {
  id?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  options: string[];
  disabled?: boolean;
  hasError?: boolean;
};
const Select = memo(function Select({
  id,
  value,
  onChange,
  placeholder,
  options,
  disabled,
  hasError,
}: SelectProps) {
  return (
    <div className={fieldWrap}>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className={hasError ? selectError : selectBase}
      >
        <option value="" disabled hidden>
          {placeholder}
        </option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      <ChevronDown />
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
  const Btn = ({
    label,
    active,
  }: {
    label: "Yes" | "No";
    active: boolean;
    align: "left" | "right";
  }) => (
    <button
      type="button"
      onClick={() => onChange(label)}
      className={cx(
        "flex h-[33px] w-full items-center justify-between px-3 rounded-[6.75px] border border-[#F3F3F5] bg-[#F9FAFB] ",
        active
          ? "border-[#3D5FD1] bg-white"
          : "border-[#E5E7EB] bg-[#F9FAFB] hover:bg-[#F8FAFF]"
      )}
      aria-pressed={active}
    >
      <span className="font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#111827]">
        {label}
      </span>
      <span
        className={cx(
          "grid h-[18px] w-[18px] place-items-center rounded-full border",
          active
            ? "border-[#3D5FD1] text-[#3D5FD1]"
            : "border-[#CFD5E1] text-transparent"
        )}
      >
        <span className="block h-[8px] w-[8px] rounded-full bg-current" />
      </span>
    </button>
  );

  return (
    <div className="grid grid-cols-2 gap-3">
      <Btn label="Yes" active={value === "Yes"} align="left" />
      <Btn label="No" active={value === "No"} align="right" />
    </div>
  );
});

/* ─────────────────────────────────────────────────────────
   Types
   ───────────────────────────────────────────────────────── */
export type CoverageReqForm = {
  currentCarrier: string;
  policyExpiry: string;
  coverageLimit: string;
  deductible: string;
  basis: "Claims-Made" | "Occurrence" | "";
  retroNeeded: "Yes" | "No";
  retroDate: string;
};

type ValidationErrors = {
  [K in keyof CoverageReqForm]?: string;
};

type Props = {
  initial?: Partial<CoverageReqForm>;
  onBack?: () => void;
  onContinue?: (data: CoverageReqForm) => void;
};

/* ─────────────────────────────────────────────────────────
   Main component
   ───────────────────────────────────────────────────────── */
export default function CoverageRequirements({
  initial,
  onBack,
  onContinue,
}: Props) {
  const ALL_STEPS = useMemo(
    () => [
      "Business Info",
      "Insurance History",
      "Select Coverages",
      "Professional Liability",
      "Risk & Asset Details",
      "Coverage Preferences",
      "Additional Info",
      "Review & Submit",
    ],
    []
  );
  const [form, setForm] = useState<CoverageReqForm>({
    currentCarrier: "",
    policyExpiry: "",
    coverageLimit: "",
    deductible: "",
    basis: "",
    retroNeeded: "Yes",
    retroDate: "",
    ...initial,
  });

  const [errors, setErrors] = useState<ValidationErrors>({ /* Empty block */ });

  const set = useCallback(
    <K extends keyof CoverageReqForm>(k: K, v: CoverageReqForm[K]) => {
      setForm((p) => (p[k] === v ? p : { ...p, [k]: v }));
      if (errors[k]) {
        setErrors(prev => ({ ...prev, [k]: undefined }));
      }
    },
    [errors]
  );

  const formatDate = (value: string): string => {
    const digits = value.replace(/\D/g, '').slice(0, 8);
    if (digits.length <= 2) return digits;
    if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
  };

  const validateForm = useCallback((): boolean => {
    const newErrors: ValidationErrors = { /* Empty block */ };

    if (!form.coverageLimit.trim()) {
      newErrors.coverageLimit = "Coverage limit is required";
    }

    if (!form.basis) {
      newErrors.basis = "Coverage basis is required";
    }

    if (form.policyExpiry && !/^\d{2}\/\d{2}\/\d{4}$/.test(form.policyExpiry)) {
      newErrors.policyExpiry = "Date must be in DD/MM/YYYY format";
    }

    if (form.retroDate && !/^\d{2}\/\d{2}\/\d{4}$/.test(form.retroDate)) {
      newErrors.retroDate = "Date must be in DD/MM/YYYY format";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [form]);

  const limitOptions = useMemo(
    () => [
      "$250,000",
      "$500,000",
      "$1,000,000",
      "$2,000,000",
      "$3,000,000",
      "Custom",
    ],
    []
  );
  const deductibleOptions = useMemo(
    () => ["$0", "$500", "$1,000", "$2,500", "$5,000", "$10,000"],
    []
  );
  const basisOptions = useMemo(() => ["Claims-Made", "Occurrence"], []);

  const save = useCallback(() => {
    if (!validateForm()) {
      return;
    }
    onContinue?.(form);
  }, [validateForm, onContinue, form]);

  return (
    <section className="w-full bg-[#F6F8FB] min-h-screen">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 pb-16 pt-10">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
          <div className="lg:sticky lg:top-10 lg:h-fit">
            <StepBar
              steps={ALL_STEPS}
              active={3}
              progressLabel="Application 40% completed"
            />
          </div>
          <div className="w-full">
            <h1 className="mb-6 text-center text-2xl sm:text-3xl text-[#101828]">
              Coverage Requirements
            </h1>
            <div className={card}>
              {/* Grid */}
              <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2">
                {/* Current carrier */}
                <div>
                  <label htmlFor="currentCarrier" className={label}>
                    Current Insurance Carrier
                    <span className={optional}>(Optional)</span>
                  </label>
                  <input
                    id="currentCarrier"
                    className={errors.currentCarrier ? inputError : input}
                    placeholder="Enter current carrier (if applicable)"
                    value={form.currentCarrier}
                    onChange={(e) => set("currentCarrier", e.target.value)}
                  />
                  {errors.currentCarrier && (
                    <p className="mt-1 text-xs text-red-500">{errors.currentCarrier}</p>
                  )}
                </div>

                {/* Expiration date */}
                <div>
                  <label htmlFor="policyExpiry" className={label}>
                    Current Policy Expiration Date
                    <span className={optional}>(Optional)</span>
                  </label>
                  <input
                    id="policyExpiry"
                    className={errors.policyExpiry ? inputError : input}
                    placeholder="DD/MM/YYYY"
                    value={form.policyExpiry}
                    onChange={(e) => set("policyExpiry", formatDate(e.target.value))}
                    inputMode="numeric"
                  />
                  {errors.policyExpiry && (
                    <p className="mt-1 text-xs text-red-500">{errors.policyExpiry}</p>
                  )}
                </div>

                {/* Coverage limit */}
                <div>
                  <label htmlFor="coverageLimit" className={label}>Requested Coverage Limit</label>
                  <Select
                    id="coverageLimit"
                    value={form.coverageLimit}
                    onChange={(v) => set("coverageLimit", v)}
                    placeholder="Select coverage limit"
                    options={limitOptions}
                    hasError={!!errors.coverageLimit}
                  />
                  {errors.coverageLimit && (
                    <p className="mt-1 text-xs text-red-500">{errors.coverageLimit}</p>
                  )}
                </div>

                {/* Deductible */}
                <div>
                  <label htmlFor="deductible" className={label}>
                    Requested Deductible <span className={optional}>(Optional)</span>
                  </label>
                  <Select
                    id="deductible"
                    value={form.deductible}
                    onChange={(v) => set("deductible", v)}
                    placeholder="Select deductible"
                    options={deductibleOptions}
                    hasError={!!errors.deductible}
                  />
                  {errors.deductible && (
                    <p className="mt-1 text-xs text-red-500">{errors.deductible}</p>
                  )}
                </div>

                {/* Basis */}
                <div className="md:col-span-2">
                  <label
                    id="basis-label"
                    htmlFor="basis"
                    className={cx(label, "flex items-center gap-1 whitespace-nowrap")}
                  >
                    Claims-Made or Occurrence Basis?
                    <Info className="h-[13px] w-[13px] text-[#9AA4B2]" aria-hidden />
                  </label>
                  <Select
                    id="basis"
                    value={form.basis}
                    onChange={(v) => set("basis", v as CoverageReqForm["basis"])}
                    placeholder="Select basis"
                    options={basisOptions}
                    hasError={!!errors.basis}
                  />
                  {errors.basis && (
                    <p className="mt-1 text-xs text-red-500">{errors.basis}</p>
                  )}
                </div>

                {/* Retro date needed */}
                <div className="md:col-span-2">
                  <label id="retro-needed-label" className={label}>Retroactive Date Needed?</label>
                  <div role="group" aria-labelledby="retro-needed-label">
                    <SegmentedYN
                      value={form.retroNeeded}
                      onChange={(v) => set("retroNeeded", v)}
                    />
                  </div>
                </div>

                {/* Retro date */}
                <div className="md:col-span-2">
                  {/* >>> single-line label with optional + icon, no wrap <<< */}
                  <label
                    htmlFor="retroDate"
                    className={cx(label, "flex items-center gap-1 whitespace-nowrap")}
                  >
                    <span>Retroactive Date</span>
                    <span className={optional}>(if applicable)</span>
                    <Info className="h-[13px] w-[13px] text-[#9AA4B2]" aria-hidden />
                  </label>
                  <input
                    id="retroDate"
                    className={errors.retroDate ? inputError : input}
                    placeholder="DD/MM/YYYY"
                    value={form.retroDate}
                    onChange={(e) => set("retroDate", formatDate(e.target.value))}
                    inputMode="numeric"
                  />
                  {errors.retroDate && (
                    <p className="mt-1 text-xs text-red-500">{errors.retroDate}</p>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="mt-5">
                <button
                  type="button"
                  onClick={save}
                  className="flex h-[41px] w-full items-center justify-center gap-[1px] rounded-[6.75px]
                         bg-[#3D5FD1] px-4 py-[10px] font-['Segoe_UI_Symbol'] text-[14px] leading-[21px] text-white
                         transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-blue-100"
                >
                  Save &amp; Continue{" "}
                  <svg
                    className="ml-2 h-[16px] w-[16px]"
                    viewBox="0 0 20 20"
                    fill="none"
                    aria-hidden
                  >
                    <path
                      d="M11 5l5 5-5 5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M4 10h11"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={onBack}
                  className="mx-auto mt-2 inline-flex w-full items-center justify-center text-center
                         font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#3D5FD1]
                         underline-offset-2 hover:underline focus:outline-none"
                >
                  <svg viewBox="0 0 20 18" className="h-[18px] w-[20px]" aria-hidden>
                    <path
                      d="M8.977 9.001 12.619 5.55l-.561-.53L7.856 9l4.202 3.982.56-.531L8.977 9Z"
                      fill="currentColor"
                    />
                  </svg>
                  Back
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
