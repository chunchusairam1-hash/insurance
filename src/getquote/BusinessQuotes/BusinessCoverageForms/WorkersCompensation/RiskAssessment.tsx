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
  "text-center text-[#101828] font-['Segoe_UI_Symbol'] text-[31.5px] leading-[35px]";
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

/* ───────────────────────────── memo atoms ───────────────────────────── */
const FieldGroup = memo(function FieldGroup({
  label,
  optional,
  tooltip,
  children,
}: {
  label: string;
  optional?: boolean;
  tooltip?: string;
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

  const setField = useCallback(
    (name: keyof RiskAssessmentForm, value: string) =>
      setForm((p) => (p[name] === value ? p : { ...p, [name]: value })),
    []
  );

  const onText = useCallback(
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setField(e.target.name as keyof RiskAssessmentForm, e.target.value),
    [setField]
  );

  const canContinue = useMemo(() => true, []);

  const submit = useCallback(() => onContinue?.(form), [form, onContinue]);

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
              onChange={(v) => setField("hadPriorPolicy", v)}
            />
          </FieldGroup>

          {/* Prior carrier & current expiry (both optional) */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FieldGroup label="Prior Insurance Carrier" optional>
              <input
                name="priorCarrier"
                value={form.priorCarrier}
                onChange={onText}
                className={inputCls}
                placeholder="Enter previous carrier name"
              />
            </FieldGroup>

            <FieldGroup label="Current Policy Expiration Date" optional>
              <input
                name="policyExpiry"
                value={form.policyExpiry}
                onChange={onText}
                className={inputCls}
                placeholder="DD/MM/YYYY"
                inputMode="numeric"
              />
            </FieldGroup>
          </div>

          {/* Past claims */}
          <FieldGroup label="Any Past Workers' Compensation Claims?">
            <SegmentedYN
              value={form.pastClaims}
              onChange={(v) => setField("pastClaims", v)}
            />
          </FieldGroup>

          {/* Description of prior claims */}
          <FieldGroup
            label="Description of Prior Claims"
            tooltip="Describe the workers' compensation claims including dates, nature of injuries, amounts paid, and outcomes"
          >
            <textarea
              name="priorClaimDesc"
              value={form.priorClaimDesc}
              onChange={onText}
              className={textAreaCls}
              placeholder="Describe the workers' compensation claims including dates, nature of injuries, amounts paid, and outcomes"
            />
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
          <FieldGroup label="Desired Effective Date">
            <input
              name="desiredEffectiveDate"
              value={form.desiredEffectiveDate}
              onChange={onText}
              className={inputCls}
              placeholder="DD/MM/YYYY"
              inputMode="numeric"
            />
          </FieldGroup>

          {/* Notes / coverage requests (optional) */}
          <FieldGroup
            label="Additional Notes or Coverage Requests"
            optional
            tooltip="Any special coverage requests, owner/officer inclusion, out-of-state employee coverage, or other notes"
          >
            <textarea
              name="notes"
              value={form.notes}
              onChange={onText}
              className={textAreaCls}
              placeholder="Any special coverage requests, owner/officer inclusion, out-of-state employee coverage, or other notes"
            />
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
