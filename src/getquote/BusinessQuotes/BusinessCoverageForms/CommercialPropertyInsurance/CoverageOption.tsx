import { Info } from "lucide-react";
import React, { memo, useCallback, useMemo, useReducer } from "react";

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
}: {
    value: YN;
    name: string;
    options: PillOption[];
    onChange: (v: YN) => void;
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
                const idleCls = "border-[#E5E7EB] text-[#717182]";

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
                                active ? "border-[#3D5FD1]" : "border-[#D1D5DB]",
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


type InputProps = React.InputHTMLAttributes<HTMLInputElement> & { label?: string; optional?: boolean; hintRight?: React.ReactNode; };

const Input = memo(function Input({
    id,
    label,
    optional,
    hintRight,
    className,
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
                    "rounded-[6.75px] border border-[#E5E7EB] bg-white",
                    "text-[#717182] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal",
                    // keep good focus states
                    "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20",
                    className
                )}
                {...rest}
            />
        </div>
    );
});


type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string; optional?: boolean; };

const Select = memo(function Select({
    id,
    label,
    optional,
    className,
    children,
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
                        "rounded-[6.75px] border border-[#E5E7EB] bg-white",
                        "px-[11.5px] text-left",
                        "text-[#717182] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal",
                        "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20",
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
        </div>
    );
});


type TextAreaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; optional?: boolean; hintRight?: React.ReactNode };

const TextArea = memo(function TextArea({
    id,
    label,
    optional,
    hintRight,
    className,
    onChange,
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
                    "rounded-[6.75px] border border-[#E5E7EB] bg-white",
                    "text-[#717182] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal",
                    // remove scrollbars & keep one line
                    "whitespace-nowrap overflow-hidden resize-none",
                    // focus treatment
                    "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20",
                    "whitespace-nowrap overflow-hidden resize-none",
                    // focus treatment
                    "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20",
                    className
                )}
                {...rest}
            />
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

    const setField = useCallback(
        <K extends keyof State>(name: K) =>
            (value: State[K]) => dispatch({ type: "SET", name, value }),
        []
    );

    const yesNo = useMemo<PillOption[]>(
        () => [
            { label: "Yes", value: "yes" },
            { label: "No", value: "no" },
        ],
        []
    );

    const onSubmit = useCallback((e: React.FormEvent) => {
        e.preventDefault();
        onContinue?.(state);
    }, [state, onContinue]);

    return (
        <div className="min-h-screen bg-[#F6F8FB] py-8">
            <div className="mx-auto mb-6 text-center">
                <h1 className="text-[#101828] text-center font-['Segoe_UI_Symbol'] text-[31.5px] leading-[35px] font-normal self-stretch">
                    Coverage Preferences
                </h1>

                <p className="mt-1 text-[#009689] text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal">
                    Current coverage &amp; Desired coverage and limits
                </p>

            </div>

            <form
                onSubmit={onSubmit}
                className="mx-auto max-w-[588px] w-full self-stretch
             flex flex-col items-start gap-[13px]
             pt-[27px] px-[28px] pb-[28px]
             rounded-[12.75px] bg-white
             border border-[#E7E9F2]
             shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]"
            >
                {/* Existing Property Insurance */}
                <div className="space-y-2 w-full">
                    <Label optional>Existing Property Insurance?</Label>
                    <TogglePills
                        name="hasExisting"
                        value={state.hasExisting}
                        options={yesNo}
                        onChange={setField("hasExisting")}
                    />
                </div>

                {/* Carrier & Expiration date */}
                <div className="mt-1 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                        id="carrier"
                        label="Current Carrier"
                        optional
                        placeholder="Enter current carrier"
                        value={state.currentCarrier}
                        onChange={(e) => setField("currentCarrier")(e.target.value)}
                    />
                    <Input
                        id="expiry"
                        label="Current Policy Expiration Date"
                        optional
                        placeholder="DD/MM/YYYY"
                        inputMode="numeric"
                        value={state.policyExpiry}
                        onChange={(e) => setField("policyExpiry")(e.target.value)}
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
                    />
                </div>

                {/* Claims description */}
                <TextArea
                    id="claimsDesc"
                    label="Description of Past Claims"
                    placeholder="Describe past claims (date, cause, amount paid, etc.)"
                    className="mt-2"
                    value={state.claimsDesc}
                    onChange={(e) => setField("claimsDesc")(e.target.value)}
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
                    />
                </div>

                {/* Coverage limit & Deductible */}
                <div className="mt-1 w-full grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Select
                        id="coverageLimit"
                        label="Desired Coverage Limit"
                        value={state.coverageLimit}
                        onChange={(e) => setField("coverageLimit")(e.target.value)}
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
                        <div className="relative group ml-1">
                            <Info className="h-3 w-3 text-gray-400 cursor-help" />
                            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-64 p-2 bg-gray-900 text-white text-xs rounded-md opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
                                <div className="text-center">
                                    Mention any unique business risks, special equipment, or additional coverage requirements
                                </div>
                                <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                            </div>
                        </div>
                    }
                    placeholder="Describe any special requirements, unique risks, or additional coverage needs"
                    className="mt-2"
                    value={state.notes}
                    onChange={(e) => setField("notes")(e.target.value)}
                />

                {/* Actions */}
                <div className="mt-3 w-full">
                    <button
                        type="submit"
                        className={cx(
                            "inline-flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#3D5FD1] px-4 py-3",
                            "text-white text-[14px] leading-[20px] font-medium",
                            "hover:brightness-105 focus:outline-none focus:ring-2 focus:ring-[#3D5FD1]/30 active:translate-y-[0.5px]"
                        )}
                    >
                        <span>Save &amp; Continue</span>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                            <path d="M5 12h14M13 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </button>

                    <button
                        type="button"
                        className="mx-auto mt-2 flex items-center justify-center text-[12.3px] leading-[17.5px] text-[#3D5FD1] hover:underline underline-offset-2"
                        onClick={onBack || (() => window.history.back())}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="18" viewBox="0 0 20 18" fill="none" className="h-5 w-5">
                            <path d="M8.97747 9.00053L12.6191 5.55053L12.0586 5.01953L7.85647 9.00053L12.0586 12.9815L12.6191 12.4505L8.97747 9.00053Z" fill="#3D5FD1"/>
                        </svg>
                        Back
                    </button>
                </div>
            </form>
        </div>
    );
}
