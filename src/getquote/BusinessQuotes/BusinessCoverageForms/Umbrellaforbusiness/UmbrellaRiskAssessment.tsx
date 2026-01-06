// UmbrellaRiskAssessment.tsx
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
export type UmbrellaRiskForm = {
    existingPolicies: string;
    totalLimits: string;
    desiredLimit: string;

    highRiskOps: "Yes" | "No";
    highRiskDetails: string;

    locations: string;
    vehiclesOwned: string;

    thirdPartyContracts: "Yes" | "No";
};

type Props = {
    onBack?: () => void;
    onContinue?: (data: UmbrellaRiskForm) => void;
};

/* ────────────────────────────── design tokens (kept consistent) ────────────────────────────── */
const pageWrap = "min-h-screen bg-[#F9FAFB]";

const titleCls =
    "text-center text-[#101828] font-['Segoe_UI_Symbol'] text-[31.5px] leading-[35px]";
const subtitleCls =
    "mt-1 text-center text-[#009689] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px]";

const cardCls =
    "mx-auto w-full max-w-[588px]  rounded-[12.75px] bg-white p-4 sm:p-[26px] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]";

const labelRow =
    "mb-1 flex items-center gap-1 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#364153]";
const optNote =
    "ml-1 text-[12px] text-[#99A1AF] font-['Segoe_UI_Symbol']";

const inputCls =
    "h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white " +
    "px-3 text-[#101828] placeholder:text-[#99A1AF] font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] " +
    "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

const selectCls =
    "h-[33px] w-full appearance-none rounded-[6.75px] border border-[#E5E7EB] bg-white " +
    "px-[11.5px] pr-[36px] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#717182] " +
    "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

const textAreaCls =
    "min-h-[90px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white p-[11.5px] " +
    "text-[#101828] placeholder:text-[#99A1AF] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[18px] outline-none " +
    "focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

/* ────────────────────────────── memo atoms ────────────────────────────── */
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

const CurrencyInput = memo(function CurrencyInput({
    name,
    value,
    onChange,
    placeholder,
}: {
    name: string;
    value: string;
    onChange: (e: ChangeEvent<HTMLInputElement>) => void;
    placeholder?: string;
}) {
    return (
        <div className="flex h-[33px] overflow-hidden rounded-[6.75px] border border-[#E5E7EB] bg-white">
            <span className="flex w-[32px] items-center justify-center border-r border-gray-200 bg-[#F9FAFB] font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#99A1AF]">
                $
            </span>
            <input
                name={name}
                value={value}
                onChange={onChange}
                className="h-full flex-1 border-0 bg-transparent px-3 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] outline-none"
                placeholder={placeholder}
                inputMode="numeric"
            />
        </div>
    );
});

/* ────────────────────────────── component ────────────────────────────── */
const UmbrellaRiskAssessment = memo(function UmbrellaRiskAssessment({
    onBack,
    onContinue,
}: Props) {
    const [form, setForm] = useState<UmbrellaRiskForm>({
        existingPolicies: "",
        totalLimits: "",
        desiredLimit: "",
        highRiskOps: "Yes",
        highRiskDetails: "",
        locations: "",
        vehiclesOwned: "",
        thirdPartyContracts: "Yes",
    });

    const setField = useCallback(
        (name: keyof UmbrellaRiskForm, value: string) =>
            setForm((p) => (p[name] === value ? p : { ...p, [name]: value })),
        []
    );

    const onText = useCallback(
        (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
            setField(e.target.name as keyof UmbrellaRiskForm, e.target.value),
        [setField]
    );

    const canContinue = useMemo(() => true, []);
    const submit = useCallback(() => onContinue?.(form), [form, onContinue]);

    return (
        <div className={pageWrap}>
            {/* Title */}
            <div className="mx-auto max-w-[1080px] px-4 sm:px-6 lg:px-8">
                <h1 className={titleCls}>Coverage &amp; Risk Assessment</h1>
                <p className={subtitleCls}>Current coverage, risk factors, and operations</p>
            </div>

            {/* Card */}
            <main className="mx-auto w-full  px-4 sm:px-6 lg:px-8 pb-10 pt-3">
                <section className={cardCls}>
                    <div className="flex flex-col gap-3">
                        {/* Existing policies */}
                        <FieldGroup
                            label="Existing Liability Policies in Place"
                            tooltip="List all current liability policies you maintain"
                        >
                            <input
                                name="existingPolicies"
                                value={form.existingPolicies}
                                onChange={onText}
                                className={inputCls}
                                placeholder="List all existing liability policies (General Liability, Professional Liability, Auto Liability, etc.)"
                            />
                        </FieldGroup>

                        {/* Limits + Desired Umbrella Limit */}
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <FieldGroup
                                label="Total Liability Limits of Existing Policies"
                                tooltip="Combined limit across current policies"
                            >
                                <CurrencyInput
                                    name="totalLimits"
                                    value={form.totalLimits}
                                    onChange={onText}
                                    placeholder=""
                                />
                            </FieldGroup>

                            <FieldGroup label="Desired Umbrella Coverage Limit">
                                <div className="relative">
                                    <select
                                        name="desiredLimit"
                                        value={form.desiredLimit}
                                        onChange={(e) => setField("desiredLimit", e.target.value)}
                                        className={selectCls}
                                    >
                                        <option value="" hidden>
                                            Select umbrella coverage limit
                                        </option>
                                        {[
                                            "$1,000,000",
                                            "$2,000,000",
                                            "$3,000,000",
                                            "$5,000,000",
                                            "$10,000,000",
                                        ].map((o) => (
                                            <option key={o} value={o}>
                                                {o}
                                            </option>
                                        ))}
                                    </select>
                                    <svg
                                        className="pointer-events-none absolute right-[11.5px] top-1/2 h-[14px] w-[14px] -translate-y-1/2 text-[#717182] opacity-50"
                                        viewBox="0 0 15 15"
                                        fill="none"
                                        aria-hidden
                                    >
                                        <path
                                            d="M4 5.75L7.5 9.25L11 5.75"
                                            stroke="currentColor"
                                            strokeWidth="1.16667"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                </div>
                            </FieldGroup>
                        </div>

                        {/* High-risk operations */}
                        <FieldGroup label="Any High-Risk Operations?">
                            <SegmentedYN
                                value={form.highRiskOps}
                                onChange={(v) => setField("highRiskOps", v)}
                            />
                        </FieldGroup>

                        {/* High-risk details (if any) */}
                        <FieldGroup
                            label="Details of High-Risk Activities"
                            optional
                            tooltip="Describe high-risk activities, operations, or exposures"
                        >
                            <textarea
                                name="highRiskDetails"
                                value={form.highRiskDetails}
                                onChange={onText}
                                className={textAreaCls}
                                placeholder="Describe high-risk activities, operations, or exposures"
                            />
                        </FieldGroup>

                        {/* Locations of operations */}
                        <FieldGroup
                            label="Locations of Operations"
                            tooltip="List all business operation locations (addresses, cities, states)"
                        >
                            <textarea
                                name="locations"
                                value={form.locations}
                                onChange={onText}
                                className={textAreaCls}
                                placeholder="List all business operation locations (addresses, cities, states)"
                            />
                        </FieldGroup>

                        {/* Vehicles owned */}
                        <FieldGroup
                            label="Vehicles Owned by Business"
                            tooltip="Approximate number of vehicles owned or leased"
                        >
                            <input
                                name="vehiclesOwned"
                                value={form.vehiclesOwned}
                                onChange={onText}
                                className={inputCls}
                                placeholder="e.g. 3"
                                inputMode="numeric"
                            />
                        </FieldGroup>

                        {/* Third-party contract requirement */}
                        <FieldGroup label="Third-Party Contracts Requiring Umbrella?">
                            <SegmentedYN
                                value={form.thirdPartyContracts}
                                onChange={(v) => setField("thirdPartyContracts", v)}
                            />
                        </FieldGroup>
                    </div>

                    {/* Actions */}
                    <button
                        type="button"
                        onClick={submit}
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

export default UmbrellaRiskAssessment;
