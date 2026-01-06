// CurrentBenefits.tsx
import React, {
  memo,
  useCallback,
  useMemo,
  useState,
  type ChangeEvent,
} from "react";
import { ArrowRight, Info } from "lucide-react";
import HeaderBar from "../../../../components/HeadersBar";
import StepBar from "../../../../components/StepBar";

/* ────────────────────────────── tiny util ────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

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
  [K in keyof CurrentBenefitsForm]?: string;
};

type Props = {
  onBack?: () => void;
  onContinue?: (data: CurrentBenefitsForm) => void;
  selectedCoverages?: string[];
  currentCoverageIndex?: number;
};

/* ────────────────────────────── design tokens ────────────────────────────── */



/* one-line label (text + optional + icon) */
const labelRow =
  "mb-1 flex flex-nowrap items-center gap-1 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#364153]";
const optNote =
  "ml-1 whitespace-nowrap shrink-0 text-[12px] text-[#99A1AF] font-['Segoe_UI_Symbol'] italic";

const inputCls =
  "h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white " +
  "px-[11.5px] text-[#101828] placeholder-[#99A1AF] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] " +
  "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20";

const inputErrorCls =
  "h-[33px] w-full rounded-[6.75px] border border-red-500 bg-white " +
  "px-[11.5px] text-[#101828] placeholder-[#99A1AF] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] " +
  "outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100";

const textAreaCls =
  "min-h-[90px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white p-[11.5px] " +
  "text-[#101828] placeholder-[#99A1AF] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[18px] outline-none " +
  "focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20";

const textAreaErrorCls =
  "min-h-[90px] w-full rounded-[6.75px] border border-red-500 bg-white p-[11.5px] " +
  "text-[#101828] placeholder-[#99A1AF] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[18px] outline-none " +
  "focus:border-red-500 focus:ring-2 focus:ring-red-100";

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
  error,
  children,
}: {
  label: string;
  optional?: boolean;
  tooltip?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="w-full">
      {/* single-line label row */}
      <div className={labelRow}>
        <span className="whitespace-nowrap shrink-0">{label}</span>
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
        <div className="mt-1 text-xs text-red-600">{error}</div>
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
  hasError,
}: {
  name: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLSelectElement>) => void;
  options: string[];
  placeholder?: string;
  hasError?: boolean;
}) {
  return (
    <div className="relative">
      <select
        name={name}
        value={value}
        onChange={onChange}
        className={cx(selectCls, hasError && "border-red-500")}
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

  const formatCurrency = (value: string): string => {
    const digits = value.replace(/[^\d.]/g, '');
    const parts = digits.split('.');
    if (parts.length > 2) return parts[0] + '.' + parts[1];
    return digits;
  };

  const setField = useCallback(
    (name: keyof CurrentBenefitsForm, value: string | File | null) => {
      setForm((p) => ({ ...p, [name]: value } as CurrentBenefitsForm));
      if (errors[name]) {
        setErrors(prev => ({ ...prev, [name]: undefined }));
      }
    },
    [errors]
  );

  const onText = useCallback(
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name, value } = e.target;
      let formattedValue = value;
      
      if (name === 'monthlyPremium') {
        formattedValue = formatCurrency(value);
      } else if (name === 'averageAge') {
        formattedValue = value.replace(/\D/g, '').slice(0, 3);
      }
      
      setField(name as keyof CurrentBenefitsForm, formattedValue);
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
    
    if (form.monthlyPremium && (isNaN(parseFloat(form.monthlyPremium)) || parseFloat(form.monthlyPremium) < 0)) {
      newErrors.monthlyPremium = "Invalid premium amount";
    }
    
    if (!form.averageAge.trim()) {
      newErrors.averageAge = "Average age is required";
    } else if (parseInt(form.averageAge) < 18 || parseInt(form.averageAge) > 100) {
      newErrors.averageAge = "Age must be between 18 and 100";
    }
    
    if (!form.brokerInvolved) {
      newErrors.brokerInvolved = "Please select if broker is involved";
    }
    
    if (form.brokerInvolved === "Yes" && !form.brokerName.trim()) {
      newErrors.brokerName = "Broker name is required when broker is involved";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [form]);

  const submit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }
    onContinue?.(form);
  }, [form, onContinue, validateForm]);

  const ALL_STEPS = useMemo(
    () => [
      "Business Info",
      "Insurance History", 
      "Select Coverages",
      "Group Health Insurance",
      "Risk & Asset Details",
      "Coverage Preferences",
      "Additional Info",
      "Review & Submit",
    ],
    []
  );

  return (
    <>
      <HeaderBar />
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
                Current Benefits & Employee Info
              </h1>

              <form
                onSubmit={submit}
                className="mx-auto w-full max-w-[588px] border border-[#E6EAF2] bg-white p-6 flex flex-col gap-4 rounded-[12.75px] shadow-[0_8px_10px_-6px_rgba(0,0,0,0.1)]"
              >
          {/* Top row: premium + average age */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <FieldGroup label="Monthly Premium" optional error={errors.monthlyPremium}>
              <input
                name="monthlyPremium"
                value={form.monthlyPremium}
                onChange={onText}
                placeholder="Enter current monthly premium"
                className={errors.monthlyPremium ? inputErrorCls : inputCls}
                inputMode="decimal"
              />
            </FieldGroup>

            <FieldGroup label="Average Age of Employees" error={errors.averageAge}>
              <input
                name="averageAge"
                value={form.averageAge}
                onChange={onText}
                placeholder="Enter average age"
                className={errors.averageAge ? inputErrorCls : inputCls}
                inputMode="numeric"
                maxLength={3}
              />
            </FieldGroup>
          </div>

          {/* Upload */}
          <FieldGroup
            label="Employee Census Upload"
            tooltip="CSV or Excel uploads are supported"
          >
            <Dropzone
              file={form.censusFile}
              onFile={(f) => setField("censusFile", f)}
            />
          </FieldGroup>

          {/* Contribution + Waiting period */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <FieldGroup label="Contribution Strategy" optional error={errors.contributionStrategy}>
              <Select
                name="contributionStrategy"
                value={form.contributionStrategy}
                onChange={(e) => setField("contributionStrategy", e.target.value)}
                options={contributionOptions}
                placeholder="Select contribution strategy"
                hasError={!!errors.contributionStrategy}
              />
            </FieldGroup>

            <FieldGroup label="Waiting Period for New Employees" optional error={errors.waitingPeriod}>
              <Select
                name="waitingPeriod"
                value={form.waitingPeriod}
                onChange={(e) => setField("waitingPeriod", e.target.value)}
                options={waitingOptions}
                placeholder="Select waiting period"
                hasError={!!errors.waitingPeriod}
              />
            </FieldGroup>
          </div>

          {/* Broker involved */}
          <FieldGroup label="Broker or Agent Involved" error={errors.brokerInvolved}>
            <div className="grid grid-cols-2 gap-2">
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
          <FieldGroup label="Broker/Agent Name" error={errors.brokerName}>
            <input
              name="brokerName"
              value={form.brokerName}
              onChange={onText}
              placeholder="Enter broker or agent name"
              className={errors.brokerName ? inputErrorCls : inputCls}
            />
          </FieldGroup>

          {/* Notes */}
          <FieldGroup label="Notes / Special Requirements" optional error={errors.notes}>
            <textarea
              name="notes"
              value={form.notes}
              onChange={onText}
              placeholder="Describe any special requirements such as telehealth coverage, prescription drug coverage, mental health benefits, or other specific needs"
              className={errors.notes ? textAreaErrorCls : textAreaCls}
            />
          </FieldGroup>

          {/* Actions */}
          <div className="w-full">
            <button
              type="submit"
              className="flex h-[41px] w-full items-center justify-center gap-[6px] rounded-[6.75px] bg-[#3D5FD1] px-6 py-[12px] font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] leading-[19px] sm:leading-[21px] font-[400] text-white transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              Save & Continue <ArrowRight className="h-4 w-4" />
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
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
});

export default CurrentBenefits;
