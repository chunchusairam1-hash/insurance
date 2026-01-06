import { ArrowRight } from "lucide-react";
import React, {
  memo,
  useState,
  useMemo,
  useCallback,
  type ChangeEvent,
} from "react";

/* ────────────────────────────── util ────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/* ────────────────────────────── types ────────────────────────────── */
type CoverageForm = {
  claimsHistory: string;
  startDate: string;
  selectedCoverage: string[];
  deductible: string;
  certificateNeeded: "Yes" | "No" | "";
  additionalParties: string;
  specialRequirements: string;
  ownVessel: "Yes" | "No" | "";
};

type Props = {
  onBack?: () => void;
  onContinue?: (data: CoverageForm) => void;
};

/* ────────────────────────────── tailwind tokens ────────────────────────────── */
const pageWrap = "min-h-screen bg-[#F9FAFB] px-4 sm:px-6 lg:px-8";

const titleCls =
  "text-center font-['Segoe_UI_Symbol'] text-[31.5px] leading-[35px] font-[400] text-[#101828]";
const subtitleCls =
  "mt-1 text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-[400] text-[#009689]";

const cardCls =
  "mx-auto mt-4 w-full max-w-[588px] flex flex-col items-start gap-[20px] " +
  "rounded-[12.75px] bg-white p-6 sm:p-7 lg:p-[28px] " +
  "shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]";

const labelCls =
  "font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] font-[400] text-[#364153] flex items-center";
const optionalCls =
  "ml-1 text-[12.3px] leading-[17.5px] font-[400] text-[#99A1AF] italic";

const textareaCls =
  "w-full h-[70px] resize-none rounded-[6.75px] border border-[#E5E7EB] bg-white " +
  "px-[12px] py-[10px] text-[#717182] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] " +
  "outline-none placeholder:text-[#99A1AF] focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20";

const inputCls =
  "h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white " +
  "px-[11.5px] text-[#101828] placeholder-[#99A1AF] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] " +
  "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20";

const selectBox =
  "flex h-[33px] w-full items-center justify-between rounded-[6.75px] border border-[#E5E7EB] bg-white " +
  "px-[11.5px] text-[#717182] text-[12.3px] leading-[17.5px] font-['Segoe_UI_Symbol'] font-[400] " +
  "opacity-50 cursor-pointer appearance-none outline-none";

const gridBoxCls = "grid grid-cols-2 sm:grid-cols-3 gap-[10px] mt-2 w-full";

const chipBtnBase =
  "flex h-[33px] w-full items-center justify-start rounded-[6.75px] border px-[12px] " +
  "bg-[#F9FAFB] font-['Segoe_UI_Symbol'] text-[11px] leading-[17.5px] transition-colors";
const chipOn =
  "border-[#96A3F1] bg-[#F5F7FF] text-[#3D5FD1] shadow-[0_2px_6px_rgba(61,95,209,0.20)]";
const chipOff =
  "border-[#F3F3F5] text-[#717182] hover:border-[#3D5FD1] bg-[#F9FAFB]";

const radioPillBase =
  "flex h-[33px] w-full items-center justify-between rounded-[6.75px] border px-[14px] " +
  "bg-white text-[#717182] font-['Segoe_UI_Symbol'] text-[13px] leading-[17.5px] transition-colors";
const radioPillOn =
  "border-[#3D5FD1] text-[#3D5FD1] shadow-[0_2px_6px_rgba(61,95,209,0.20)]";
const radioPillOff = "border-[#E5E7EB] text-[#364153] hover:border-[#3D5FD1]";

/* ────────────────────────────── small components ────────────────────────────── */
const FieldGroup = memo(function FieldGroup({
  label,
  optional,
  tooltip,
  children,
}: {
  label: string;
  optional?: boolean;
  tooltip?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="w-full">
      <label className={labelCls}>
        {label}
        {optional && <span className={optionalCls}>(Optional)</span>}
        {tooltip && (
          <span
            title="Additional information"
            className="ml-[4px] text-[#94A3B8] text-[13px] cursor-help"
          >
            ⓘ
          </span>
        )}
      </label>
      <div className="mt-[10px]">{children}</div>
    </div>
  );
});

const ChipCheckbox = memo(function ChipCheckbox({
  label,
  checked,
  onToggle,
}: {
  label: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={cx(chipBtnBase, checked ? chipOn : chipOff)}
      aria-pressed={checked}
    >
      <span
        className={cx(
          "inline-flex items-center justify-center w-[16px] h-[16px] rounded-[2px] border",
          checked ? "border-[#3D5FD1] bg-[#3D5FD1]" : "border-gray-300 bg-white"
        )}
      >
        <svg
          viewBox="0 0 16 16"
          className={cx("w-[10px] h-[10px]", checked ? "opacity-100" : "opacity-0")}
          fill="none"
        >
          <path
            d="M3.5 8.5l2.5 2.5 6-6"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="ml-2 whitespace-nowrap">{label}</span>
    </button>
  );
});

const CheckboxGrid = memo(function CheckboxGrid({
  options,
  selected,
  onToggle,
}: {
  options: string[];
  selected: string[];
  onToggle: (option: string) => void;
}) {
  return (
    <div className={gridBoxCls}>
      {options.map((opt) => (
        <ChipCheckbox
          key={opt}
          label={opt}
          checked={selected.includes(opt)}
          onToggle={() => onToggle(opt)}
        />
      ))}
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
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onChange}
        className="sr-only"
      />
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

/* ────────────────────────────── main component ────────────────────────────── */
const CoverageClaims = memo(function CoverageClaims({
  onBack,
  onContinue,
}: Props) {
  const [form, setForm] = useState<CoverageForm>({
    claimsHistory: "",
    startDate: "",
    selectedCoverage: [],
    deductible: "",
    certificateNeeded: "",
    additionalParties: "",
    specialRequirements: "",
    ownVessel: "",
  });

  const handleChange = useCallback(
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const { name, value } = e.target;
      setForm((prev) => ({ ...prev, [name]: value }));
    },
    []
  );

  const toggleCoverage = useCallback((option: string) => {
    setForm((prev) => {
      const exists = prev.selectedCoverage.includes(option);
      return {
        ...prev,
        selectedCoverage: exists
          ? prev.selectedCoverage.filter((o) => o !== option)
          : [...prev.selectedCoverage, option],
      };
    });
  }, []);

  const coverageOptions = useMemo(
    () => [
      "Cargo Insurance",
      "Hull Insurance",
      "Marine General Liability",
      "Freight Forwarder Liability",
      "Terminal Operator Liability",
      "Warehouse Legal Liability",
      "Charterers Legal Liability",
      "Protection & Indemnity",
      "Marine Pollution Liability",
      "War Risks",
      "Piracy Coverage",
      "Delay in Transit",
      "Refrigeration Breakdown",
      "Other",
    ],
    []
  );

  const handleSubmit = useCallback(() => {
    onContinue?.(form);
  }, [form, onContinue]);

  return (
    <div className={pageWrap}>
      <h1 className={titleCls}>Coverage &amp; Claims</h1>
      <p className={subtitleCls}>Coverage requirements and claims history</p>

      <section className={cardCls}>
        {/* Past Claims History */}
        <FieldGroup label="Past Claims History (5 years)" optional tooltip>
          <textarea
            name="claimsHistory"
            value={form.claimsHistory}
            onChange={handleChange}
            placeholder="Describe any marine insurance claims, losses, or damages in the past 5 years. Include dates, nature of loss, and amounts if applicable."
            className={textareaCls}
          />
        </FieldGroup>

        {/* Desired Policy Start Date */}
        <FieldGroup label="Desired Policy Start Date" tooltip>
          <input
            type="text"
            name="startDate"
            value={form.startDate}
            onChange={handleChange}
            placeholder="DD/MM/YYYY"
            className={inputCls}
          />
        </FieldGroup>

        {/* Desired Coverage Types */}
        <FieldGroup label="Desired Coverage Types" optional>
          <CheckboxGrid
            options={coverageOptions}
            selected={form.selectedCoverage}
            onToggle={toggleCoverage}
          />
        </FieldGroup>

        {/* Deductible Preference & Certificate */}
        <div className="grid w-full grid-cols-1 sm:grid-cols-2 gap-6">
          <FieldGroup label="Deductible Preference">
            <div className="relative w-full">
              <select
                name="deductible"
                value={form.deductible}
                onChange={handleChange}
                className={selectBox}
              >
                <option value="">Select deductible amount</option>
                <option value="$1,000">$1,000</option>
                <option value="$5,000">$5,000</option>
                <option value="$10,000">$10,000</option>
              </select>

              {/* Custom dropdown arrow */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="15"
                viewBox="0 0 14 15"
                fill="none"
                className="pointer-events-none absolute right-[11.5px] top-1/2 -translate-y-1/2 opacity-50"
              >
                <path
                  d="M3.5 5.75L7 9.25L10.5 5.75"
                  stroke="#717182"
                  strokeWidth="1.16667"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </FieldGroup>

          <FieldGroup label="Certificate of Insurance Needed?">
            <div className="mt-[10px] grid grid-cols-2 gap-4">
              <RadioPill
                label="Yes"
                name="certificateNeeded"
                checked={form.certificateNeeded === "Yes"}
                onChange={() =>
                  setForm((p) => ({ ...p, certificateNeeded: "Yes" }))
                }
              />
              <RadioPill
                label="No"
                name="certificateNeeded"
                checked={form.certificateNeeded === "No"}
                onChange={() =>
                  setForm((p) => ({ ...p, certificateNeeded: "No" }))
                }
              />
            </div>
          </FieldGroup>
        </div>

        {/* Vessel Ownership */}
        <FieldGroup label="Do you own or operate vessels?">
          <div className="mt-[10px] grid grid-cols-2 gap-4">
            <RadioPill
              label="Yes"
              name="ownVessel"
              checked={form.ownVessel === "Yes"}
              onChange={() => setForm((p) => ({ ...p, ownVessel: "Yes" }))}
            />
            <RadioPill
              label="No"
              name="ownVessel"
              checked={form.ownVessel === "No"}
              onChange={() => setForm((p) => ({ ...p, ownVessel: "No" }))}
            />
          </div>
        </FieldGroup>

        {/* Additional Insured Parties */}
        <FieldGroup label="Additional Insured Parties" optional tooltip>
          <textarea
            name="additionalParties"
            value={form.additionalParties}
            onChange={handleChange}
            placeholder="List any additional insured parties, partners, or stakeholders to be included on the policy"
            className={textareaCls}
          />
        </FieldGroup>

        {/* Special Coverage Requirements */}
        <FieldGroup label="Special Coverage Requirements" optional tooltip>
          <textarea
            name="specialRequirements"
            value={form.specialRequirements}
            onChange={handleChange}
            placeholder="Specify any special coverage requirements such as reefer breakdown, war risks, piracy coverage, delay in transit, etc."
            className={textareaCls}
          />
        </FieldGroup>

        {/* Buttons */}
        <div className="w-full mt-6 pt-4 border-t border-[#E5E7EB]">
          <button
            type="button"
            onClick={handleSubmit}
            className="flex h-[41px] w-full items-center justify-center gap-[6px] rounded-[6.75px] bg-[#3D5FD1] px-6 py-[12px] font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] leading-[19px] sm:leading-[21px] font-[400] text-white transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-blue-100"
          >
            Save & Continue <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => onBack?.()}
            className="mt-3 mx-auto inline-flex w-full items-center justify-center gap-2 text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal text-[#3D5FD1] underline-offset-2 hover:underline focus:outline-none"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 18"
              className="h-[18px] w-[20px]"
              aria-hidden="true"
            >
              <path
                d="M8.97699 9.00053L12.6187 5.55053L12.0582 5.01953L7.85599 9.00053L12.0582 12.9815L12.6187 12.4505L8.97699 9.00053Z"
                fill="currentColor"
              />
            </svg>
            Back
          </button>
        </div>
      </section>
    </div>
  );
});

export default CoverageClaims;
