// RiskAssessmentHistory.tsx
import React, { memo, useCallback, useMemo, useReducer, useState } from "react";
import { ArrowRight, Info } from "lucide-react";
import HeaderBar from "../../components/HeadersBar";
import { GLStepProgressBar } from "../../components/StepProgressBarLiability";

/* ─────────────────────────────────────────────────────────
   Utils
   ───────────────────────────────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) =>
    c.filter(Boolean).join(" ");

/* ─────────────────────────────────────────────────────────
   Reusable Tailwind class tokens (same visual system as before)
   ───────────────────────────────────────────────────────── */
const labelCls =
    "self-stretch mb-1 block font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] font-normal text-[#364153]";


const hintCls =
    "font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#99A1AF]";

const inputCls =
    "h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white px-3 " +
    "font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] " +
    "outline-none placeholder:text-[#99A1AF] focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

const getInputCls = (hasError?: boolean) => cx(
    inputCls,
    hasError ? "border-red-500" : ""
);

const textareaCls =
    "min-h-[60px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white p-3 " +
    "font-['Segoe_UI_Symbol'] text-[14px] leading-[19px] text-[#101828] outline-none " +
    "placeholder:text-[#99A1AF] focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

const getTextareaCls = (hasError?: boolean) => cx(
    textareaCls,
    hasError ? "border-red-500" : ""
);

const getSelectCls = (hasError?: boolean, hasValue?: boolean) => cx(
    "h-[33px] w-full appearance-none rounded-[6.75px] border bg-white",
    "px-[11.5px] pr-[36px] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px]",
    "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100",
    hasError ? "border-red-500" : "border-[#E5E7EB]",
    !hasValue ? "text-[#99A1AF]" : "text-[#364153]"
);

/* “Select-like” input (text with caret) — matches screenshot’s States field */

/* If you truly need the variable-based font family, replace the font class above with:
   [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')]
   (escape quotes appropriately for your build setup)
*/

const caretCls =
    "pointer-events-none absolute right-[11.5px] top-[40px] -translate-y-1/2 h-[14px] w-[14px] text-[#717182] opacity-50";


/* Pill radio shared styles */
const pillBase =
    "flex h-[33px] w-full items-center justify-between rounded-[6.75px] border px-[12px] \
   bg-[#F9FAFB] text-[#717182] transition-colors \
   font-normal text-[13px] leading-[17.5px] font-['Segoe_UI_Symbol']";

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
    hasSubcontractors?: string;
    subcontractPct?: string;
    requireInsurance?: string;
    collectCertificates?: string;
    statesCSV?: string;
    customersVisit?: string;
    highRiskUsed?: string;
    highRiskDesc?: string;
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
    error?: string;
    required?: boolean;
};
const YesNoGroup = memo(function YesNoGroup({
    label,
    value,
    onChange,
    className,
    error,
    required,
}: YesNoGroupProps) {
    const yesActive = value === true;
    const noActive = value === false;
    const onYes = useCallback(() => onChange(true), [onChange]);
    const onNo = useCallback(() => onChange(false), [onChange]);

    return (
        <div className={cx("w-full", className)}>
            <label className={labelCls}>{label}{required && " *"}</label>
            <div className="grid grid-cols-2 gap-2 sm:gap-3 w-full">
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
            {error && (
                <p className="mt-1 text-[12px] text-red-500">{error}</p>
            )}
        </div>
    );
});

/** Text input (memo) */
type TextFieldProps = {
    label: React.ReactNode;
    placeholder?: string;
    value: string;
    onChange: (v: string) => void;
    type?: string;
    error?: string;
    required?: boolean;
};
const TextField = memo(function TextField({
    label,
    placeholder,
    value,
    onChange,
    type = "text",
    error,
    required,
}: TextFieldProps) {
    const change = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value),
        [onChange]
    );
    return (
        <div>
            <label className={labelCls}>{label}{required && " *"}</label>
            <input
                type={type}
                className={getInputCls(!!error)}
                placeholder={placeholder}
                value={value}
                onChange={change}
            />
            {error && (
                <p className="mt-1 text-[12px] text-red-500">{error}</p>
            )}
        </div>
    );
});

/** “Select-like” text input with caret (matches screenshot States of Operation) */
const StatesSelect = memo(function StatesSelect({
    label,
    value,
    onChange,
    error,
    required,
}: {
    label: React.ReactNode;
    value: string;
    onChange: (v: string) => void;
    error?: string;
    required?: boolean;
}) {
    const change = useCallback(
        (e: React.ChangeEvent<HTMLSelectElement>) => onChange(e.target.value),
        [onChange]
    );

    const states = [
        "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA",
        "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD",
        "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ",
        "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC",
        "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY"
    ];

    return (
        <div className="relative">
            <label className={labelCls}>{label}{required && " *"}</label>
            <select
                className={getSelectCls(!!error, !!value)}
                value={value}
                onChange={change}
            >
                <option value="" disabled>
                    Select States
                </option>
                {states.map((state) => (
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
            {error && (
                <p className="mt-1 text-[12px] text-red-500">{error}</p>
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
    const [errors, setErrors] = useState<ValidationErrors>({ /* Empty block */ });

    // Helper functions for formatting
    const formatPercentage = useCallback((value: string): string => {
        // Remove non-numeric characters except decimal point
        const cleaned = value.replace(/[^0-9.]/g, '');
        // Ensure only one decimal point
        const parts = cleaned.split('.');
        if (parts.length > 2) {
            return parts[0] + '.' + parts.slice(1).join('');
        }
        // Limit to 2 decimal places
        if (parts[1] && parts[1].length > 2) {
            return parts[0] + '.' + parts[1].substring(0, 2);
        }
        return cleaned;
    }, []);

    // Stable setters (avoid re-creates)
    const setBool = useCallback(
        (name: keyof FormState) => (v: boolean) => {
            dispatch({ type: "SET_BOOL", name, value: v });
            if (errors[name as keyof ValidationErrors]) {
                setErrors(prev => ({ ...prev, [name]: undefined }));
            }
        },
        [errors]
    );
    
    const setStr = useCallback(
        (name: keyof FormState) => (v: string) => {
            let formattedValue = v;
            
            // Apply formatting based on field type
            if (name === 'subcontractPct') {
                formattedValue = formatPercentage(v);
            } else if (name === 'highRiskDesc') {
                // Limit description to 500 characters
                formattedValue = v.substring(0, 500);
            }
            
            dispatch({ type: "SET_STR", name, value: formattedValue });
            if (errors[name as keyof ValidationErrors]) {
                setErrors(prev => ({ ...prev, [name]: undefined }));
            }
        },
        [errors, formatPercentage]
    );

    const validateForm = useCallback((): boolean => {
        const newErrors: ValidationErrors = { /* Empty block */ };

        // Validate subcontractors question (required)
        if (state.hasSubcontractors === null) {
            newErrors.hasSubcontractors = "Please select if you have subcontractors";
        }

        // Validate subcontractor percentage (conditional)
        if (state.hasSubcontractors === true) {
            if (!state.subcontractPct.trim()) {
                newErrors.subcontractPct = "Percentage is required when using subcontractors";
            } else {
                const pct = Number(state.subcontractPct);
                if (isNaN(pct)) {
                    newErrors.subcontractPct = "Please enter a valid number";
                } else if (pct < 0) {
                    newErrors.subcontractPct = "Percentage cannot be negative";
                } else if (pct > 100) {
                    newErrors.subcontractPct = "Percentage cannot exceed 100%";
                } else if (pct === 0) {
                    newErrors.subcontractPct = "Percentage must be greater than 0% if using subcontractors";
                }
            }

            // Validate insurance requirement (conditional)
            if (state.requireInsurance === null) {
                newErrors.requireInsurance = "Please select if you require insurance from subcontractors";
            }

            // Validate certificate collection (conditional)
            if (state.collectCertificates === null) {
                newErrors.collectCertificates = "Please select if you collect certificates from subcontractors";
            }
        } else if (state.hasSubcontractors === false) {
            // Clear subcontractor-related fields when "No" is selected
            if (state.subcontractPct.trim()) {
                dispatch({ type: "SET_STR", name: "subcontractPct", value: "" });
            }
            if (state.requireInsurance !== null) {
                dispatch({ type: "SET_BOOL", name: "requireInsurance", value: null });
            }
            if (state.collectCertificates !== null) {
                dispatch({ type: "SET_BOOL", name: "collectCertificates", value: null });
            }
        }

        // Validate states of operation (required)
        if (!state.statesCSV.trim()) {
            newErrors.statesCSV = "Please select your state of operation";
        }

        // Validate customer visits (required)
        if (state.customersVisit === null) {
            newErrors.customersVisit = "Please select if customers visit your business location";
        }

        // Validate high-risk operations description (conditional)
        if (state.highRiskUsed === true) {
            if (!state.highRiskDesc.trim()) {
                newErrors.highRiskDesc = "Please describe the high-risk operations when 'Yes' is selected";
            } else if (state.highRiskDesc.trim().length < 10) {
                newErrors.highRiskDesc = "Description must be at least 10 characters long";
            } else if (state.highRiskDesc.trim().length > 500) {
                newErrors.highRiskDesc = "Description cannot exceed 500 characters";
            }
        } else if (state.highRiskUsed === false && state.highRiskDesc.trim()) {
            // Clear description when "No" is selected
            dispatch({ type: "SET_STR", name: "highRiskDesc", value: "" });
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }, [state]);

    const handleContinue = useCallback(() => {
        if (validateForm()) {
            onDataChange?.(state);
            onContinue();
        }
    }, [validateForm, onDataChange, onContinue, state]);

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

            <div className="min-h-[1248px] bg-[#F9FAFB]">
                <GLStepProgressBar step={1} />

                {/* Title */}
                <div className="mx-auto max-w-[1080px] px-4 sm:px-6 lg:px-8">
                    <h1 className="text-center font-['Segoe UI Symbol'] text-[20px] leading-[24px] sm:text-[24px] sm:leading-[28px] lg:text-[31.5px] lg:leading-[35px] font-normal text-[#101828]">
                        Risk Assessment &<span className="text-[#3D5FD1]"> History</span>
                    </h1>
                    {subtitle}
                </div>

                {/* Form Card */}
                <main className="mx-auto w-full max-w-[1080px] px-4 sm:px-6 lg:px-8 pb-12 pt-6">
                    <div className="mx-auto w-full max-w-[588px] flex p-6 sm:p-8 flex-col items-start gap-6 rounded-[12.75px] bg-white shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]">
                        {/* Any Subcontractors? */}
                        <YesNoGroup
                            label="Any Subcontractors or Independent Contractors?"
                            value={state.hasSubcontractors}
                            onChange={setBool("hasSubcontractors")}
                            error={errors.hasSubcontractors}
                            required
                        />

                        {/* Percentage of Work Subcontracted */}
                        <div className="w-full">
                            <TextField
                                label="Percentage of Work Subcontracted"
                                placeholder="Enter percentage (0-100)"
                                value={state.subcontractPct}
                                onChange={setStr("subcontractPct")}
                                type="text"
                                error={errors.subcontractPct}
                                required={state.hasSubcontractors === true}
                            />
                            {state.subcontractPct && !errors.subcontractPct && Number(state.subcontractPct) > 0 && (
                                <p className="mt-2 text-[12px] text-green-600">
                                    {state.subcontractPct}% of work will be subcontracted
                                </p>
                            )}
                        </div>

                        {/* Require Insurance & Collect Certificates */}
                        {state.hasSubcontractors === true && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 w-full">
                                <YesNoGroup
                                    label="Do You Require Them to Carry Insurance?"
                                    value={state.requireInsurance}
                                    onChange={setBool("requireInsurance")}
                                    error={errors.requireInsurance}
                                    required
                                />
                                <YesNoGroup
                                    label="Do You Collect Certificates from Them?"
                                    value={state.collectCertificates}
                                    onChange={setBool("collectCertificates")}
                                    error={errors.collectCertificates}
                                    required
                                />
                            </div>
                        )}

                        {/* States of Operation (select-like input with caret) */}
                        <div className="w-full">
                            <StatesSelect
                                label="States of Operation"
                                value={state.statesCSV}
                                onChange={setStr("statesCSV")}
                                error={errors.statesCSV}
                                required
                            />
                        </div>

                        {/* Customers visit location? */}
                        <YesNoGroup
                            label="Do Customers Visit Your Business Location?"
                            value={state.customersVisit}
                            onChange={setBool("customersVisit")}
                            error={errors.customersVisit}
                            required
                        />

                        {/* High risk used? */}
                        <div className="w-full">
                            <div className="flex items-center gap-2 mb-3">
                                <label className={labelCls}>Any High-Risk Operations or Equipment Used?</label>
                                <span className={hintCls}>(Optional)</span>
                            </div>
                            <div className="grid grid-cols-2 gap-3 w-full">
                                <button
                                    type="button"
                                    onClick={() => setBool("highRiskUsed")(true)}
                                    className={cx(
                                        pillBase,
                                        state.highRiskUsed === true ? pillOn : pillOff
                                    )}
                                    aria-pressed={state.highRiskUsed === true}
                                >
                                    <span>Yes</span>
                                    <RadioDot active={state.highRiskUsed === true} />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setBool("highRiskUsed")(false)}
                                    className={cx(
                                        pillBase,
                                        state.highRiskUsed === false ? pillOn : pillOff
                                    )}
                                    aria-pressed={state.highRiskUsed === false}
                                >
                                    <span>No</span>
                                    <RadioDot active={state.highRiskUsed === false} />
                                </button>
                            </div>
                        </div>

                        {/* Description */}
                        <div className="w-full">
                            <div className="flex items-center gap-2 mb-3">
                                <label className={labelCls}>
                                    Description of High-Risk Operations
                                    {state.highRiskUsed === true && " *"}
                                </label>
                                <span
                                    className="relative inline-flex items-center group outline-none"
                                    tabIndex={0}
                                    aria-label="Describe high-risk operations in detail"
                                >
                                    <Info className="h-3 w-3 text-gray-400" />
                                    <span
                                        role="tooltip"
                                        className="pointer-events-none absolute bottom-full right-0 z-20 mb-2 h-[28px] w-48 origin-bottom-right rounded-md bg-gray-900 px-2 py-1 text-[11px] leading-[14px] text-white shadow-lg opacity-0 scale-95 transition group-hover:opacity-100 group-hover:scale-100 group-focus-visible:opacity-100 group-focus-visible:scale-100 after:content-[''] after:absolute after:top-full after:right-2 after:border-[6px] after:border-transparent after:border-t-gray-900"
                                    >
                                        Include equipment, activities, or processes
                                    </span>
                                </span>
                            </div>
                            <textarea
                                className={getTextareaCls(!!errors.highRiskDesc)}
                                placeholder="Describe high-risk operations, equipment, or activities in detail (minimum 10 characters)"
                                value={state.highRiskDesc}
                                onChange={(e) => setStr("highRiskDesc")(e.target.value)}
                                maxLength={500}
                            />
                            <div className="flex justify-between items-center mt-2">
                                {errors.highRiskDesc ? (
                                    <p className="text-[12px] text-red-500">{errors.highRiskDesc}</p>
                                ) : state.highRiskDesc.length > 0 && state.highRiskDesc.length >= 10 ? (
                                    <p className="text-[12px] text-green-600">
                                        ✓ Description looks good
                                    </p>
                                ) : (
                                    <span></span>
                                )}
                                <span className="text-[12px] text-gray-400">
                                    {state.highRiskDesc.length}/500
                                </span>
                            </div>
                        </div>

                        {/* Footer actions */}
                        <div className="mt-6 w-full space-y-4">
                            <button
                                type="button"
                                onClick={handleContinue}
                                className="flex h-[41px] w-full items-center justify-center gap-2 self-stretch
                                 rounded-[6.75px] bg-[#3D5FD1] px-4 sm:px-6 py-[10px]
                                 font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] leading-[19px] sm:leading-[21px] font-normal text-white
                                 transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-[#3D5FD1]/20"
                            >
                                Save & Continue <ArrowRight className="h-4 w-4" />
                            </button>

                            <div className="text-center">
                                <button
                                    type="button"
                                    onClick={onBack}
                                    className="inline-flex items-center justify-center gap-2 text-center
                                 font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal text-[#3D5FD1]
                                 hover:underline transition-colors focus:outline-none"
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
        </>
    );
});

export default RiskAssessmentHistory;
