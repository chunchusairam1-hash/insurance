// RiskAssessmentHistory.tsx
import React, { memo, useCallback, useMemo, useReducer } from "react";
import { ArrowRight, Info } from "lucide-react";
import HeaderBar from "../../../../components/HeadersBar";

import StepBar from "../../../../components/StepBar";


/* ─────────────────────────────────────────────────────────
   Utils
   ───────────────────────────────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) =>
    c.filter(Boolean).join(" ");

/* ─────────────────────────────────────────────────────────
   Reusable Tailwind class tokens (same visual system as before)
   ───────────────────────────────────────────────────────── */
const labelCls =
    "self-stretch mb-1 block font-['Segoe_UI_Symbol'] text-[15px] sm:text-[14px] leading-[18px] sm:leading-[17.5px] font-normal text-[#364153]";



const inputCls =
    "h-[40px] sm:h-[36px] lg:h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white px-3 " +
    "font-['Segoe_UI_Symbol'] text-[15px] sm:text-[14px] leading-[18px] sm:leading-[17.5px] text-[#101828] " +
    "outline-none placeholder:text-[#99A1AF] focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

const inputErrorCls =
    "h-[40px] sm:h-[36px] lg:h-[33px] w-full rounded-[6.75px] border border-red-500 bg-white px-3 " +
    "font-['Segoe_UI_Symbol'] text-[15px] sm:text-[14px] leading-[18px] sm:leading-[17.5px] text-[#101828] " +
    "outline-none placeholder:text-[#99A1AF] focus:border-red-500 focus:ring-2 focus:ring-red-100";

const textareaCls =
    "min-h-[80px] sm:min-h-[70px] lg:min-h-[60px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white p-3 " +
    "font-['Segoe_UI_Symbol'] text-[15px] sm:text-[14px] leading-[20px] sm:leading-[19px] text-[#101828] outline-none " +
    "placeholder:text-[#99A1AF] focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

const textareaErrorCls =
    "min-h-[80px] sm:min-h-[70px] lg:min-h-[60px] w-full rounded-[6.75px] border border-red-500 bg-white p-3 " +
    "font-['Segoe_UI_Symbol'] text-[15px] sm:text-[14px] leading-[20px] sm:leading-[19px] text-[#101828] outline-none " +
    "placeholder:text-[#99A1AF] focus:border-red-500 focus:ring-2 focus:ring-red-100";

/* “Select-like” input (text with caret) — matches screenshot’s States field */

/* If you truly need the variable-based font family, replace the font class above with:
   [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')]
   (escape quotes appropriately for your build setup)
*/

const caretCls =
    "pointer-events-none absolute right-[11.5px] top-[40px] -translate-y-1/2 h-[14px] w-[14px] text-[#717182] opacity-50";


/* Pill radio shared styles */
const pillBase =
    "flex h-[40px] sm:h-[36px] lg:h-[33px] w-full items-center justify-between rounded-[6.75px] border px-3 sm:px-[12px] \
   bg-[#F9FAFB] text-[#717182] transition-colors \
   font-normal text-[14px] sm:text-[13px] leading-[18px] sm:leading-[17.5px] font-['Segoe_UI_Symbol']";

const pillOff = "border-[#F3F3F5] text-[#717182] bg-[#F9FAFB]";
const pillOn =
    "border-[#96A3F1] bg-[#F5F7FF] text-[#3D5FD1] shadow-[0_2px_6px_rgba(61,95,209,0.20)]";



/* ─────────────────────────────────────────────────────────
   Form State
   ───────────────────────────────────────────────────────── */
type FormState = {
    hasSubcontractors: boolean | null;
    subcontractPct: string;
    requireInsurance: boolean | null;
    collectCertificates: boolean | null;
    statesCSV: string; // visual-only in this mock, CSV like: "AL, FL, KY"
    customersVisit: boolean | null;
    highRiskUsed: boolean | null;
    highRiskDesc: string;
};

type ValidationErrors = {
    [K in keyof FormState]?: string;
};

type Action =
    | { type: "SET_BOOL"; name: keyof FormState; value: boolean | null }
    | { type: "SET_STR"; name: keyof FormState; value: string }
    | { type: "RESET" };

const initialForm: FormState = {
    hasSubcontractors: null,
    subcontractPct: "",
    requireInsurance: null,
    collectCertificates: null,
    statesCSV: "",
    customersVisit: null,
    highRiskUsed: null,
    highRiskDesc: "",
};

function reducer(state: FormState, action: Action): FormState {
    switch (action.type) {
        case "SET_BOOL":
            return { ...state, [action.name]: action.value as boolean | null };
        case "SET_STR":
            return { ...state, [action.name]: action.value as string };
        case "RESET":
            return initialForm;
        default:
            return state;
    }
}

/* ─────────────────────────────────────────────────────────
   Helper Functions
   ───────────────────────────────────────────────────────── */
const sanitizeInput = (value: string): string => {
    return value.replace(/[<>"'&]/g, '');
};

const formatPercentage = (value: string): string => {
    const sanitized = sanitizeInput(value);
    const digits = sanitized.replace(/\D/g, '').slice(0, 3);
    const num = parseInt(digits);
    return num > 100 ? '100' : digits;
};

/* ─────────────────────────────────────────────────────────
   Small memoized building blocks
   ───────────────────────────────────────────────────────── */

/** Tiny radio dot used inside pills */
const RadioDot = memo(function RadioDot({ active }: { active: boolean }) {
    return (
        <span
            className={cx(
                "relative ml-2 inline-flex h-[18px] w-[18px] items-center justify-center rounded-full border",
                active ? "border-[#3D5FD1]" : "border-[#D6DAE1]"
            )}
            aria-hidden
        >
            <span
                className={cx(
                    "block h-[10px] w-[10px] rounded-full",
                    active ? "bg-[#3D5FD1]" : "bg-transparent"
                )}
            />
        </span>
    );
});

/** Yes/No segmented control as two pills */
type YesNoGroupProps = {
    label: React.ReactNode;
    value: boolean | null;
    onChange: (v: boolean) => void;
    className?: string;
    hasError?: boolean;
    errorMessage?: string;
};
const YesNoGroup = memo(function YesNoGroup({
    label,
    value,
    onChange,
    className,
    hasError,
    errorMessage,
}: YesNoGroupProps) {
    const yesActive = value === true;
    const noActive = value === false;
    const onYes = useCallback(() => onChange(true), [onChange]);
    const onNo = useCallback(() => onChange(false), [onChange]);

    return (
        <div className={cx("w-full", className)}>
            <label className={labelCls}>{label}</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                <button
                    type="button"
                    onClick={onYes}
                    className={cx(pillBase, yesActive ? pillOn : pillOff)}
                    aria-pressed={yesActive}
                >
                    <span>Yes</span>
                    <RadioDot active={yesActive} />
                </button>
                <button
                    type="button"
                    onClick={onNo}
                    className={cx(pillBase, noActive ? pillOn : pillOff)}
                    aria-pressed={noActive}
                >
                    <span>No</span>
                    <RadioDot active={noActive} />
                </button>
            </div>
            {hasError && errorMessage && (
                <p className="mt-1 text-xs sm:text-xs text-red-500">{errorMessage}</p>
            )}
        </div>
    );
});





/* ─────────────────────────────────────────────────────────
   Main Component
   ───────────────────────────────────────────────────────── */
type RiskAssessmentHistoryProps = {
    onBack: () => void;
    onContinue: () => void;
    initialData?: {
        hasSubcontractors: boolean | null;
        subcontractPct: string;
        requireInsurance: boolean | null;
        collectCertificates: boolean | null;
        statesCSV: string;
        customersVisit: boolean | null;
        highRiskUsed: boolean | null;
        highRiskDesc: string;
    };
    onDataChange?: (data: {
        hasSubcontractors: boolean | null;
        subcontractPct: string;
        requireInsurance: boolean | null;
        collectCertificates: boolean | null;
        statesCSV: string;
        customersVisit: boolean | null;
        highRiskUsed: boolean | null;
        highRiskDesc: string;
    }) => void;
};

const RiskAssessmentHistory = memo(function RiskAssessmentHistory({
    onBack,
    onContinue,
    initialData,
    onDataChange,
}: RiskAssessmentHistoryProps) {
    const [state, dispatch] = useReducer(reducer, initialData || initialForm);
    const [errors, setErrors] = React.useState<ValidationErrors>({ /* Empty block */ });

    const validateForm = useCallback((): boolean => {
        const newErrors: ValidationErrors = { /* Empty block */ };
        
        if (state.hasSubcontractors === null) {
            newErrors.hasSubcontractors = "Please select if you have subcontractors";
        }
        
        if (state.hasSubcontractors === true) {
            if (!state.subcontractPct.trim()) {
                newErrors.subcontractPct = "Percentage is required when using subcontractors";
            } else if (!/^\d+$/.test(state.subcontractPct) || parseInt(state.subcontractPct) > 100) {
                newErrors.subcontractPct = "Enter a valid percentage (0-100)";
            }
            
            if (state.requireInsurance === null) {
                newErrors.requireInsurance = "Please specify if you require insurance";
            }
            
            if (state.collectCertificates === null) {
                newErrors.collectCertificates = "Please specify if you collect certificates";
            }
        }
        
        if (!state.statesCSV) {
            newErrors.statesCSV = "Please select states of operation";
        }
        
        if (state.customersVisit === null) {
            newErrors.customersVisit = "Please specify if customers visit your location";
        }
        
        if (state.highRiskUsed === true && !state.highRiskDesc.trim()) {
            newErrors.highRiskDesc = "Please describe high-risk operations";
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }, [state]);

    // Stable setters (avoid re-creates)
    const setBool = useCallback(
        (name: keyof FormState) => (v: boolean) => {
            dispatch({ type: "SET_BOOL", name, value: v });
            setErrors(prev => ({ ...prev, [name]: undefined }));
        },
        []
    );
    
    const setStr = useCallback(
        (name: keyof FormState) => (v: string) => {
            let formattedValue = v;
            if (name === 'subcontractPct') {
                formattedValue = formatPercentage(v);
            } else if (name === 'highRiskDesc') {
                formattedValue = sanitizeInput(v);
            }
            dispatch({ type: "SET_STR", name, value: formattedValue });
            setErrors(prev => ({ ...prev, [name]: undefined }));
        },
        []
    );

    const subtitle = useMemo(
        () => (
            <p className="mt-1 text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#009689]">
                Risk factors, subcontractors, and insurance history
            </p>
        ),
        []
    );



    return (
        <>
            <HeaderBar />

            <section className="w-full bg-[#F6F8FB] min-h-screen">
                <div className="mx-auto max-w-[1200px] px-2 sm:px-4 lg:px-6 xl:px-8 pb-8 sm:pb-16 pt-6 sm:pt-10">
                    <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-[280px_1fr]">
                        <div className="lg:sticky lg:top-10 lg:h-fit">
                            <StepBar
                                steps={[
                                    "Business Info",
                                    "Insurance History", 
                                    "Select Coverages",
                                    "General Liability",
                                    "Risk & Asset Details",
                                    "Coverage Preferences",
                                    "Additional Info",
                                    "Review & Submit",
                                ]}
                                active={3}
                                progressLabel="Application 40% completed"
                            />
                        </div>

                        <div className="w-full">
                            <div className="mx-auto max-w-[1080px] px-2 sm:px-4 lg:px-6 xl:px-8">
                    <h1 className="text-center font-['Segoe UI Symbol'] text-[18px] leading-[22px] sm:text-[20px] sm:leading-[24px] md:text-[24px] md:leading-[28px] lg:text-[31.5px] lg:leading-[35px] font-normal text-[#101828] px-4">
                        Risk Assessment &<span className="text-[#3D5FD1]"> History</span>
                    </h1>
                    {subtitle}
                            </div>

                            {/* Form Card */}
                            <main className="mx-auto w-full max-w-[1080px] px-2 sm:px-4 lg:px-6 xl:px-8 pb-6 sm:pb-8 md:pb-12 pt-3">
                    <div className="mx-auto w-full max-w-[588px] flex p-4 sm:p-6 lg:p-[28px] lg:pt-[27px] flex-col items-start gap-3 sm:gap-[8px] rounded-[12.75px] bg-white shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]">
                        {/* Any Subcontractors? */}
                        <YesNoGroup
                            label="Any Subcontractors or Independent Contractors?"
                            value={state.hasSubcontractors}
                            onChange={setBool("hasSubcontractors")}
                            hasError={!!errors.hasSubcontractors}
                            errorMessage={errors.hasSubcontractors}
                        />

                        {/* Percentage of Work Subcontracted */}
                        <div className="w-full">
                            <label className={labelCls}>Percentage of Work Subcontracted</label>
                            <input
                                type="text"
                                className={errors.subcontractPct ? inputErrorCls : inputCls}
                                placeholder="Enter percentage (0-100)"
                                value={state.subcontractPct}
                                onChange={(e) => setStr("subcontractPct")(e.target.value)}
                            />
                            {errors.subcontractPct && (
                                <p className="mt-1 text-xs text-red-500">{errors.subcontractPct}</p>
                            )}
                        </div>

                        {/* Require Insurance & Collect Certificates */}
                        <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 gap-4 sm:gap-3 md:gap-4 w-full">
                            <YesNoGroup
                                label="Do You Require Them to Carry Insurance?"
                                value={state.requireInsurance}
                                onChange={setBool("requireInsurance")}
                                hasError={!!errors.requireInsurance}
                                errorMessage={errors.requireInsurance}
                            />
                            <YesNoGroup
                                label="Do You Collect Certificates from Them?"
                                value={state.collectCertificates}
                                onChange={setBool("collectCertificates")}
                                hasError={!!errors.collectCertificates}
                                errorMessage={errors.collectCertificates}
                            />
                        </div>

                        {/* States of Operation (select-like input with caret) */}
                        <div className="w-full">
                            <div className="relative">
                                <label className={labelCls}>States of Operation</label>
                                <select
                                    className={cx(
                                        "h-[40px] sm:h-[36px] lg:h-[33px] w-full appearance-none rounded-[6.75px] border bg-white",
                                        "px-3 sm:px-[11.5px] pr-[36px] font-['Segoe_UI_Symbol'] text-[13px] sm:text-[12.3px] leading-[18px] sm:leading-[17.5px] ",
                                        "outline-none",
                                        errors.statesCSV 
                                            ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                                            : "border-[#E5E7EB] focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100",
                                        !state.statesCSV ? "text-[#99A1AF]" : "text-[#364153]"
                                    )}
                                    value={state.statesCSV}
                                    onChange={(e) => setStr("statesCSV")(e.target.value)}
                                    aria-label="Select states of operation"
                                >
                                    <option value="" disabled>
                                        Select States
                                    </option>
                                    {[
                                        "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA",
                                        "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD",
                                        "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ",
                                        "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC",
                                        "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY"
                                    ].map((state) => (
                                        <option key={state} value={state}>
                                            {state}
                                        </option>
                                    ))}
                                </select>
                                <svg className={caretCls} viewBox="0 0 15 15" fill="none" aria-hidden="true">
                                    <path
                                        d="M4 5.75L7.5 9.25L11 5.75"
                                        stroke="currentColor"
                                        strokeWidth="1.16667"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                                {errors.statesCSV && (
                                    <p className="mt-1 text-xs text-red-500">{errors.statesCSV}</p>
                                )}
                            </div>
                        </div>

                        {/* Customers visit location? */}
                        <YesNoGroup
                            label="Do Customers Visit Your Business Location?"
                            value={state.customersVisit}
                            onChange={setBool("customersVisit")}
                            hasError={!!errors.customersVisit}
                            errorMessage={errors.customersVisit}
                        />

                        {/* High risk used? */}
                        <YesNoGroup
                            label="Any High-Risk Operations or Equipment Used? (Optional)"
                            value={state.highRiskUsed}
                            onChange={setBool("highRiskUsed")}
                            hasError={!!errors.highRiskUsed}
                            errorMessage={errors.highRiskUsed}
                        />

                        {/* Description */}
                        <div className="w-full">
                            <div className="flex items-center gap-2">
                                <label className={labelCls}>Description of High-Risk Operations</label>
                                <span
                                    className="relative inline-flex items-center group outline-none"
                                    tabIndex={0}
                                    aria-label="High-risk operations help"
                                >
                                    <Info className="h-3 w-3 mb-[2px] text-gray-400" />
                                    <span
                                        role="tooltip"
                                        className="pointer-events-none absolute bottom-full right-0 z-20 mb-2 h-[28px] w-44 origin-bottom-right rounded-md bg-gray-900 px-2 py-1 text-[11px] leading-[14px] text-white shadow-lg opacity-0 scale-95 transition group-hover:opacity-100 group-hover:scale-100 group-focus-visible:opacity-100 group-focus-visible:scale-100 after:content-[''] after:absolute after:top-full after:right-2 after:border-[6px] after:border-transparent after:border-t-gray-900"
                                    >
                                        Describe hazardous equipment or activities
                                    </span>
                                </span>
                            </div>
                            <textarea
                                className={errors.highRiskDesc ? textareaErrorCls : textareaCls}
                                placeholder="Describe high-risk operations, equipment, or activities in detail"
                                value={state.highRiskDesc}
                                onChange={(e) => setStr("highRiskDesc")(e.target.value)}
                            />
                            {errors.highRiskDesc && (
                                <p className="mt-1 text-xs text-red-500">{errors.highRiskDesc}</p>
                            )}
                        </div>

                        {/* Footer actions */}
                        <div className="mt-4 sm:mt-3 w-full">

                            <button
                                type="button"
                                onClick={() => {
                                    if (!validateForm()) {
                                        return;
                                    }
                                    onDataChange?.(state);
                                    onContinue();
                                }}
                                className="flex h-[44px] sm:h-[41px] w-full items-center justify-center gap-[1px] self-stretch
                                 rounded-[6.75px] bg-[#3D5FD1] px-4 sm:px-[194px] py-[10px]
                                 font-['Segoe_UI_Symbol'] text-[15px] sm:text-[14px] leading-[22px] sm:leading-[21px] font-normal text-white
                                 transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-[#3D5FD1]/20"
                            >
                                Save & Continue <ArrowRight className="h-4 w-4" />
                            </button>

                            <div className="mt-2 text-center">
                                <button
                                    type="button"
                                    onClick={onBack}
                                    className="mx-auto inline-flex w-full items-center justify-center text-center
                                 font-['Segoe_UI_Symbol'] text-[13px] sm:text-[12.3px] leading-[18px] sm:leading-[17.5px] font-normal text-[#3D5FD1]
                                 underline-offset-2 hover:underline focus:outline-none"
                                >
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 20 18"
                                        className="h-[18px] w-[20px]"
                                        aria-hidden="true"
                                    >
                                        <path d="M8.97699 9.00053L12.6187 5.55053L12.0582 5.01953L7.85599 9.00053L12.0582 12.9815L12.6187 12.4505L8.97699 9.00053Z" fill="currentColor" />
                                    </svg>
                                    Back
                                </button>
                            </div>
                        </div>
                    </div>
                            </main>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
});

export default RiskAssessmentHistory;
