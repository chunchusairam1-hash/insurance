// InsuranceForm.tsx
import {

  useCallback,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import { ArrowRight } from "lucide-react";

/* ───────────────────────── util ───────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/* ───────────────────────── types ───────────────────────── */
export type InsuranceFormData = {
  // Common
  amount: string;
  payFreq: "Monthly" | "Quarterly" | "Yearly";
  beneFirst: string;
  beneLast: string;
  beneDob: string; // DD/MM/YYYY
  beneRelation: string;

  // Type-specific
  purpose?: string; // Term
  termLength?: "10 Years" | "20 Years" | "30 Years"; // Term
  cashUse?: string; // Whole Life
  flexibilityPref?: "Conservative" | "Moderate" | "Aggressive"; // Universal
  indexPref?: string; // Indexed Universal (reserved)
  investmentPref?: string; // Variable Universal
};

type Props = {
  insuranceType: string;
  onBack?: () => void;
  onContinue?: (data: InsuranceFormData) => void;
};

/* ───────────────────────── display tokens ───────────────────────── */
const title =
  "text-center font-['Segoe_UI_Symbol'] text-[31.5px] leading-[35px] text-[#101828]";
const subtitle =
  "mt-1 text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#64748B]";

const card =
  "mx-auto w-full max-w-[588px] rounded-[12.75px] bg-white p-[27px] " +
  "shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),_0_8px_10px_-6px_rgba(0,0,0,0.10)]";

const label =
  "mb-1 block font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#364153]";

const inputBase =
  "h-[33px] w-full rounded-[6.75px] border bg-white px-3 " +
  "font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] " +
  "placeholder:text-[#99A1AF] outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";
const inputOk = "border-[#E5E7EB]";
const inputErr = "border-[#DC2626] focus:border-[#DC2626] focus:ring-red-100";

const selectBoxBase =
  "h-[33px] w-full appearance-none rounded-[6.75px] border bg-white " +
  "px-[11.5px] pr-[36px] font-['Segoe_UI_Symbol'] text-[12.8px] leading-[17.5px] text-[#717182] " +
  "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";
const selectOk = "border-[#E5E7EB]";
const selectErr = "border-[#DC2626] focus:border-[#DC2626] focus:ring-red-100";

const caret =
  "pointer-events-none absolute right-[11.5px] top-1/2 h-[14px] w-[14px] -translate-y-1/2 text-[#B7BBC4]";

const legendWrap =
  "relative w-full rounded-[12px] border border-[#E5E7EB] bg-white px-[18px] pt-[12px] pb-[18px]";
const legendText =
  "absolute -top-2 left-[14px] rounded bg-white px-2 font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#717182]";

const helperErr =
  "mt-[6px] font-['Segoe_UI_Symbol'] text-[11.5px] leading-[14px] text-[#B91C1C]";

const primaryBtn =
  "flex h-[41px] w-full items-center justify-center gap-[6px] rounded-[6.75px] " +
  "bg-[#3D5FD1] px-6 py-[12px] font-['Segoe_UI_Symbol'] text-[14px] leading-[21px] text-white " +
  "transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-blue-100";



const Select = function Select({
  id,
  value,
  onChange,
  placeholder,
  options,
  error,
  ariaDescribedby,
}: {
  id?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  options: string[];
  error?: string;
  ariaDescribedby?: string;
}) {
  return (
    <div className="relative">
      <select
        id={id}
        className={cx(selectBoxBase, error ? selectErr : selectOk)}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={ariaDescribedby}
      >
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
        <path
          d="M6 9l6 6 6-6"
          stroke="currentColor"
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

const SegmentedButton = function SegmentedButton({
  label,
  isActive,
  onChange,
  name,
}: {
  label: string;
  isActive: boolean;
  onChange: (v: string) => void;
  name: string;
}) {
  return (
    <label
      className={cx(
        "flex h-[33px] w-full items-center justify-between rounded-[6.75px] border px-3 transition-colors cursor-pointer",
        isActive
          ? "border-[#3D5FD1] bg-white shadow-[0_0_0_2px_rgba(61,95,209,0.10)]"
          : "border-[#E5E7EB] bg-[#F9FAFB] hover:bg-[#F8FAFF]"
      )}
    >
      <input
        type="radio"
        name={name}
        className="sr-only"
        checked={isActive}
        onChange={() => onChange(label)}
      />
      <span
        className={cx(
          "font-['Segoe_UI_Symbol'] text-[12.8px] leading-[17.5px]",
          isActive ? "text-[#3D5FD1]" : "text-[#111827]"
        )}
      >
        {label}
      </span>
      <span
        className={cx(
          "grid h-[18px] w-[18px] place-items-center rounded-full border bg-white",
          isActive ? "border-[#3D5FD1]" : "border-[#CFD5E1]"
        )}
      >
        <span
          className={cx(
            "block h-[8px] w-[8px] rounded-full",
            isActive ? "bg-[#3D5FD1]" : "bg-transparent"
          )}
        />
      </span>
    </label>
  );
};

const Segmented = function Segmented<T extends string>({
  value,
  onChange,
  options,
  name,
  labelId,
}: {
  value: T;
  onChange: (v: T) => void;
  options: readonly T[];
  name: string;
  labelId?: string;
}) {
  return (
    <div className="grid grid-cols-3 gap-3" role="group" aria-labelledby={labelId}>
      {options.map((o) => (
        <SegmentedButton
          key={o}
          label={o}
          isActive={value === o}
          onChange={(v) => onChange(v as T)}
          name={name}
        />
      ))}
    </div>
  );
};

/* ───────────────────────── component ───────────────────────── */
const InsuranceForm = function InsuranceForm({
  insuranceType,
  onBack,
  onContinue,
}: Props) {
  const typeKey = useMemo(
    () => insuranceType.trim().toLowerCase(),
    [insuranceType]
  );

  const [form, setForm] = useState<InsuranceFormData>({
    amount: "$50,000",
    payFreq: "Monthly",
    beneFirst: "",
    beneLast: "",
    beneDob: "",
    beneRelation: "",
    // type defaults
    purpose: "",
    termLength: "10 Years",
    cashUse: "",
    flexibilityPref: "Conservative",
    indexPref: "",
    investmentPref: "",
  });

  // --- Validation state
  const [errors, setErrors] = useState<Record<string, string>>({ /* Empty block */ });
  const firstErrorRef = useRef<HTMLInputElement | HTMLSelectElement | null>(
    null
  );

  const setField = useCallback(
    (k: keyof InsuranceFormData, v: string) =>
      setForm((p) => (p[k] === v ? p : { ...p, [k]: v })),
    []
  );

  // --- Enhanced Validators with formatting
  const formatDateInput = useCallback((value: string) => {
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.length <= 2) return cleaned;
    if (cleaned.length <= 4) return `${cleaned.slice(0, 2)}/${cleaned.slice(2)}`;
    return `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}/${cleaned.slice(4, 8)}`;
  }, []);

  const formatNameInput = useCallback((value: string) => {
    return value.replace(/[^a-zA-Z\s'-]/g, '').replace(/\s+/g, ' ');
  }, []);

  const validateTextInput = useCallback((fieldName: string, value: string) => {
    if (fieldName === 'cashUse' || fieldName === 'investmentPref') {
      const trimmed = value.trim();
      if (!trimmed) return `${fieldName === 'cashUse' ? 'Cash value usage' : 'Investment options'} is required.`;
      if (trimmed.length < 3) return 'Please provide at least 3 characters.';
      if (trimmed.length > 200) return 'Please keep it under 200 characters.';
      if (!/^[a-zA-Z0-9\s.,'-]+$/.test(trimmed)) return 'Only letters, numbers, and basic punctuation allowed.';
    }
    return '';
  }, []);

  const onText = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      let formattedValue = value;

      // Apply formatting based on field type
      if (name === 'beneDob') {
        formattedValue = formatDateInput(value);
      } else if (name === 'beneFirst' || name === 'beneLast') {
        formattedValue = formatNameInput(value);
      }

      setField(name as keyof InsuranceFormData, formattedValue);

      // Real-time validation for specific fields
      const error = validateTextInput(name, formattedValue);
      setErrors((prev) => {
        if (error) {
          return { ...prev, [name]: error };
        } else {
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          const { [name]: _, ...rest } = prev;
          return rest;
        }
      });
    },
    [setField, formatDateInput, formatNameInput, validateTextInput]
  );

  const isDate = (v: string) =>
    /^(0?[1-9]|[12][0-9]|3[01])\/(0?[1-9]|1[0-2])\/\d{4}$/.test(v.trim());

  const isValidName = useCallback((name: string) => {
    const trimmed = name.trim();
    return trimmed.length >= 2 && trimmed.length <= 50 && /^[a-zA-Z\s'-]+$/.test(trimmed);
  }, []);

  const isValidDateRange = useCallback((dateStr: string) => {
    if (!isDate(dateStr)) return false;
    const [day, month, year] = dateStr.split('/').map(Number);

    // Validate date components
    if (year < 1900 || year > new Date().getFullYear()) return false;
    if (month < 1 || month > 12) return false;
    if (day < 1 || day > 31) return false;

    const date = new Date(year, month - 1, day);

    // Check if date is valid (handles leap years, month lengths)
    if (date.getDate() !== day || date.getMonth() !== month - 1 || date.getFullYear() !== year) {
      return false;
    }

    const today = new Date();
    const minDate = new Date(today.getFullYear() - 120, today.getMonth(), today.getDate());
    return date >= minDate && date <= today;
  }, []);

  const validate = useCallback(() => {
    const next: Record<string, string> = { /* Empty block */ };

    // Coverage Amount validation
    if (!form.amount) {
      next.amount = "Select a coverage amount.";
    }

    // Payment frequency validation
    if (!form.payFreq) {
      next.payFreq = "Choose a payment frequency.";
    }

    // Beneficiary first name validation
    if (!form.beneFirst.trim()) {
      next.beneFirst = "First name is required.";
    } else if (form.beneFirst.trim().length < 2) {
      next.beneFirst = "First name must be at least 2 characters.";
    } else if (form.beneFirst.trim().length > 50) {
      next.beneFirst = "First name must be less than 50 characters.";
    } else if (!isValidName(form.beneFirst)) {
      next.beneFirst = "First name can only contain letters, spaces, apostrophes, and hyphens.";
    }

    // Beneficiary last name validation
    if (!form.beneLast.trim()) {
      next.beneLast = "Last name is required.";
    } else if (form.beneLast.trim().length < 2) {
      next.beneLast = "Last name must be at least 2 characters.";
    } else if (form.beneLast.trim().length > 50) {
      next.beneLast = "Last name must be less than 50 characters.";
    } else if (!isValidName(form.beneLast)) {
      next.beneLast = "Last name can only contain letters, spaces, apostrophes, and hyphens.";
    }

    // Beneficiary date of birth validation
    if (!form.beneDob.trim()) {
      next.beneDob = "Date of birth is required.";
    } else if (!isDate(form.beneDob)) {
      next.beneDob = "Please use DD/MM/YYYY format (e.g., 15/03/1990).";
    } else if (!isValidDateRange(form.beneDob)) {
      next.beneDob = "Please enter a valid birth date (not in future, within reasonable age range).";
    }

    // Beneficiary relationship validation
    if (!form.beneRelation) {
      next.beneRelation = "Select a relationship.";
    }

    // Type-specific validations
    if (typeKey.startsWith("term")) {
      if (!form.purpose) {
        next.purpose = "Please choose a purpose.";
      }
      if (!form.termLength) {
        next.termLength = "Select a term length.";
      }
    }

    if (typeKey.startsWith("whole")) {
      const cashUseError = validateTextInput('cashUse', form.cashUse || '');
      if (cashUseError) {
        next.cashUse = cashUseError;
      }
    }

    if (typeKey.startsWith("variable")) {
      const investmentError = validateTextInput('investmentPref', form.investmentPref || '');
      if (investmentError) {
        next.investmentPref = investmentError;
      }
    }

    setErrors(next);

    // focus first error control if any
    if (Object.keys(next).length) {
      const firstKey = Object.keys(next)[0];
      const el = document.getElementById(`fld-${firstKey}`) as
        | HTMLInputElement
        | HTMLSelectElement
        | null;
      if (el) el.focus();
      else if (firstErrorRef.current) firstErrorRef.current.focus();
      return false;
    }
    return true;
  }, [form, typeKey, validateTextInput, isValidName, isValidDateRange]);


  // Titles/subtitles exactly as in the screenshots
  const header = useMemo(() => {
    if (typeKey.startsWith("term")) {
      return {
        title: "Term Life Insurance",
        subtitle:
          "Help us understand your coverage needs and financial protection goals.",
      };
    }
    if (typeKey.startsWith("universal life") || typeKey === "universal life") {
      return {
        title: "Universal Life Insurance",
        subtitle: "Adjustable premiums and death benefits with cash value",
      };
    }
    if (typeKey.startsWith("whole")) {
      return {
        title: "Whole Life Insurance",
        subtitle: "Permanent coverage with guaranteed cash value growth",
      };
    }
    if (typeKey.startsWith("indexed")) {
      return {
        title: "Indexed Universal Life Insurance",
        subtitle: "Growth linked to market index with downside protection",
      };
    }
    if (typeKey.startsWith("variable")) {
      return {
        title: "Variable Universal Life Insurance",
        subtitle:
          "Direct investment control with highest growth potential",
      };
    }
    return { title: insuranceType, subtitle: "" };
  }, [insuranceType, typeKey]);

  /* ---------- helpers to render common rows ---------- */
  const CoverageAmount = (
    <div>
      <label htmlFor="fld-amount" className={label}>Coverage Amount</label>
      <Select
        id="fld-amount"
        value={form.amount}
        onChange={(v) => setField("amount", v)}
        placeholder="$50,000"
        options={[
          "$50,000",
          "$100,000",
          "$250,000",
          "$500,000",
          "$1,000,000",
        ]}
        error={errors.amount}
        ariaDescribedby={errors.amount ? "err-amount" : undefined}
      />
      {errors.amount && <p id="err-amount" className={helperErr}>{errors.amount}</p>}
    </div>
  );

  const PremiumFrequency = (
    <div>
      <span id="fld-payFreq-label" className={label}>Premium Payment Frequency</span>
      <Segmented
        value={form.payFreq}
        onChange={(v) => {
          setField("payFreq", v);
          if (errors.payFreq) {
            setErrors((e) => {
              // eslint-disable-next-line @typescript-eslint/no-unused-vars
              const { payFreq: _, ...rest } = e;
              return rest;
            });
          }
        }}
        options={["Monthly", "Quarterly", "Yearly"] as const}
        name="payFreq"
        labelId="fld-payFreq-label"
      />
      {errors.payFreq && <p className={helperErr}>{errors.payFreq}</p>}
    </div>
  );

  /* ---------- per-type layouts (match screenshots exactly) ---------- */
  const TopRows = () => {
    // TERM
    if (typeKey.startsWith("term")) {
      return (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label htmlFor="fld-purpose" className={label}>Primary Purpose</label>
              <Select
                id="fld-purpose"
                value={form.purpose || ""}
                onChange={(v) => {
                  setField("purpose", v);
                  if (errors.purpose) {
                     
                    setErrors(({ purpose: _, ...r }) => r);
                  }
                }}
                placeholder="Why do you need coverage?"
                options={[
                  "Income Replacement",
                  "Mortgage Protection",
                  "Education Funding",
                  "Final Expenses",
                  "Other",
                ]}
                error={errors.purpose}
                ariaDescribedby={errors.purpose ? "err-purpose" : undefined}
              />
              {errors.purpose && (
                <p id="err-purpose" className={helperErr}>
                  {errors.purpose}
                </p>
              )}
            </div>
            {CoverageAmount}
          </div>

          <div>
            <span id="fld-termLength-label" className={label}>Term Length</span>
            <Segmented
              value={form.termLength as "10 Years" | "20 Years" | "30 Years"}
              onChange={(v) => {
                setField("termLength", v);
                if (errors.termLength) {
                   
                  setErrors(({ termLength: _, ...r }) => r);
                }
              }}
              options={["10 Years", "20 Years", "30 Years"] as const}
              name="termLength"
              labelId="fld-termLength-label"
            />
            {errors.termLength && (
              <p className={helperErr}>{errors.termLength}</p>
            )}
          </div>

          {PremiumFrequency}
        </>
      );
    }

    // UNIVERSAL
    if (typeKey.startsWith("universal life") || typeKey === "universal life") {
      return (
        <>
          {CoverageAmount}
          {PremiumFrequency}
          <div>
            <span id="fld-flexibilityPref-label" className={label}>Cash Value Accumulation Preference</span>
            <Segmented
              value={
                form.flexibilityPref as "Conservative" | "Moderate" | "Aggressive"
              }
              onChange={(v) => setField("flexibilityPref", v)}
              options={["Conservative", "Moderate", "Aggressive"] as const}
              name="flexibilityPref"
              labelId="fld-flexibilityPref-label"
            />
          </div>
        </>
      );
    }

    // WHOLE
    if (typeKey.startsWith("whole")) {
      return (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {CoverageAmount}
            <div>
              <label htmlFor="fld-cashUse" className={label}>Cash Value Usage Preference</label>
              <input
                id="fld-cashUse"
                className={cx(inputBase, errors.cashUse ? inputErr : inputOk)}
                name="cashUse"
                value={form.cashUse || ""}
                onChange={onText}
                placeholder="e.g. Loans, withdrawals"
                aria-invalid={!!errors.cashUse}
                aria-describedby={errors.cashUse ? "err-cashUse" : undefined}
              />
              {errors.cashUse && (
                <p id="err-cashUse" className={helperErr}>
                  {errors.cashUse}
                </p>
              )}
            </div>
          </div>
          {PremiumFrequency}
        </>
      );
    }

    // INDEXED
    if (typeKey.startsWith("indexed")) {
      return (
        <>
          {CoverageAmount}
          {PremiumFrequency}
        </>
      );
    }

    // VARIABLE
    if (typeKey.startsWith("variable")) {
      return (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {CoverageAmount}
            <div>
              <label htmlFor="fld-investmentPref" className={label}>Investment Options</label>
              <input
                id="fld-investmentPref"
                className={cx(
                  inputBase,
                  errors.investmentPref ? inputErr : inputOk
                )}
                name="investmentPref"
                value={form.investmentPref || ""}
                onChange={onText}
                placeholder="Enter Investment Options"
                aria-invalid={!!errors.investmentPref}
                aria-describedby={
                  errors.investmentPref ? "err-investmentPref" : undefined
                }
              />
              {errors.investmentPref && (
                <p id="err-investmentPref" className={helperErr}>
                  {errors.investmentPref}
                </p>
              )}
            </div>
          </div>
          {PremiumFrequency}
        </>
      );
    }

    // fallback
    return (
      <>
        {CoverageAmount}
        {PremiumFrequency}
      </>
    );
  };

  return (
    <div className="bg-[#F9FAFB] min-h-screen">
      <div className="mx-auto w-full max-w-[1080px] px-4 sm:px-6 lg:px-8 pt-6">
        <h1 className={title}>{header.title}</h1>
        {header.subtitle && <p className={subtitle}>{header.subtitle}</p>}

        <div className={cx(card, "mt-4 space-y-[11px]")}>
          {/* Top rows depend on type and exactly match screenshots */}
          <TopRows />

          {/* Beneficiary block (common) */}
          <div className={legendWrap}>
            <span className={legendText}>Beneficiary</span>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full">
              <div>
                <label htmlFor="fld-beneFirst" className={label}>First Name</label>
                <input
                  id="fld-beneFirst"
                  className={cx(
                    inputBase,
                    errors.beneFirst ? inputErr : inputOk
                  )}
                  name="beneFirst"
                  value={form.beneFirst}
                  onChange={onText}
                  aria-invalid={!!errors.beneFirst}
                  aria-describedby={
                    errors.beneFirst ? "err-beneFirst" : undefined
                  }
                />
                {errors.beneFirst && (
                  <p id="err-beneFirst" className={helperErr}>
                    {errors.beneFirst}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="fld-beneLast" className={label}>Last Name</label>
                <input
                  id="fld-beneLast"
                  className={cx(inputBase, errors.beneLast ? inputErr : inputOk)}
                  name="beneLast"
                  value={form.beneLast}
                  onChange={onText}
                  aria-invalid={!!errors.beneLast}
                  aria-describedby={
                    errors.beneLast ? "err-beneLast" : undefined
                  }
                />
                {errors.beneLast && (
                  <p id="err-beneLast" className={helperErr}>
                    {errors.beneLast}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 w-full">
              <div>
                <label htmlFor="fld-beneDob" className={label}>Date of Birth</label>
                <input
                  id="fld-beneDob"
                  className={cx(inputBase, errors.beneDob ? inputErr : inputOk)}
                  name="beneDob"
                  value={form.beneDob}
                  onChange={onText}
                  placeholder="DD/MM/YYYY"
                  inputMode="numeric"
                  maxLength={10}
                  aria-invalid={!!errors.beneDob}
                  aria-describedby={errors.beneDob ? "err-beneDob" : undefined}
                />
                {errors.beneDob && (
                  <p id="err-beneDob" className={helperErr}>
                    {errors.beneDob}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="fld-beneRelation" className={label}>Relationship</label>
                <Select
                  id="fld-beneRelation"
                  value={form.beneRelation}
                  onChange={(v) => {
                    setField("beneRelation", v);
                    if (errors.beneRelation) {
                       
                      setErrors(({ beneRelation: _, ...r }) => r);
                    }
                  }}
                  placeholder="Select Relationship"
                  options={[
                    "Spouse",
                    "Child",
                    "Parent",
                    "Sibling",
                    "Relative",
                    "Friend",
                    "Trust",
                    "Other",
                  ]}
                  error={errors.beneRelation}
                  ariaDescribedby={
                    errors.beneRelation ? "err-beneRelation" : undefined
                  }
                />
                {errors.beneRelation && (
                  <p id="err-beneRelation" className={helperErr}>
                    {errors.beneRelation}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <button
            type="button"
            onClick={() => {
              if (!validate()) return;
              onContinue?.(form);
            }}
            className={primaryBtn}
          >
            Continue <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => onBack?.()}
            className="mx-auto !mt-[11px] inline-flex w-full items-center justify-center text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#3D5FD1] underline-offset-2 hover:underline focus:outline-none"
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
  );
};

export default InsuranceForm;
