// CurrentBenefitsCoverage.tsx
import React, {
  memo,
  useCallback,
  useMemo,
  useReducer,
  
  type ChangeEvent,
} from "react";
import { ArrowRight, Info } from "lucide-react";

/* ────────────────────────────── tiny util ────────────────────────────── */
type ValidationErrors = {
  [K in keyof State]?: string;
};

/* helper functions */
const formatCurrency = (value: string): string => {
  const digits = value.replace(/[^\d.]/g, "");
  const parts = digits.split(".");
  if (parts.length > 2) return parts[0] + "." + parts[1];
  const formatted = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return parts[1] !== undefined ? `${formatted}.${parts[1].slice(0, 2)}` : formatted;
};

const formatPercentage = (value: string): string => {
  const digits = value.replace(/[^\d.]/g, "");
  const parts = digits.split(".");
  if (parts.length > 2) return parts[0] + "." + parts[1];
  return parts[1] !== undefined ? `${parts[0]}.${parts[1].slice(0, 2)}` : parts[0];
};

/* ────────────────────────────── types/state ────────────────────────────── */
type State = {
  lifeCarrier: string;
  monthlyPremium: string;
  employerContribution: string;
  renewalMonth: string;
  currentDesign: string;
  desiredDesign: string;
  classStructure: string;
  unionMix: string;
  brokerName: string;
  notes: string;
  censusFile: File | null;
};

type Action =
  | { type: "SET"; name: keyof State; value: string }
  | { type: "SET_FILE"; file: File | null };

const initial: State = {
  lifeCarrier: "",
  monthlyPremium: "",
  employerContribution: "",
  renewalMonth: "",
  currentDesign: "",
  desiredDesign: "",
  classStructure: "",
  unionMix: "",
  brokerName: "",
  notes: "",
  censusFile: null,
};

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "SET":
      return s[a.name] === a.value ? s : { ...s, [a.name]: a.value };
    case "SET_FILE":
      return s.censusFile === a.file ? s : { ...s, censusFile: a.file };
    default:
      return s;
  }
}

/* ────────────────────────────── design tokens ────────────────────────────── */
const pageWrap = "min-h-screen bg-[#F9FAFB]";

const titleCls =
  "text-center text-[#101828] font-['Segoe_UI_Symbol'] text-[22px] sm:text-[26px] lg:text-[31.5px] " +
  "leading-[26px] sm:leading-[30px] lg:leading-[35px] font-[400]";
const subtitleCls =
  "mt-1 text-center text-[#009689] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px]";

const cardCls =
  "mx-auto w-full max-w-[588px] flex flex-col gap-[14px] rounded-[12.75px] bg-white " +
  "p-4 sm:p-[28px] sm:pt-[27px] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]";

/* labels */
const labelRow =
  "mb-1 flex flex-wrap sm:flex-nowrap items-center gap-1 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#364153]";
const optNote =
  "ml-1 whitespace-nowrap shrink-0 text-[12px] text-[#99A1AF] font-['Segoe_UI_Symbol'] italic";

/* inputs (compact) */
const getInputCls = (hasError: boolean) =>
  "h-[33px] w-full rounded-[6.75px] bg-white px-[11.5px] text-[#101828] " +
  "placeholder-[#99A1AF] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] " +
  "outline-none focus:ring-2 focus:ring-[#3D5FD1]/20 " +
  (hasError
    ? "border border-red-500 focus:border-red-500"
    : "border border-[#E5E7EB] focus:border-[#3D5FD1]");

const getTextAreaCls = (hasError: boolean) =>
  "min-h-[90px] w-full rounded-[6.75px] bg-white p-[11.5px] text-[#101828] " +
  "placeholder-[#99A1AF] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[18px] " +
  "outline-none focus:ring-2 focus:ring-[#3D5FD1]/20 " +
  (hasError
    ? "border border-red-500 focus:border-red-500"
    : "border border-[#E5E7EB] focus:border-[#3D5FD1]");

const getSelectCls = (hasError: boolean) =>
  "h-[33px] w-full border border-[#E5E7EB]  appearance-none [-moz-appearance:none] bg-white bg-none rounded-[6.75px] " +
  "px-[11.5px] pr-[36px] text-left font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] " +
  "text-[#364153] outline-none focus:ring-2 focus:ring-[#3D5FD1]/20 " +
  (hasError
    ? "border border-red-500 focus:border-red-500"
    : "border border-[#E5E7EB] focus:border-[#3D5FD1]");
const caretCls =
  "pointer-events-none absolute right-[11.5px] top-1/2 -translate-y-1/2 h-[14px] w-[14px] text-[#717182] opacity-50";

/* ────────────────────────────── memo atoms ────────────────────────────── */
const FieldGroup = memo(function FieldGroup({
  label,
  optional,
  tooltip,
  children,
  error,
}: {
  label: string;
  optional?: boolean;
  tooltip?: string;
  children: React.ReactNode;
  error?: string;
}) {
  return (
    <div className="w-full">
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
        <p className="mt-1 text-sm text-red-600">{error}</p>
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
        className={getSelectCls(hasError || false)}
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

      <div className="mt-1 font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#717182]">
        {file ? file.name : "Upload employee census file (CSV or Excel format)"}
      </div>

      <div className="font-['Segoe_UI_Symbol'] text-[11px] leading-[17.5px] text-[#99A1AF]">
        File must include: Date of Birth, Gender, Salary, Job Class, Location
      </div>
    </label>
  );
});

/* ────────────────────────────── main component ────────────────────────────── */
export type CurrentBenefitsCoverageForm = State;

type Props = {
  onBack?: () => void;
  onContinue?: (data: CurrentBenefitsCoverageForm) => void;
};

export default function CurrentBenefitsCoverage({
  onBack,
  onContinue,
}: Props) {
  const [state, dispatch] = useReducer(reducer, initial);
  const [errors, setErrors] = React.useState<ValidationErrors>({ /* Empty block */ });

  const setField = useCallback(
    (name: keyof State, value: string | File | null) => {
      dispatch(
        typeof value === "string"
          ? { type: "SET", name, value }
          : { type: "SET_FILE", file: value }
      );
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
      
      if (name === "monthlyPremium") {
        formattedValue = formatCurrency(value);
      } else if (name === "employerContribution") {
        formattedValue = formatPercentage(value);
      }
      
      setField(name as keyof State, formattedValue);
    },
    [setField]
  );

  const months = useMemo(
    () => [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ],
    []
  );

  const unionMix = useMemo(
    () => [
      "All Union",
      "All Non-Union",
      "Mixed (Mostly Union)",
      "Mixed (Mostly Non-Union)",
    ],
    []
  );

  const validateForm = useCallback(() => {
    const newErrors: ValidationErrors = { /* Empty block */ };
    
    // Life carrier validation (optional but must be valid if provided)
    if (state.lifeCarrier.trim() && state.lifeCarrier.length < 2) {
      newErrors.lifeCarrier = "Carrier name must be at least 2 characters";
    }
    
    // Monthly premium validation (optional but must be valid if provided)
    if (state.monthlyPremium.trim()) {
      const cleanValue = state.monthlyPremium.replace(/[^\d.]/g, "");
      const premium = parseFloat(cleanValue);
      if (isNaN(premium) || premium < 0) {
        newErrors.monthlyPremium = "Must be a valid positive amount";
      } else if (premium > 1000000) {
        newErrors.monthlyPremium = "Amount seems too large, please verify";
      }
    }
    
    // Employer contribution validation (optional but must be valid if provided)
    if (state.employerContribution.trim()) {
      const cleanValue = state.employerContribution.replace(/[^\d.]/g, "");
      const contribution = parseFloat(cleanValue);
      if (isNaN(contribution) || contribution < 0 || contribution > 100) {
        newErrors.employerContribution = "Must be a percentage between 0 and 100";
      }
    }
    
    // Current design validation (optional but must be meaningful if provided)
    if (state.currentDesign.trim() && state.currentDesign.length < 10) {
      newErrors.currentDesign = "Please provide more detailed information (minimum 10 characters)";
    }
    
    // Desired design validation (optional but must be meaningful if provided)
    if (state.desiredDesign.trim() && state.desiredDesign.length < 10) {
      newErrors.desiredDesign = "Please provide more detailed information (minimum 10 characters)";
    }
    
    // Class structure validation (optional but must be meaningful if provided)
    if (state.classStructure.trim() && state.classStructure.length < 5) {
      newErrors.classStructure = "Please provide more detailed information (minimum 5 characters)";
    }
    
    // Broker name validation (optional but must be valid if provided)
    if (state.brokerName.trim() && state.brokerName.length < 2) {
      newErrors.brokerName = "Broker name must be at least 2 characters";
    }
    
    // Notes validation (optional but must be meaningful if provided)
    if (state.notes.trim() && state.notes.length < 5) {
      newErrors.notes = "Please provide more detailed information (minimum 5 characters)";
    }
    
    // Census file validation (optional but must be valid format if provided)
    if (state.censusFile) {
      const allowedTypes = [
        'text/csv',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      ];
      const maxSize = 10 * 1024 * 1024; // 10MB
      
      if (!allowedTypes.includes(state.censusFile.type) && 
          !state.censusFile.name.toLowerCase().endsWith('.csv') &&
          !state.censusFile.name.toLowerCase().endsWith('.xls') &&
          !state.censusFile.name.toLowerCase().endsWith('.xlsx')) {
        newErrors.censusFile = "File must be CSV or Excel format";
      } else if (state.censusFile.size > maxSize) {
        newErrors.censusFile = "File size must be less than 10MB";
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [state]);

  const canSubmit = true;

  const handleSubmit = useCallback(() => {
    if (validateForm()) {
      onContinue?.(state);
    }
  }, [onContinue, state, validateForm]);

  return (
    <div className={pageWrap}>
      {/* Title */}
      <div className="mx-auto max-w-[1080px] px-4 sm:px-6 lg:px-8">
        <h1 className={titleCls}>Current Benefits &amp; Coverage</h1>
        <p className={subtitleCls}>Existing coverage and benefit design preferences</p>
      </div>

      {/* Card */}
      <main className="mx-auto w-full max-w-[1080px] px-4 sm:px-6 lg:px-8 pb-10 pt-3">
        <section className={cardCls}>
          {/* Row 1 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <FieldGroup label="Current Group Life Carrier" optional error={errors.lifeCarrier}>
              <input
                name="lifeCarrier"
                value={state.lifeCarrier}
                onChange={onText}
                placeholder="Enter current carrier name (if any)"
                className={getInputCls(!!errors.lifeCarrier)}
              />
            </FieldGroup>

            <FieldGroup label="Current Monthly Premium" optional error={errors.monthlyPremium}>
              <input
                name="monthlyPremium"
                value={state.monthlyPremium}
                onChange={onText}
                placeholder="$0.00"
                className={getInputCls(!!errors.monthlyPremium)}
                inputMode="decimal"
              />
            </FieldGroup>
          </div>

          {/* Row 2 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <FieldGroup label="Employer Contribution %" optional error={errors.employerContribution}>
              <input
                name="employerContribution"
                value={state.employerContribution}
                onChange={onText}
                placeholder="0-100%"
                className={getInputCls(!!errors.employerContribution)}
                inputMode="decimal"
              />
            </FieldGroup>

            <FieldGroup label="Renewal Month" optional tooltip="Month your current policy renews" error={errors.renewalMonth}>
              <Select
                name="renewalMonth"
                value={state.renewalMonth}
                onChange={(e) => setField("renewalMonth", e.target.value)}
                options={months}
                placeholder="Select renewal month"
                hasError={!!errors.renewalMonth}
              />
            </FieldGroup>
          </div>

          {/* Current design */}
          <FieldGroup label="Current Benefit Design" optional tooltip="Coverage levels and plan structure" error={errors.currentDesign}>
            <textarea
              name="currentDesign"
              value={state.currentDesign}
              onChange={onText}
              placeholder="Describe your current benefit design, coverage levels, and plan structure"
              className={getTextAreaCls(!!errors.currentDesign)}
            />
          </FieldGroup>

          {/* Desired design */}
          <FieldGroup label="Desired Benefit Design" optional error={errors.desiredDesign}>
            <textarea
              name="desiredDesign"
              value={state.desiredDesign}
              onChange={onText}
              placeholder="Describe your desired benefit design, coverage goals, and any specific requirements"
              className={getTextAreaCls(!!errors.desiredDesign)}
            />
          </FieldGroup>

          {/* Class structure */}
          <FieldGroup label="Class Structure (if different benefits)" optional error={errors.classStructure}>
            <textarea
              name="classStructure"
              value={state.classStructure}
              onChange={onText}
              placeholder="Describe any class structure for different benefit levels (e.g., executives, management, hourly employees)"
              className={getTextAreaCls(!!errors.classStructure)}
            />
          </FieldGroup>

          {/* Row 3 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <FieldGroup label="Union / Non-Union Mix" optional error={errors.unionMix}>
              <Select
                name="unionMix"
                value={state.unionMix}
                onChange={(e) => setField("unionMix", e.target.value)}
                options={unionMix}
                placeholder="Select union mix"
                hasError={!!errors.unionMix}
              />
            </FieldGroup>

            <FieldGroup label="Broker/Consultant Name" optional error={errors.brokerName}>
              <input
                name="brokerName"
                value={state.brokerName}
                onChange={onText}
                placeholder="Enter broker or consultant name (if any)"
                className={getInputCls(!!errors.brokerName)}
              />
            </FieldGroup>
          </div>

          {/* Notes */}
          <FieldGroup label="Additional Notes or Requests" optional error={errors.notes}>
            <textarea
              name="notes"
              value={state.notes}
              onChange={onText}
              placeholder="Any additional information, special requirements, or requests for your group life insurance coverage"
              className={getTextAreaCls(!!errors.notes)}
            />
          </FieldGroup>

          {/* File upload */}
          <FieldGroup label="Employee Census File" optional tooltip="CSV or Excel uploads are supported" error={errors.censusFile}>
            <Dropzone file={state.censusFile} onFile={(f) => setField("censusFile", f)} />
          </FieldGroup>

          {/* Actions */}
          <div className="w-full">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!canSubmit}
              className="flex h-[41px] w-full items-center justify-center gap-[6px] rounded-[6.75px] bg-[#3D5FD1] px-6 py-[12px] font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] leading-[19px] sm:leading-[21px] font-[400] text-white transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-blue-100 disabled:opacity-60"
            >
              Save &amp; Continue <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onBack}
              className="mt-3 mx-auto inline-flex w-full items-center justify-center  text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal text-[#3D5FD1] underline-offset-2 hover:underline focus:outline-none"
            >
              {/* simple left chevron */}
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
}
