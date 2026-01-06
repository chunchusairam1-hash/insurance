import React, { memo, useCallback, useMemo, useReducer, useState } from "react";
import { ArrowRight, Plus, Trash2 } from "lucide-react";

/* ─────────────────────────────────────────────
   helpers + tokens
───────────────────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) =>
    c.filter(Boolean).join(" ");

const shellPad = "px-3 sm:px-4 md:px-6";
const titleCls =
    "text-center font-['Segoe_UI_Symbol'] text-[24px] sm:text-[28px] md:text-[31.5px] leading-[28px] sm:leading-[32px] md:leading-[35px] font-[400] text-[#101828] px-2 sm:px-0";

const cardCls =
    "mx-auto w-full max-w-[588px] rounded-[12px] sm:rounded-[18px] bg-white shadow-[0_28px_50px_-12px_rgba(16,24,40,0.18)] border border-[#EEF1F6] p-4 sm:p-5 md:p-6 lg:p-7";

const sectionLabel =
    "text-[#364153] font-['Segoe_UI_Symbol'] text-[12px] sm:text-[14px] leading-[16px] sm:leading-[17.5px] self-stretch";

const labelCls = 
    "mb-[4px] sm:mb-[6px] block self-stretch font-['Segoe_UI_Symbol'] text-[12px] sm:text-[14px] leading-[16px] sm:leading-[17.5px] font-normal text-[#364153]";

const inputBase =
    "h-[30px] sm:h-[33px] w-full rounded-[6px] sm:rounded-[6.75px] border border-[#E6E8F0] bg-white px-2 sm:px-3 " +
    "font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.8px] leading-[16px] sm:leading-[18px] text-[#101828] " +
    "placeholder:text-[#B4BDCA] outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

const selectBase =
    "h-[30px] sm:h-[33px] w-full appearance-none [-moz-appearance:none] rounded-[6px] sm:rounded-[6.75px] border border-[#E6E8F0] bg-white " +
    "px-2 sm:px-3 pr-8 sm:pr-9 font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.8px] leading-[16px] sm:leading-[18px] text-[#101828] " +
    "placeholder:text-[#B4BDCA] outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

const errorTextCls = "mt-1 text-[10px] sm:text-[12px] leading-[14px] sm:leading-[16px] text-[#D92D20] px-1";
const errorBorderCls = "border-[#D92D20] focus:border-[#D92D20] focus:ring-red-100";

/* ─────────────────────────────────────────────
   state
───────────────────────────────────────────── */
type AnnuityRow = {
    id: string;
    type: string;
    issuer: string;
    value: string;
    duration: string;
};

type State = {
    hasExisting: boolean;
    annuities: AnnuityRow[];
    exploreOther: boolean;
    products: Record<string, boolean>;
};

type Action =
    | { type: "TOGGLE_EXISTING"; v: boolean }
    | { type: "TOGGLE_EXPLORE"; v: boolean }
    | { type: "TOGGLE_PRODUCT"; key: string; v: boolean }
    | { type: "ADD_ANNUITY" }
    | { type: "REMOVE_ANNUITY"; id: string }
    | { type: "SET_ANNUITY"; id: string; key: keyof AnnuityRow; value: string };

const newRow = (n = 1): AnnuityRow => ({
    id: crypto.randomUUID?.() ?? `${Date.now()}-${n}`,
    type: "",
    issuer: "",
    value: "",
    duration: "",
});

const initial: State = {
    hasExisting: true,
    annuities: [newRow(1)],
    exploreOther: true,
    products: {
        "Life Insurance": false,
        "Long-Term Care": false,
        "Disability Insurance": false,
        Other: false,
    },
};

function reducer(s: State, a: Action): State {
    switch (a.type) {
        case "TOGGLE_EXISTING":
            return {
                ...s,
                hasExisting: a.v,
                annuities: a.v && s.annuities.length === 0 ? [newRow()] : s.annuities,
            };
        case "TOGGLE_EXPLORE":
            return { ...s, exploreOther: a.v };
        case "TOGGLE_PRODUCT":
            return { ...s, products: { ...s.products, [a.key]: a.v } };
        case "ADD_ANNUITY":
            return { ...s, annuities: [...s.annuities, newRow(s.annuities.length + 1)] };
        case "REMOVE_ANNUITY":
            return { ...s, annuities: s.annuities.filter((r) => r.id !== a.id) };
        case "SET_ANNUITY":
            return {
                ...s,
                annuities: s.annuities.map((r) =>
                    r.id === a.id ? { ...r, [a.key]: a.value } : r
                ),
            };
        default:
            return s;
    }
}

/* ─────────────────────────────────────────────
   formatting helpers
───────────────────────────────────────────── */
const formatIssuer = (value: string) => {
    return value.replace(/[^A-Za-z0-9\s&.-]/g, '').slice(0, 100);
};

const formatValue = (value: string) => {
    const digits = value.replace(/[^\d.]/g, '');
    const parts = digits.split('.');
    if (parts.length > 2) return parts[0] + '.' + parts[1];
    const num = parseFloat(digits);
    if (!isNaN(num) && num > 0) {
        return num.toLocaleString('en-US', { maximumFractionDigits: 2 });
    }
    return digits;
};

const formatDuration = (value: string) => {
    return value.replace(/[^A-Za-z0-9\s-]/g, '').slice(0, 50);
};

/* ─────────────────────────────────────────────
   validation
───────────────────────────────────────────── */
type RowErrors = Partial<Record<keyof AnnuityRow, string>>;
type ValidationErrors = {
    annuities: Record<string, RowErrors>;
    products?: string;
};

const isPositiveAmount = (raw: string) => {
    const s = raw.replace(/[^\d.]/g, '').trim();
    if (!s) return false;
    const num = parseFloat(s);
    return !isNaN(num) && num > 0;
};

function validate(state: State): ValidationErrors {
    const out: ValidationErrors = { annuities: { /* Empty block */ } };
    const issuerRegex = /^[A-Za-z0-9\s&.-]+$/;
    const durationRegex = /^[A-Za-z0-9\s-]+$/;

    if (state.hasExisting) {
        state.annuities.forEach((r) => {
            const e: RowErrors = { /* Empty block */ };
            
            // Type validation
            if (!r.type) {
                e.type = "Please select an annuity type";
            }
            
            // Issuer validation
            if (!r.issuer.trim()) {
                e.issuer = "Issuer name is required";
            } else if (r.issuer.trim().length < 2) {
                e.issuer = "Issuer name must be at least 2 characters";
            } else if (!issuerRegex.test(r.issuer.trim())) {
                e.issuer = "Issuer name contains invalid characters";
            } else if (r.issuer.trim().length > 100) {
                e.issuer = "Issuer name is too long (max 100 characters)";
            }
            
            // Value validation
            if (!r.value.trim()) {
                e.value = "Annuity value is required";
            } else if (!isPositiveAmount(r.value)) {
                e.value = "Enter a valid positive amount";
            } else {
                const numValue = parseFloat(r.value.replace(/[^\d.]/g, ''));
                if (numValue < 1000) {
                    e.value = "Minimum annuity value is $1,000";
                } else if (numValue > 50000000) {
                    e.value = "Maximum annuity value is $50,000,000";
                }
            }
            
            // Duration validation
            if (!r.duration.trim()) {
                e.duration = "Duration is required";
            } else if (r.duration.trim().length < 2) {
                e.duration = "Duration must be at least 2 characters";
            } else if (!durationRegex.test(r.duration.trim())) {
                e.duration = "Duration contains invalid characters";
            } else if (r.duration.trim().length > 50) {
                e.duration = "Duration is too long (max 50 characters)";
            }
            
            if (Object.keys(e).length) out.annuities[r.id] = e;
        });
    }

    if (state.exploreOther) {
        const anyPicked = Object.values(state.products).some(Boolean);
        if (!anyPicked) out.products = "Please select at least one product of interest";
    }

    return out;
}

const hasErrors = (e: ValidationErrors) =>
    !!(e.products || Object.keys(e.annuities).length);

/* ─────────────────────────────────────────────
   small memoized inputs
───────────────────────────────────────────── */
const TextField = memo(function TextField({
    label,
    value,
    onChange,
    placeholder,
    type = "text",
    error,
    id,
}: {
    label: React.ReactNode;
    value: string;
    onChange: (v: string) => void;
    placeholder?: string;
    type?: string;
    error?: string;
    id?: string;
}) {
    const change = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value),
        [onChange]
    );
    const describedBy = error ? `${id}-error` : undefined;
    return (
        <div>
            <label className={labelCls} htmlFor={id}>{label}</label>
            <input
                id={id}
                className={cx(inputBase, error && errorBorderCls)}
                value={value}
                onChange={change}
                placeholder={placeholder}
                type={type}
                aria-invalid={!!error}
                aria-describedby={describedBy}
            />
            {error && (
                <p id={describedBy} className={errorTextCls} role="alert">
                    {error}
                </p>
            )}
        </div>
    );
});

const SelectField = memo(function SelectField({
    label,
    value,
    onChange,
    placeholder,
    options,
    error,
    id,
}: {
    label: React.ReactNode;
    value: string;
    onChange: (v: string) => void;
    placeholder?: string;
    options: string[];
    error?: string;
    id?: string;
}) {
    const change = useCallback(
        (e: React.ChangeEvent<HTMLSelectElement>) => onChange(e.target.value),
        [onChange]
    );
    const empty = value.length === 0;
    const describedBy = error ? `${id}-error` : undefined;

    return (
        <div className="relative">
            <label className={labelCls} htmlFor={id}>{label}</label>
            <select
                id={id}
                className={cx(selectBase, empty && "text-[#B4BDCA]", error && errorBorderCls)}
                value={value}
                onChange={change}
                aria-invalid={!!error}
                aria-describedby={describedBy}
            >
                <option hidden disabled value="">
                    {placeholder ?? "Select"}
                </option>
                {options.map((o) => (
                    <option key={o} value={o}>
                        {o}
                    </option>
                ))}
            </select>
            <svg
                className="pointer-events-none absolute right-2 sm:right-3 top-[30px] sm:top-[34px] h-[14px] w-[14px] sm:h-[16px] sm:w-[16px] text-[#99A1AF]"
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
            {error && (
                <p id={describedBy} className={errorTextCls} role="alert">
                    {error}
                </p>
            )}
        </div>
    );
});

/* segmented yes/no control */
const SegYesNo = memo(function SegYesNo({
    value,
    onChange,
}: {
    value: boolean;
    onChange: (v: boolean) => void;
}) {
    const setYes = useCallback(() => onChange(true), [onChange]);
    const setNo = useCallback(() => onChange(false), [onChange]);

    // active/inactive deltas
    const onCls = "bg-white border-[#3D5FD1] ring-2 ring-[#BFCEFF]";
    const offCls = ""; // base already has neutral border/bg/colors

    const segPillBase =
        "flex h-[30px] sm:h-[33px] items-center justify-between flex-1 " +
        "rounded-[6px] sm:rounded-[6.75px] border border-[#F3F3F5] bg-[#F9FAFB] " +
        "px-2 sm:px-3 py-1 sm:py-2 " +
        "font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[16px] sm:leading-[17.5px] text-[#717182]";

    const Dot = ({ active }: { active: boolean }) => (
        <span
            className={cx(
                "ml-1 sm:ml-2 grid h-[14px] w-[14px] sm:h-[16px] sm:w-[16px] place-items-center rounded-full border",
                active ? "border-[#3D5FD1]" : "border-[#CBD2E0]"
            )}
        >
            <span
                className={cx(
                    "h-2 w-2 sm:h-[9px] sm:w-[9px] rounded-full",
                    active ? "bg-[#3D5FD1]" : "bg-transparent"
                )}
            />
        </span>
    );

    return (
        <div className="grid grid-cols-2 gap-2 sm:gap-3">
            <button
                type="button"
                onClick={setYes}
                className={cx(segPillBase, value ? onCls : offCls)}
            >
                Yes <Dot active={value} />
            </button>
            <button
                type="button"
                onClick={setNo}
                className={cx(segPillBase, !value ? onCls : offCls)}
            >
                No <Dot active={!value} />
            </button>
        </div>
    );
});


/* pill checkbox */
const ChipCheck = memo(function ChipCheck({
    label,
    checked,
    onChange,
}: {
    label: string;
    checked: boolean;
    onChange: (v: boolean) => void;
}) {
    const toggle = useCallback(() => onChange(!checked), [onChange, checked]);
    return (
        <button
            type="button"
            role="checkbox"
            aria-checked={checked}
            onClick={toggle}
            className={cx(
                // chip container
                "flex h-[34px] sm:h-[38px] w-full items-center rounded-[8px] sm:rounded-[10px] border px-2 sm:px-3",
                checked
                    ? "border-[#3D5FD1] bg-white ring-1 ring-[#3D5FD1]"
                    : "border-[#E6E8F0] bg-[#F9FAFB] hover:border-[#BFD0FF]",
                // text
                "text-[#364153] font-['Segoe_UI_Symbol'] text-[11px] sm:text-[13px] leading-[16px] sm:leading-[18px] transition-colors",
                // focus
                "outline-none focus:ring-2 focus:ring-blue-100"
            )}
        >
            {/* square checkbox on the left */}
            <span
                className={cx(
                    "mr-1 sm:mr-2 grid h-[14px] w-[14px] sm:h-[16px] sm:w-[16px] place-items-center rounded-[3px] sm:rounded-[4px] border",
                    checked ? "border-[#3D5FD1] bg-[#3D5FD1]" : "border-[#CBD2E0] bg-white"
                )}
                aria-hidden
            >
                {/* check glyph */}
                <svg
                    viewBox="0 0 14 14"
                    className={cx("h-[10px] w-[10px] sm:h-[12px] sm:w-[12px]", checked ? "text-white" : "text-transparent")}
                    fill="none"
                >
                    <path
                        d="M3.2 7.4l2.3 2.3 5.3-5.3"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            </span>

            {/* label text */}
            <span className="truncate">{label}</span>
        </button>
    );
});

/* annuity fieldset card */
const AnnuityCard = memo(function AnnuityCard({
    index,
    row,
    onSet,
    onDelete,
    allowDelete,
    typeOptions,
    errors,
}: {
    index: number;
    row: AnnuityRow;
    onSet: (key: keyof AnnuityRow, v: string) => void;
    onDelete: () => void;
    allowDelete: boolean;
    typeOptions: string[];
    errors?: RowErrors;
}) {
    const idBase = `annuity-${row.id}`;
    return (
        <fieldset className="relative rounded-[8px] sm:rounded-[12px] border border-[#ECEFF6] bg-[#FBFCFF] p-3 sm:p-4 md:p-5">
            <legend className="absolute -top-[8px] sm:-top-[10px] left-3 sm:left-[14px] px-1 sm:px-2 bg-[#FBFCFF] font-['Segoe_UI_Symbol'] text-[#6C778B] text-[11px] sm:text-[12.5px] leading-[14px] sm:leading-[16px]">
                Annuity {index + 1}
            </legend>

            <div className="grid grid-cols-1 gap-2 sm:gap-3 md:grid-cols-2 md:gap-4">
                <SelectField
                    id={`${idBase}-type`}
                    label="Type"
                    value={row.type}
                    onChange={(v) => onSet("type", v)}
                    placeholder="Select Annuity Type"
                    options={typeOptions}
                    error={errors?.type}
                />
                <TextField
                    id={`${idBase}-issuer`}
                    label="Issuer"
                    placeholder="e.g., MetLife, Prudential"
                    value={row.issuer}
                    onChange={(v) => onSet("issuer", v)}
                    error={errors?.issuer}
                />
                <TextField
                    id={`${idBase}-value`}
                    label="Value ($)"
                    placeholder="e.g., 100000"
                    value={row.value}
                    onChange={(v) => onSet("value", v)}
                    error={errors?.value}
                />
                <TextField
                    id={`${idBase}-duration`}
                    label="Duration"
                    placeholder="e.g., 10 years, Lifetime"
                    value={row.duration}
                    onChange={(v) => onSet("duration", v)}
                    error={errors?.duration}
                />
            </div>

            {allowDelete && (
                <button
                    type="button"
                    onClick={onDelete}
                    className="mt-2 sm:mt-3 inline-flex items-center gap-1 sm:gap-2 text-[#6C778B] hover:text-[#3D5FD1] font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[16px] sm:leading-[17.5px]"
                >
                    <Trash2 className="h-[16px] w-[16px]" />
                    Delete Annuity {index + 1}
                </button>
            )}
        </fieldset>
    );
});

/* ─────────────────────────────────────────────
   main component
───────────────────────────────────────────── */
type Props = {
    onBack?: () => void;
    onContinue?: (data: State) => void;
};

const ExistingInsuranceInvestment = memo(function ExistingInsuranceInvestment({
    onBack,
    onContinue,
}: Props) {
    const [state, dispatch] = useReducer(reducer, initial);
    const [vErrors, setVErrors] = useState<ValidationErrors>({ annuities: { /* Empty block */ } });

    const setExisting = useCallback(
        (v: boolean) => {
            dispatch({ type: "TOGGLE_EXISTING", v });
            // Clear annuity errors if switching to No
            if (!v) setVErrors((prev) => ({ ...prev, annuities: { /* Empty block */ } }));
        },
        []
    );
    const setExplore = useCallback(
        (v: boolean) => {
            dispatch({ type: "TOGGLE_EXPLORE", v });
            if (!v) setVErrors((prev) => ({ ...prev, products: undefined }));
        },
        []
    );
    const setProduct = useCallback(
        (key: string, v: boolean) => {
            dispatch({ type: "TOGGLE_PRODUCT", key, v });
            // Clear product-level error on any selection
            setVErrors((prev) => ({ ...prev, products: undefined }));
        },
        []
    );
    const addAnnuity = useCallback(() => dispatch({ type: "ADD_ANNUITY" }), []);
    const removeAnnuity = useCallback(
        (id: string) => {
            dispatch({ type: "REMOVE_ANNUITY", id });
            setVErrors((prev) => {
                const next = { ...prev, annuities: { ...prev.annuities } };
                delete next.annuities[id];
                return next;
            });
        },
        []
    );
    const setAnnuity = useCallback(
        (id: string, key: keyof AnnuityRow, value: string) => {
            let formattedValue = value;
            
            // Apply formatting based on field type
            if (key === 'issuer') {
                formattedValue = formatIssuer(value);
            } else if (key === 'value') {
                formattedValue = formatValue(value);
            } else if (key === 'duration') {
                formattedValue = formatDuration(value);
            }
            
            dispatch({ type: "SET_ANNUITY", id, key, value: formattedValue });
            
            // Clear the specific field error as user edits
            setVErrors((prev) => {
                if (!prev.annuities[id]?.[key]) return prev;
                const perRow = { ...(prev.annuities[id] || { /* Empty block */ }) };
                delete perRow[key];
                const nextRows = { ...prev.annuities, [id]: perRow };
                if (Object.keys(perRow).length === 0) delete nextRows[id];
                return { ...prev, annuities: nextRows };
            });
        },
        []
    );

    const annuityTypes = useMemo(
        () => ["Fixed", "Variable", "Indexed", "Immediate", "Deferred"],
        []
    );

    const productKeys = useMemo(
        () => Object.keys(state.products),
        [state.products]
    );

    const go = useCallback(() => {
        const errs = validate(state);
        if (hasErrors(errs)) {
            setVErrors(errs);
            return;
        }
        onContinue?.(state);
    }, [state, onContinue]);

    const productsErrorId = "products-error";

    return (
        <section className={shellPad}>
            <h1 className={cx(titleCls, "mb-3 sm:mb-4")}>Existing Insurance & Investment Information</h1>

            <div className={cardCls}>
                {/* Q1 */}
                <div className="space-y-1 sm:space-y-2">
                    <div className={sectionLabel}>Do you currently have any existing annuities?</div>
                    <SegYesNo value={state.hasExisting} onChange={setExisting} />

                    {state.hasExisting && (
                        <div className="mt-2 sm:mt-3 space-y-2 sm:space-y-3">
                            {state.annuities.map((row, idx) => (
                                <AnnuityCard
                                    key={row.id}
                                    index={idx}
                                    row={row}
                                    onSet={(k, v) => setAnnuity(row.id, k, v)}
                                    onDelete={() => removeAnnuity(row.id)}
                                    allowDelete={state.annuities.length > 1}
                                    typeOptions={annuityTypes}
                                    errors={vErrors.annuities[row.id]}
                                />
                            ))}

                            <div className="flex justify-end mt-2 sm:mt-0">
                                <button
                                    type="button"
                                    onClick={addAnnuity}
                                    className="inline-flex items-center gap-1 rounded-[6px] sm:rounded-[8px] border px-2 sm:px-2.5 py-1 sm:py-1.5 text-[#3D5FD1] border-[#E6E8F0] hover:bg-[#EEF3FF] font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[16px] sm:leading-[17.5px]"
                                >
                                    <Plus className="h-3 w-3 sm:h-[14px] sm:w-[14px]" />
                                    Add Annuity
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Q2 */}
                <div className="space-y-1 sm:space-y-2 mt-3 sm:mt-4">
                    <div className={sectionLabel}>
                        Are you interested in exploring other insurance products as well?
                    </div>
                    <SegYesNo value={state.exploreOther} onChange={setExplore} />
                </div>

                {/* Products grid */}
                {state.exploreOther && (
                    <div className="mt-2 sm:mt-3" aria-describedby={vErrors.products ? productsErrorId : undefined}>
                        <div className={sectionLabel}>Choose interested products</div>
                        <div className="mt-2 grid grid-cols-1 gap-2 sm:gap-3 md:grid-cols-2">
                            {productKeys.map((k) => (
                                <ChipCheck
                                    key={k}
                                    label={k}
                                    checked={state.products[k]}
                                    onChange={(v) => setProduct(k, v)}
                                />
                            ))}
                        </div>
                        {vErrors.products && (
                            <p id={productsErrorId} className={errorTextCls} role="alert">
                                {vErrors.products}
                            </p>
                        )}
                    </div>
                )}

                {/* Continue */}
                <button
                    type="button"
                    onClick={go}
                    className={cx(
                        "mt-4 sm:mt-5 inline-flex h-[42px] sm:h-[46px] w-full items-center justify-center gap-2",
                        "rounded-[8px] sm:rounded-[10px] bg-[#3D5FD1] text-white",
                        "font-['Segoe_UI_Symbol'] text-[14px] sm:text-[15px] leading-[18px] sm:leading-[20px]",
                        "transition-colors hover:bg-[#2D4CD0] disabled:opacity-50"
                    )}
                >
                    Continue <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </button>

                {/* Back */}
                {onBack && (
                    <button
                        type="button"
                        onClick={onBack}
                        className="
    mx-auto w-full mt-2 sm:mt-3 inline-flex items-center justify-center 
    text-center underline decoration-solid
    font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[16px] sm:leading-[17.5px] font-[400]
    text-[#717182] hover:text-[#3D5FD1]
  "
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 20 18"
                            className="w-[16px] h-[15px] sm:w-[19px] sm:h-[18px] fill-current"
                            aria-hidden="true"
                        >
                            <path d="M8.97747 8.99955L12.6191 5.54955L12.0586 5.01855L7.85647 8.99955L12.0586 12.9806L12.6191 12.4496L8.97747 8.99955Z" />
                        </svg>
                        Back
                    </button>
                )}
            </div>
        </section>
    );
});

export default ExistingInsuranceInvestment;
