import { memo, useCallback, useMemo, useReducer, useState } from "react";
import { ArrowRight, Info } from "lucide-react";

/* ─────────────────────────────────────────────────────────
   Utilities
   ───────────────────────────────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

/* ─────────────────────────────────────────────────────────
   Tokens (consistent with prior screens)
   ───────────────────────────────────────────────────────── */
const titleCls =
    "self-stretch text-center font-['Segoe_UI_Symbol'] text-[24px] sm:text-[31.5px] leading-[28px] sm:leading-[35px] font-normal text-[#101828]";
const subTitleCls =
    "mt-1 text-center font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px] font-normal text-[#009689]";

const labelCls =
    "self-stretch block font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] font-normal text-[#364153] mb-1";

const inputCls =
    "h-[33px] self-stretch w-full rounded-[6.75px] border bg-white px-3 " +
    "font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] " +
    "placeholder:text-[#717182] outline-none focus:ring-2 focus:ring-blue-100";
const inputErrorCls = "border-red-500 focus:border-red-500";
const inputNormalCls = "border-[#E5E7EB] focus:border-[#3D5FD1]";

const textAreaCls =
    "min-h-[72px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white px-3 py-2 " +
    "font-['Segoe_UI_Symbol'] text-[14px] leading-[21px] text-[#101828] " +
    "placeholder:text-[#717182] outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

const cardCls =
    "mx-auto w-full max-w-[588px] self-stretch flex flex-col items-start gap-[10px] sm:gap-[13px] rounded-[12.75px] bg-white p-[16px] sm:p-[28px] pt-[20px] sm:pt-[27px] " +
    "shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),_0_8px_10px_-6px_rgba(0,0,0,0.10)]";

/* ─────────────────────────────────────────────────────────
   State
   ───────────────────────────────────────────────────────── */
const SENSITIVE_OPTIONS = [
    "Personal Info (PII)",
    "Social Security Numbers",
    "Financial Account info",
    "Driver's License Numbers",
    "Tax Information",
    "Student Records (FERPA)",
    "Intellectual Property",
    "Email Addresses",
    "Geographic Location Data",
    "Payment Card info (PCI)",
    "Biometric Data",
    "Trade Secrets",
] as const;

type SensitiveKey = (typeof SENSITIVE_OPTIONS)[number];

type FormState = {
    recordsCount: string;
    sensitive: Record<SensitiveKey, boolean>;
    useCloud: "yes" | "no";
    cloudDetails: string;
    onlinePct: string; // 0-100
};

type ValidationErrors = {
    recordsCount?: string;
    onlinePct?: string;
    cloudDetails?: string;
    sensitive?: string;
};

type Action =
    | { type: "set"; name: keyof FormState; value: FormState[keyof FormState] }
    | { type: "toggleSensitive"; key: SensitiveKey }
    | { type: "reset" };

const initialSensitive: Record<SensitiveKey, boolean> = SENSITIVE_OPTIONS.reduce(
    (acc, k) => ({ ...acc, [k]: false }),
    { /* Empty block */ } as Record<SensitiveKey, boolean>
);

const initialState: FormState = {
    recordsCount: "",
    sensitive: initialSensitive,
    useCloud: "yes",
    cloudDetails: "",
    onlinePct: "",
};

function reducer(state: FormState, action: Action): FormState {
    switch (action.type) {
        case "set":
            return { ...state, [action.name]: action.value as unknown };
        case "toggleSensitive":
            return {
                ...state,
                sensitive: { ...state.sensitive, [action.key]: !state.sensitive[action.key] },
            };
        case "reset":
            return initialState;
        default:
            return state;
    }
}

/* ─────────────────────────────────────────────────────────
   Chips (your requested implementation)
   ───────────────────────────────────────────────────────── */
type ChipProps = {
    label: string;
    checked: boolean;
    onToggle: () => void;
};

export const ChipCheckbox = memo<ChipProps>(function ChipCheckbox({
    label, checked, onToggle,
}) {
    return (
        <label
            className={cx(
                "flex w-full min-w-[176px] h-[33px] items-center gap-2 rounded-[6.75px] border bg-white px-3 cursor-pointer",
                checked
                    ? "border-[#3D5FD1] text-[#3D5FD1]"
                    : "border-[#E5E7EB] hover:border-[#3D5FD1] [color:var(--InsuranceBorder-River-Bed,#4A5565)]",
                "focus-within:ring-2 focus-within:ring-blue-300"
            )}
        >
            <input type="checkbox" className="sr-only" checked={checked} onChange={onToggle} />

            <span
                className={cx(
                    "inline-flex items-center justify-center w-[16px] h-[16px] sm:w-[14px] sm:h-[14px] rounded-[2px] border",
                    checked ? "border-[#3D5FD1] bg-[#3D5FD1]" : "border-gray-300 bg-white"
                )}
                aria-hidden="true"
            >
                <svg viewBox="0 0 16 16" className={cx("w-[18px] h-[18px]", checked ? "opacity-100" : "opacity-0")} fill="none">
                    <path d="M3.5 8.5l2.5 2.5 6-6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </span>

            {/* single line, no wrap */}
            <span className="whitespace-nowrap leading-none text-[12.3px] font-['Segoe_UI_Symbol'] not-italic font-[400]">
                {label}
            </span>
        </label>
    );
});


export function SensitiveDataChips({
    options,
    value,
    onToggle,
}: {
    options: string[];
    value: Record<string, boolean>;
    onToggle: (key: string) => void;
}) {
    return (
        <div className="w-full">
            <label id="sensitive-data-label" className={labelCls}>Types of Sensitive Data Collected</label>
            {/* exact structure: 3 columns desktop */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 w-full" role="group" aria-labelledby="sensitive-data-label">
                {options.map((opt) => (
                    <ChipCheckbox key={opt} label={opt} checked={!!value[opt]} onToggle={() => onToggle(opt)} />
                ))}
            </div>
        </div>
    );
}

/* ─────────────────────────────────────────────────────────
   Segmented Yes / No (compact)
   ───────────────────────────────────────────────────────── */
const SegmentedYesNo = memo(function SegmentedYesNo({
    value,
    onChange,
    name,
    labelId,
}: {
    value: "yes" | "no";
    onChange: (v: "yes" | "no") => void;
    name: string;
    labelId?: string;
}) {
    // same CSS as RadioPill
    const base =
        "flex w-[255.5px] h-[33px] items-start justify-between rounded-[6.75px] border " +
        "bg-[#F9FAFB] px-[11px] pt-[6px] pb-[8px] font-['Segoe_UI_Symbol'] " +
        "text-[12.3px] leading-[17.5px] transition focus:outline-none focus:ring-2 focus:ring-[#3D5FD1]/20 cursor-pointer";
    const active = "border-[#8EC5FF] text-[#3D5FD1] bg-white";
    const idle = "border-[#E5E7EB] text-[#717182]";

    return (
        <div className="flex gap-[13px]" role="radiogroup" aria-labelledby={labelId}>
            {(["yes", "no"] as const).map((v) => {
                const isActive = value === v;
                return (
                    <button
                        key={v}
                        type="button"
                        role="radio"
                        aria-checked={isActive}
                        name={name}
                        onClick={() => onChange(v)}
                        className={cx(base, isActive ? active : idle)}
                    >
                        <span className="capitalize">{v}</span>

                        {/* radio indicator: 18px outer, 10px inner (same as RadioPill) */}
                        <span
                            className={cx(
                                "inline-flex h-[18px] w-[18px] items-center justify-center rounded-full border",
                                isActive ? "border-[#3D5FD1]" : "border-[#D1D5DB]"
                            )}
                            aria-hidden
                        >
                            <span
                                className={cx(
                                    "h-[10px] w-[10px] rounded-full",
                                    isActive ? "bg-[#3D5FD1]" : "bg-transparent"
                                )}
                            />
                        </span>
                    </button>
                );
            })}
        </div>
    );
});


/* ─────────────────────────────────────────────────────────
   Main Component
   ───────────────────────────────────────────────────────── */
type Props = {
    onBack?: () => void;
    onContinue?: (data: FormState) => void;
    initial?: Partial<FormState>;
};

export default function DataTechnologyAssessment({ onBack, onContinue, initial }: Props) {
    const seeded = useMemo<FormState>(
        () => ({ ...initialState, ...initial, sensitive: { ...initialState.sensitive, ...(initial?.sensitive ?? { /* Empty block */ }) } }),
        [initial]
    );
    const [state, dispatch] = useReducer(reducer, seeded);
    const [errors, setErrors] = useState<ValidationErrors>({ /* Empty block */ });

    // Format number input to only allow digits
    const formatNumber = useCallback((value: string): string => {
        return value.replace(/[^0-9]/g, '');
    }, []);

    // Format percentage input
    const formatPercentage = useCallback((value: string): string => {
        const cleaned = value.replace(/[^0-9]/g, '');
        const num = parseInt(cleaned, 10);
        if (isNaN(num)) return '';
        return Math.min(num, 100).toString();
    }, []);

    const setField = useCallback((name: keyof FormState, value: FormState[keyof FormState]) => {
        let processedValue = value;

        // Apply formatting based on field type
        if (name === 'recordsCount' && typeof value === 'string') {
            processedValue = formatNumber(value);
        } else if (name === 'onlinePct' && typeof value === 'string') {
            processedValue = formatPercentage(value);
        }

        dispatch({ type: "set", name, value: processedValue });

        // Clear errors when user starts typing
        if (errors[name as keyof ValidationErrors]) {
            setErrors(prev => ({ ...prev, [name]: undefined }));
        }

        // Clear cloud details error when switching to "no"
        if (name === 'useCloud' && value === 'no' && errors.cloudDetails) {
            setErrors(prev => ({ ...prev, cloudDetails: undefined }));
            dispatch({ type: "set", name: 'cloudDetails', value: '' });
        }
    }, [errors, formatNumber, formatPercentage]);

    const validateForm = useCallback((): boolean => {
        const newErrors: ValidationErrors = { /* Empty block */ };

        // Validate records count
        if (!state.recordsCount.trim()) {
            newErrors.recordsCount = "Number of records is required";
        } else {
            const count = Number(state.recordsCount);
            if (isNaN(count) || count < 0) {
                newErrors.recordsCount = "Please enter a valid number";
            } else if (count === 0) {
                newErrors.recordsCount = "Number of records must be greater than 0";
            } else if (count > 999999999) {
                newErrors.recordsCount = "Number of records is too large";
            }
        }

        // Validate at least one sensitive data type is selected
        const hasSensitiveData = Object.values(state.sensitive).some(Boolean);
        if (!hasSensitiveData) {
            newErrors.sensitive = "Please select at least one type of sensitive data";
        }

        // Validate cloud details if using cloud providers
        if (state.useCloud === "yes") {
            if (!state.cloudDetails.trim()) {
                newErrors.cloudDetails = "Please provide cloud provider details";
            } else if (state.cloudDetails.trim().length < 10) {
                newErrors.cloudDetails = "Please provide more detailed information (minimum 10 characters)";
            } else if (state.cloudDetails.trim().length > 500) {
                newErrors.cloudDetails = "Description is too long (maximum 500 characters)";
            }
        }

        // Validate online percentage
        if (!state.onlinePct.trim()) {
            newErrors.onlinePct = "Online percentage is required";
        } else {
            const pct = Number(state.onlinePct);
            if (isNaN(pct) || pct < 0 || pct > 100) {
                newErrors.onlinePct = "Please enter a percentage between 0 and 100";
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }, [state]);

    const handleContinue = useCallback(() => {
        if (validateForm()) {
            onContinue?.(state);
        }
    }, [onContinue, state, validateForm]);

    return (
        <div className="min-h-[860px] bg-[#F9FAFB] py-4 sm:py-0">
            {/* Title */}
            <div className="mx-auto max-w-[1080px] px-4">
                <h1 className={titleCls}>Data &amp; Technology Assessment</h1>
                <p className={subTitleCls}>Data storage and technology infrastructure details</p>
            </div>

            {/* Card */}
            <main className="mx-auto w-full max-w-[1080px] px-4 pb-8 sm:pb-12 pt-3">
                <div className={cardCls}>
                    {/* Number of records */}
                    <div className="w-full">
                        <label htmlFor="recordsCount" className={labelCls}>Number of Records Stored (Customer Data)</label>
                        <input
                            id="recordsCount"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            className={`${inputCls} ${errors.recordsCount ? inputErrorCls : inputNormalCls}`}
                            placeholder=""
                            value={state.recordsCount}
                            onChange={(e) => setField("recordsCount", e.target.value)}
                        />
                        {errors.recordsCount && <p className="text-red-500 text-xs mt-1">{errors.recordsCount}</p>}
                    </div>

                    {/* Types of sensitive data */}
                    <div className="w-full">
                        <SensitiveDataChips
                            options={[...SENSITIVE_OPTIONS]}
                            value={state.sensitive as Record<string, boolean>}
                            onToggle={(key) => {
                                dispatch({ type: "toggleSensitive", key: key as SensitiveKey });
                                // Clear error when any option is selected
                                if (errors.sensitive) {
                                    setErrors(prev => ({ ...prev, sensitive: undefined }));
                                }
                            }}
                        />
                        {errors.sensitive && <p className="text-red-500 text-xs mt-1">{errors.sensitive}</p>}
                    </div>

                    {/* Use of Cloud Providers */}
                    <div className="w-full">
                        <label id="useCloud-label" className={labelCls}>Use of Cloud Providers</label>
                        <SegmentedYesNo
                            name="Use of Cloud Providers"
                            value={state.useCloud}
                            onChange={(v) => {
                                setField("useCloud", v);
                                // Clear cloud details when switching to "no"
                                if (v === "no") {
                                    setField("cloudDetails", "");
                                }
                            }}
                            labelId="useCloud-label"
                        />
                    </div>

                    {/* Cloud details with info tooltip */}
                    <div className="w-full">
                        <div className="flex items-center gap-[6px]">
                            <label htmlFor="cloudDetails" className={labelCls}>Cloud Provider Details</label>
                            <span className="relative inline-flex items-center group outline-none" tabIndex={0} aria-label="List providers and services">
                                <Info className="h-3 w-3 mb-1 text-gray-400" aria-hidden />
                                <span
                                    role="tooltip"
                                    className="pointer-events-none absolute bottom-full left-0 z-20 mb-2 h-[28px] w-60
                             origin-bottom-left rounded-md bg-gray-900 px-2 py-1 text-[11px] leading-[14px] text-white shadow-lg
                             opacity-0 scale-95 transition group-hover:opacity-100 group-hover:scale-100
                             group-focus-visible:opacity-100 group-focus-visible:scale-100
                             after:absolute after:top-full after:left-2 after:border-[6px] after:border-transparent after:border-t-gray-900"
                                >
                                    List your cloud providers and services used
                                </span>
                            </span>
                        </div>
                        <textarea
                            id="cloudDetails"
                            className={`${textAreaCls} ${errors.cloudDetails ? "border-red-500 focus:border-red-500" : "border-[#E5E7EB] focus:border-[#3D5FD1]"}`}
                            placeholder="List your cloud providers and services used (e.g., AWS S3, Google Cloud, Microsoft Azure)"
                            value={state.cloudDetails}
                            maxLength={500}
                            disabled={state.useCloud === "no"}
                            onChange={(e) => setField("cloudDetails", e.target.value)}
                        />
                        <div className="flex justify-between items-center mt-1">
                            {errors.cloudDetails && <p className="text-red-500 text-xs">{errors.cloudDetails}</p>}
                            <p className="text-gray-400 text-xs ml-auto">{state.cloudDetails.length}/500</p>
                        </div>
                    </div>

                    {/* Online percentage */}
                    <div className="w-full">
                        <label htmlFor="onlinePct" className={labelCls}>Percentage of Business Conducted Online</label>
                        <input
                            id="onlinePct"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            className={`${inputCls} ${errors.onlinePct ? inputErrorCls : inputNormalCls}`}
                            placeholder="Enter Percentage (0 - 100)"
                            value={state.onlinePct}
                            onChange={(e) => setField("onlinePct", e.target.value)}
                        />
                        {errors.onlinePct && <p className="text-red-500 text-xs mt-1">{errors.onlinePct}</p>}
                    </div>

                    {/* Actions */}
                    <div className="mt-3 w-full">
                        <button
                            type="button"
                            onClick={handleContinue}
                            className="flex h-[41px] w-full items-center justify-center gap-[1px] self-stretch
                                 rounded-[6.75px] bg-[#3D5FD1] px-4 py-[10px]
                                 font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] leading-[18px] sm:leading-[21px] font-normal text-white
                                 transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-[#3D5FD1]/20"
                        >
                            Save &amp; Continue <ArrowRight className="ml-2 h-[14px] w-[14px] sm:h-[16px] sm:w-[16px]" />
                        </button>


                        <button
                            type="button"
                            onClick={onBack}
                            className="mx-auto mt-2 inline-flex w-full items-center justify-center  text-center
                                 font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px] font-normal text-[#3D5FD1]
                                 underline-offset-2 hover:underline focus:outline-none"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 20 18"
                                className="h-[16px] w-[18px] sm:h-[18px] sm:w-[20px]"
                                aria-hidden="true"
                            >
                                <path d="M8.97699 9.00053L12.6187 5.55053L12.0582 5.01953L7.85599 9.00053L12.0582 12.9815L12.6187 12.4505L8.97699 9.00053Z" fill="currentColor" />
                            </svg>
                            Back
                        </button>

                    </div>
                </div>
            </main>
        </div>
    );
}
