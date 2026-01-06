// CoverageRequirements.tsx
import { Info } from "lucide-react";
import React, { memo, useCallback, useMemo, useState } from "react";
import { formatDate } from "../../components/shared/ReviewUtils";

/* ─────────────────────────────────────────────────────────
   Validation Types
   ───────────────────────────────────────────────────────── */
type ValidationErrors = {
  [K in keyof CoverageReqForm]?: string;
};

/* ─────────────────────────────────────────────────────────
   Tiny utils
   ───────────────────────────────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/* ─────────────────────────────────────────────────────────
   Tokens (kept close to your existing design system)
   ───────────────────────────────────────────────────────── */
const pageWrap = "bg-[#F9FAFB] min-h-screen";
const container = "mx-auto w-full max-w-[1080px] px-4 sm:px-6 lg:px-8";
const title =
  "pt-2 text-center font-['Segoe_UI_Symbol'] text-[31.5px] sm:text-[28px] md:text-[31.5px] leading-[35px] text-[#101828]";
const subtitle =
  "mt-1 text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#009689]";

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
const selectBase =
  "h-[33px] w-full appearance-none rounded-[6.75px] border border-[#E5E7EB] bg-white " +
  "px-[11.5px] pr-[36px] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#717182] " +
  "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";
const fieldWrap = "relative";
const chevron =
  "pointer-events-none absolute right-[11.5px] top-1/2 h-[14px] w-[14px] -translate-y-1/2 text-[#717182] opacity-50";
const errorText =
  "mt-1 text-[12px] leading-[16px] text-red-600 font-['Segoe_UI_Symbol']";

/* ─────────────────────────────────────────────────────────
   Helper Functions
   ───────────────────────────────────────────────────────── */
const getInputCls = (hasError: boolean) =>
  cx(
    input,
    hasError && "border-red-500 focus:border-red-500 focus:ring-red-100"
  );

const getSelectCls = (hasError: boolean) =>
  cx(
    selectBase,
    hasError && "border-red-500 focus:border-red-500 focus:ring-red-100"
  );

/* ─────────────────────────────────────────────────────────
   Date Validation Helpers
   ───────────────────────────────────────────────────────── */
const DATE_REGEX = /^\d{2}\/\d{2}\/\d{4}$/;

type DateValidationResult = { isValid: true } | { isValid: false; error: string };

const parseDateParts = (dateStr: string): { day: number; month: number; year: number } => {
  const [day, month, year] = dateStr.split('/').map(Number);
  return { day, month, year };
};

const isValidDateParts = (day: number, month: number, year: number): boolean => {
  const date = new Date(year, month - 1, day);
  return date.getDate() === day && date.getMonth() === month - 1 && date.getFullYear() === year;
};

const validateDateFormat = (
  dateStr: string,
  options: { allowFuture: boolean; allowPast: boolean }
): DateValidationResult => {
  if (!DATE_REGEX.test(dateStr)) {
    return { isValid: false, error: "Please enter date in DD/MM/YYYY format" };
  }

  const { day, month, year } = parseDateParts(dateStr);

  if (!isValidDateParts(day, month, year)) {
    return { isValid: false, error: "Please enter a valid date" };
  }

  const date = new Date(year, month - 1, day);
  const today = new Date();

  if (!options.allowPast && date < today) {
    return { isValid: false, error: "Expiry date cannot be in the past" };
  }

  if (!options.allowFuture && date > today) {
    return { isValid: false, error: "Retroactive date cannot be in the future" };
  }

  return { isValid: true };
};

/* ─────────────────────────────────────────────────────────
   Field Validators
   ───────────────────────────────────────────────────────── */
const validateCurrentCarrier = (value: string): string | undefined => {
  const trimmed = value.trim();
  if (trimmed && trimmed.length < 2) {
    return "Carrier name must be at least 2 characters";
  }
  return undefined;
};

const validatePolicyExpiry = (value: string): string | undefined => {
  const trimmed = value.trim();
  if (!trimmed) {
    return undefined; // Optional field
  }

  const result = validateDateFormat(trimmed, { allowFuture: true, allowPast: false });
  return result.isValid ? undefined : result.error;
};

const validateCoverageLimit = (value: string): string | undefined => {
  if (!value.trim()) {
    return "Coverage limit is required";
  }
  return undefined;
};

const validateBasis = (value: string): string | undefined => {
  if (!value.trim()) {
    return "Coverage basis is required";
  }
  return undefined;
};

const validateRetroDate = (value: string, retroNeeded: "Yes" | "No"): string | undefined => {
  if (retroNeeded !== "Yes") {
    return undefined; // Not required when retroNeeded is "No"
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return "Retroactive date is required when retroactive coverage is needed";
  }

  const result = validateDateFormat(trimmed, { allowFuture: false, allowPast: true });
  return result.isValid ? undefined : result.error;
};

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
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  options: string[];
  disabled?: boolean;
  hasError?: boolean;
};
const Select = memo(function Select({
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
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className={getSelectCls(hasError || false)}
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

type Props = {
  initial?: Partial<CoverageReqForm>;
  onBack?: () => void;
  onContinue?: (data: CoverageReqForm) => void;
};

/* ─────────────────────────────────────────────────────────
   Main component
   ───────────────────────────────────────────────────────── */
const CoverageRequirements: React.FC<Props> = ({
  initial,
  onBack,
  onContinue,
}) => {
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
  const [touched, setTouched] = useState<{ [K in keyof CoverageReqForm]?: boolean }>({ /* Empty block */ });


  const set = useCallback(
    <K extends keyof CoverageReqForm>(k: K, v: CoverageReqForm[K]) => {
      let formattedValue = v;

      if ((k === 'policyExpiry' || k === 'retroDate') && typeof v === 'string') {
        formattedValue = formatDate(v) as CoverageReqForm[K];
      }

      setForm((p) => (p[k] === formattedValue ? p : { ...p, [k]: formattedValue }));
      if (touched[k] && errors[k]) {
        setErrors((prev) => ({ ...prev, [k]: undefined }));
      }
    },
    [touched, errors]
  );

  const validateForm = useCallback((): boolean => {
    const newErrors: ValidationErrors = { /* Empty block */ };

    // Use extracted validators for each field
    const carrierError = validateCurrentCarrier(form.currentCarrier);
    if (carrierError) newErrors.currentCarrier = carrierError;

    const expiryError = validatePolicyExpiry(form.policyExpiry);
    if (expiryError) newErrors.policyExpiry = expiryError;

    const limitError = validateCoverageLimit(form.coverageLimit);
    if (limitError) newErrors.coverageLimit = limitError;

    const basisError = validateBasis(form.basis);
    if (basisError) newErrors.basis = basisError;

    const retroError = validateRetroDate(form.retroDate, form.retroNeeded);
    if (retroError) newErrors.retroDate = retroError;

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [form]);

  const handleContinue = useCallback(() => {
    const allFields: (keyof CoverageReqForm)[] = [
      "currentCarrier",
      "policyExpiry",
      "coverageLimit",
      "deductible",
      "basis",
      "retroNeeded",
      "retroDate",
    ];
    setTouched(
      allFields.reduce((acc, field) => ({ ...acc, [field]: true }), { /* Empty block */ })
    );

    if (validateForm()) {
      onContinue?.(form);
    }
  }, [validateForm, onContinue, form]);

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



  return (
    <div className={pageWrap}>
      <div className={container}>
        <h1 className={title}>Coverage Requirements</h1>
        <p className={subtitle}>Coverage limits and policy preferences</p>

        <div className={card}>
          {/* Grid */}
          <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2">
            {/* Current carrier */}
            <div>
              <label className={label}>
                Current Insurance Carrier
                <span className={optional}>(Optional)</span>
              </label>
              <input
                className={getInputCls(!!errors.currentCarrier)}
                placeholder="Enter current carrier (if applicable)"
                value={form.currentCarrier}
                onChange={(e) => set("currentCarrier", e.target.value)}
              />
              {errors.currentCarrier && (
                <div className={errorText}>{errors.currentCarrier}</div>
              )}
            </div>

            {/* Expiration date */}
            <div>
              <label className={label}>
                Current Policy Expiration Date
                <span className={optional}>(Optional)</span>
              </label>
              <input
                className={getInputCls(!!errors.policyExpiry)}
                placeholder="DD/MM/YYYY"
                value={form.policyExpiry}
                onChange={(e) => set("policyExpiry", e.target.value)}
                inputMode="numeric"
              />
              {errors.policyExpiry && (
                <div className={errorText}>{errors.policyExpiry}</div>
              )}
            </div>

            {/* Coverage limit */}
            <div>
              <label className={label}>Requested Coverage Limit</label>
              <Select
                value={form.coverageLimit}
                onChange={(v) => set("coverageLimit", v)}
                placeholder="Select coverage limit"
                options={limitOptions}
                hasError={!!errors.coverageLimit}
              />
              {errors.coverageLimit && (
                <div className={errorText}>{errors.coverageLimit}</div>
              )}
            </div>

            {/* Deductible */}
            <div>
              <label className={label}>
                Requested Deductible <span className={optional}>(Optional)</span>
              </label>
              <Select
                value={form.deductible}
                onChange={(v) => set("deductible", v)}
                placeholder="Select deductible"
                options={deductibleOptions}
                hasError={!!errors.deductible}
              />
              {errors.deductible && (
                <div className={errorText}>{errors.deductible}</div>
              )}
            </div>

            {/* Basis */}
            <div className="md:col-span-2">
              <label
                className={cx(label, "flex items-center gap-1 whitespace-nowrap")}
              >
                Claims-Made or Occurrence Basis?
                <Info className="h-[13px] w-[13px] text-[#9AA4B2]" aria-hidden />
              </label>
              <Select
                value={form.basis}
                onChange={(v) => set("basis", v as CoverageReqForm["basis"])}
                placeholder="Select basis"
                options={basisOptions}
                hasError={!!errors.basis}
              />
              {errors.basis && (
                <div className={errorText}>{errors.basis}</div>
              )}
            </div>

            {/* Retro date needed */}
            <div className="md:col-span-2">
              <label className={label}>Retroactive Date Needed?</label>
              <SegmentedYN
                value={form.retroNeeded}
                onChange={(v) => set("retroNeeded", v)}
              />
            </div>

            {/* Retro date */}
            <div className="md:col-span-2">
              <label
                className={cx(label, "flex items-center gap-1 whitespace-nowrap")}
              >
                <span>Retroactive Date</span>
                <span className={optional}>(if applicable)</span>
                <Info className="h-[13px] w-[13px] text-[#9AA4B2]" aria-hidden />
              </label>
              <input
                className={getInputCls(!!errors.retroDate)}
                placeholder="DD/MM/YYYY"
                value={form.retroDate}
                onChange={(e) => set("retroDate", e.target.value)}
                inputMode="numeric"
              />
              {errors.retroDate && (
                <div className={errorText}>{errors.retroDate}</div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="mt-5">
            <button
              type="button"
              onClick={handleContinue}
              className="flex h-[41px] w-full items-center justify-center gap-[1px] rounded-[6.75px]
                         bg-[#3D5FD1] px-4 py-[10px] font-['Segoe_UI_Symbol'] text-[14px] leading-[21px] text-white
                         transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              Save & Continue{" "}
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
  );
};

export default memo(CoverageRequirements);
