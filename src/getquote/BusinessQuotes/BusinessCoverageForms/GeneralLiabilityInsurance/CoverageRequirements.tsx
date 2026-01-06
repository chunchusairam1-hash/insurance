import React, {
    memo,
    useCallback,
    useMemo,
    useReducer,
    useId,
} from "react";
import { ArrowRight, Info } from "lucide-react";
import HeaderBar from "../../../../components/HeadersBar";

import StepBar from "../../../../components/StepBar";


/* ─────────────────────────────────────────────────────────
  Tiny util (keeps className building fast & zero-alloc)
────────────────────────────────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) =>
    c.filter(Boolean).join(" ");

/* ─────────────────────────────────────────────────────────
  Design tokens (Tailwind class strings)
────────────────────────────────────────────────────────── */
export const labelCls =
    "self-stretch mb-2 block font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] font-normal text-[#364153]";

export const hintCls =
    "font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#99A1AF] mb-2";


const inputCls =
    "h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white px-[11.5px] " +
    "font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#364153] " +
    "placeholder:text-[#99A1AF] outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

const inputErrorCls =
    "h-[33px] w-full rounded-[6.75px] border border-red-500 bg-white px-[11.5px] " +
    "font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#364153] " +
    "placeholder:text-[#99A1AF] outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100";

const textareaCls =
    "min-h-[60px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white p-3 " +
    "font-['Segoe_UI_Symbol'] text-[13px] leading-[19px] text-[#364153] " +
    "placeholder:text-[#99A1AF] outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

const textareaErrorCls =
    "min-h-[60px] w-full rounded-[6.75px] border border-red-500 bg-white p-3 " +
    "font-['Segoe_UI_Symbol'] text-[13px] leading-[19px] text-[#364153] " +
    "placeholder:text-[#99A1AF] outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100";

const selectBase =
    "h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white " +
    "px-[11.5px] pr-10 font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] " +
    "text-[#717182] outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100 appearance-none";

const selectErrorCls =
    "h-[33px] w-full rounded-[6.75px] border border-red-500 bg-white " +
    "px-[11.5px] pr-10 font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] " +
    "text-[#717182] outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 appearance-none";

/* Pill radio shared styles */
const pillBase =
    "flex h-[33px] w-full items-center justify-between rounded-[6.75px] border px-[12px] " +
    "bg-[#F9FAFB] text-[#717182] transition-colors font-normal text-[13px] leading-[17.5px] font-['Segoe_UI_Symbol']";
const pillOff = "border-[#F3F3F5] text-[#717182] bg-[#F9FAFB]";
const pillOn =
    "border-[#96A3F1] bg-[#F5F7FF] text-[#3D5FD1] shadow-[0_2px_6px_rgba(61,95,209,0.20)]";

/* ─────────────────────────────────────────────────────────
  State
────────────────────────────────────────────────────────── */
type FormState = {
    priorGL?: boolean | null;
    prevCarrier: string;
    policyExp: string;
    anyClaims?: boolean | null;
    claimsDesc: string;
    coverageLimit: string;
    deductible: string;
    additionalInsured: string;
    certNeeded?: boolean | null;
    policyStart: string;
    notes: string;
};

type ValidationErrors = {
    [K in keyof FormState]?: string;
};
type Action =
    | { type: "BOOL"; k: keyof FormState; v: boolean }
    | { type: "STR"; k: keyof FormState; v: string }
    | { type: "RESET" };

const initialState: FormState = {
    priorGL: true,
    prevCarrier: "",
    policyExp: "",
    anyClaims: true,
    claimsDesc: "",
    coverageLimit: "",
    deductible: "",
    additionalInsured: "",
    certNeeded: true,
    policyStart: "",
    notes: "",
};

function reducer(s: FormState, a: Action): FormState {
    switch (a.type) {
        case "BOOL":
            return s[a.k] === a.v ? s : { ...s, [a.k]: a.v };
        case "STR":
            return s[a.k] === a.v ? s : { ...s, [a.k]: a.v };
        case "RESET":
            return initialState;
        default:
            return s;
    }
}

/* ─────────────────────────────────────────────────────────
  Helper Functions
────────────────────────────────────────────────────────── */
const formatDate = (value: string): string => {
    const digits = value.replace(/\D/g, '').slice(0, 8);
    if (digits.length >= 5) {
        return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
    } else if (digits.length >= 3) {
        return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    }
    return digits;
};

const isValidDate = (dateStr: string): boolean => {
    if (!dateStr || dateStr.length !== 10) return false;
    const [day, month, year] = dateStr.split('/').map(Number);
    if (!day || !month || !year || year < 1900 || year > 2100) return false;
    if (month < 1 || month > 12) return false;
    if (day < 1 || day > 31) return false;
    return true;
};

/* ─────────────────────────────────────────────────────────
  Small, memoized building blocks (stable props → few re-renders)
────────────────────────────────────────────────────────── */

/** Radio dot used inside pills */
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

/** Two-button segmented Yes/No */
type YesNoProps = {
    label: React.ReactNode;
    value: boolean | null | undefined;
    onYes: () => void;
    onNo: () => void;
    optional?: boolean;
    hasError?: boolean;
    errorMessage?: string;
};
const YesNoGroup = memo(function YesNoGroup({
    label,
    value,
    onYes,
    onNo,
    optional,
    hasError,
    errorMessage,
}: YesNoProps) {
    const yesActive = value === true;
    const noActive = value === false;
    return (
        <div className="w-full">
            <div className="flex items-center gap-[6px]">
                <label className={labelCls}>{label}</label>
                {optional && <span className={hintCls}>(Optional)</span>}
            </div>
            <div className="grid grid-cols-2 gap-3 w-full">
                <button
                    type="button"
                    onClick={onYes}
                    className={cx(pillBase, yesActive ? pillOn : pillOff)}
                    aria-pressed={yesActive}
                >
                    <span>Yes</span>
                    <RadioDot active={!!yesActive} />
                </button>
                <button
                    type="button"
                    onClick={onNo}
                    className={cx(pillBase, noActive ? pillOn : pillOff)}
                    aria-pressed={noActive}
                >
                    <span>No</span>
                    <RadioDot active={!!noActive} />
                </button>
            </div>
            {hasError && errorMessage && (
                <p className="mt-1 text-xs text-red-500">{errorMessage}</p>
            )}
        </div>
    );
});

/** Text input */
type TextFieldProps = {
    label: React.ReactNode;
    value: string;
    onChange: (v: string) => void;
    placeholder?: string;
    optional?: boolean;
    type?: "text" | "date";
    hasError?: boolean;
    errorMessage?: string;
};
const TextField = memo(function TextField({
    label,
    value,
    onChange,
    placeholder,
    optional,
    type = "text",
    hasError,
    errorMessage,
}: TextFieldProps) {
    const id = useId();
    const change = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            let newValue = e.target.value;
            if (type === "date") {
                newValue = formatDate(newValue);
            }
            onChange(newValue);
        },
        [onChange, type]
    );
    return (
        <div className="w-full">
            <div className="flex items-center gap-[6px]">
                <label htmlFor={id} className={labelCls}>
                    {label}
                </label>
                {optional && <span className={hintCls}>(Optional)</span>}
            </div>
            <input
                id={id}
                type="text"
                inputMode={type === "date" ? "numeric" : undefined}
                className={hasError ? inputErrorCls : inputCls}
                placeholder={placeholder}
                value={value}
                onChange={change}
            />
            {hasError && errorMessage && (
                <p className="mt-1 text-xs text-red-500">{errorMessage}</p>
            )}
        </div>
    );
});

/** Textarea with optional info bubble */
type TextAreaProps = {
    label: React.ReactNode;
    value: string;
    onChange: (v: string) => void;
    placeholder?: string;
    optional?: boolean;
    info?: boolean;
    hasError?: boolean;
    errorMessage?: string;
};
const TextArea = memo(function TextArea({
    label,
    value,
    onChange,
    placeholder,
    optional,
    info,
    hasError,
    errorMessage,
}: TextAreaProps) {
    const id = useId();
    const change = useCallback(
        (e: React.ChangeEvent<HTMLTextAreaElement>) => onChange(e.target.value),
        [onChange]
    );
    return (
        <div className="w-full">
            <div className="flex items-center gap-[6px]">
                <label htmlFor={id} className={labelCls}>
                    {label}
                </label>
                {optional && <span className={hintCls}>(Optional)</span>}
                {info && <span
                    className="relative inline-flex items-center group outline-none"
                    tabIndex={0}
                    aria-label="Claims information help"
                >
                    <Info className="h-3 w-3 mb-[4px] text-gray-400" />
                    <span
                        role="tooltip"
                        className="pointer-events-none absolute bottom-full right-0 z-20 mb-2 h-[28px] w-44 origin-bottom-right rounded-md bg-gray-900 px-2 py-1 text-[11px] leading-[14px] text-white shadow-lg opacity-0 scale-95 transition group-hover:opacity-100 group-hover:scale-100 group-focus-visible:opacity-100 group-focus-visible:scale-100 after:content-[''] after:absolute after:top-full after:right-2 after:border-[6px] after:border-transparent after:border-t-gray-900"
                    >
                        Include dates, amounts, and outcomes
                    </span>
                </span>}
            </div>
            <textarea
                id={id}
                className={hasError ? textareaErrorCls : textareaCls}
                placeholder={placeholder}
                value={value}
                onChange={change}
            />
            {hasError && errorMessage && (
                <p className="mt-1 text-xs text-red-500">{errorMessage}</p>
            )}
        </div>
    );
});

/** Native select with custom caret (stable & accessible) */
type SelectFieldProps = {
    label: React.ReactNode;
    value: string;
    onChange: (v: string) => void;
    placeholder: string;
    options: ReadonlyArray<string>;
    optional?: boolean;
    hasError?: boolean;
    errorMessage?: string;
};
const SelectField = memo(function SelectField({
    label,
    value,
    onChange,
    placeholder,
    options,
    optional,
    hasError,
    errorMessage,
}: SelectFieldProps) {
    const id = useId();
    const change = useCallback(
        (e: React.ChangeEvent<HTMLSelectElement>) => onChange(e.target.value),
        [onChange]
    );
    return (
        <div className="relative w-full">
            <div className="flex items-center gap-[6px]">
                <label htmlFor={id} className={labelCls}>
                    {label}
                </label>
                {optional && <span className={hintCls}>(Optional)</span>}
            </div>

            <select id={id} className={hasError ? selectErrorCls : selectBase} value={value} onChange={change}>
                <option value="" disabled>
                    {placeholder}
                </option>
                {options.map((o) => (
                    <option key={o} value={o} className="text-[#364153]">
                        {o}
                    </option>
                ))}
            </select>

            {/* caret overlay */}
            <svg
                className="pointer-events-none absolute right-3 top-[42px] h-[14px] w-[14px] -translate-y-1/2 text-[#717182] opacity-50"
                viewBox="0 0 15 15"
                fill="none"
                aria-hidden="true"
            >
                <path
                    d="M4 5.75L7.5 9.25L11 5.75"
                    stroke="currentColor"
                    strokeWidth="1.16667"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
            {hasError && errorMessage && (
                <p className="mt-1 text-xs text-red-500">{errorMessage}</p>
            )}
        </div>
    );
});

/* ─────────────────────────────────────────────────────────
  Main screen
────────────────────────────────────────────────────────── */
type CoverageRequirementsProps = {
    onBack: () => void;
    onContinue: () => void;
    initialData?: {
        priorGL?: boolean | null;
        prevCarrier: string;
        policyExp: string;
        anyClaims?: boolean | null;
        claimsDesc: string;
        coverageLimit: string;
        deductible: string;
        additionalInsured: string;
        certNeeded?: boolean | null;
        policyStart: string;
        notes: string;
    };
    onDataChange?: (data: {
        priorGL?: boolean | null;
        prevCarrier: string;
        policyExp: string;
        anyClaims?: boolean | null;
        claimsDesc: string;
        coverageLimit: string;
        deductible: string;
        additionalInsured: string;
        certNeeded?: boolean | null;
        policyStart: string;
        notes: string;
    }) => void;
};

const CoverageRequirements = memo(function CoverageRequirements({
    onBack,
    onContinue,
    initialData,
    onDataChange,
}: CoverageRequirementsProps) {
    const [state, dispatch] = useReducer(reducer, initialData || initialState);
    const [errors, setErrors] = React.useState<ValidationErrors>({ /* Empty block */ });

    const validateForm = useCallback((): boolean => {
        const newErrors: ValidationErrors = { /* Empty block */ };
        
        if (!state.coverageLimit) {
            newErrors.coverageLimit = "Coverage limit is required";
        }
        
        if (state.certNeeded === null || state.certNeeded === undefined) {
            newErrors.certNeeded = "Please specify if certificate is needed";
        }
        
        if (!state.policyStart) {
            newErrors.policyStart = "Policy start date is required";
        } else if (!isValidDate(state.policyStart)) {
            newErrors.policyStart = "Enter a valid date (DD/MM/YYYY)";
        }
        
        if (state.policyExp && !isValidDate(state.policyExp)) {
            newErrors.policyExp = "Enter a valid date (DD/MM/YYYY)";
        }
        
        if (state.anyClaims === true && !state.claimsDesc.trim()) {
            newErrors.claimsDesc = "Please describe the claims";
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }, [state]);

    // Stable setters → subcomponents don't re-render unnecessarily
    const setBool = useCallback(
        (k: keyof FormState, v: boolean) => {
            dispatch({ type: "BOOL", k, v });
            if (errors[k]) {
                setErrors(prev => ({ ...prev, [k]: undefined }));
            }
        },
        [errors]
    );
    const setStr = useCallback(
        (k: keyof FormState, v: string) => {
            dispatch({ type: "STR", k, v });
            if (errors[k]) {
                setErrors(prev => ({ ...prev, [k]: undefined }));
            }
        },
        [errors]
    );

    const limits = useMemo(
        () =>
            [
                "$100,000",
                "$300,000",
                "$500,000",
                "$1,000,000",
                "$2,000,000",
                "$5,000,000",
            ] as const,
        []
    );
    const deductibles = useMemo(
        () => ["$0", "$500", "$1,000", "$2,500", "$5,000", "$10,000"] as const,
        []
    );

    const subtitle = useMemo(
        () => (
            <p className="mt-1 text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#009689]">
                Desired coverage and policy details
            </p>
        ),
        []
    );

    return (
        <>
            <HeaderBar />

            <section className="w-full bg-[#F6F8FB] min-h-screen">
                <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 pb-16 pt-10">
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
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
                            <div className="mx-auto max-w-[1080px] px-4 sm:px-6 lg:px-8">
                    <h1 className="text-center font-['Segoe UI Symbol'] text-[20px] leading-[24px] sm:text-[24px] sm:leading-[28px] lg:text-[31.5px] lg:leading-[35px] font-normal text-[#101828]">
                        Coverage <span className="text-[#3D5FD1]">Requirements</span>
                    </h1>
                    {subtitle}
                            </div>

                            {/* Card */}
                            <main className="mx-auto w-full max-w-[1080px] px-4 sm:px-6 lg:px-8 pb-8 sm:pb-12 pt-3">
                    <div className="mx-auto w-full max-w-[588px] flex flex-col gap-[10px] rounded-[12.75px] bg-white p-4 sm:p-[28px] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]">

                        {/* Prior GL? */}
                        <YesNoGroup
                            label="Prior General Liability Coverage?"
                            optional
                            value={state.priorGL}
                            onYes={() => setBool("priorGL", true)}
                            onNo={() => setBool("priorGL", false)}
                            hasError={!!errors.priorGL}
                            errorMessage={errors.priorGL}
                        />

                        {/* Previous carrier / Exp date */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full">
                            <TextField
                                label="Previous Carrier"
                                optional
                                placeholder="Carrier name"
                                value={state.prevCarrier}
                                onChange={(v) => setStr("prevCarrier", v)}
                                hasError={!!errors.prevCarrier}
                                errorMessage={errors.prevCarrier}
                            />
                            <TextField
                                label="Policy Expiration Date"
                                optional
                                placeholder="DD/MM/YYYY"
                                value={state.policyExp}
                                onChange={(v) => setStr("policyExp", v)}
                                type="date"
                                hasError={!!errors.policyExp}
                                errorMessage={errors.policyExp}
                            />
                        </div>

                        {/* Claims in last 5 years? */}
                        <YesNoGroup
                            label="Any Liability Claims in the Last 5 Years?"
                            optional
                            value={state.anyClaims}
                            onYes={() => setBool("anyClaims", true)}
                            onNo={() => setBool("anyClaims", false)}
                            hasError={!!errors.anyClaims}
                            errorMessage={errors.anyClaims}
                        />

                        {/* Description of claims */}
                        <TextArea
                            label="Description of Claims"
                            info
                            placeholder="Include incident date, claim amount, and resolution."
                            value={state.claimsDesc}
                            onChange={(v) => setStr("claimsDesc", v)}
                            hasError={!!errors.claimsDesc}
                            errorMessage={errors.claimsDesc}
                        />

                        {/* Coverage / Deductible */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full">
                            <SelectField
                                label="Desired Coverage Limit"
                                placeholder="Select coverage limit"
                                value={state.coverageLimit}
                                onChange={(v) => setStr("coverageLimit", v)}
                                options={limits as unknown as string[]}
                                hasError={!!errors.coverageLimit}
                                errorMessage={errors.coverageLimit}
                            />
                            <SelectField
                                label="Desired Deductible"
                                optional
                                placeholder="Select deductible"
                                value={state.deductible}
                                onChange={(v) => setStr("deductible", v)}
                                options={deductibles as unknown as string[]}
                                hasError={!!errors.deductible}
                                errorMessage={errors.deductible}
                            />
                        </div>

                        {/* Additional insured */}
                        <TextField
                            label={
                                <span className="inline-flex items-center gap-[6px]">
                                    Additional Insured Parties <span
                                        className="relative inline-flex items-center group outline-none"
                                        tabIndex={0}
                                        aria-label="Additional insured help"
                                    >
                                        <Info className="h-3 w-3  text-gray-400 " />
                                        <span
                                            role="tooltip"
                                            className="pointer-events-none absolute bottom-full right-0 z-20 mb-2 h-[28px] w-44 origin-bottom-right rounded-md bg-gray-900 px-2 py-1 text-[11px] leading-[14px] text-white shadow-lg opacity-0 scale-95 transition group-hover:opacity-100 group-hover:scale-100 group-focus-visible:opacity-100 group-focus-visible:scale-100 after:content-[''] after:absolute after:top-full after:right-2 after:border-[6px] after:border-transparent after:border-t-gray-900"
                                        >
                                            Landlords, clients, or contractors
                                        </span>
                                    </span>
                                </span>
                            }
                            optional
                            placeholder="List any additional insured parties (landlords, clients, etc.) or enter 'None'"
                            value={state.additionalInsured}
                            onChange={(v) => setStr("additionalInsured", v)}
                            hasError={!!errors.additionalInsured}
                            errorMessage={errors.additionalInsured}
                        />

                        {/* Certificate needed? */}
                        <YesNoGroup
                            label="Certificate of Insurance Needed?"
                            value={state.certNeeded}
                            onYes={() => setBool("certNeeded", true)}
                            onNo={() => setBool("certNeeded", false)}
                            hasError={!!errors.certNeeded}
                            errorMessage={errors.certNeeded}
                        />

                        {/* Policy start date */}
                        <TextField
                            label="Desired Policy Start Date"
                            placeholder="DD/MM/YYYY"
                            value={state.policyStart}
                            onChange={(v) => setStr("policyStart", v)}
                            type="date"
                            hasError={!!errors.policyStart}
                            errorMessage={errors.policyStart}
                        />

                        {/* Notes */}
                        <TextArea
                            label={
                                <span className="inline-flex items-center gap-[6px]">
                                    Notes or Special Requests <span
                                        className="relative inline-flex items-center group outline-none"
                                        tabIndex={0}
                                        aria-label="Notes help"
                                    >
                                        <Info className="h-3 w-3  text-gray-400" />
                                        <span
                                            role="tooltip"
                                            className="pointer-events-none absolute bottom-full right-0 z-20 mb-2 h-[28px] w-44 origin-bottom-right rounded-md bg-gray-900 px-2 py-1 text-[11px] leading-[14px] text-white shadow-lg opacity-0 scale-95 transition group-hover:opacity-100 group-hover:scale-100 group-focus-visible:opacity-100 group-focus-visible:scale-100 after:content-[''] after:absolute after:top-full after:right-2 after:border-[6px] after:border-transparent after:border-t-gray-900"
                                        >
                                            Special endorsements or preferences
                                        </span>
                                    </span>
                                </span>
                            }
                            optional
                            placeholder="Any special notes, endorsements, or policy preferences"
                            value={state.notes}
                            onChange={(v) => setStr("notes", v)}
                            hasError={!!errors.notes}
                            errorMessage={errors.notes}
                        />

                        {/* Actions */}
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
                                className="mx-auto  inline-flex w-full items-center justify-center  text-center
                                 font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal text-[#3D5FD1]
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
                            </main>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
});

export default CoverageRequirements;