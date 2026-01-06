// RiskAssessment.tsx
import React, {
  memo,
  useCallback,
  useMemo,
  useState,
  type ChangeEvent,
} from "react";
import { ArrowRight, Info } from "lucide-react";

/* ─────────────────────────────────── tiny util ─────────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/* ─────────────────────────────────── validation types ─────────────────────────────────── */
type ValidationErrors = {
  [K in keyof RiskAssessmentForm]?: string;
};

/* ─────────────────────────────────── types ─────────────────────────────────── */
export type RiskAssessmentForm = {
  hadPriorPolicy: "Yes" | "No";
  priorCarrier: string;
  policyExpiry: string;

  pastClaims: "Yes" | "No";
  priorClaimDesc: string;

  oshaViolations3yr: "Yes" | "No";
  safetyProgram: "Yes" | "No";

  desiredEffectiveDate: string;
  notes: string;
};

type Props = {
  onBack?: () => void;
  onContinue?: (data: RiskAssessmentForm) => void;
};

/* ───────────────────────────── design tokens (aligned to your DS) ───────────────────────────── */
const pageWrap = "min-h-screen bg-[#F9FAFB]";

const titleCls =
  "text-center text-[#101828] font-['Segoe_UI_Symbol'] text-[24px] sm:text-[31.5px] leading-[28px] sm:leading-[35px]";
const subtitleCls =
  "mt-1 text-center text-[#009689] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px]";

const cardCls =
  "mx-auto w-full max-w-[588px] flex flex-col gap-3 rounded-[12.75px] bg-white " +
  "p-4 sm:p-[28px] sm:pt-[27px] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]";

const labelRow =
  "mb-1 flex items-center gap-1 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#364153]";
const optNote =
  "ml-1 text-[12px] text-[#99A1AF] font-['Segoe_UI_Symbol']";

const inputCls =
  "h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white " +
  "px-3 text-[#101828] placeholder:text-[#99A1AF] font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] " +
  "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

const textAreaCls =
  "min-h-[90px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white p-[11.5px] " +
  "text-[#101828] placeholder:text-[#99A1AF] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[18px] outline-none " +
  "focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

const errorText = "mt-1 text-[12px] leading-[16px] text-red-600 font-['Segoe_UI_Symbol']";

/* Helper Functions */
const getInputCls = (hasError: boolean) =>
  hasError
    ? inputCls.replace("border-[#E5E7EB]", "border-red-500").replace("focus:border-[#3D5FD1]", "focus:border-red-500").replace("focus:ring-blue-100", "focus:ring-red-100")
    : inputCls;

const getTextareaCls = (hasError: boolean) =>
  hasError
    ? textAreaCls.replace("border-[#E5E7EB]", "border-red-500").replace("focus:border-[#3D5FD1]", "focus:border-red-500").replace("focus:ring-blue-100", "focus:ring-red-100")
    : textAreaCls;

// Format date as DD/MM/YYYY
const formatDate = (value: string): string => {
  const cleaned = value.replace(/\D/g, '');
  if (cleaned.length <= 2) return cleaned;
  if (cleaned.length <= 4) return `${cleaned.slice(0, 2)}/${cleaned.slice(2)}`;
  return `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}/${cleaned.slice(4, 8)}`;
};

// Validate date format and range
const isValidDate = (dateStr: string): boolean => {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) return false;
  const [day, month, year] = dateStr.split('/').map(Number);
  const date = new Date(year, month - 1, day);
  return date.getDate() === day && date.getMonth() === month - 1 && date.getFullYear() === year;
};

/* ───────────────────────────── memo atoms ───────────────────────────── */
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
      <div className={labelRow}>
        <span>{label}</span>
        {optional && <span className={optNote}>(Optional)</span>}
        {tooltip && (
          <span className="ml-1 text-[#94A3B8]" title={tooltip} aria-label="Info">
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
  const Btn = ({ label, active }: { label: "Yes" | "No"; active: boolean }) => (
    <button
      type="button"
      onClick={() => onChange(label)}
      className={cx(
        "flex h-[33px] w-full items-center justify-between rounded-[6.75px] border px-3",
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
          active ? "border-[#3D5FD1] text-[#3D5FD1]" : "border-[#CFD5E1] text-transparent"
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

/* ───────────────────────────── component ───────────────────────────── */
const RiskAssessment = memo(function RiskAssessment({ onBack, onContinue }: Props) {
  const [form, setForm] = useState<RiskAssessmentForm>({
    hadPriorPolicy: "Yes",
    priorCarrier: "",
    policyExpiry: "",

    pastClaims: "Yes",
    priorClaimDesc: "",

    oshaViolations3yr: "Yes",
    safetyProgram: "Yes",

    desiredEffectiveDate: "",
    notes: "",
  });
  const [errors, setErrors] = useState<ValidationErrors>({ /* Empty block */ });
  const [touched, setTouched] = useState<{ [K in keyof RiskAssessmentForm]?: boolean }>({ /* Empty block */ });

  const validateForm = useCallback((): boolean => {
    const newErrors: ValidationErrors = { /* Empty block */ };

    // Validate desired effective date
    if (!form.desiredEffectiveDate.trim()) {
      newErrors.desiredEffectiveDate = "Desired effective date is required";
    } else if (!isValidDate(form.desiredEffectiveDate)) {
      newErrors.desiredEffectiveDate = "Please enter a valid date (DD/MM/YYYY)";
    } else {
      const [day, month, year] = form.desiredEffectiveDate.split('/').map(Number);
      const inputDate = new Date(year, month - 1, day);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (inputDate < today) {
        newErrors.desiredEffectiveDate = "Effective date cannot be in the past";
      }
    }

    // Validate policy expiry date if provided
    if (form.policyExpiry.trim() && !isValidDate(form.policyExpiry)) {
      newErrors.policyExpiry = "Please enter a valid date (DD/MM/YYYY)";
    }

    // Validate prior carrier if policy exists
    if (form.hadPriorPolicy === "Yes" && !form.priorCarrier.trim()) {
      newErrors.priorCarrier = "Prior carrier is required when you had a prior policy";
    }

    // Validate prior claims description
    if (form.pastClaims === "Yes") {
      if (!form.priorClaimDesc.trim()) {
        newErrors.priorClaimDesc = "Description of prior claims is required when claims exist";
      } else if (form.priorClaimDesc.trim().length < 20) {
        newErrors.priorClaimDesc = "Please provide a more detailed description (at least 20 characters)";
      }
    }

    // Validate notes length if provided
    if (form.notes.trim() && form.notes.trim().length > 1000) {
      newErrors.notes = "Notes must be less than 1000 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [form]);

  const setField = useCallback(
    (name: keyof RiskAssessmentForm, value: string) => {
      setForm((p) => (p[name] === value ? p : { ...p, [name]: value }));
      // Clear error when user interacts with field
      if (touched[name] && errors[name]) {
        setErrors((prev) => ({ ...prev, [name]: undefined }));
      }
    },
    [touched, errors]
  );

  const onText = useCallback(
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const name = e.target.name as keyof RiskAssessmentForm;
      let value = e.target.value;
      
      // Format date fields
      if (name === "desiredEffectiveDate" || name === "policyExpiry") {
        value = formatDate(value);
      }
      
      setField(name, value);
      setTouched((prev) => ({ ...prev, [name]: true }));
    },
    [setField]
  );

  const handleBlur = useCallback(
    (fieldName: keyof RiskAssessmentForm) => {
      setTouched((prev) => ({ ...prev, [fieldName]: true }));
    },
    []
  );

  const canContinue = useMemo(() => validateForm(), [validateForm]);

  const submit = useCallback(() => {
    // Mark all fields as touched
    const allTouched: { [K in keyof RiskAssessmentForm]?: boolean } = {
      hadPriorPolicy: true,
      priorCarrier: true,
      policyExpiry: true,
      pastClaims: true,
      priorClaimDesc: true,
      oshaViolations3yr: true,
      safetyProgram: true,
      desiredEffectiveDate: true,
      notes: true,
    };
    setTouched(allTouched);

    if (validateForm()) {
      onContinue?.(form);
    }
  }, [form, onContinue, validateForm]);

  return (
    <div className={pageWrap}>
      {/* Title */}
      <div className="mx-auto max-w-[1080px] px-4 sm:px-6 lg:px-8">
        <h1 className={titleCls}>Coverage &amp; Risk Assessment</h1>
        <p className={subtitleCls}>Coverage history, claims, and safety programs</p>
      </div>

      {/* Card */}
      <main className="mx-auto w-full max-w-[1080px] px-4 sm:px-6 lg:px-8 pb-10 pt-3">
        <section className={cardCls}>
          {/* Prior policy (optional) */}
          <FieldGroup label="Prior Workers' Compensation Policy?" optional>
            <SegmentedYN
              value={form.hadPriorPolicy}
              onChange={(v) => {
                setField("hadPriorPolicy", v);
                if (v === "No") {
                  setField("priorCarrier", "");
                  setField("policyExpiry", "");
                  setErrors((prev) => ({ ...prev, priorCarrier: undefined, policyExpiry: undefined }));
                }
              }}
            />
          </FieldGroup>

          {/* Prior carrier & current expiry (both optional) */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <FieldGroup label="Prior Insurance Carrier" optional error={errors.priorCarrier}>
              <input
                name="priorCarrier"
                value={form.priorCarrier}
                onChange={onText}
                onBlur={() => handleBlur('priorCarrier')}
                className={getInputCls(!!errors.priorCarrier)}
                placeholder="Enter previous carrier name"
                disabled={form.hadPriorPolicy === "No"}
              />
            </FieldGroup>

            <FieldGroup label="Current Policy Expiration Date" optional error={errors.policyExpiry}>
              <input
                name="policyExpiry"
                value={form.policyExpiry}
                onChange={onText}
                onBlur={() => handleBlur('policyExpiry')}
                className={getInputCls(!!errors.policyExpiry)}
                placeholder="DD/MM/YYYY"
                inputMode="numeric"
                maxLength={10}
              />
            </FieldGroup>
          </div>

          {/* Past claims */}
          <FieldGroup label="Any Past Workers' Compensation Claims?">
            <SegmentedYN
              value={form.pastClaims}
              onChange={(v) => {
                setField("pastClaims", v);
                if (v === "No") {
                  setField("priorClaimDesc", "");
                  setErrors((prev) => ({ ...prev, priorClaimDesc: undefined }));
                }
              }}
            />
          </FieldGroup>

          {/* Description of prior claims */}
          <FieldGroup
            label="Description of Prior Claims"
            tooltip="Describe the workers' compensation claims including dates, nature of injuries, amounts paid, and outcomes"
            error={errors.priorClaimDesc}
          >
            <textarea
              name="priorClaimDesc"
              value={form.priorClaimDesc}
              onChange={onText}
              onBlur={() => handleBlur('priorClaimDesc')}
              className={getTextareaCls(!!errors.priorClaimDesc)}
              placeholder="Describe the workers' compensation claims including dates, nature of injuries, amounts paid, and outcomes"
              disabled={form.pastClaims === "No"}
              maxLength={1000}
              rows={4}
            />
            {form.pastClaims === "Yes" && (
              <div className="mt-1 text-right text-[11px] text-[#9AA4B2]">
                {form.priorClaimDesc.length}/1000 characters
              </div>
            )}
          </FieldGroup>

          {/* OSHA violations (optional) */}
          <FieldGroup label="OSHA Violations in Past 3 Years?" optional>
            <SegmentedYN
              value={form.oshaViolations3yr}
              onChange={(v) => setField("oshaViolations3yr", v)}
            />
          </FieldGroup>

          {/* Safety program (optional) */}
          <FieldGroup label="Safety Program in Place?" optional>
            <SegmentedYN
              value={form.safetyProgram}
              onChange={(v) => setField("safetyProgram", v)}
            />
          </FieldGroup>

          {/* Desired effective date */}
          <FieldGroup label="Desired Effective Date" error={errors.desiredEffectiveDate}>
            <input
              name="desiredEffectiveDate"
              value={form.desiredEffectiveDate}
              onChange={onText}
              onBlur={() => handleBlur('desiredEffectiveDate')}
              className={getInputCls(!!errors.desiredEffectiveDate)}
              placeholder="DD/MM/YYYY"
              inputMode="numeric"
              maxLength={10}
            />
          </FieldGroup>

          {/* Notes / coverage requests (optional) */}
          <FieldGroup
            label="Additional Notes or Coverage Requests"
            optional
            tooltip="Any special coverage requests, owner/officer inclusion, out-of-state employee coverage, or other notes"
            error={errors.notes}
          >
            <textarea
              name="notes"
              value={form.notes}
              onChange={onText}
              onBlur={() => handleBlur('notes')}
              className={getTextareaCls(!!errors.notes)}
              placeholder="Any special coverage requests, owner/officer inclusion, out-of-state employee coverage, or other notes"
              maxLength={1000}
              rows={3}
            />
            <div className="mt-1 text-right text-[11px] text-[#9AA4B2]">
              {form.notes.length}/1000 characters
            </div>
          </FieldGroup>

          {/* Actions */}
          <div className="w-full">
            <button
              type="button"
              onClick={submit}
              disabled={!canContinue}
              className="flex h-[41px] w-full items-center justify-center gap-[1px] rounded-[6.75px] bg-[#3D5FD1] px-4 py-[10px] font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] leading-[19px] sm:leading-[21px] text-white transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-blue-100 disabled:opacity-60"
            >
              Save &amp; Continue <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => onBack?.()}
              className="mt-2 mx-auto inline-flex w-full items-center justify-center text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#3D5FD1] underline-offset-2 hover:underline focus:outline-none"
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
        </section>
      </main>
    </div>
  );
});

export default RiskAssessment;
