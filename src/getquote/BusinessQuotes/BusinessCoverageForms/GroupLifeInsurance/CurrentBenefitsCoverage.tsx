// CurrentBenefitsCoverage.tsx
import React, {
  memo,
  useCallback,
  useMemo,
  useReducer,
  useState,
  type ChangeEvent,
} from "react";
import { ArrowRight, Info } from "lucide-react";
import HeaderBar from "../../../../components/HeadersBar";
import StepBar from "../../../../components/StepBar";

/* ────────────────────────────── tiny util ────────────────────────────── */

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

type ValidationErrors = {
  [K in keyof State]?: string;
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



/* labels */
const labelRow =
  "mb-1 flex flex-nowrap items-center gap-1 font-['Segoe_UI_Symbol'] text-[15px] sm:text-[14px] leading-[18px] sm:leading-[17.5px] text-[#364153]";
const optNote =
  "ml-1 whitespace-nowrap shrink-0 text-[13px] sm:text-[12px] text-[#99A1AF] font-['Segoe_UI_Symbol'] italic";

/* inputs (compact) */
const inputCls =
  "h-[40px] sm:h-[36px] lg:h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white " +
  "px-3 sm:px-[11.5px] text-[#101828] placeholder-[#99A1AF] font-['Segoe_UI_Symbol'] text-[13px] sm:text-[12.3px] leading-[18px] sm:leading-[17.5px] " +
  "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20";

const inputErrorCls =
  "h-[40px] sm:h-[36px] lg:h-[33px] w-full rounded-[6.75px] border border-red-500 bg-white " +
  "px-3 sm:px-[11.5px] text-[#101828] placeholder-[#99A1AF] font-['Segoe_UI_Symbol'] text-[13px] sm:text-[12.3px] leading-[18px] sm:leading-[17.5px] " +
  "outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100";

const textAreaCls =
  "min-h-[100px] sm:min-h-[95px] lg:min-h-[90px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white p-3 sm:p-[11.5px] " +
  "text-[#101828] placeholder-[#99A1AF] font-['Segoe_UI_Symbol'] text-[13px] sm:text-[12.3px] leading-[19px] sm:leading-[18px] outline-none " +
  "focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20";

const textAreaErrorCls =
  "min-h-[100px] sm:min-h-[95px] lg:min-h-[90px] w-full rounded-[6.75px] border border-red-500 bg-white p-3 sm:p-[11.5px] " +
  "text-[#101828] placeholder-[#99A1AF] font-['Segoe_UI_Symbol'] text-[13px] sm:text-[12.3px] leading-[19px] sm:leading-[18px] outline-none " +
  "focus:border-red-500 focus:ring-2 focus:ring-red-100";

const selectCls =
  "h-[40px] sm:h-[36px] lg:h-[33px] w-full appearance-none [-moz-appearance:none] bg-white bg-none rounded-[6.75px] " +
  "border border-[#E5E7EB] px-3 sm:px-[11.5px] pr-[36px] text-left " +
  "font-['Segoe_UI_Symbol'] text-[13px] sm:text-[12.3px] leading-[18px] sm:leading-[17.5px] text-[#364153] outline-none " +
  "focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20";
const caretCls =
  "pointer-events-none absolute right-[11.5px] top-1/2 -translate-y-1/2 h-[14px] w-[14px] text-[#717182] opacity-50";

/* ────────────────────────────── memo atoms ────────────────────────────── */
const FieldGroup = memo(function FieldGroup({
  id,
  label,
  optional,
  tooltip,
  error,
  children,
}: {
  id?: string;
  label: string;
  optional?: boolean;
  tooltip?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="w-full">
      <div className={labelRow}>
        <label htmlFor={id} className="whitespace-nowrap shrink-0 cursor-pointer">{label}</label>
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
        <div className="mt-1 text-xs sm:text-xs text-red-600">{error}</div>
      )}
    </div>
  );
});

const Select = memo(function Select({
  id,
  name,
  value,
  onChange,
  options,
  placeholder,
  hasError,
}: {
  id?: string;
  name: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLSelectElement>) => void;
  options: string[];
  placeholder?: string;
  hasError?: boolean;
}) {
  const cx = (...classes: (string | boolean | undefined)[]) => classes.filter(Boolean).join(' ');
  
  return (
    <div className="relative">
      <select
        id={id}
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
      className="flex h-[100px] sm:h-[95px] lg:h-[90px] w-full cursor-pointer flex-col items-center justify-center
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

      <div className="mt-1 font-['Segoe_UI_Symbol'] text-[13px] sm:text-[12.3px] leading-[18px] sm:leading-[17.5px] text-[#717182] px-2">
        {file ? file.name : "Upload employee census file (CSV or Excel format)"}
      </div>

      <div className="font-['Segoe_UI_Symbol'] text-[12px] sm:text-[11px] leading-[18px] sm:leading-[17.5px] text-[#99A1AF] px-2">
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
  const [errors, setErrors] = useState<ValidationErrors>({ /* Empty block */ });

  const formatCurrency = (value: string): string => {
    const digits = value.replace(/[^\d.]/g, '');
    const parts = digits.split('.');
    if (parts.length > 2) return parts[0] + '.' + parts[1];
    return digits;
  };

  const formatPercentage = (value: string): string => {
    const digits = value.replace(/[^\d.]/g, '');
    const num = parseFloat(digits);
    if (isNaN(num)) return '';
    return Math.min(100, Math.max(0, num)).toString();
  };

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
      
      if (name === 'monthlyPremium') {
        formattedValue = formatCurrency(value);
      } else if (name === 'employerContribution') {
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

  const validateForm = useCallback((): boolean => {
    const newErrors: ValidationErrors = { /* Empty block */ };
    
    if (state.monthlyPremium && (isNaN(parseFloat(state.monthlyPremium)) || parseFloat(state.monthlyPremium) < 0)) {
      newErrors.monthlyPremium = "Invalid premium amount";
    }
    
    if (state.employerContribution && (isNaN(parseFloat(state.employerContribution)) || parseFloat(state.employerContribution) < 0 || parseFloat(state.employerContribution) > 100)) {
      newErrors.employerContribution = "Percentage must be between 0 and 100";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [state]);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }
    onContinue?.(state);
  }, [onContinue, state, validateForm]);

  const ALL_STEPS = useMemo(
    () => [
      "Business Info",
      "Insurance History", 
      "Select Coverages",
      "Group Life Insurance",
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
        <div className="mx-auto max-w-[1200px] px-2 sm:px-4 lg:px-6 xl:px-8 pb-8 sm:pb-16 pt-6 sm:pt-10">
          <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-[280px_1fr]">
            <div className="lg:sticky lg:top-10 lg:h-fit">
              <StepBar
                steps={ALL_STEPS}
                active={3}
                progressLabel="Application 40% completed"
              />
            </div>

            <div className="w-full">
              <h1 className="mb-4 sm:mb-6 text-center text-xl sm:text-2xl lg:text-3xl text-[#101828] px-4">
                Current Benefits & Coverage
              </h1>
              <form onSubmit={handleSubmit} className="mx-auto w-full max-w-[588px] border border-[#E6EAF2] bg-white p-4 sm:p-6 flex flex-col gap-4 sm:gap-4 rounded-[12.75px] shadow-[0_8px_10px_-6px_rgba(0,0,0,0.1)]">
          {/* Row 1 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <FieldGroup id="lifeCarrier" label="Current Group Life Carrier" optional error={errors.lifeCarrier}>
              <input
                id="lifeCarrier"
                name="lifeCarrier"
                value={state.lifeCarrier}
                onChange={onText}
                placeholder="Enter current carrier name (if any)"
                className={errors.lifeCarrier ? inputErrorCls : inputCls}
              />
            </FieldGroup>

            <FieldGroup id="monthlyPremium" label="Current Monthly Premium" optional error={errors.monthlyPremium}>
              <input
                id="monthlyPremium"
                name="monthlyPremium"
                value={state.monthlyPremium}
                onChange={onText}
                placeholder="Enter monthly premium amount"
                className={errors.monthlyPremium ? inputErrorCls : inputCls}
                inputMode="decimal"
              />
            </FieldGroup>
          </div>

          {/* Row 2 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <FieldGroup id="employerContribution" label="Employer Contribution %" optional error={errors.employerContribution}>
              <input
                id="employerContribution"
                name="employerContribution"
                value={state.employerContribution}
                onChange={onText}
                placeholder="Enter percentage (0–100)"
                className={errors.employerContribution ? inputErrorCls : inputCls}
                inputMode="decimal"
              />
            </FieldGroup>

            <FieldGroup id="renewalMonth" label="Renewal Month" optional tooltip="Month your current policy renews" error={errors.renewalMonth}>
              <Select
                id="renewalMonth"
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
          <FieldGroup id="currentDesign" label="Current Benefit Design" optional tooltip="Coverage levels and plan structure" error={errors.currentDesign}>
            <textarea
              id="currentDesign"
              name="currentDesign"
              value={state.currentDesign}
              onChange={onText}
              placeholder="Describe your current benefit design, coverage levels, and plan structure"
              className={errors.currentDesign ? textAreaErrorCls : textAreaCls}
            />
          </FieldGroup>

          {/* Desired design */}
          <FieldGroup id="desiredDesign" label="Desired Benefit Design" optional error={errors.desiredDesign}>
            <textarea
              id="desiredDesign"
              name="desiredDesign"
              value={state.desiredDesign}
              onChange={onText}
              placeholder="Describe your desired benefit design, coverage goals, and any specific requirements"
              className={errors.desiredDesign ? textAreaErrorCls : textAreaCls}
            />
          </FieldGroup>

          {/* Class structure */}
          <FieldGroup id="classStructure" label="Class Structure (if different benefits)" optional error={errors.classStructure}>
            <textarea
              id="classStructure"
              name="classStructure"
              value={state.classStructure}
              onChange={onText}
              placeholder="Describe any class structure for different benefit levels (e.g., executives, management, hourly employees)"
              className={errors.classStructure ? textAreaErrorCls : textAreaCls}
            />
          </FieldGroup>

          {/* Row 3 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <FieldGroup id="unionMix" label="Union / Non-Union Mix" optional error={errors.unionMix}>
              <Select
                id="unionMix"
                name="unionMix"
                value={state.unionMix}
                onChange={(e) => setField("unionMix", e.target.value)}
                options={unionMix}
                placeholder="Select union mix"
                hasError={!!errors.unionMix}
              />
            </FieldGroup>

            <FieldGroup id="brokerName" label="Broker/Consultant Name" optional error={errors.brokerName}>
              <input
                id="brokerName"
                name="brokerName"
                value={state.brokerName}
                onChange={onText}
                placeholder="Enter broker or consultant name (if any)"
                className={errors.brokerName ? inputErrorCls : inputCls}
              />
            </FieldGroup>
          </div>

          {/* Notes */}
          <FieldGroup id="notes" label="Additional Notes or Requests" optional error={errors.notes}>
            <textarea
              id="notes"
              name="notes"
              value={state.notes}
              onChange={onText}
              placeholder="Any additional notes, special requirements, or requests for your group life insurance coverage"
              className={errors.notes ? textAreaErrorCls : textAreaCls}
            />
          </FieldGroup>

          {/* File upload */}
          <FieldGroup label="Employee Census File" optional tooltip="CSV or Excel uploads are supported">
            <Dropzone file={state.censusFile} onFile={(f) => setField("censusFile", f)} />
          </FieldGroup>

          {/* Actions */}
          <div className="w-full">
            <button
              type="submit"
              className="flex h-[44px] sm:h-[41px] w-full items-center justify-center gap-[6px] rounded-[6.75px] bg-[#3D5FD1] px-4 sm:px-6 py-[12px] font-['Segoe_UI_Symbol'] text-[14px] sm:text-[13px] md:text-[14px] leading-[20px] sm:leading-[19px] md:leading-[21px] font-[400] text-white transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              Save & Continue <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onBack}
              className="mt-3 mx-auto inline-flex w-full items-center justify-center text-center font-['Segoe_UI_Symbol'] text-[13px] sm:text-[12.3px] leading-[18px] sm:leading-[17.5px] font-normal text-[#3D5FD1] underline-offset-2 hover:underline focus:outline-none"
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
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
