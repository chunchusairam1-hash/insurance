import React, { memo, useCallback, useMemo, useReducer } from "react";
import { Building2 } from "lucide-react";
import HeaderBar from "../../../components/HeadersBar";
import StepBar from "../../../components/StepBar";



/* =========================
   Types & State
   ========================= */
type BopState = {
    tenure: "" | "Own" | "Rent";
    address: string;
    sqft: string;
    construction: string;
    yearBuilt: string;
    bppValue: string;
};

type ValidationErrors = {
    [K in keyof BopState]?: string;
};

type CombinedState = {
    formData: BopState;
    errors: ValidationErrors;
};

type Action =
    | { type: "SET"; name: keyof BopState; value: string }
    | { type: "SET_TENURE"; value: "Own" | "Rent" }
    | { type: "SET_ERRORS"; errors: ValidationErrors };

const initialState: BopState = {
    tenure: "",
    address: "",
    sqft: "",
    construction: "Frame",
    yearBuilt: "",
    bppValue: "",
};

const initialCombinedState: CombinedState = {
    formData: initialState,
    errors: { /* Empty block */ },
};

function reducer(state: CombinedState, action: Action): CombinedState {
    switch (action.type) {
        case "SET":
            if (state.formData[action.name] === action.value) return state;
            return {
                ...state,
                formData: { ...state.formData, [action.name]: action.value },
                errors: { ...state.errors, [action.name]: undefined },
            };
        case "SET_TENURE":
            if (state.formData.tenure === action.value) return state;
            return {
                ...state,
                formData: { ...state.formData, tenure: action.value },
                errors: { ...state.errors, tenure: undefined },
            };
        case "SET_ERRORS":
            return { ...state, errors: action.errors };
        default:
            return state;
    }
}

// Validation functions
const validateField = (name: keyof BopState, value: string): string | undefined => {
    switch (name) {
        case 'tenure':
            return !value ? 'Please select property ownership type' : undefined;
        case 'address':
            if (!value.trim()) return 'Property address is required';
            if (value.trim().length < 5) return 'Please enter a complete address';
            return undefined;
        case 'sqft':
            { if (!value.trim()) return 'Square footage is required';
            const sqft = parseInt(value.replace(/\D/g, ''));
            if (isNaN(sqft) || sqft <= 0) return 'Please enter a valid square footage';
            if (sqft > 1000000) return 'Square footage seems too large';
            return undefined; }
        case 'yearBuilt':
            { if (!value.trim()) return 'Year built is required';
            const year = parseInt(value);
            const currentYear = new Date().getFullYear();
            if (!/^\d{4}$/.test(value)) return 'Year must be 4 digits';
            if (year < 1800 || year > currentYear) return `Year must be between 1800 and ${currentYear}`;
            return undefined; }
        case 'bppValue':
            { if (!value.trim()) return 'Business personal property value is required';
            const bppValue = parseFloat(value.replace(/[^\d.]/g, ''));
            if (isNaN(bppValue) || bppValue <= 0) return 'Please enter a valid property value';
            return undefined; }
        case 'construction':
            return !value ? 'Construction type is required' : undefined;
        default:
            return undefined;
    }
};

const validateForm = (formData: BopState): ValidationErrors => {
    const errors: ValidationErrors = { /* Empty block */ };
    (Object.keys(formData) as Array<keyof BopState>).forEach(key => {
        const error = validateField(key, formData[key]);
        if (error) errors[key] = error;
    });
    return errors;
};

const cx = (...c: Array<string | false | null | undefined>) =>
    c.filter(Boolean).join(" ");

const Label = memo<{ children: React.ReactNode }>(function Label({ children }) {
    return (
        <label
            className="self-stretch mb-2 block [font-family:var(--font-family-Font-1,_'Segoe_UI_Symbol')] text-[12.3px] leading-[17.5px] [font-weight:var(--font-weight-400,400)] not-italic [color:var(--InsuranceBorder-Oxford-Blue,var(--color-azure-27,#364153))]"
        >
            {children}
        </label>
    );
});

const ErrorMessage = memo<{ error?: string }>(function ErrorMessage({ error }) {
    if (!error) return null;
    return (
        <div className="mt-1 text-[11px] leading-[14px] text-red-500 font-[Segoe_UI_Symbol]">
            {error}
        </div>
    );
});

const BaseInput = memo<
    React.InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }
>(function BaseInput({ className, invalid, ...props }) {
    return (
        <input
            {...props}
            className={cx(
                // from provided CSS
                "flex items-center self-stretch w-full rounded-[6.75px] border",
                "[border-color:var(--color-grey-91,_#E5E7EB)]",
                "py-2 px-3",
                "[background:var(--color-white-solid,_#FFF)]",
                "[color:var(--InsuranceBorder-Storm-Gray,var(--color-grey-48,#717182))]",
                "[font-family:var(--font-family-Font-1,_'Segoe_UI_Symbol')]",
                "text-[12.3px] leading-[17.5px] [font-weight:var(--font-weight-400,400)] not-italic",

                // keep your existing behavior
                "placeholder:text-[#98A2B3] focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20 outline-none",
                invalid && "border-red-500 focus:border-red-500 ring-1 ring-red-200",
                className
            )}
        />

    );
});
const Input = memo<
    React.InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }
>(function BaseInput({ className, invalid, ...props }) {
    return (
        <input
            {...props}
            className={cx(
                // exact mapping of your CSS
                "flex h-[33px] items-center self-stretch w-full rounded-[6.75px] border",
                "[border-color:var(--color-grey-91,_#E5E7EB)]",
                "py-2 px-3",
                "[background:var(--color-white-solid,_#FFF)]",
                "[color:var(--InsuranceBorder-Storm-Gray,var(--color-grey-48,#717182))]",
                "[font-family:var(--font-family-Font-1,_'Segoe_UI_Symbol')]",
                "text-[12.3px] leading-[17.5px] [font-weight:var(--font-weight-400,400)] not-italic",

                // keep your existing behavior
                "placeholder:text-[#98A2B3] focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20 outline-none",
                invalid && "border-red-500 focus:border-red-500 ring-1 ring-red-200",
                className
            )}
        />

    );
});

const BaseSelect = memo<
    React.SelectHTMLAttributes<HTMLSelectElement>
>(function BaseSelect({ className, children, ...props }) {
    return (
        <div className="relative">
            <select
                {...props}
                className={cx(
                    // exact mapping of your CSS
                    "flex h-[33px] items-left justify-between self-stretch w-full rounded-[6.75px] border appearance-none",
                    "[border-color:var(--color-grey-91,_#E5E7EB)] h-[33px]",
                    "py-[8px] px-[11.5px]",
                    "[background:var(--color-white-solid,_#FFF)]",
                    "[color:var(--InsuranceBorder-Storm-Gray,var(--color-grey-48,#717182))] text-left",
                    "[font-family:var(--font-family-Font-1,_'Segoe_UI_Symbol')]",
                    "text-[12.3px] leading-[17.5px] [font-weight:var(--font-weight-400,400)] not-italic ",
                    // focus behavior (same as before)
                    "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20",
                    className
                )}
            >
                {children}
            </select>

            <svg
                className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
            >
                <path d="M6 9l6 6 6-6" stroke="#98A2B3" strokeWidth="2" />
            </svg>
        </div>
    );
});

const SegButton = memo<{
    label: "Own" | "Rent";
    active: boolean;
    onClick: () => void;
}>(function SegButton({ label, active, onClick }) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-pressed={active}
            className={cx(
                // base (from your CSS)
                "flex h-[33px] w-full flex-[1_0_0] items-center justify-between",
                "rounded-[6.75px] border [border-color:var(--color-grey-96,_#F3F3F5)]",
                "pt-[6px] pb-[8px] px-[11px]",
                "[background:var(--color-grey-98,_#F9FAFB)]",
                "[color:var(--InsuranceBorder-Storm-Gray,var(--color-grey-48,#717182))]",
                "[font-family:var(--font-family-Font-1,_'Segoe_UI_Symbol')] text-[12.3px] leading-[17.5px] [font-weight:var(--font-weight-400,400)] not-italic",
                // active override (same visual as your pattern)
                active
                    ? "border-[#3D5FD1] bg-[#F5F8FF] text-[#1F2A44]"
                    : ""
            )}
        >
            <span>{label}</span>
            <span
                className={cx(
                    "grid h-4 w-4 place-items-center rounded-full border",
                    active ? "border-[#3D5FD1]" : "border-[#CBD5E1]"
                )}
            >
                <span
                    className={cx(
                        "h-2 w-2 rounded-full",
                        active ? "bg-[#3D5FD1]" : "bg-transparent"
                    )}
                />
            </span>
        </button>

    );
});

const Currency = memo<{ value: string; onChange: (v: string) => void }>(
    function Currency({ value, onChange }) {
        const handle = useCallback(
            (e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value),
            [onChange]
        );
        return (
            <div
                className="flex h-[33px] w-full items-center rounded-[6.75px] border
             [border-color:var(--color-grey-91,_#E5E7EB)] bg-white overflow-hidden
             focus-within:border-[#3D5FD1] focus-within:ring-2 focus-within:ring-[#3D5FD1]/20"
            >
                {/* $ addon */}
                <span
                    className="h-full min-w-[42px] px-[12px] grid place-items-center
               [background:#F3F4F6]
               [font-family:var(--font-family-Font-1,_'Segoe_UI_Symbol')]
               text-[12.3px] leading-[17.5px]
               [color:var(--InsuranceBorder-Storm-Gray,var(--color-grey-48,#717182))]"
                >
                    $
                </span>

                {/* vertical divider: width 1px, height 31px */}
                <span className="h-[31px] w-px [background:#E5E7EB]" aria-hidden />

                {/* numeric input */}
                <input
                    value={value}
                    onChange={handle}
                    placeholder="250,000"
                    inputMode="numeric"
                    className="flex-1 h-full bg-transparent border-0 outline-none px-[12px]
               [font-family:var(--font-family-Font-1,_'Segoe_UI_Symbol')]
               text-[12.3px] leading-[17.5px]
               [color:var(--InsuranceBorder-Storm-Gray,var(--color-grey-48,#717182))]
               placeholder:text-[#98A2B3]"
                />
            </div>

        );
    }
);

/* =========================
   Main Component
   ========================= */
// Coverage mapping utility

export type BopPropertyInfoProps = {
    className?: string;
    selectedCoverages?: string[];
    currentCoverageIndex?: number;
    onBack?: () => void;
    onNext?: (data: BopState) => void;
};

const BopPropertyInfo: React.FC<BopPropertyInfoProps> = ({
    className,
    onBack,
    onNext,
}) => {
    const [state, dispatch] = useReducer(reducer, initialCombinedState);
    const { formData, errors } = state;

    // MAIN steps (no coverages here)
    const ALL_STEPS = useMemo(
        () => [
            "Business Info",
            "Insurance History",
            "Select Coverages",
            "Business Owners Policy (BOP)",
            "Risk & Asset Details",
            "Coverage Preferences",
            "Additional Info",
            "Review & Submit",
        ],
        []
    );



    const set = useCallback(
        (name: keyof BopState) =>
            (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
                let value = e.target.value;
                // Format numeric inputs
                if (name === 'sqft' || name === 'yearBuilt') {
                    value = value.replace(/\D/g, '');
                    if (name === 'yearBuilt') value = value.slice(0, 4);
                }
                if (name === 'bppValue') {
                    value = value.replace(/[^\d,]/g, '');
                }
                dispatch({ type: "SET", name, value });
            },
        []
    );

    const submit = useCallback(
        (e: React.FormEvent) => {
            e.preventDefault();
            const validationErrors = validateForm(formData);
            
            if (Object.keys(validationErrors).length > 0) {
                dispatch({ type: "SET_ERRORS", errors: validationErrors });
                return;
            }
            
            onNext?.(formData);
        },
        [onNext, formData]
    );

    const constructions = useMemo(
        () => [
            "Frame",
            "Joisted Masonry",
            "Non-Combustible",
            "Masonry Non-Combustible",
            "Modified Fire Resistive",
            "Fire Resistive",
        ],
        []
    );

    return (
        <>
            <HeaderBar />
            <section className={cx("w-full bg-[#F6F8FB] min-h-screen", className)}>
                <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 pb-16 pt-10">
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr] xl:grid-cols-[300px_1fr]">
                        {/* Left rail: SUBSTEPS MODE */}
                        <div className="lg:sticky lg:top-10 lg:h-fit">
                            <StepBar
                            steps={ALL_STEPS}
                            active={3} // “Select Coverages” main step
                            progressLabel="Application 30% completed"

                            />
                        </div>

                        {/* Right */}
                        <div className="w-full">
                            <h1
                                className="mb-6 text-center text-2xl sm:text-3xl lg:text-[31.5px] leading-tight lg:leading-[35px] font-normal text-[#101828]"
                            >
                                Business Owners Policy (BOP)
                            </h1>


                            {/* Card */}
                            <form
                                onSubmit={submit}
                                className="mx-auto w-full max-w-[588px] border border-[#E6EAF2] bg-white p-4 sm:p-6 lg:p-[28px] flex flex-col items-start gap-[10px] rounded-[12.75px] shadow-[0_8px_10px_-6px_rgba(0,0,0,0.10)]"
                            >
                                <div className="mb-4 w-full flex items-center gap-2 border-b border-dashed border-[#EEF1F6] pb-1">
                                    <Building2 className="h-4 w-4 text-[#3D5FD1]" />
                                    <span className=" [color:var(--InsuranceBorder-Cod-Gray,var(--color-grey-4,#0A0A0A))] [font-family:var(--font-family-Font-1,_'Segoe_UI_Symbol')] text-[14px] leading-[21px] [font-weight:var(--font-weight-400,400)] not-italic
">
                                        Property Information
                                    </span>
                                </div>

                                {/* Tenure */}
                                <div className="mb-4 w-full">
                                    <Label>Property Owned or Leased?</Label>
                                    <div className="flex flex-col sm:flex-row gap-3">
                                        <SegButton
                                            label="Own"
                                            active={formData.tenure === "Own"}
                                            onClick={() =>
                                                dispatch({ type: "SET_TENURE", value: "Own" })
                                            }
                                        />
                                        <SegButton
                                            label="Rent"
                                            active={formData.tenure === "Rent"}
                                            onClick={() =>
                                                dispatch({ type: "SET_TENURE", value: "Rent" })
                                            }
                                        />
                                    </div>
                                    <ErrorMessage error={errors.tenure} />
                                </div>

                                {/* Address */}
                                <div className="mb-4 w-full">
                                    <Label>Property Address(es)</Label>
                                    <BaseInput
                                        value={formData.address}
                                        onChange={set("address")}
                                        placeholder="Address(es) where business operates."
                                        invalid={!!errors.address}
                                    />
                                    <ErrorMessage error={errors.address} />
                                </div>

                                {/* sqft / construction */}
                                <div className="mb-4 w-full grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <Label>Square footage of Premises</Label>
                                        <Input
                                            value={formData.sqft}
                                            onChange={set("sqft")}
                                            placeholder="e.g. 3500"
                                            inputMode="numeric"
                                            invalid={!!errors.sqft}
                                        />
                                        <ErrorMessage error={errors.sqft} />
                                    </div>

                                    <div>
                                        <Label>Type of Building Construction</Label>
                                        <BaseSelect
                                            value={formData.construction}
                                            onChange={set("construction")}
                                            className={errors.construction ? 'border-red-500' : ''}
                                        >
                                            {constructions.map((c) => (
                                                <option key={c} value={c}>
                                                    {c}
                                                </option>
                                            ))}
                                        </BaseSelect>
                                        <ErrorMessage error={errors.construction} />
                                    </div>
                                </div>

                                {/* Year built / BPP value */}
                                <div className="mb-6 w-full grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <Label>Year Built</Label>
                                        <Input
                                            value={formData.yearBuilt}
                                            onChange={set("yearBuilt")}
                                            placeholder="YYYY"
                                            inputMode="numeric"
                                            maxLength={4}
                                            invalid={!!errors.yearBuilt}
                                        />
                                        <ErrorMessage error={errors.yearBuilt} />
                                    </div>

                                    <div>
                                        <Label>Business Personal Property Value</Label>
                                        <div className={errors.bppValue ? 'border-red-500 rounded-[6.75px]' : ''}>
                                            <Currency
                                                value={formData.bppValue}
                                                onChange={(v) => {
                                                    const formatted = v.replace(/[^\d,]/g, '');
                                                    dispatch({ type: "SET", name: "bppValue", value: formatted });
                                                }}
                                            />
                                        </div>
                                        <ErrorMessage error={errors.bppValue} />
                                    </div>
                                </div>

                                {/* CTA */}
                                <button
                                    type="submit"
                                    className="w-full mb-2 flex h-[41px] items-center justify-center gap-2 rounded-[6.75px] py-[10px] px-4 bg-[#3D5FD1] text-white text-[14px] leading-[21px] font-normal hover:bg-[#3453bf] active:bg-[#2d49ab] transition-colors"
                                >
                                    Save &amp; Continue
                                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
                                        <path d="M13 5l7 7-7 7M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </button>


                                <button
                                    type="button"
                                    onClick={onBack}
                                    className="mx-auto block text-center
             [font-family:var(--font-family-Font-1,_'Segoe_UI_Symbol')]
             text-[12.3px] leading-[17.5px] [font-weight:var(--font-weight-400,400)]
             [color:var(--InsuranceBorder-Blue-Ribbon,var(--color-azure-54,#3D5FD1))] hover:underline"
                                >
                                    <span className="inline-flex items-center gap-1">
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            viewBox="0 0 20 18"
                                            className="w-[19px] h-[18px] aspect-[19/18] fill-current"
                                            aria-hidden
                                        >
                                            <path
                                                d="M8.97747 9.00053L12.6191 5.55053L12.0586 5.01953L7.85647 9.00053L12.0586 12.9815L12.6191 12.4505L8.97747 9.00053Z"
                                                fill="currentColor"
                                            />
                                        </svg>
                                        Back
                                    </span>
                                </button>

                            </form>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
};

export default memo(BopPropertyInfo);
