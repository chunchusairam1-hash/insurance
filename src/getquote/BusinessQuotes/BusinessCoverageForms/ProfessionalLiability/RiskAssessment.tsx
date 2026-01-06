// RiskAssessment.tsx
import React, {
  memo,
  useCallback,
  useMemo,
  useState,
  type ChangeEvent,
} from "react";
import { ArrowRight, Info } from "lucide-react";
import StepBar from "../../../../components/StepBar";

/* ────────────────────────────── tiny util ────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/* ────────────────────────────── types ────────────────────────────── */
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

type ValidationErrors = {
  [K in keyof RiskAssessmentForm]?: string;
};

type Props = {
  onBack?: () => void;
  onContinue?: (data: RiskAssessmentForm) => void;
};

/* ────────────────────────────── design tokens (aligned to your DS) ────────────────────────────── */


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

const inputErrorCls =
  "h-[33px] w-full rounded-[6.75px] border border-red-500 bg-white " +
  "px-3 text-[#101828] placeholder-[#99A1AF] font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] " +
  "outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100";

const textAreaCls =
  "min-h-[90px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white p-[11.5px] " +
  "text-[#101828] placeholder-[#99A1AF] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[18px] outline-none " +
  "focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20";

const textAreaErrorCls =
  "min-h-[90px] w-full rounded-[6.75px] border border-red-500 bg-white p-[11.5px] " +
  "text-[#101828] placeholder-[#99A1AF] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[18px] outline-none " +
  "focus:border-red-500 focus:ring-2 focus:ring-red-100";

/* segmented yes/no (matches your pills with right radio dot) */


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
            data-testid="info-icon"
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
        <p className="mt-1 text-xs text-red-500">{error}</p>
      )}
    </div>
  );
});

const SegmentedYN = memo(function SegmentedYN({
  id,
  value,
  onChange,
}: {
  id?: string;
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
    <div id={id} className="grid grid-cols-2 gap-3">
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

  const setField = useCallback(
    (name: keyof RiskAssessmentForm, value: string) => {
      setForm((p) => (p[name] === value ? p : { ...p, [name]: value }));
      if (errors[name]) {
        setErrors(prev => ({ ...prev, [name]: undefined }));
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

  const formatPercentage = (value: string): string => {
    const digits = value.replace(/\D/g, '').slice(0, 3);
    const num = parseInt(digits);
    return num > 100 ? '100' : digits;
  };

  const onText = useCallback(
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name, value } = e.target;
      let formattedValue = value;

      if (name === 'startDate') {
        formattedValue = formatDate(value);
      } else if (name === 'subcontractPercent') {
        formattedValue = formatPercentage(value);
      }

      setField(name as keyof RiskAssessmentForm, formattedValue);
    },
    [setField]
  );

  const validateForm = useCallback((): boolean => {
    const newErrors: ValidationErrors = { /* Empty block */ };

    if (form.priorClaims === 'Yes' && !form.priorClaimDetails.trim()) {
      newErrors.priorClaimDetails = "Please provide details about prior claims";
    }

    if (!form.startDate.trim()) {
      newErrors.startDate = "Policy start date is required";
    } else if (!/^\d{2}\/\d{2}\/\d{4}$/.test(form.startDate)) {
      newErrors.startDate = "Date must be in DD/MM/YYYY format";
    }

    if (form.subcontractPercent && (!/^\d+$/.test(form.subcontractPercent) || parseInt(form.subcontractPercent) > 100)) {
      newErrors.subcontractPercent = "Enter a valid percentage (0-100)";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [form]);

  const submit = useCallback(() => {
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
              Risk Assessment
            </h1>
            <section className={cardCls}>
              {/* Any prior claims */}
              <FieldGroup id="priorClaims" label="Any Prior Claims?">
                <SegmentedYN
                  id="priorClaims"
                  value={form.priorClaims}
                  onChange={(v) => setField("priorClaims", v)}
                />
              </FieldGroup>

              {/* Details of prior claims */}
              <FieldGroup id="priorClaimDetails" label="Details of Prior Claims" error={errors.priorClaimDetails}>
                <textarea
                  id="priorClaimDetails"
                  name="priorClaimDetails"
                  value={form.priorClaimDetails}
                  onChange={onText}
                  className={errors.priorClaimDetails ? textAreaErrorCls : textAreaCls}
                  placeholder="Provide details about prior professional liability claims including nature of the claim, date, and resolution"
                />
              </FieldGroup>

              {/* Services subcontracted to others */}
              <FieldGroup id="subcontracted" label="Services Subcontracted to Others?">
                <SegmentedYN
                  id="subcontracted"
                  value={form.subcontracted}
                  onChange={(v) => setField("subcontracted", v)}
                />
              </FieldGroup>

              {/* Percentage subcontracted (Optional) */}
              <FieldGroup
                id="subcontractPercent"
                label="Percentage of Services Subcontracted"
                optional
                tooltip="Enter a whole number between 0 and 100"
                error={errors.subcontractPercent}
              >
                <input
                  id="subcontractPercent"
                  name="subcontractPercent"
                  value={form.subcontractPercent}
                  onChange={onText}
                  className={errors.subcontractPercent ? inputErrorCls : inputCls}
                  placeholder="Enter percentage (0 - 100)"
                  inputMode="numeric"
                />
              </FieldGroup>

              {/* Coverage for contractors (Optional) */}
              <FieldGroup
                id="coverageFor1099"
                label="Require Coverage for Independent Contractors?"
                optional
              >
                <SegmentedYN
                  id="coverageFor1099"
                  value={form.coverageFor1099 || "Yes"}
                  onChange={(v) => setField("coverageFor1099", v)}
                />
              </FieldGroup>

              {/* Contracts reviewed by legal (Optional) */}
              <FieldGroup id="legalReviewed" label="Client Contracts Reviewed by Legal?" optional>
                <SegmentedYN
                  id="legalReviewed"
                  value={form.legalReviewed || "Yes"}
                  onChange={(v) => setField("legalReviewed", v)}
                />
              </FieldGroup>

              {/* Professional licenses (Optional) */}
              <FieldGroup id="licenses" label="Professional Licenses Held" optional>
                <textarea
                  id="licenses"
                  name="licenses"
                  value={form.licenses}
                  onChange={onText}
                  className={textAreaCls}
                  placeholder="List any professional licenses, certifications, or credentials held by your practice"
                />
              </FieldGroup>

              {/* Desired policy start date */}
              <FieldGroup id="startDate" label="Desired Policy Start Date" error={errors.startDate}>
                <input
                  id="startDate"
                  name="startDate"
                  value={form.startDate}
                  onChange={onText}
                  className={errors.startDate ? inputErrorCls : inputCls}
                  placeholder="DD/MM/YYYY"
                  inputMode="numeric"
                />
              </FieldGroup>

              {/* Additional insured parties (Optional) */}
              <FieldGroup id="additionalInsured" label="Additional Insured Parties" optional>
                <textarea
                  id="additionalInsured"
                  name="additionalInsured"
                  value={form.additionalInsured}
                  onChange={onText}
                  className={textAreaCls}
                  placeholder="List any additional insured parties that should be named on the policy"
                />
              </FieldGroup>

              {/* Special coverage needs (Optional) */}
              <FieldGroup id="specialNeeds" label="Special Coverage Needs" optional>
                <textarea
                  id="specialNeeds"
                  name="specialNeeds"
                  value={form.specialNeeds}
                  onChange={onText}
                  className={textAreaCls}
                  placeholder="Describe any special coverage needs such as cyber liability, media liability, regulatory defense, etc."
                />
              </FieldGroup>

              {/* Actions */}
              <div className="w-full">
                <button
                  type="button"
                  onClick={submit}
                  className="flex h-[41px] w-full items-center justify-center gap-[1px] rounded-[6.75px] bg-[#3D5FD1] px-4 py-[10px] font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] leading-[19px] sm:leading-[21px] text-white transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-blue-100"
                >
                  Save &amp; Continue <ArrowRight className="h-4 w-4" />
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
          </div>
        </div>
      </div>
    </section>
  );
});

export default RiskAssessment;
