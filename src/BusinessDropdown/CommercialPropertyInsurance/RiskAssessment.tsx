import React, { memo, useCallback, useMemo, useReducer } from "react";
import { ArrowRight } from "lucide-react";

/* ─────────────────────────────
   Tokens (aligned with your other steps)
   ───────────────────────────── */
const pageWrap = "min-h-screen bg-[#F7F9FC] px-4";

const titleCls =
    "self-stretch text-center font-['Segoe_UI_Symbol'] text-[20px] leading-[24px] sm:text-[24px] sm:leading-[28px] lg:text-[31.5px] lg:leading-[35px] font-[400] text-[#101828]";

const subtitleCls =
    "mt-1 text-center font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[16px] sm:leading-[17.5px] font-[400] text-[#009689]";

const cardCls =
    "mx-auto mt-6 max-w-[588px] self-stretch flex flex-col items-start gap-[13px] rounded-[12.75px] border border-[#E7E9F2] bg-white px-[16px] sm:px-[28px] pt-[20px] sm:pt-[27px] pb-[20px] sm:pb-[28px] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]";


const sectionLabel =
    "self-stretch block mb-1.5 text-[14px] leading-[17.5px] text-[#364153] font-['Segoe_UI_Symbol'] whitespace-nowrap";



const inputBase =
    "h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white px-3 text-[13px] leading-[20px] text-[#717182] placeholder:text-[#99A1AF] outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20";

const row2 =
    "grid w-full grid-cols-1 gap-y-3 sm:grid-cols-2 sm:gap-y-3 sm:gap-x-[15px]";

const buttonPrimary =
    "self-stretch flex h-[41px] items-center justify-center gap-[1px] rounded-[6.75px] bg-[#3D5FD1] px-[16px] sm:px-[194px] py-[10px] text-white font-['Segoe_UI_Symbol'] text-[12px] sm:text-[14px] leading-[18px] sm:leading-[21px] font-normal transition-colors hover:bg-[#2F4FB6] active:bg-[#2948A8]";
const backButtonCls =
    "mt-2 inline-flex w-full items-center justify-center gap-[1px] text-center whitespace-nowrap font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[16px] sm:leading-[17.5px] font-normal text-[#3D5FD1] hover:underline underline-offset-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3D5FD1]/20";


/* ─────────────────────────────
   State
   ───────────────────────────── */
type YesNo = "yes" | "no" | "";

type State = {
    interruption: YesNo;
    features: Record<string, boolean>;
    hydrantFt: string;
    stationMiles: string;
};

type FormErrors = {
    interruption?: string;
    hydrantFt?: string;
    stationMiles?: string;
};

type Action =
    | { type: "SET_RADIO"; value: YesNo }
    | { type: "TOGGLE_FEATURE"; key: string }
    | { type: "SET_INPUT"; name: "hydrantFt" | "stationMiles"; value: string }
    | { type: "SET_ERRORS"; errors: FormErrors }
    | { type: "CLEAR_ERROR"; field: keyof FormErrors };

const reducer = (s: State & { errors: FormErrors }, a: Action): State & { errors: FormErrors } => {
    switch (a.type) {
        case "SET_RADIO":
            return { ...s, interruption: a.value, errors: { ...s.errors, interruption: undefined } };
        case "TOGGLE_FEATURE":
            return { ...s, features: { ...s.features, [a.key]: !s.features[a.key] } };
        case "SET_INPUT":
            return { ...s, [a.name]: a.value, errors: { ...s.errors, [a.name]: undefined } };
        case "SET_ERRORS":
            return { ...s, errors: a.errors };
        case "CLEAR_ERROR":
            return { ...s, errors: { ...s.errors, [a.field]: undefined } };
        default:
            return s;
    }
};

const initialFeatures = [
    "Burglar/Fire Alarm",
    "Sprinkler System",
    "Security Cameras",
    "Security Guards",
    "Fire Extinguishers",
    "Smoke Detectors",
    "Perimeter Fencing",
    "Motion Detectors",
    "Access Control System",
] as const;

/* ─────────────────────────────
   UI Primitives (memoized)
   ───────────────────────────── */
type RadioProps = { label: string; checked: boolean; onChange: () => void; hasError?: boolean };

const Radio = memo(({ label, checked, onChange, hasError }: RadioProps) => {
    const base =
        "flex w-full sm:w-[255.5px] h-[33px] items-start justify-between rounded-[6.75px] border bg-[#F9FAFB] " +
        "px-[11px] pt-[6px] pb-[8px] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px]";
    const active = "border-[#8EC5FF] text-[#3D5FD1] bg-white";
    const idle = hasError ? "border-red-500 text-[#717182]" : "border-[#E5E7EB] text-[#717182]";

    return (
        <button
            type="button"
            onClick={onChange}
            aria-pressed={checked}
            className={[base, checked ? active : idle].join(" ")}
        >
            <span>{label}</span>

            {/* radio indicator */}
            <span
                className={[
                    "inline-flex h-[18px] w-[18px] items-center justify-center rounded-full border",
                    checked ? "border-[#3D5FD1]" : hasError ? "border-red-500" : "border-[#D1D5DB]",
                ].join(" ")}
                aria-hidden
            >
                <span
                    className={[
                        "h-[10px] w-[10px] rounded-full",
                        checked ? "bg-[#3D5FD1]" : "bg-transparent",
                    ].join(" ")}
                />
            </span>
        </button>
    );
});
Radio.displayName = "Radio";



type ChipProps = {
    label: string;
    checked: boolean;
    onToggle: () => void;
};
const Chip = memo(({ label, checked, onToggle }: ChipProps) => (
    <button
        type="button"
        onClick={onToggle}
        className={
            "flex h-[33px] w-full items-center gap-2 rounded-[6.75px] border px-3 " +
            (checked
                ? "border-[#3D5FD1] bg-white "
                : "border-[#E5E7EB] bg-white hover:bg-[#F7F9FC]")
        }
    >
        <span
            className={
                "grid h-[14px] w-[14px] place-items-center rounded-[3px] border " +
                (checked ? "border-[#3D5FD1] bg-[#3D5FD1]" : "border-[#C7CDD8] bg-white")
            }
            aria-hidden
        >
            <svg
                width="10"
                height="10"
                viewBox="0 0 12 10"
                className={checked ? "block" : "hidden"}
            >
                <path
                    d="M1.5 5.2 4.5 8l6-6"
                    stroke="white"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        </span>
        <span
            className={
                "text-[12.3px] leading-[17.5px] " +
                (checked
                    ? "text-[#3D5FD1]"
                    : "text-[#364153] group-active:text-[#3D5FD1] group-focus-visible:text-[#3D5FD1]")
            }
        >
            {label}
        </span>
    </button>
));
Chip.displayName = "Chip";

/* ─────────────────────────────
   Component
   ───────────────────────────── */
export type RiskAssessmentProps = {
    className?: string;
    onBack?: () => void;
    onContinue?: (data: State) => void;
};

const RiskAssessment: React.FC<RiskAssessmentProps> = ({
    className,
    onBack,
    onContinue,
}) => {
    const [state, dispatch] = useReducer(reducer, {
        interruption: "",
        features: useMemo(
            () =>
                Object.fromEntries(initialFeatures.map((k) => [k, false])) as Record<
                    string,
                    boolean
                >,
            []
        ),
        hydrantFt: "",
        stationMiles: "",
        errors: { /* Empty block */ },
    });

    const features = useMemo(() => initialFeatures, []);

    const setRadio = useCallback(
        (v: YesNo) => () => dispatch({ type: "SET_RADIO", value: v }),
        []
    );
    const toggle = useCallback(
        (k: string) => () => dispatch({ type: "TOGGLE_FEATURE", key: k }),
        []
    );
    const setInput = useCallback(
        (name: "hydrantFt" | "stationMiles") =>
            (e: React.ChangeEvent<HTMLInputElement>) => {
                let value = e.target.value;

                // Input filtering for distance fields
                if (name === 'hydrantFt') {
                    // Only allow digits and commas for feet
                    value = value.replace(/[^0-9,]/g, '');
                    // Format with commas for large numbers
                    const num = value.replace(/,/g, '');
                    if (num && !isNaN(Number(num))) {
                        value = Number(num).toLocaleString('en-US');
                    }
                } else if (name === 'stationMiles') {
                    // Only allow digits and decimal point for miles
                    value = value.replace(/[^0-9.]/g, '');
                    // Prevent multiple decimal points
                    const parts = value.split('.');
                    if (parts.length > 2) {
                        value = parts[0] + '.' + parts.slice(1).join('');
                    }
                    // Limit decimal places to 2
                    if (parts[1] && parts[1].length > 2) {
                        value = parts[0] + '.' + parts[1].slice(0, 2);
                    }
                }

                dispatch({ type: "SET_INPUT", name, value });
            },
        []
    );

    const validateForm = useCallback(() => {
        const newErrors: FormErrors = { /* Empty block */ };

        // Business interruption validation
        if (!state.interruption) {
            newErrors.interruption = "Please select if business interruption coverage is needed";
        }

        // Fire hydrant distance validation
        if (!state.hydrantFt.trim()) {
            newErrors.hydrantFt = "Distance to fire hydrant is required";
        } else {
            const distance = parseFloat(state.hydrantFt.replace(/[,]/g, ''));
            if (isNaN(distance) || distance < 0) {
                newErrors.hydrantFt = "Please enter a valid distance in feet";
            } else if (distance > 50000) {
                newErrors.hydrantFt = "Distance seems too large (max 50,000 ft)";
            }
        }

        // Fire station distance validation
        if (!state.stationMiles.trim()) {
            newErrors.stationMiles = "Distance to fire station is required";
        } else {
            const distance = parseFloat(state.stationMiles);
            if (isNaN(distance) || distance < 0) {
                newErrors.stationMiles = "Please enter a valid distance in miles";
            } else if (distance > 500) {
                newErrors.stationMiles = "Distance seems too large (max 500 miles)";
            }
        }

        dispatch({ type: "SET_ERRORS", errors: newErrors });
        return Object.keys(newErrors).length === 0;
    }, [state.interruption, state.hydrantFt, state.stationMiles]);

    const submit = useCallback(() => {
        if (validateForm()) {
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const { errors, ...formData } = state;
            onContinue?.(formData);
        }
    }, [onContinue, state, validateForm]);

    const getInputClass = (fieldName: keyof FormErrors) => {
        return state.errors[fieldName] ? inputBase.replace("border-[#E5E7EB]", "border-red-500") : inputBase;
    };

    return (
        <div className={[pageWrap, className].filter(Boolean).join(" ")}>
            <h1 className={titleCls}>Risk Assessment</h1>
            <p className={subtitleCls}>Security features and risk factors</p>

            <section className={cardCls}>
                {/* Business Interruption */}
                <div className="w-full">
                    <label className={sectionLabel}>
                        Business Interruption Coverage Needed?
                    </label>
                    <div className="flex flex-col sm:flex-row flex-wrap items-start sm:items-center gap-2 sm:gap-4">
                        <Radio
                            label="Yes"
                            checked={state.interruption === "yes"}
                            onChange={setRadio("yes")}
                            hasError={!!state.errors.interruption}
                        />
                        <Radio
                            label="No"
                            checked={state.interruption === "no"}
                            onChange={setRadio("no")}
                            hasError={!!state.errors.interruption}
                        />
                    </div>
                    {state.errors.interruption && <p className="mt-1 text-[11px] text-red-500">{state.errors.interruption}</p>}
                </div>

                {/* Security Features */}
                <div className="w-full">
                    <label className={sectionLabel}>Security Features</label>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                        {features.map((f) => (
                            <Chip
                                key={f}
                                label={f}
                                checked={state.features[f]}
                                onToggle={toggle(f)}
                            />
                        ))}
                    </div>
                </div>

                {/* Distances */}
                <div className={row2}>
                    <div>
                        <label className={sectionLabel}>
                            Distance to Nearest Fire Hydrant <span className="text-[#99A1AF]">(ft)</span>
                        </label>
                        <input
                            inputMode="numeric"
                            placeholder="Enter distance in feet"
                            className={getInputClass("hydrantFt")}
                            value={state.hydrantFt}
                            onChange={setInput("hydrantFt")}
                        />
                        {state.errors.hydrantFt && <p className="mt-1 text-[11px] text-red-500">{state.errors.hydrantFt}</p>}
                    </div>
                    <div>
                        <label className={sectionLabel}>
                            Distance to Fire Station <span className="text-[#99A1AF]">(miles)</span>
                        </label>
                        <input
                            inputMode="decimal"
                            placeholder="Enter distance in miles"
                            className={getInputClass("stationMiles")}
                            value={state.stationMiles}
                            onChange={setInput("stationMiles")}
                        />
                        {state.errors.stationMiles && <p className="mt-1 text-[11px] text-red-500">{state.errors.stationMiles}</p>}
                    </div>
                </div>

                {/* Actions */}
                <button type="button" onClick={submit} className={buttonPrimary}>
                    <span className="font-normal">
                        <span className="hidden sm:inline">Save & Continue</span>
                        <span className="sm:hidden">Continue</span>
                    </span>
                    <ArrowRight size={16} className="ml-2 shrink-0" />
                </button>

                <button type="button" onClick={onBack} className={backButtonCls}>
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 18"
                        className="h-[16px] sm:h-[18px] w-[17px] sm:w-[19px] fill-[#3D5FD1]"
                        aria-hidden="true"
                    >
                        <path d="M8.97747 8.99955L12.6191 5.54955L12.0586 5.01855L7.85647 8.99955L12.0586 12.9806L12.6191 12.4496L8.97747 8.99955Z" />
                    </svg>
                    Back
                </button>
            </section>
        </div>
    );
};

export default memo(RiskAssessment);
