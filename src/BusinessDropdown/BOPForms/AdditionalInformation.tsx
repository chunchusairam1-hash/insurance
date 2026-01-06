import { memo, useMemo, useState } from "react";
import { formatDate } from "../../components/shared/ReviewUtils";



/* ─────────────────────────────────────────────────────────
   Class tokens (reused from your previous screens)
   ───────────────────────────────────────────────────────── */
const pageWrap = "min-h-screen bg-[#F9FAFB] px-4 sm:px-6 lg:px-8";

const titleCls =
  "self-stretch text-center font-['Segoe_UI_Symbol'] text-[24px] leading-[28px] sm:text-[28px] sm:leading-[32px] lg:text-[31.5px] lg:leading-[35px] font-[400] not-italic " +
  "[color:var(--InsuranceBorder-Ebony,var(--color-azure-11,#101828))]";

const subtitleCls =
  "mt-1 text-center font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px] font-[400] not-italic " +
  "[color:var(--InsuranceBorder-Persian-Green,var(--color-cyan-29,#009689))]";

const cardCls = [
  "mx-auto mt-4 max-w-[588px] self-stretch flex flex-col items-start gap-[8px] sm:gap-[10px]",
  "rounded-[12.75px] bg-white p-4 sm:p-6 lg:p-[28px] pt-4 sm:pt-6 lg:pt-[27px]",
  "shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]",
].join(" ");

const sectionLabel = [
  "self-stretch mb-1 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] font-[400] not-italic",
  "[color:var(--InsuranceBorder-Oxford-Blue,var(--color-azure-27,#364153))]",
].join(" ");

const optNote = [
  "ml-1 font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-[400] not-italic",
  "[color:var(--InsuranceBorder-Gray-Chateau,var(--color-azure-64,#99A1AF))]",
].join(" ");

const inputSm = [
  "h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white",
  "px-[11.5px] text-[#111827] placeholder-[#9CA3AF]",
  "font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] outline-none",
  "focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20",
].join(" ");

const selectSm = [
  "appearance-none w-full h-[33px] rounded-[6.75px] border",
  "[border-color:var(--color-grey-91,_#E5E7EB)]",
  "[background:var(--color-white-solid,_#FFF)]",
  "[color:var(--InsuranceBorder-Storm-Gray,var(--color-grey-48,#717182))]",
  "px-[11.5px] text-left",
  "font-['Segoe_UI_Symbol'] text-[12.3px] not-italic font-[400] leading-[17.5px]",
  "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20",
].join(" ");

const textAreaBase = [
  "h-[60px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white",
  "px-[10px] py-[6px] overflow-hidden resize-none outline-none",
  "font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px]",
  "focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20",
  "placeholder:text-[#99A1AF] placeholder:opacity-100",
].join(" ");

const primaryButtonCls = [
  "flex h-[41px] w-full items-center justify-center gap-[1px] self-stretch",
  "rounded-[6.75px] bg-[#3D5FD1] px-4 py-[10px]",
  "font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] leading-[19px] sm:leading-[21px] font-normal text-white",
  "transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-blue-100",
].join(" ");

const backButtonCls = [
  "mt-2 inline-flex items-center justify-center gap-[1px] text-center w-full",
  "font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px] font-normal",
  "text-[#3D5FD1] hover:underline underline-offset-2 focus:outline-none",
].join(" ");

/* ─────────────────────────────────────────────────────────
   Icons (memoized)
   ───────────────────────────────────────────────────────── */
const ChevronDown = memo(function ChevronDown() {
  return (
    <svg
      className="pointer-events-none absolute right-[11.5px] top-1/2 h-[14px] w-[14px] -translate-y-1/2 text-[#717182] opacity-50"
      viewBox="0 0 15 15"
      fill="none"
      aria-hidden="true"
    >
      <path d="M4 5.75L7.5 9.25L11 5.75" stroke="currentColor" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
});

const ArrowRight = memo(function ArrowRight() {
  return (
    <svg className="ml-2 w-[16px] h-[16px] aspect-square" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M11 5l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 10h11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
});

/* ─────────────────────────────────────────────────────────
   Small primitives (memoized, uncontrolled)
   ───────────────────────────────────────────────────────── */
const TextInput = memo(function TextInput({ placeholder, hasError, value, onChange }: { placeholder?: string; hasError?: boolean; value?: string; onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void }) {
  const errorClass = hasError ? "border-red-500" : "border-[#E5E7EB]";
  const inputClass = inputSm.replace("border-[#E5E7EB]", errorClass);
  return <input className={inputClass} placeholder={placeholder} value={value} onChange={onChange} />;
});


const Select = memo(function Select({ options, defaultValue, hasError, value, onChange }: { options: string[]; defaultValue?: string; hasError?: boolean; value?: string; onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void }) {
  const errorClass = hasError ? "border-red-500" : "[border-color:var(--color-grey-91,_#E5E7EB)]";
  const selectClass = selectSm.replace("[border-color:var(--color-grey-91,_#E5E7EB)]", errorClass);
  return (
    <div className="relative">
      <select className={selectClass} value={value || defaultValue || options?.[0] || ""} onChange={onChange}>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
      <ChevronDown />
    </div>
  );
});

/* ─────────────────────────────────────────────────────────
   SecurityPill (controlled) — exact styles & behavior
   ───────────────────────────────────────────────────────── */
type SecurityPillProps = {
  label: string;
  name: string;
  checked?: boolean;
  onChange?: () => void;
  /** Optional accent like your "None" case */
  accent?: "blue" | "teal";
  className?: string;
};

const SecurityPill = memo(function SecurityPill({
  label,
  name,
  checked = false,
  onChange,
  accent = "blue",
  className = "",
}: SecurityPillProps) {
  const pillActive = accent === "teal" ? "border-teal-500 text-teal-600" : "border-[#3D5FD1] text-[#3D5FD1]";
  const boxActive = accent === "teal" ? "border-teal-500 bg-teal-500" : "border-[#3D5FD1] bg-[#3D5FD1]";

  return (
    <label
      className={[
        "flex w-full sm:w-auto lg:w-[174px] h-[33px] items-center rounded-[6.75px] border bg-white px-2 sm:px-3 gap-2 cursor-pointer",
        checked
          ? pillActive
          : "border-[#E5E7EB] hover:border-[#3D5FD1] [color:var(--InsuranceBorder-River-Bed,#4A5565)]",
        "focus-within:ring-2 focus-within:ring-blue-300",
        className,
      ].join(" ")}
    >
      <input type="checkbox" name={name} className="sr-only" checked={checked} onChange={onChange} />
      <span
        className={[
          "inline-flex items-center justify-center w-[16px] h-[16px] sm:w-[14px] sm:h-[14px] rounded-[2px] border",
          checked ? boxActive : "border-gray-300 bg-white",
        ].join(" ")}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 16 16"
          className={["w-[18px] h-[18px]", checked ? "opacity-100" : "opacity-0"].join(" ")}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M3.5 8.5l2.5 2.5 6-6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px] font-['Segoe_UI_Symbol'] not-italic font-[400]">{label}</span>
    </label>
  );
});

/* ─────────────────────────────────────────────────────────
   Main component
   ───────────────────────────────────────────────────────── */
type AdditionalInfoData = {
  coverageStartDate: string;
  propertyLimit: string;
  liabilityLimit: string;
  deductible: string;
  securityFeatures: string[];
  additionalInsured: string;
  specialNotes: string;
};

export default function AdditionalInformation({
  onBack,
  onContinue,
}: {
  onBack?: () => void;
  onContinue?: (data: AdditionalInfoData) => void;
}) {
  const coverageLimits = useMemo(() => ["$2,000,000", "$3,000,000", "$5,000,000"], []);
  const glLimits = useMemo(() => ["$1,000,000", "$2,000,000", "$5,000,000"], []);
  const deductibles = useMemo(() => ["$500", "$1,000", "$2,000", "$5,000"], []);

  const securityItems = useMemo(
    () => [
      "Burglar/Fire Alarm",
      "Sprinkler System",
      "Security Cameras",
      "Security Guards",
      "Fire Extinguishers",
      "Smoke Detectors",
      "Perimeter Fencing",
      "Motion Detectors",
      "Access Control System",
    ],
    []
  );

  const [selectedSecurity, setSelectedSecurity] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    startDate: "",
    propertyLimit: "",
    glLimit: "",
    deductible: "",
    additionalInsured: "",
    specialNotes: ""
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const toggleSelect = (label: string) =>
    setSelectedSecurity((prev) => (prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label]));

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Coverage start date validation
    if (!formData.startDate.trim()) {
      newErrors.startDate = "Coverage start date is required";
    } else {
      // Validate date format (DD/MM/YYYY)
      const datePattern = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/;
      if (!datePattern.test(formData.startDate)) {
        newErrors.startDate = "Please enter a valid date (DD/MM/YYYY)";
      } else {
        // Check if date is in the future
        const parts = formData.startDate.split('/');
        const inputDate = new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (inputDate <= today) {
          newErrors.startDate = "Coverage start date must be in the future";
        }
      }
    }

    // Property coverage limit validation
    if (!formData.propertyLimit || formData.propertyLimit === "$select") {
      newErrors.propertyLimit = "Property coverage limit is required";
    }

    // General liability coverage limit validation
    if (!formData.glLimit || formData.glLimit === "$select") {
      newErrors.glLimit = "General liability coverage limit is required";
    }

    // Additional insured validation (optional but with character limit)
    if (formData.additionalInsured.trim().length > 500) {
      newErrors.additionalInsured = "Additional insured information is too long (maximum 500 characters)";
    }

    // Special notes validation (optional but with character limit)
    if (formData.specialNotes.trim().length > 1000) {
      newErrors.specialNotes = "Special notes are too long (maximum 1000 characters)";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      const data = {
        coverageStartDate: formData.startDate,
        propertyLimit: formData.propertyLimit,
        liabilityLimit: formData.glLimit,
        deductible: formData.deductible,
        securityFeatures: selectedSecurity,
        additionalInsured: formData.additionalInsured,
        specialNotes: formData.specialNotes
      };
      onContinue?.(data);
    }
  };



  const clearError = (field: string) => {
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }));
    }
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formattedDate = formatDate(e.target.value);
    setFormData(prev => ({ ...prev, startDate: formattedDate }));
    clearError('startDate');
  };

  const handleTextAreaChange = (field: 'additionalInsured' | 'specialNotes') =>
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setFormData(prev => ({ ...prev, [field]: e.target.value }));
      clearError(field);
    };

  return (
    <div className={pageWrap}>
      <h1 className={titleCls}>Additional Information</h1>
      <p className={subtitleCls}>Coverage limits and additional requirements</p>

      <section className={cardCls}>
        {/* Row 1 */}
        <div className="grid w-full grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2">
          <div>
            <label className={sectionLabel}>Desired Coverage Start Date</label>
            <TextInput
              placeholder="DD/MM/YYYY"
              hasError={!!errors.startDate}
              value={formData.startDate}
              onChange={handleDateChange}
            />
            {errors.startDate && <p className="mt-1 text-[11px] text-red-500">{errors.startDate}</p>}
          </div>
          <div>
            <label className={sectionLabel}>Desired Property Coverage Limit</label>
            <Select
              options={coverageLimits}
              defaultValue="$select"
              hasError={!!errors.propertyLimit}
              value={formData.propertyLimit}
              onChange={(e) => {
                setFormData(prev => ({ ...prev, propertyLimit: e.target.value }));
                clearError('propertyLimit');
              }}
            />
            {errors.propertyLimit && <p className="mt-1 text-[11px] text-red-500">{errors.propertyLimit}</p>}
          </div>
        </div>

        {/* Row 2 */}
        <div className="grid w-full grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2">
          <div>
            <label className={sectionLabel}>Desired General Liability Coverage Limit</label>
            <Select
              options={glLimits}
              defaultValue="$select"
              hasError={!!errors.glLimit}
              value={formData.glLimit}
              onChange={(e) => {
                setFormData(prev => ({ ...prev, glLimit: e.target.value }));
                clearError('glLimit');
              }}
            />
            {errors.glLimit && <p className="mt-1 text-[11px] text-red-500">{errors.glLimit}</p>}
          </div>
          <div>
            <label className={sectionLabel}>
              Deductible Preference <span className={optNote}>(Optional)</span>
            </label>
            <Select
              options={deductibles}
              defaultValue="$select"
              value={formData.deductible}
              onChange={(e) => setFormData(prev => ({ ...prev, deductible: e.target.value }))}
            />
          </div>
        </div>

        {/* Security & Safety */}
        <div className="w-full">
          <label className={sectionLabel}>
            Security and Safety Features in Place <span className={optNote}>(Optional)</span>
          </label>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {securityItems.map((s) => {
              const checked = selectedSecurity.includes(s);
              return (
                <SecurityPill
                  key={s}
                  label={s}
                  name="security_features"
                  checked={checked}
                  onChange={() => toggleSelect(s)}
                />
              );
            })}
          </div>
        </div>

        {/* Additional Insured Parties */}
        <div className="w-full">
          <label className={sectionLabel}>
            Additional Insured Parties <span className={optNote}>(Optional)</span>
          </label>
          <textarea
            className={`${textAreaBase} ${errors.additionalInsured ? 'border-red-500' : ''}`}
            placeholder="List any additional insured parties"
            value={formData.additionalInsured}
            onChange={handleTextAreaChange('additionalInsured')}
            maxLength={500}
          />
          <div className="flex justify-between items-center mt-1">
            {errors.additionalInsured && <p className="text-red-500 text-xs">{errors.additionalInsured}</p>}
            <p className="text-gray-400 text-xs ml-auto">{formData.additionalInsured.length}/500</p>
          </div>
        </div>

        {/* Special Notes */}
        <div className="w-full">
          <label className={sectionLabel}>
            Special Coverage Needs or Notes <span className={optNote}>(Optional)</span>
          </label>
          <textarea
            className={`${textAreaBase} ${errors.specialNotes ? 'border-red-500' : ''}`}
            placeholder="Describe any special coverage needs or notes"
            value={formData.specialNotes}
            onChange={handleTextAreaChange('specialNotes')}
            maxLength={1000}
          />
          <div className="flex justify-between items-center mt-1">
            {errors.specialNotes && <p className="text-red-500 text-xs">{errors.specialNotes}</p>}
            <p className="text-gray-400 text-xs ml-auto">{formData.specialNotes.length}/1000</p>
          </div>
        </div>

        {/* Actions */}
        <div className="w-full">
          <button type="button" onClick={handleSubmit} className={primaryButtonCls}>
            Save & Continue <ArrowRight />
          </button>
          <button type="button" onClick={onBack} className={backButtonCls}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 18"
              className="w-[19px] h-[18px] aspect-[19/18] fill-[#3D5FD1]"
              aria-hidden="true"
            >
              <path d="M8.97747 8.99955L12.6191 5.54955L12.0586 5.01855L7.85647 8.99955L12.0586 12.9806L12.6191 12.4496L8.97747 8.99955Z" />
            </svg>
            Back
          </button>
        </div>
      </section>
    </div>
  );
}
