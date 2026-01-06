import { Info } from "lucide-react";
import React, { memo, useCallback, useMemo, useReducer, useState } from "react";
import {
    validateDateFormat,
    validateCarrierName,
    validateDescription,
    validateRequired
} from "../../components/shared/ValidationUtils";

/* ─────────────────────────────
   Utilities
   ───────────────────────────── */
const cx = (...p: Array<string | false | undefined | null>) => p.filter(Boolean).join(" ");

type YN = "yes" | "no" | "";

/* ─────────────────────────────
   State
   ───────────────────────────── */
type State = {
    hasExisting: YN;
    currentCarrier: string;
    policyExpiry: string; // DD/MM/YYYY
    hasClaims5Y: YN;
    claimsDesc: string;
    coverageStart: string; // DD/MM/YYYY
    coverageLimit: string;
    deductible: string;
    notes: string;
};

type ValidationErrors = {
    hasExisting?: string;
    currentCarrier?: string;
    policyExpiry?: string;
    hasClaims5Y?: string;
    claimsDesc?: string;
    coverageStart?: string;
    coverageLimit?: string;
    deductible?: string;
    notes?: string;
};

type Action = { type: "SET"; name: keyof State; value: State[keyof State] };

const initial: State = {
    hasExisting: "yes",
    currentCarrier: "",
    policyExpiry: "",
    hasClaims5Y: "yes",
    claimsDesc: "",
    coverageStart: "",
    coverageLimit: "$2,000,000",
    deductible: "$1,500",
    notes: "",
};

function reducer(s: State, a: Action): State {
    if (a.type === "SET") {
        // Only mutate the changed key to reduce re-renders of memoized children
        if (s[a.name] === a.value) return s;
        return { ...s, [a.name]: a.value };
    }
    return s;
}

/* ─────────────────────────────
   Field Primitives (memoized)
   ───────────────────────────── */

type LabelProps = {
    htmlFor?: string;
    children: React.ReactNode;
    optional?: boolean;
    rightHint?: React.ReactNode;
};

const Label = memo(({ htmlFor, children, optional, rightHint }: LabelProps) => (
    <div className="flex items-center justify-between self-stretch">
        <label
            htmlFor={htmlFor}
            className="text-[#364153] text-[14px] leading-[17.5px] font-normal font-['Segoe_UI_Symbol'] flex items-center gap-1"
        >
            {children}{" "}
            {optional && (
                <span className="text-[#99A1AF] text-[14px] leading-[17.5px] font-normal font-['Segoe_UI_Symbol']">
                    (Optional)
                </span>
            )}
            {rightHint}
        </label>
    </div>
));
Label.displayName = "Label";

type PillOption = { label: string; value: YN };

const TogglePills = memo(function TogglePills({
    value,
    onChange,
    options,
    hasError,
}: {
    value: YN;
    name: string;
    options: PillOption[];
    onChange: (v: YN) => void;
    hasError?: boolean;
}) {
    return (
        <div className="grid grid-cols-2 gap-3">
            {options.map((opt) => {
                const active = value === opt.value;

                // Base + active/idle styles aligned with `Radio`
                const base =
                    "flex w-full h-[33px] items-start justify-between rounded-[6.75px] border bg-[#F9FAFB] " +
                    "px-[11px] pt-[6px] pb-[8px] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px]";
                const activeCls = "border-[#8EC5FF] text-[#3D5FD1] bg-white";
                const idleCls = hasError ? "border-red-500 text-[#717182]" : "border-[#E5E7EB] text-[#717182]";

                return (
                    <button
                        key={opt.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onChange(opt.value)}
                        className={[base, active ? activeCls : idleCls].join(" ")}
                    >
                        <span>{opt.label}</span>

                        {/* radio indicator (same as Radio) */}
                        <span
                            className={[
                                "inline-flex h-[18px] w-[18px] items-center justify-center rounded-full border",
                                active ? "border-[#3D5FD1]" : hasError ? "border-red-500" : "border-[#D1D5DB]",
                            ].join(" ")}
                            aria-hidden
                        >
                            <span
                                className={[
                                    "h-[10px] w-[10px] rounded-full",
                                    active ? "bg-[#3D5FD1]" : "bg-transparent",
                                ].join(" ")}
                            />
                        </span>
                    </button>
                );
            })}
        </div>
    );
});


type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
    label?: string;
    optional?: boolean;
    hintRight?: React.ReactNode;
    error?: string;
};

const Input = memo(function Input({
    id,
    label,
    optional,
    hintRight,
    className,
    error,
    ...rest
}: InputProps) {
    return (
        <div className="space-y-2">
            {label && (
                <Label htmlFor={id} optional={optional} rightHint={hintRight}>
                    {label}
                </Label>
            )}
            <input
                id={id}
                className={cx(
                    // exact spec from your CSS
                    "flex h-[33px] w-full items-center self-stretch",
                    "px-3 py-2",
                    "rounded-[6.75px] border bg-white",
                    "text-[#717182] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal",
                    // keep good focus states
                    "outline-none focus:ring-2 focus:ring-[#3D5FD1]/20",
                    error ? "border-red-500 focus:border-red-500" : "border-[#E5E7EB] focus:border-[#3D5FD1]",
                    className
                )}
                {...rest}
            />
            {error && (
                <p className="text-red-500 text-xs mt-1">{error}</p>
            )}
        </div>
    );
});


type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement> & {
    label?: string;
    optional?: boolean;
    error?: string;
};

const Select = memo(function Select({
    id,
    label,
    optional,
    className,
    children,
    error,
    ...rest
}: SelectProps) {
    return (
        <div className="space-y-2 w-full">
            {label && <Label htmlFor={id} optional={optional}>{label}</Label>}
            <div className="relative self-stretch">
                <select
                    id={id}
                    className={cx(
                        // exact spec
                        "h-[33px] w-full appearance-none",
                        "rounded-[6.75px] border bg-white",
                        "px-[11.5px] text-left",
                        "text-[#717182] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal",
                        "outline-none focus:ring-2 focus:ring-[#3D5FD1]/20",
                        error ? "border-red-500 focus:border-red-500" : "border-[#E5E7EB] focus:border-[#3D5FD1]",
                        className
                    )}
                    {...rest}
                >
                    {children}
                </select>

                {/* Chevron - 14x14, 50% opacity, positioned at 11.5px from right */}
                <div className="pointer-events-none absolute right-[11.5px] top-1/2 -translate-y-1/2 opacity-50">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
                        <path
                            d="M7 10l5 5 5-5"
                            stroke="#717182"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </div>
            </div>
            {error && (
                <p className="text-red-500 text-xs mt-1">{error}</p>
            )}
        </div>
    );
});


type TextAreaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
    label?: string;
    optional?: boolean;
    hintRight?: React.ReactNode;
    error?: string;
};

const TextArea = memo(function TextArea({
    id,
    label,
    optional,
    hintRight,
    className,
    onChange,
    error,
    ...rest
}: TextAreaProps) {
    // prevent newlines so it stays one line
    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter") e.preventDefault();
    };

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        if (e.target.value.includes("\n")) {
            e.target.value = e.target.value.replace(/\r?\n/g, " ");
        }
        onChange?.(e);
    };

    return (
        <div className="space-y-2 w-full">
            {label && (
                <Label htmlFor={id} optional={optional} rightHint={hintRight}>
                    {label}
                </Label>
            )}
            <textarea
                id={id}
                rows={1}
                onKeyDown={handleKeyDown}
                onChange={handleChange}
                className={cx(
                    // exact spec + single-line, no scroll
                    "flex h-[55px] w-full items-center self-stretch",
                    "px-3 py-2",
                    "rounded-[6.75px] border bg-white",
                    "text-[#717182] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal",
                    // remove scrollbars & keep one line
                    "whitespace-nowrap overflow-hidden resize-none",
                    // focus treatment
                    "outline-none focus:ring-2 focus:ring-[#3D5FD1]/20",
                    error ? "border-red-500 focus:border-red-500" : "border-[#E5E7EB] focus:border-[#3D5FD1]",
                    className
                )}
                {...rest}
            />
            {error && (
                <p className="text-red-500 text-xs mt-1">{error}</p>
            )}
        </div>
    );
});



/* ─────────────────────────────
   Main Component
   ───────────────────────────── */

const moneyOptions = [
    "$250,000",
    "$500,000",
    "$1,000,000",
    "$2,000,000",
    "$3,000,000",
    "$5,000,000",
];

const deductibleOptions = ["$500", "$1,000", "$1,500", "$2,500", "$5,000"];

export type CoveragePreferencesProps = {
    onBack?: () => void;
    onContinue?: (data: State) => void;
};

export default function CoveragePreferencesCard({ onBack, onContinue }: CoveragePreferencesProps = { /* Empty block */ }) {
    const [state, dispatch] = useReducer(reducer, initial);
    const [errors, setErrors] = useState<ValidationErrors>({ /* Empty block */ });

    const setField = useCallback(
        <K extends keyof State>(name: K) =>
            (value: State[K]) => {
                // Input filtering for date fields
                if ((name === 'policyExpiry' || name === 'coverageStart') && typeof value === 'string') {
                    // Only allow digits and slashes
                    let filtered = value.replace(/[^0-9/]/g, '');

                    // Auto-format DD/MM/YYYY
                    if (filtered.length >= 2 && !filtered.includes('/')) {
                        filtered = filtered.slice(0, 2) + '/' + filtered.slice(2);
                    }
                    if (filtered.length >= 5 && filtered.split('/').length === 2) {
                        const parts = filtered.split('/');
                        filtered = parts[0] + '/' + parts[1].slice(0, 2) + '/' + parts[1].slice(2);
                    }
                    if (filtered.length > 10) {
                        filtered = filtered.slice(0, 10);
                    }
                    value = filtered as State[K];
                }

                // Character limits for text fields
                if (name === 'currentCarrier' && typeof value === 'string' && value.length > 50) {
                    value = value.slice(0, 50) as State[K];
                }
                if (name === 'claimsDesc' && typeof value === 'string' && value.length > 1000) {
                    value = value.slice(0, 1000) as State[K];
                }
                if (name === 'notes' && typeof value === 'string' && value.length > 500) {
                    value = value.slice(0, 500) as State[K];
                }

                // Clear dependent fields when parent selection changes
                if (name === 'hasExisting' && value === 'no') {
                    dispatch({ type: "SET", name: 'currentCarrier', value: '' });
                    dispatch({ type: "SET", name: 'policyExpiry', value: '' });
                }
                if (name === 'hasClaims5Y' && value === 'no') {
                    dispatch({ type: "SET", name: 'claimsDesc', value: '' });
                }

                dispatch({ type: "SET", name, value });

                // Clear error when user starts typing
                if (errors[name as keyof ValidationErrors]) {
                    setErrors(prev => ({ ...prev, [name]: undefined }));
                }
            },
        [errors]
    );

    const yesNo = useMemo<PillOption[]>(
        () => [
            { label: "Yes", value: "yes" },
            { label: "No", value: "no" },
        ],
        []
    );

    const validateForm = useCallback((): boolean => {
        const newErrors: ValidationErrors = { /* Empty block */ };

        // Validate existing insurance selection
        const hasExistingError = validateRequired(state.hasExisting, "Existing property insurance selection");
        if (hasExistingError) newErrors.hasExisting = "Please select if you have existing property insurance";

        // Validate current carrier
        const isCarrierRequired = state.hasExisting === "yes";
        const carrierError = validateCarrierName(state.currentCarrier, isCarrierRequired);
        if (isCarrierRequired && !state.currentCarrier.trim()) {
            newErrors.currentCarrier = "Current carrier is required when you have existing insurance";
        } else if (carrierError) {
            newErrors.currentCarrier = carrierError;
        }

        // Validate policy expiry date
        const isPolicyExpiryRequired = state.hasExisting === "yes" && state.currentCarrier.trim();
        if (isPolicyExpiryRequired && !state.policyExpiry.trim()) {
            newErrors.policyExpiry = "Policy expiration date is required when carrier is specified";
        } else if (state.policyExpiry.trim()) {
            const expiryResult = validateDateFormat(state.policyExpiry, { allowPast: false });
            if (!expiryResult.isValid) {
                newErrors.policyExpiry = expiryResult.error === "Date cannot be in the past"
                    ? "Policy expiration date cannot be in the past"
                    : expiryResult.error;
            }
        }

        // Validate prior claims selection
        if (!state.hasClaims5Y) {
            newErrors.hasClaims5Y = "Please select if you have prior claims in the last 5 years";
        }

        // Validate claims description
        if (state.hasClaims5Y === "yes") {
            if (!state.claimsDesc.trim()) {
                newErrors.claimsDesc = "Please describe your past claims";
            } else if (state.claimsDesc.trim().length < 10) {
                newErrors.claimsDesc = "Please provide more details about your claims (minimum 10 characters)";
            } else if (state.claimsDesc.length > 1000) {
                newErrors.claimsDesc = "Claims description cannot exceed 1000 characters";
            }
        }

        // Validate coverage start date
        if (!state.coverageStart.trim()) {
            newErrors.coverageStart = "Coverage start date is required";
        } else {
            const startResult = validateDateFormat(state.coverageStart, { maxDaysInPast: 90 });
            if (!startResult.isValid) newErrors.coverageStart = startResult.error;
        }

        // Validate coverage limit
        if (!state.coverageLimit) {
            newErrors.coverageLimit = "Please select a coverage limit";
        }

        // Validate deductible
        if (!state.deductible) {
            newErrors.deductible = "Please select a deductible amount";
        }

        // Validate notes character limit
        const notesError = validateDescription(state.notes, "Notes", { maxLength: 500 });
        if (notesError) newErrors.notes = notesError;

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }, [state]);

    const onSubmit = useCallback((e: React.FormEvent) => {
        e.preventDefault();
        if (validateForm()) {
            onContinue?.(state);
        }
    }, [state, onContinue, validateForm]);

    return (
        <div className="min-h-screen bg-[#F6F8FB] py-4 sm:py-8 px-4 sm:px-0">
            <div className="mx-auto mb-4 sm:mb-6 text-center">
                <h1 className="text-[#101828] text-center font-['Segoe_UI_Symbol'] text-[24px] sm:text-[31.5px] leading-[28px] sm:leading-[35px] font-normal self-stretch">
                    Coverage Preferences
                </h1>

                <p className="mt-1 text-[#009689] text-center font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px] font-normal">
                    Current coverage &amp; Desired coverage and limits
                </p>

            </div>

            <form
                onSubmit={onSubmit}
                className="mx-auto max-w-[588px] w-full self-stretch
             flex flex-col items-start gap-[10px] sm:gap-[13px]
             pt-[20px] sm:pt-[27px] px-[16px] sm:px-[28px] pb-[20px] sm:pb-[28px]
             rounded-[12.75px] bg-white
             border border-[#E7E9F2]
             shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]"
            >
                {/* Existing Property Insurance */}
                <div className="space-y-2 w-full">
                    <Label>Existing Property Insurance?</Label>
                    <TogglePills
                        name="hasExisting"
                        value={state.hasExisting}
                        options={yesNo}
                        onChange={setField("hasExisting")}
                        hasError={!!errors.hasExisting}
                    />
                    {errors.hasExisting && (
                        <p className="text-red-500 text-xs mt-1">{errors.hasExisting}</p>
                    )}
                </div>

                {/* Carrier & Expiration date */}
                <div className="mt-1 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                        id="carrier"
                        label="Current Carrier"
                        optional={state.hasExisting !== "yes"}
                        placeholder="Enter current carrier"
                        value={state.currentCarrier}
                        onChange={(e) => setField("currentCarrier")(e.target.value)}
                        error={errors.currentCarrier}
                    />
                    <Input
                        id="expiry"
                        label="Current Policy Expiration Date"
                        optional={state.hasExisting !== "yes" || !state.currentCarrier.trim()}
                        placeholder="DD/MM/YYYY"
                        inputMode="numeric"
                        value={state.policyExpiry}
                        onChange={(e) => setField("policyExpiry")(e.target.value)}
                        error={errors.policyExpiry}
                    />
                </div>

                {/* Prior Claims */}
                <div className="mt-1 space-y-2 w-full">
                    <Label>Any Prior Property Claims in Last 5 Years?</Label>
                    <TogglePills
                        name="hasClaims5Y"
                        value={state.hasClaims5Y}
                        options={yesNo}
                        onChange={setField("hasClaims5Y")}
                        hasError={!!errors.hasClaims5Y}
                    />
                    {errors.hasClaims5Y && (
                        <p className="text-red-500 text-xs mt-1">{errors.hasClaims5Y}</p>
                    )}
                </div>

                {/* Claims description */}
                <TextArea
                    id="claimsDesc"
                    label="Description of Past Claims"
                    optional={state.hasClaims5Y !== "yes"}
                    placeholder="Describe past claims (date, cause, amount paid, etc.)"
                    className="mt-2"
                    value={state.claimsDesc}
                    onChange={(e) => setField("claimsDesc")(e.target.value)}
                    error={errors.claimsDesc}
                    hintRight={
                        <span className="text-[#99A1AF] text-[12px]">
                            {state.claimsDesc.length}/1000
                        </span>
                    }
                />

                {/* Start date */}
                <div className="mt-1">
                    <Input
                        id="startDate"
                        label="Desired Coverage Start Date"
                        placeholder="DD/MM/YYYY"
                        inputMode="numeric"
                        value={state.coverageStart}
                        onChange={(e) => setField("coverageStart")(e.target.value)}
                        error={errors.coverageStart}
                    />
                </div>

                {/* Coverage limit & Deductible */}
                <div className="mt-1 w-full grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Select
                        id="coverageLimit"
                        label="Desired Coverage Limit"
                        value={state.coverageLimit}
                        onChange={(e) => setField("coverageLimit")(e.target.value)}
                        error={errors.coverageLimit}
                    >
                        {moneyOptions.map((m) => (
                            <option key={m} value={m}>
                                {m}
                            </option>
                        ))}
                    </Select>

                    <Select
                        id="deductible"
                        label="Desired Deductible"
                        value={state.deductible}
                        onChange={(e) => setField("deductible")(e.target.value)}
                        error={errors.deductible}
                    >
                        {deductibleOptions.map((d) => (
                            <option key={d} value={d}>
                                {d}
                            </option>
                        ))}
                    </Select>
                </div>

                {/* Notes */}
                <TextArea
                    id="notes"
                    label="Special Requirements or Notes"
                    optional
                    hintRight={
                        <div className="flex items-center gap-2">
                            <span className="text-[#99A1AF] text-[12px]">
                                {state.notes.length}/500
                            </span>
                            <div className="relative group">
                                <Info className="h-3 w-3 text-gray-400 cursor-help" />
                                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-64 p-2 bg-gray-900 text-white text-xs rounded-md opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
                                    <div className="text-center">
                                        Mention any unique business risks, special equipment, or additional coverage requirements
                                    </div>
                                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                                </div>
                            </div>
                        </div>
                    }
                    placeholder="Describe any special requirements, unique risks, or additional coverage needs"
                    className="mt-2"
                    value={state.notes}
                    onChange={(e) => setField("notes")(e.target.value)}
                    error={errors.notes}
                />

                {/* Actions */}
                <div className="mt-3 w-full">
                    <button
                        type="submit"
                        className={cx(
                            "inline-flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#3D5FD1] px-4 py-3",
                            "text-white text-[13px] sm:text-[14px] leading-[18px] sm:leading-[20px] font-medium",
                            "hover:brightness-105 focus:outline-none focus:ring-2 focus:ring-[#3D5FD1]/30 active:translate-y-[0.5px]"
                        )}
                    >
                        <span>Save &amp; Continue</span>
                        <svg width="16" height="16" className="sm:w-[18px] sm:h-[18px]" viewBox="0 0 24 24" fill="none" aria-hidden>
                            <path d="M5 12h14M13 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </button>

                    <button
                        type="button"
                        className="mx-auto mt-2 flex items-center justify-center text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px] text-[#3D5FD1] hover:underline underline-offset-2"
                        onClick={onBack || (() => window.history.back())}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="16" viewBox="0 0 20 18" fill="none" className="h-4 w-4 sm:h-5 sm:w-5">
                            <path d="M8.97747 9.00053L12.6191 5.55053L12.0586 5.01953L7.85647 9.00053L12.0586 12.9815L12.6191 12.4505L8.97747 9.00053Z" fill="#3D5FD1" />
                        </svg>
                        Back
                    </button>
                </div>
            </form>
        </div>
    );
}
