// RiskAssessment.tsx
import React, {
  memo,
  useCallback,
  useMemo,
  useState,
  type ChangeEvent,
} from "react";
import { ArrowRight, Info } from "lucide-react";
import { formatDate } from "../../components/shared/ReviewUtils";

/* ────────────────────────────── tiny util ────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/* ────────────────────────────── types ────────────────────────────── */
type ValidationErrors = {
  [K in keyof RiskAssessmentForm]?: string;
};

export type RiskAssessmentForm = {
  priorClaims: "Yes" | "No";
  priorClaimDetails: string;

  subcontracted: "Yes" | "No";
  subcontractPercent: string;

  coverageFor1099: "Yes" | "No" | "";
  legalReviewed: "Yes" | "No" | "";

  licenses: string;
  startDate: string;
  additionalInsured: string;
  specialNeeds: string;
};

type Props = {
  onBack?: () => void;
  onContinue?: (data: RiskAssessmentForm) => void;
};

/* ────────────────────────────── design tokens (aligned to your DS) ────────────────────────────── */
const pageWrap = "min-h-screen bg-[#F9FAFB]";

const titleCls =
  "text-center text-[#101828] font-['Segoe_UI_Symbol'] text-[31.5px] sm:text-[28px] md:text-[31.5px] leading-[35px] font-[400]";
const subtitleCls =
  "mt-1 text-center text-[#009689] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px]";

const cardCls =
  "mx-auto w-full max-w-[588px] flex flex-col gap-3 rounded-[12.75px] bg-white " +
  "p-4 sm:p-[28px] sm:pt-[27px] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]";

/* single-line label row (text + optional + info icon) */
const labelRow =
  "mb-1 flex flex-nowrap items-center gap-1 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#364153]";
const optNote =
  "ml-1 whitespace-nowrap shrink-0 text-[12px] text-[#99A1AF] font-['Segoe_UI_Symbol'] italic";

const inputCls =
  "h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white " +
  "px-3 text-[#101828] placeholder-[#99A1AF] font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] " +
  "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

const textAreaCls =
  "min-h-[90px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white p-[11.5px] " +
  "text-[#101828] placeholder-[#99A1AF] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[18px] outline-none " +
  "focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20";

const errorText =
  "mt-1 text-[12px] leading-[16px] text-red-600 font-['Segoe_UI_Symbol']";

/* ────────────────────────────── helper functions ────────────────────────────── */

const isValidDate = (dateStr: string): boolean => {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) return false;
  const [day, month, year] = dateStr.split("/").map(Number);
  const date = new Date(year, month - 1, day);
  return date.getDate() === day && date.getMonth() === month - 1 && date.getFullYear() === year;
};

const getInputCls = (hasError: boolean) =>
  cx(
    inputCls,
    hasError && "border-red-500 focus:border-red-500 focus:ring-red-100"
  );

const getTextAreaCls = (hasError: boolean) =>
  cx(
    textAreaCls,
    hasError && "border-red-500 focus:border-red-500 focus:ring-red-100"
  );

/* segmented yes/no (matches your pills with right radio dot) */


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
      {error && <div className={errorText}>{error}</div>}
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
  }) => (
    <button
      type="button"
      onClick={() => onChange(label)}
      className={cx(
        "flex h-[33px] w-full items-center justify-between px-3 rounded-[6.75px] border border-[#F3F3F5] bg-[#F9FAFB]",
        active
          ? "border-[#3D5FD1] bg-white"
          : "border-[#E5E7EB] bg-[#F9FAFB] hover:bg-[#F8FAFF]"
      )}
      aria-pressed={active}
    >
      <span className="font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#111827]">
        {label}
      </span>
      {/* radio dot on the edge (like screenshot) */}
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
      <Btn label="Yes" active={value === "Yes"} />
      <Btn label="No" active={value === "No"} />
    </div>
  );
});


/* ────────────────────────────── main component ────────────────────────────── */
const RiskAssessment = memo(function RiskAssessment({ onBack, onContinue }: Props) {
  const [form, setForm] = useState<RiskAssessmentForm>({
    priorClaims: "Yes",
    priorClaimDetails: "",
    subcontracted: "Yes",
    subcontractPercent: "",
    coverageFor1099: "",
    legalReviewed: "",
    licenses: "",
    startDate: "",
    additionalInsured: "",
    specialNeeds: "",
  });

  const [errors, setErrors] = useState<ValidationErrors>({ /* Empty block */ });
  const [touched, setTouched] = useState<{ [K in keyof RiskAssessmentForm]?: boolean }>({ /* Empty block */ });

  const setField = useCallback(
    (name: keyof RiskAssessmentForm, value: string) => {
      setForm((p) => (p[name] === value ? p : { ...p, [name]: value }));
      if (touched[name] && errors[name]) {
        setErrors((prev) => ({ ...prev, [name]: undefined }));
      }
    },
    [touched, errors]
  );

  const onText = useCallback(
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name, value } = e.target;
      if (name === "startDate") {
        setField(name as keyof RiskAssessmentForm, formatDate(value));
      } else {
        setField(name as keyof RiskAssessmentForm, value);
      }
    },
    [setField]
  );

  const canContinue = useMemo(() => true, []);

  const validateForm = useCallback((): boolean => {
    const newErrors: ValidationErrors = { /* Empty block */ };

    // Required fields
    if (!form.startDate.trim()) {
      newErrors.startDate = "Policy start date is required";
    } else if (!isValidDate(form.startDate)) {
      newErrors.startDate = "Enter a valid date in DD/MM/YYYY format";
    } else {
      const [day, month, year] = form.startDate.split("/").map(Number);
      const selectedDate = new Date(year, month - 1, day);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate < today) {
        newErrors.startDate = "Policy start date cannot be in the past";
      }
    }

    // Conditional validation
    if (form.priorClaims === "Yes" && !form.priorClaimDetails.trim()) {
      newErrors.priorClaimDetails = "Please provide details about prior claims";
    }

    if (form.priorClaimDetails.trim() && form.priorClaimDetails.length < 10) {
      newErrors.priorClaimDetails = "Please provide more detailed information (minimum 10 characters)";
    }

    if (form.subcontracted === "Yes" && form.subcontractPercent.trim()) {
      const percent = parseInt(form.subcontractPercent);
      if (isNaN(percent) || percent < 0 || percent > 100) {
        newErrors.subcontractPercent = "Enter a valid percentage (0-100)";
      }
    }

    if (form.licenses.trim() && form.licenses.length < 3) {
      newErrors.licenses = "Please provide more detailed information (minimum 3 characters)";
    }

    if (form.additionalInsured.trim() && form.additionalInsured.length < 3) {
      newErrors.additionalInsured = "Please provide more detailed information (minimum 3 characters)";
    }

    if (form.specialNeeds.trim() && form.specialNeeds.length < 10) {
      newErrors.specialNeeds = "Please provide more detailed information (minimum 10 characters)";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [form]);

  const handleContinue = useCallback(() => {
    const allFields: (keyof RiskAssessmentForm)[] = [
      "priorClaims",
      "priorClaimDetails",
      "subcontracted",
      "subcontractPercent",
      "coverageFor1099",
      "legalReviewed",
      "licenses",
      "startDate",
      "additionalInsured",
      "specialNeeds",
    ];
    setTouched(
      allFields.reduce((acc, field) => ({ ...acc, [field]: true }), { /* Empty block */ })
    );

    if (validateForm()) {
      onContinue?.(form);
    }
  }, [validateForm, onContinue, form]);

  return (
    <div className={pageWrap}>
      {/* Title */}
      <div className="mx-auto max-w-[1080px] px-4 sm:px-6 lg:px-8">
        <h1 className={titleCls}>Risk Assessment</h1>
        <p className={subtitleCls}>Claims history, contracts, and risk factors</p>
      </div>

      {/* Card */}
      <main className="mx-auto w-full max-w-[1080px] px-4 sm:px-6 lg:px-8 pb-10 pt-3">
        <section className={cardCls}>
          {/* Any prior claims */}
          <FieldGroup label="Any Prior Claims?">
            <SegmentedYN
              value={form.priorClaims}
              onChange={(v) => setField("priorClaims", v)}
            />
          </FieldGroup>

          {/* Details of prior claims */}
          <FieldGroup label="Details of Prior Claims" error={errors.priorClaimDetails}>
            <textarea
              name="priorClaimDetails"
              value={form.priorClaimDetails}
              onChange={onText}
              className={getTextAreaCls(!!errors.priorClaimDetails)}
              placeholder="Provide details about prior professional liability claims including nature of the claim, date, and resolution"
            />
          </FieldGroup>

          {/* Services subcontracted to others */}
          <FieldGroup label="Services Subcontracted to Others?">
            <SegmentedYN
              value={form.subcontracted}
              onChange={(v) => setField("subcontracted", v)}
            />
          </FieldGroup>

          {/* Percentage subcontracted (Optional) */}
          <FieldGroup
            label="Percentage of Services Subcontracted"
            optional
            tooltip="Enter a whole number between 0 and 100"
            error={errors.subcontractPercent}
          >
            <input
              name="subcontractPercent"
              value={form.subcontractPercent}
              onChange={onText}
              className={getInputCls(!!errors.subcontractPercent)}
              placeholder="Enter percentage (0 - 100)"
              inputMode="numeric"
            />
          </FieldGroup>

          {/* Coverage for contractors (Optional) */}
          <FieldGroup
            label="Require Coverage for Independent Contractors?"
            optional
          >
            <SegmentedYN
              value={form.coverageFor1099 || "Yes"}
              onChange={(v) => setField("coverageFor1099", v)}
            />
          </FieldGroup>

          {/* Contracts reviewed by legal (Optional) */}
          <FieldGroup label="Client Contracts Reviewed by Legal?" optional>
            <SegmentedYN
              value={form.legalReviewed || "Yes"}
              onChange={(v) => setField("legalReviewed", v)}
            />
          </FieldGroup>

          {/* Professional licenses (Optional) */}
          <FieldGroup label="Professional Licenses Held" optional error={errors.licenses}>
            <textarea
              name="licenses"
              value={form.licenses}
              onChange={onText}
              className={getTextAreaCls(!!errors.licenses)}
              placeholder="List any professional licenses, certifications, or credentials held by your practice"
            />
          </FieldGroup>

          {/* Desired policy start date */}
          <FieldGroup label="Desired Policy Start Date" error={errors.startDate}>
            <input
              name="startDate"
              value={form.startDate}
              onChange={onText}
              className={getInputCls(!!errors.startDate)}
              placeholder="DD/MM/YYYY"
              inputMode="numeric"
            />
          </FieldGroup>

          {/* Additional insured parties (Optional) */}
          <FieldGroup label="Additional Insured Parties" optional error={errors.additionalInsured}>
            <textarea
              name="additionalInsured"
              value={form.additionalInsured}
              onChange={onText}
              className={getTextAreaCls(!!errors.additionalInsured)}
              placeholder="List any additional insured parties that should be named on the policy"
            />
          </FieldGroup>

          {/* Special coverage needs (Optional) */}
          <FieldGroup label="Special Coverage Needs" optional error={errors.specialNeeds}>
            <textarea
              name="specialNeeds"
              value={form.specialNeeds}
              onChange={onText}
              className={getTextAreaCls(!!errors.specialNeeds)}
              placeholder="Describe any special coverage needs such as cyber liability, media liability, regulatory defense, etc."
            />
          </FieldGroup>

          {/* Actions */}
          <div className="w-full">
            <button
              type="button"
              onClick={handleContinue}
              disabled={!canContinue}
              className="flex h-[41px] w-full items-center justify-center gap-[1px] rounded-[6.75px] bg-[#3D5FD1] px-4 py-[10px] font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] leading-[19px] sm:leading-[21px] text-white transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-blue-100 disabled:opacity-60"
            >
              Save & Continue <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => onBack?.()}
              className="mt-2 mx-auto inline-flex w-full items-center justify-center text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#3D5FD1] underline-offset-2 hover:underline focus:outline-none"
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

export default RiskAssessment;
