// UmbrellaClaimsHistory.tsx
import React, {
  memo,
  useCallback,
  useMemo,
  useState,
  type ChangeEvent,
} from "react";
import { ArrowRight, Info } from "lucide-react";

/* ────────────────────────────── tiny util ────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/* ────────────────────────────── types ────────────────────────────── */
type ValidationErrors = {
  [K in keyof ClaimsHistoryForm]?: string;
};

export type ClaimsHistoryForm = {
  priorUmbrella: "Yes" | "No";
  hadClaims5y: "Yes" | "No";
  pastClaimsDesc: string;
  lawsuitsPending: "Yes" | "No";
};

type Props = {
  onBack?: () => void;
  onContinue?: (data: ClaimsHistoryForm) => void;
};

/* ────────────────────────────── tokens (consistent with prior screens) ────────────────────────────── */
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


const textAreaCls =
  "min-h-[90px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white p-[11.5px] " +
  "text-[#101828] placeholder:text-[#99A1AF] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[18px] outline-none " +
  "focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

const errorText =
  "mt-1 text-[12px] leading-[16px] text-red-600 font-['Segoe_UI_Symbol']";

/* ────────────────────────────── helper functions ────────────────────────────── */
const getTextAreaCls = (hasError: boolean) =>
  cx(
    textAreaCls,
    hasError && "border-red-500 focus:border-red-500 focus:ring-red-100"
  );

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
    <div>
      <div className={labelRow}>
        <span>{label}</span>
        {optional && <span className={optNote}>(Optional)</span>}
        {tooltip && (
          <span className="ml-1 text-[#94A3B8]" title={tooltip} aria-label="Info">
            <Info className="h-[14px] w-[14px]" />
          </span>
        )}
      </div>
      {children}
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

/* ────────────────────────────── page component ────────────────────────────── */
const UmbrellaClaimsHistory = memo(function UmbrellaClaimsHistory({
  onBack,
  onContinue,
}: Props) {
  const [form, setForm] = useState<ClaimsHistoryForm>({
    priorUmbrella: "Yes",
    hadClaims5y: "Yes",
    pastClaimsDesc: "",
    lawsuitsPending: "Yes",
  });

  const [errors, setErrors] = useState<ValidationErrors>({ /* Empty block */ });
  const [touched, setTouched] = useState<{ [K in keyof ClaimsHistoryForm]?: boolean }>({ /* Empty block */ });

  const setField = useCallback(
    (name: keyof ClaimsHistoryForm, value: string) => {
      setForm((p) => (p[name] === value ? p : { ...p, [name]: value }));
      if (touched[name] && errors[name]) {
        setErrors((prev) => ({ ...prev, [name]: undefined }));
      }
    },
    [touched, errors]
  );

  const onText = useCallback(
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setField(e.target.name as keyof ClaimsHistoryForm, e.target.value),
    [setField]
  );

  const validateForm = useCallback((): boolean => {
    const newErrors: ValidationErrors = { /* Empty block */ };

    // Conditional validation
    if (form.hadClaims5y === "Yes" && !form.pastClaimsDesc.trim()) {
      newErrors.pastClaimsDesc = "Please provide details about past claims";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [form]);

  const handleContinue = useCallback(() => {
    const allFields: (keyof ClaimsHistoryForm)[] = [
      "priorUmbrella",
      "hadClaims5y",
      "pastClaimsDesc",
      "lawsuitsPending",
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
        <h1 className={titleCls}>Claims &amp; Legal History</h1>
        <p className={subtitleCls}>Prior coverage and claims history</p>
      </div>

      {/* Card */}
      <main className="mx-auto w-full max-w-[1080px] px-4 sm:px-6 lg:px-8 pb-10 pt-3">
        <section className={cardCls}>
          <div className="flex flex-col gap-3">
            {/* Prior umbrella (optional) */}
            <FieldGroup label="Prior Umbrella Coverage?" optional>
              <SegmentedYN
                value={form.priorUmbrella}
                onChange={(v) => setField("priorUmbrella", v)}
              />
            </FieldGroup>

            {/* Claims in last 5 years */}
            <FieldGroup label="Any Liability Claims in Last 5 Years?">
              <SegmentedYN
                value={form.hadClaims5y}
                onChange={(v) => setField("hadClaims5y", v)}
              />
            </FieldGroup>

            {/* Description of past claims (optional) */}
            <FieldGroup
              label="Description of Past Claims"
              optional
              tooltip="Describe past liability claims (date, type, amount, resolution, etc.)"
              error={errors.pastClaimsDesc}
            >
              <textarea
                name="pastClaimsDesc"
                value={form.pastClaimsDesc}
                onChange={onText}
                className={getTextAreaCls(!!errors.pastClaimsDesc)}
                placeholder="Describe past liability claims (date, type, amount, resolution, etc.)"
              />
            </FieldGroup>

            {/* Lawsuits or legal actions pending */}
            <FieldGroup label="Any Lawsuits or Legal Actions Pending?">
              <SegmentedYN
                value={form.lawsuitsPending}
                onChange={(v) => setField("lawsuitsPending", v)}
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

export default UmbrellaClaimsHistory;
