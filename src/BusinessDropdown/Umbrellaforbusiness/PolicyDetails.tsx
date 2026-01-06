// PolicyDetails.tsx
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

/* ────────────────────────────── types ────────────────────────────── */
type ValidationErrors = {
  [K in keyof PolicyDetailsForm]?: string;
};

export type PolicyDetailsForm = {
  startDate: string;
  brokerName: string;
  additionalInsured: string;
  specialNotes: string;
};

type Props = {
  onBack?: () => void;
  onContinue?: (data: PolicyDetailsForm) => void;
};

/* ────────────────────────────── tokens (kept consistent across app) ────────────────────────────── */
const pageWrap = "min-h-screen bg-[#F9FAFB]";
const titleCls =
  "text-center text-[#101828] font-['Segoe_UI_Symbol'] text-[31.5px] sm:text-[28px] md:text-[31.5px] leading-[35px]";
const subtitleCls =
  "mt-1 text-center text-[#009689] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px]";
const cardCls =
  "mx-auto w-full max-w-[588px] rounded-[12.75px] bg-white p-4 sm:p-[26px] " +
  "shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]";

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

const errorText =
  "mt-1 text-[12px] leading-[16px] text-red-600 font-['Segoe_UI_Symbol']";

/* ────────────────────────────── helper functions ────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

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

/* ────────────────────────────── memo atoms ────────────────────────────── */
const FieldGroup = memo(function FieldGroup({
  label,
  optional,
  hint,
  children,
  error,
}: {
  label: string;
  optional?: boolean;
  hint?: string;
  children: React.ReactNode;
  error?: string;
}) {
  return (
    <div>
      <div className={labelRow}>
        <span>{label}</span>
        {optional && <span className={optNote}>(Optional)</span>}
        {hint && (
          <span className="ml-1 text-[#94A3B8]" title={hint} aria-label="Info">
            <Info className="h-[14px] w-[14px]" />
          </span>
        )}
      </div>
      {children}
      {error && <div className={errorText}>{error}</div>}
    </div>
  );
});

/* ────────────────────────────── component ────────────────────────────── */
const PolicyDetails = memo(function PolicyDetails({ onBack, onContinue }: Props) {
  const [form, setForm] = useState<PolicyDetailsForm>({
    startDate: "",
    brokerName: "",
    additionalInsured: "",
    specialNotes: "",
  });

  const [errors, setErrors] = useState<ValidationErrors>({ /* Empty block */ });
  const [touched, setTouched] = useState<{ [K in keyof PolicyDetailsForm]?: boolean }>({ /* Empty block */ });

  const setField = useCallback(
    (name: keyof PolicyDetailsForm, value: string) => {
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
      const formattedValue = name === "startDate" ? formatDate(value) : value;
      setField(name as keyof PolicyDetailsForm, formattedValue);
    },
    [setField]
  );

  const validateForm = useCallback((): boolean => {
    const newErrors: ValidationErrors = { /* Empty block */ };

    // Required fields
    if (!form.startDate.trim()) {
      newErrors.startDate = "Policy start date is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [form]);

  const handleContinue = useCallback(() => {
    const allFields: (keyof PolicyDetailsForm)[] = [
      "startDate",
      "brokerName",
      "additionalInsured",
      "specialNotes",
    ];
    setTouched(
      allFields.reduce((acc, field) => ({ ...acc, [field]: true }), { /* Empty block */ })
    );

    if (validateForm()) {
      onContinue?.(form);
    }
  }, [validateForm, onContinue, form]);

  const canContinue = useMemo(() => true, []);

  return (
    <div className={pageWrap}>
      {/* Title */}
      <div className="mx-auto max-w-[1080px] px-4 sm:px-6 lg:px-8">
        <h1 className={titleCls}>Policy Details</h1>
        <p className={subtitleCls}>Policy specifics and special requirements</p>
      </div>

      {/* Card */}
      <main className="mx-auto w-full max-w-[1080px] px-4 sm:px-6 lg:px-8 pb-10 pt-3">
        <section className={cardCls}>
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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

              <FieldGroup label="Broker/Agent Name" optional error={errors.brokerName}>
                <input
                  name="brokerName"
                  value={form.brokerName}
                  onChange={onText}
                  className={getInputCls(!!errors.brokerName)}
                  placeholder="Enter broker/agent name"
                />
              </FieldGroup>
            </div>

            <FieldGroup
              label="Additional Insured Parties"
              optional
              hint="List any additional insured parties (landlords, clients, etc.)"
              error={errors.additionalInsured}
            >
              <textarea
                name="additionalInsured"
                value={form.additionalInsured}
                onChange={onText}
                className={getTextAreaCls(!!errors.additionalInsured)}
                placeholder="List any additional insured parties (landlords, clients, etc.) or enter 'None'"
              />
            </FieldGroup>

            <FieldGroup
              label="Special Coverage Needs or Notes"
              optional
              hint="Any special coverage needs, requirements, or additional notes"
              error={errors.specialNotes}
            >
              <textarea
                name="specialNotes"
                value={form.specialNotes}
                onChange={onText}
                className={getTextAreaCls(!!errors.specialNotes)}
                placeholder="Any special coverage needs, requirements, or additional notes"
              />
            </FieldGroup>
          </div>

          {/* Actions */}
          <button
            type="button"
            onClick={handleContinue}
            disabled={!canContinue}
            className="mt-6 flex h-[41px] w-full items-center justify-center gap-[1px] rounded-[6.75px] bg-[#3D5FD1] px-4 py-[10px] font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] leading-[19px] sm:leading-[21px] text-white transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-blue-100 disabled:opacity-60"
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
        </section>
      </main>
    </div>
  );
});

export default PolicyDetails;
