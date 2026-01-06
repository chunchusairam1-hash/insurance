import { memo, useCallback, useMemo, useReducer, useState } from "react";
import { ArrowRight } from "lucide-react";

/* ─────────────────────────────────────────────────────────
   Utilities
   ───────────────────────────────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

/* ─────────────────────────────────────────────────────────
   Tokens (consistent with previous screens)
   ───────────────────────────────────────────────────────── */
const titleCls =
    "self-stretch text-center font-['Segoe_UI_Symbol'] text-[24px] sm:text-[31.5px] leading-[28px] sm:leading-[35px] font-normal text-[#101828]";
const subTitleCls =
    "mt-1 text-center font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px] font-normal text-[#009689]";
const labelCls =
    "self-stretch block font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] font-normal text-[#364153] mb-2";
const cardCls =
    "mx-auto w-full max-w-[588px] self-stretch flex flex-col items-start gap-[10px] sm:gap-[13px] rounded-[12.75px] bg-white p-[16px] sm:p-[28px] pt-[20px] sm:pt-[27px] " +
    "shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),_0_8px_10px_-6px_rgba(0,0,0,0.10)]";

/* ─────────────────────────────────────────────────────────
   Data
   ───────────────────────────────────────────────────────── */
const FRAMEWORKS = [
    "NIST Framework",
    "SOC 2",
    "PCI DSS",
    "CCPA Compliance",
    "COSO",
    "ITIL",
    "FAIR",
    "ISO 27001",
    "HIPAA Security Rule",
    "GDPR Compliance",
    "None Implemented",
    "Other",
] as const;
type FrameworkKey = (typeof FRAMEWORKS)[number];

// nullable yes/no so nothing is preselected
type MaybeYesNo = "yes" | "no" | null;

type FormState = {
    frameworks: Record<FrameworkKey, boolean>;
    mfa: MaybeYesNo;
    encryption: MaybeYesNo;
    endpoint: MaybeYesNo;
    training: MaybeYesNo;
};

type ValidationErrors = {
    mfa?: string;
    encryption?: string;
};

type Action =
    | { type: "toggleFramework"; key: FrameworkKey }
    | { type: "set"; name: keyof FormState; value: FormState[keyof FormState] }
    | { type: "reset" };

const initialFrameworks: Record<FrameworkKey, boolean> = FRAMEWORKS.reduce(
    (acc, k) => ({ ...acc, [k]: false }),
    { /* Empty block */ } as Record<FrameworkKey, boolean>
);

const initialState: FormState = {
    frameworks: initialFrameworks,
    mfa: null,
    encryption: null,
    endpoint: null,
    training: null,
};

function reducer(state: FormState, action: Action): FormState {
    switch (action.type) {
        case "toggleFramework":
            return {
                ...state,
                frameworks: { ...state.frameworks, [action.key]: !state.frameworks[action.key] },
            };
        case "set":
            return { ...state, [action.name]: action.value as unknown };
        case "reset":
            return initialState;
        default:
            return state;
    }
}

/* ─────────────────────────────────────────────────────────────────────────
   Primitives (memoized)
────────────────────────────────────────────────────────────────────────── */
type ChipProps = { label: string; checked: boolean; onToggle: () => void };

const ChipCheckbox = memo<ChipProps>(function ChipCheckbox({ label, checked, onToggle }) {
    return (
        <label
            className={cx(
                // pill container
                "inline-flex w-full h-[33px] items-center gap-2 rounded-[6.75px] border bg-white px-3 cursor-pointer",
                // border/bg only; (no text color here)
                checked ? "border-[#8EC5FF]" : "border-[#E5E7EB] hover:border-[#3D5FD1] hover:bg-[#F9FAFB]",
                // focus from the hidden input
                "focus-within:ring-2 focus-within:ring-[#3D5FD1]/20"
            )}
        >
            <input type="checkbox" className="sr-only" checked={checked} onChange={onToggle} />

            {/* checkbox square */}
            <span
                className={cx(
                    "flex-none grid place-items-center size-[16px] sm:size-[14px] rounded-[2px] border",
                    checked ? "border-[#3D5FD1] bg-[#3D5FD1]" : "border-gray-300 bg-white"
                )}
                aria-hidden="true"
            >
                <svg viewBox="0 0 16 16" className={cx("size-[12px]", checked ? "opacity-100" : "opacity-0")} fill="none">
                    <path d="M3.5 8.5l2.5 2.5 6-6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </span>

            {/* label text: turns blue when checked */}
            <span
                className={cx(
                    "truncate text-[12.3px] leading-[17.5px] font-['Segoe_UI_Symbol'] font-[400]",
                    checked ? "text-[#3D5FD1]" : "text-[#4A5565]"
                )}
            >
                {label}
            </span>
        </label>
    );
});


const SegmentedYesNo = memo(function SegmentedYesNo({
    value,
    onChange,
    name,
    labelId,
}: {
    value: MaybeYesNo; // now nullable
    onChange: (v: "yes" | "no") => void;
    name: string;
    labelId?: string;
}) {
    const base =
        "inline-flex h-[33px] w-full items-center justify-between rounded-[6.75px] border px-3 cursor-pointer " +
        "font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] transition-colors " +
        "focus:outline-none focus:ring-2 focus:ring-[#3D5FD1]/20";
    const active = "border-[#8EC5FF] bg-white text-[#3D5FD1]";
    const idle = "border-[#E5E7EB] bg-[#F9FAFB] text-[#717182]";

    return (
        <div className="flex gap-[13px] w-full" role="radiogroup" aria-labelledby={labelId}>
            {(["yes", "no"] as const).map((v) => {
                const isActive = value === v; // when null, both are idle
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
                        <span
                            className={cx(
                                "inline-flex h-[18px] w-[18px] items-center justify-center rounded-full border",
                                isActive ? "border-[#3D5FD1]" : "border-[#D1D5DB]"
                            )}
                        >
                            <span className={cx("h-[10px] w-[10px] rounded-full", isActive ? "bg-[#3D5FD1]" : "bg-transparent")} />
                        </span>
                    </button>
                );
            })}
        </div>
    );
});

const YesNoRow = memo(function YesNoRow({
    label,
    optional,
    value,
    onChange,
    name,
    error,
}: {
    label: string;
    optional?: boolean;
    value: MaybeYesNo;
    onChange: (v: "yes" | "no") => void;
    name: string;
    error?: string;
}) {
    const labelId = useMemo(() => `label-${name.replace(/\s+/g, '-').toLowerCase()}`, [name]);
    return (
        <div className="w-full">
            <div className="flex items-center gap-2 w-full">
                <label id={labelId} className={labelCls}>{label}</label>
                {optional && <span className="font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#99A1AF] mb-2">(Optional)</span>}
            </div>
            <SegmentedYesNo value={value} onChange={onChange} name={name} labelId={labelId} />
            {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
        </div>
    );
});

/* ─────────────────────────────────────────────────────────
   Main Component
   ───────────────────────────────────────────────────────── */
export default function CybersecurityMeasures({
    onBack,
    onContinue,
    initial,
}: {
    onBack?: () => void;
    onContinue?: (data: FormState) => void;
    initial?: Partial<FormState>;
}) {
    const seeded = useMemo<FormState>(
        () => ({
            ...initialState,
            ...initial,
            frameworks: { ...initialState.frameworks, ...(initial?.frameworks ?? { /* Empty block */ }) },
        }),
        [initial]
    );

    const [state, dispatch] = useReducer(reducer, seeded);
    const [errors, setErrors] = useState<ValidationErrors>({ /* Empty block */ });

    const toggleFramework = useCallback(
        (key: FrameworkKey) => () => dispatch({ type: "toggleFramework", key }),
        []
    );
    const setField = useCallback((name: keyof FormState, value: FormState[keyof FormState]) => {
        dispatch({ type: "set", name, value });
        if (errors[name as keyof ValidationErrors]) {
            setErrors(prev => ({ ...prev, [name]: undefined }));
        }
    }, [errors]);

    const validateForm = useCallback((): boolean => {
        const newErrors: ValidationErrors = { /* Empty block */ };

        if (state.mfa === null) {
            newErrors.mfa = "Please select whether MFA is used";
        }

        if (state.encryption === null) {
            newErrors.encryption = "Please select whether data encryption is used";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }, [state]);

    const handleContinue = useCallback(() => {
        if (validateForm()) {
            onContinue?.(state);
        }
    }, [validateForm, onContinue, state]);

    const frameworkChips = useMemo(
        () =>
            FRAMEWORKS.map((fw) => (
                <ChipCheckbox key={fw} label={fw} checked={state.frameworks[fw]} onToggle={toggleFramework(fw)} />
            )),
        [state.frameworks, toggleFramework]
    );

    return (
        <div className="min-h-[860px] bg-[#F9FAFB] py-4 sm:py-0">
            {/* Title */}
            <div className="mx-auto max-w-[1080px] px-4">
                <h1 className={titleCls}>Cybersecurity Measures</h1>
                <p className={subTitleCls}>Current security controls and protection measures</p>
            </div>

            {/* Card */}
            <main className="mx-auto w-full max-w-[1080px] px-4 pb-8 sm:pb-12 pt-3">
                <div className={cardCls}>
                    <div className="w-full">
                        <div className="flex items-center gap-2">
                            <label id="frameworks-label" className={labelCls}>Cybersecurity Frameworks Followed</label>
                            <span className="font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#99A1AF] mb-2">(Optional)</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 w-full" role="group" aria-labelledby="frameworks-label">{frameworkChips}</div>
                    </div>

                    {/* Yes/No sections (now default unselected) */}
                    <YesNoRow
                        label="MFA (Multi-Factor Authentication) Used?"
                        value={state.mfa}
                        onChange={(v) => setField("mfa", v)}
                        name="MFA Used"
                        error={errors.mfa}
                    />
                    <YesNoRow
                        label="Data Encryption Used?"
                        value={state.encryption}
                        onChange={(v) => setField("encryption", v)}
                        name="Data Encryption"
                        error={errors.encryption}
                    />
                    <YesNoRow
                        label="Endpoint Protection in Place?"
                        optional
                        value={state.endpoint}
                        onChange={(v) => setField("endpoint", v)}
                        name="Endpoint Protection"
                    />
                    <YesNoRow
                        label="Cybersecurity Awareness Training Conducted?"
                        optional
                        value={state.training}
                        onChange={(v) => setField("training", v)}
                        name="Awareness Training"
                    />

                    {/* Actions */}
                    <div className="mt-2 w-full">
                        <button
                            type="button"
                            onClick={handleContinue}
                            className="flex h-[41px] w-full items-center justify-center gap-[1px] self-stretch
                                 rounded-[6.75px] bg-[#3D5FD1] px-4 py-[10px]
                                 font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] leading-[18px] sm:leading-[21px] font-normal text-white
                                 transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-[#3D5FD1]/20"
                        >
                            Save &amp; Continue <ArrowRight className="ml-2 h-[14px] w-[14px] sm:h-4 sm:w-4" />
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
