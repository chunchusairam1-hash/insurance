// CurrentBenefits.tsx
import React, {
  memo,
  useCallback,
  useMemo,
  useState,
  type ChangeEvent,
} from "react";
import { ArrowRight,  Info } from "lucide-react";

/* ────────────────────────────── tiny util ────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/* helper functions */
const formatCurrency = (value: string): string => {
  const digits = value.replace(/[^\d.]/g, "");
  const parts = digits.split(".");
  if (parts.length > 2) return parts[0] + "." + parts[1];
  const formatted = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return parts[1] !== undefined ? `${formatted}.${parts[1].slice(0, 2)}` : formatted;
};

/* ────────────────────────────── types ────────────────────────────── */
export type CurrentBenefitsForm = {
  monthlyPremium: string;
  averageAge: string;
  censusFile: File | null;
  contributionStrategy: string;
  waitingPeriod: string;
  brokerInvolved: "Yes" | "No" | "";
  brokerName: string;
  notes: string;
};

type ValidationErrors = {
  monthlyPremium?: string;
  averageAge?: string;
  brokerInvolved?: string;
  brokerName?: string;
  notes?: string;
  censusFile?: string;
};

type Props = {
  onBack?: () => void;
  onContinue?: (data: CurrentBenefitsForm) => void;
};

/* ────────────────────────────── design tokens ────────────────────────────── */
const pageWrap = "min-h-screen bg-[#F9FAFB]";

const titleCls =
  "text-center text-[#101828] font-['Segoe_UI_Symbol'] text-[31.5px] leading-[35px] font-[400]";
const subtitleCls =
  "mt-1 text-center text-[#009689] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px]";

const cardCls =
  "mx-auto w-full max-w-[588px] flex flex-col gap-3 rounded-[12.75px] bg-white " +
  "p-4 sm:p-[28px] sm:pt-[27px] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]";

/* one-line label (text + optional + icon) */
const labelRow =
  "mb-1 flex flex-nowrap items-center gap-1 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#364153]";
const optNote =
  "ml-1 whitespace-nowrap shrink-0 text-[12px] text-[#99A1AF] font-['Segoe_UI_Symbol'] italic";

const inputCls =
  "h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white " +
  "px-[11.5px] text-[#101828] placeholder-[#99A1AF] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] " +
  "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20";

const getInputCls = (hasError?: boolean) => cx(
  inputCls,
  hasError ? "border-red-500" : ""
);

const textAreaCls =
  "min-h-[90px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white p-[11.5px] " +
  "text-[#101828] placeholder-[#99A1AF] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[18px] outline-none " +
  "focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20";

const selectCls =
  "h-[33px] w-full appearance-none [-moz-appearance:none] bg-white bg-none rounded-[6.75px] " +
  "border border-[#E5E7EB] px-[11.5px] pr-[36px] text-left " +
  "font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#364153] outline-none " +
  "focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20";
const caretCls =
  "pointer-events-none absolute right-[11.5px] top-1/2 -translate-y-1/2 h-[14px] w-[14px] text-[#717182] opacity-50";

/* radio pill tokens */
const radioPillBase =
  "flex h-[33px] w-full items-center justify-between rounded-[6.75px] border px-[14px] " +
  "bg-white text-[#717182] transition-colors font-['Segoe_UI_Symbol'] text-[13px] leading-[17.5px]";
const radioPillOn =
  "border-[#3D5FD1] text-[#3D5FD1] shadow-[0_2px_6px_rgba(61,95,209,0.20)]";
const radioPillOff = "border-[#E5E7EB] text-[#364153] hover:border-[#3D5FD1]";

/* ────────────────────────────── memo atoms ────────────────────────────── */
const FieldGroup = memo(function FieldGroup({
  label,
  optional,
  tooltip,
  children,
  error,
  required,
}: {
  label: string;
  optional?: boolean;
  tooltip?: string;
  children: React.ReactNode;
  error?: string;
  required?: boolean;
}) {
  return (
    <div className="w-full">
      {/* single-line label row */}
      <div className={labelRow}>
        <span className="whitespace-nowrap shrink-0">{label}{required && " *"}</span>
        {optional && <span className={optNote}>(Optional)</span>}
        {tooltip && (
          <span
            className="ml-1 text-[#94A3B8] whitespace-nowrap shrink-0"
            title={tooltip}
            aria-label="Info"
          >
            <Info className="h-[14px] w-[14px]" />
          </span>
        )}
      </div>
      <div className="mt-1">{children}</div>
      {error && (
        <p className="mt-1 text-[12px] text-red-500">{error}</p>
      )}
    </div>
  );
});

const Select = memo(function Select({
  name,
  value,
  onChange,
  options,
  placeholder,
}: {
  name: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLSelectElement>) => void;
  options: string[];
  placeholder?: string;
}) {
  return (
    <div className="relative">
      <select
        name={name}
        value={value}
        onChange={onChange}
        className={selectCls}
      >
        <option value="" disabled hidden>
          {placeholder ?? "Select"}
        </option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      <svg className={caretCls} viewBox="0 0 15 15" fill="none" aria-hidden>
        <path
          d="M4 5.75L7.5 9.25L11 5.75"
          stroke="currentColor"
          strokeWidth="1.16667"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
});

const RadioPill = memo(function RadioPill({
  label,
  name,
  checked,
  onChange,
}: {
  label: string;
  name: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className={cx(radioPillBase, checked ? radioPillOn : radioPillOff)}>
      <input type="radio" name={name} checked={checked} onChange={onChange} className="sr-only" />
      <span>{label}</span>
      <span
        className={cx(
          "inline-flex items-center justify-center w-[14px] h-[14px] rounded-full border",
          checked ? "border-[#3D5FD1]" : "border-gray-300"
        )}
      >
        <span
          className={cx(
            "block w-[8px] h-[8px] rounded-full",
            checked ? "bg-[#3D5FD1]" : "bg-transparent"
          )}
        />
      </span>
    </label>
  );
});

const Dropzone = memo(function Dropzone({
  file,
  onFile,
}: {
  file: File | null;
  onFile: (f: File | null) => void;
}) {
  const handleChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const f = e.target.files?.[0] ?? null;
      onFile(f);
    },
    [onFile]
  );

  return (
    <label
      title="Upload employee census file"
      className="flex h-[90px] w-full cursor-pointer flex-col items-center justify-center
                 rounded-[6.75px] border border-dashed border-[#E5E7EB] bg-white text-center"
    >
      <input
        type="file"
        accept=".csv, application/vnd.ms-excel, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        onChange={handleChange}
        className="sr-only"
      />

      {/* 24x24 icon */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        className="h-6 w-6 shrink-0"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M11.5 15.577V6.927L9.17 9.257L8.462 8.539L12 5L15.539 8.539L14.831 9.258L12.5 6.927V15.577H11.5ZM6.616 19C6.15533 19 5.771 18.846 5.463 18.538C5.155 18.23 5.00067 17.8453 5 17.384V14.961H6V17.384C6 17.538 6.064 17.6793 6.192 17.808C6.32 17.9367 6.461 18.0007 6.615 18H17.385C17.5383 18 17.6793 17.936 17.808 17.808C17.9367 17.68 18.0007 17.5387 18 17.384V14.961H19V17.384C19 17.8447 18.846 18.229 18.538 18.537C18.23 18.845 17.8453 18.9993 17.384 19H6.616Z"
          fill="#757575"
        />
      </svg>

      {/* main line */}
      <div className="mt-1 font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#717182]">
        {file ? file.name : "Upload employee census file (CSV or Excel format)"}
      </div>

      {/* helper line */}
      <div className="font-['Segoe_UI_Symbol'] text-[11px] leading-[17.5px] text-[#99A1AF]">
        Optional: Include DOB, gender, zip code, family status for more accurate quotes
      </div>
    </label>
  );
});


/* ────────────────────────────── main component ────────────────────────────── */
const CurrentBenefits = memo(function CurrentBenefits({
  onBack,
  onContinue,
}: Props) {
  const [form, setForm] = useState<CurrentBenefitsForm>({
    monthlyPremium: "",
    averageAge: "",
    censusFile: null,
    contributionStrategy: "",
    waitingPeriod: "",
    brokerInvolved: "",
    brokerName: "",
    notes: "",
  });
  const [errors, setErrors] = useState<ValidationErrors>({ /* Empty block */ });

  const setField = useCallback(
    (name: keyof CurrentBenefitsForm, value: string | File | null) => {
      setForm((p) => ({ ...p, [name]: value } as CurrentBenefitsForm));
      if (errors[name as keyof ValidationErrors]) {
        setErrors(prev => ({ ...prev, [name]: undefined }));
      }
    },
    [errors]
  );

  const onText = useCallback(
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name, value } = e.target;
      if (name === "monthlyPremium") {
        setField(name as keyof CurrentBenefitsForm, formatCurrency(value));
      } else {
        setField(name as keyof CurrentBenefitsForm, value);
      }
    },
    [setField]
  );

  const contributionOptions = useMemo(
    () => [
      "Employer pays fixed % (e.g., 50%)",
      "Employer pays fixed amount",
      "Employee pays all",
      "Other",
    ],
    []
  );

  const waitingOptions = useMemo(
    () => [
      "Immediate",
      "30 days",
      "60 days",
      "90 days",
      "First of month after 30 days",
    ],
    []
  );

  const validateForm = useCallback((): boolean => {
    const newErrors: ValidationErrors = { /* Empty block */ };

    // Monthly premium validation (optional but must be valid if provided)
    if (form.monthlyPremium.trim()) {
      const cleanValue = form.monthlyPremium.replace(/[^\d.]/g, "");
      const premium = parseFloat(cleanValue);
      if (isNaN(premium) || premium < 0) {
        newErrors.monthlyPremium = "Must be a valid positive amount";
      } else if (premium > 1000000) {
        newErrors.monthlyPremium = "Amount seems too large, please verify";
      }
    }

    // Average age validation (required)
    if (!form.averageAge.trim()) {
      newErrors.averageAge = "Average age of employees is required";
    } else {
      const age = parseInt(form.averageAge);
      if (isNaN(age) || age <= 0 || age > 120) {
        newErrors.averageAge = "Please enter a valid age between 1 and 120";
      } else if (age < 18) {
        newErrors.averageAge = "Average age should be at least 18 for working employees";
      }
    }

    // Census file validation (optional but must be valid format if provided)
    if (form.censusFile) {
      const allowedTypes = [
        'text/csv',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      ];
      const maxSize = 10 * 1024 * 1024; // 10MB
      
      if (!allowedTypes.includes(form.censusFile.type) && 
          !form.censusFile.name.toLowerCase().endsWith('.csv') &&
          !form.censusFile.name.toLowerCase().endsWith('.xls') &&
          !form.censusFile.name.toLowerCase().endsWith('.xlsx')) {
        newErrors.censusFile = "File must be CSV or Excel format";
      } else if (form.censusFile.size > maxSize) {
        newErrors.censusFile = "File size must be less than 10MB";
      }
    }

    // Broker involved validation (required)
    if (!form.brokerInvolved) {
      newErrors.brokerInvolved = "Please select if a broker is involved";
    }

    // Broker name validation (required when broker is involved)
    if (form.brokerInvolved === "Yes") {
      if (!form.brokerName.trim()) {
        newErrors.brokerName = "Broker name is required when broker is involved";
      } else if (form.brokerName.length < 2) {
        newErrors.brokerName = "Broker name must be at least 2 characters";
      }
    }

    // Notes validation (optional but must be meaningful if provided)
    if (form.notes.trim() && form.notes.length < 5) {
      newErrors.notes = "Please provide more detailed information (minimum 5 characters)";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [form]);

  const submit = useCallback(() => {
    if (validateForm()) {
      onContinue?.(form);
    }
  }, [validateForm, form, onContinue]);

  return (
    <div className={pageWrap}>
      {/* Title */}
      <div className="mx-auto max-w-[1080px] px-4 sm:px-6 lg:px-8">
        <h1 className={titleCls}>Current Benefits &amp; Employee Info</h1>
        <p className={subtitleCls}>Existing coverage and employee demographics</p>
      </div>

      {/* Card */}
      <main className="mx-auto w-full max-w-[1080px] px-4 sm:px-6 lg:px-8 pb-10 pt-3">
        <section className={cardCls}>
          {/* Top row: premium + average age */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <FieldGroup label="Monthly Premium" optional error={errors.monthlyPremium}>
              <input
                name="monthlyPremium"
                value={form.monthlyPremium}
                onChange={onText}
                placeholder="$0.00"
                className={getInputCls(!!errors.monthlyPremium)}
                inputMode="decimal"
              />
            </FieldGroup>

            <FieldGroup label="Average Age of Employees" required error={errors.averageAge}>
              <input
                name="averageAge"
                value={form.averageAge}
                onChange={onText}
                placeholder="Enter average age"
                className={getInputCls(!!errors.averageAge)}
                inputMode="numeric"
              />
            </FieldGroup>
          </div>

          {/* Upload */}
          <FieldGroup
            label="Employee Census Upload"
            tooltip="CSV or Excel uploads are supported"
            error={errors.censusFile}
          >
            <Dropzone
              file={form.censusFile}
              onFile={(f) => setField("censusFile", f)}
            />
          </FieldGroup>

          {/* Contribution + Waiting period */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <FieldGroup label="Contribution Strategy" optional>
              <Select
                name="contributionStrategy"
                value={form.contributionStrategy}
                onChange={(e) => setField("contributionStrategy", e.target.value)}
                options={contributionOptions}
                placeholder="Select contribution strategy"
              />
            </FieldGroup>

            <FieldGroup label="Waiting Period for New Employees" optional>
              <Select
                name="waitingPeriod"
                value={form.waitingPeriod}
                onChange={(e) => setField("waitingPeriod", e.target.value)}
                options={waitingOptions}
                placeholder="Select waiting period"
              />
            </FieldGroup>
          </div>

          {/* Broker involved */}
          <FieldGroup label="Broker or Agent Involved" required error={errors.brokerInvolved}>
            <div className="grid grid-cols-2 gap-2 sm:gap-4">
              <RadioPill
                label="Yes"
                name="brokerInvolved"
                checked={form.brokerInvolved === "Yes"}
                onChange={() => setField("brokerInvolved", "Yes")}
              />
              <RadioPill
                label="No"
                name="brokerInvolved"
                checked={form.brokerInvolved === "No"}
                onChange={() => setField("brokerInvolved", "No")}
              />
            </div>
          </FieldGroup>

          {/* Broker name */}
          {form.brokerInvolved === "Yes" && (
            <FieldGroup label="Broker/Agent Name" required error={errors.brokerName}>
              <input
                name="brokerName"
                value={form.brokerName}
                onChange={onText}
                placeholder="Enter broker or agent name"
                className={getInputCls(!!errors.brokerName)}
              />
            </FieldGroup>
          )}

          {/* Notes */}
          <FieldGroup label="Notes / Special Requirements" optional error={errors.notes}>
            <textarea
              name="notes"
              value={form.notes}
              onChange={onText}
              placeholder="Describe any special requirements such as telehealth coverage, prescription drug coverage, mental health benefits, or other specific needs"
              className={cx(textAreaCls, errors.notes ? "border-red-500" : "")}
            />
          </FieldGroup>

          {/* Actions */}
          <div className="w-full">
            <button
              type="button"
              onClick={submit}
              className="flex h-[41px] w-full items-center justify-center gap-[6px] rounded-[6.75px] bg-[#3D5FD1] px-6 py-[12px] font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] leading-[19px] sm:leading-[21px] font-[400] text-white transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              Save &amp; Continue <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => onBack?.()}
              className="mt-3 mx-auto inline-flex w-full items-center justify-center  text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal text-[#3D5FD1] underline-offset-2 hover:underline focus:outline-none"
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
          </div>
        </section>
      </main>
    </div>
  );
});

export default CurrentBenefits;
