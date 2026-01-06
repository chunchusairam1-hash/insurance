import { memo, useMemo, useState, useId, useCallback } from "react";
import { formatDate } from "../../components/shared/ReviewUtils";

/* ─────────────────────────────────────────────────────────
   Utilities
   ───────────────────────────────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

/* ─────────────────────────────────────────────────────────
   Class tokens (shared)
   ───────────────────────────────────────────────────────── */
const pageWrap = "min-h-screen bg-[#F9FAFB] px-4 sm:px-6 lg:px-8";
const titleCls = "self-stretch text-center font-normal font-['Segoe_UI_Symbol'] text-[24px] sm:text-[28px] lg:text-[31.5px] leading-[28px] sm:leading-[32px] lg:leading-[35px] text-[#101828]";
const subtitleCls = "mt-1 text-center font-normal font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px] text-[#009689]";

const cardCls = [
    "mx-auto mt-4 max-w-[588px] self-stretch flex flex-col items-start gap-[10px]",
    "rounded-[12.75px] bg-white p-4 sm:p-[28px] sm:pt-[27px]",
    "shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]"
].join(" ");

const sectionLabel = [
    "self-stretch mb-1 font-normal font-['Segoe_UI_Symbol']",
    "text-[13px] sm:text-[14px] leading-[16px] sm:leading-[17.5px] text-[#364153]"
].join(" ");

const optNote = "ml-1 text-[#99A1AF] text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px] font-normal";

const inputSm = [
    "h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white",
    "px-[11.5px] text-[#111827] placeholder-[#9CA3AF]",
    "font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] outline-none",
    "focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20"
].join(" ");

const textAreaBase = [
    "h-[60px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white",
    "px-[10px] py-[6px] overflow-hidden resize-none outline-none",
    "font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px]",
    "focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20",
    "placeholder:text-[#99A1AF] placeholder:opacity-100"
].join(" ");

const primaryButtonCls = [
    "flex h-[41px] w-full items-center justify-center gap-[1px] self-stretch",
    "rounded-[6.75px] bg-[#3D5FD1] px-4 py-[10px]",
    "font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] leading-[19px] sm:leading-[21px] font-normal text-white",
    "transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-blue-100"
].join(" ");

const backButtonCls = [
    "mt-2 inline-flex items-center justify-center gap-[1px] text-center w-full",
    "font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px] font-normal",
    "text-[#3D5FD1] hover:underline underline-offset-2 focus:outline-none"
].join(" ");

/* ─────────────────────────────────────────────────────────
   Icons (memoized)
   ───────────────────────────────────────────────────────── */
const ArrowRight = memo(function ArrowRight() {
    return (
        <svg className="ml-2 w-[14px] h-[14px] sm:w-[16px] sm:h-[16px] aspect-square" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M11 5l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M4 10h11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
});

/* ─────────────────────────────────────────────────────────
   Small inputs (memoized, uncontrolled)
   ───────────────────────────────────────────────────────── */
const TextInput = memo(function TextInput({
    placeholder,
    value,
    onChange,
    hasError
}: {
    placeholder?: string;
    value?: string;
    onChange?: (value: string) => void;
    hasError?: boolean;
}) {
    const inputClass = hasError
        ? inputSm.replace("border-[#E5E7EB]", "border-red-500") + " focus:border-red-500 focus:ring-red-100"
        : inputSm;
    return (
        <input
            className={inputClass}
            placeholder={placeholder}
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
        />
    );
});

const TextArea = memo(function TextArea({
    placeholder,
    value,
    onChange,
    hasError
}: {
    placeholder?: string;
    value?: string;
    onChange?: (value: string) => void;
    hasError?: boolean;
}) {
    const textAreaClass = hasError
        ? textAreaBase.replace("border-[#E5E7EB]", "border-red-500") + " focus:border-red-500 focus:ring-red-100"
        : textAreaBase;
    return (
        <textarea
            className={textAreaClass}
            placeholder={placeholder}
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
        />
    );
});

/* ─────────────────────────────────────────────────────────
   Segmented Yes/No toggle (controlled)
   ───────────────────────────────────────────────────────── */
const BinaryToggle = memo(function BinaryToggle({
    value,
    onChange,
    left = "Yes",
    right = "No",
}: {
    value: "Yes" | "No";
    onChange: (v: "Yes" | "No") => void;
    left?: string;
    right?: string;
}) {
    const base = [
        "flex w-full sm:w-[255.5px] h-[33px] items-start justify-between",
        "rounded-[6.75px] border bg-[#F9FAFB]",
        "px-[11px] pt-[6px] pb-[8px]",
        "font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px]"
    ].join(" ");

    const Radio = ({ active }: { active: boolean }) => (
        <span
            className={cx(
                "inline-flex h-[18px] w-[18px] items-center justify-center rounded-full border",
                active ? "border-[#3D5FD1]" : "border-[#D1D5DB]"
            )}
        >
            <span className={cx("h-[10px] w-[10px] rounded-full", active ? "bg-[#3D5FD1]" : "bg-transparent")} />
        </span>
    );

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
            <button
                type="button"
                onClick={() => onChange("Yes")}
                className={cx(
                    base,
                    value === "Yes" ? "border-[#8EC5FF] text-[#3D5FD1] bg-white" : "border-[#E5E7EB] text-[#717182]"
                )}
                aria-pressed={value === "Yes"}
            >
                <span>{left}</span>
                <Radio active={value === "Yes"} />
            </button>
            <button
                type="button"
                onClick={() => onChange("No")}
                className={cx(
                    base,
                    value === "No" ? "border-[#8EC5FF] text-[#3D5FD1] bg-white" : "border-[#E5E7EB] text-[#717182]"
                )}
                aria-pressed={value === "No"}
            >
                <span>{right}</span>
                <Radio active={value === "No"} />
            </button>
        </div>
    );
});

/* ─────────────────────────────────────────────────────────
   Checkbox tile (uncontrolled, memoized)
   ───────────────────────────────────────────────────────── */
const CheckboxTile = memo(function CheckboxTile({
    title,
    subtitle,
    name,
}: {
    title: string;
    subtitle: string;
    name: string;
}) {
    const id = useId();
    return (
        <label
            htmlFor={id}
            className="flex w-full items-start gap-2 sm:gap-3 rounded-[6.75px] border border-[#E5E7EB] bg-white px-3 sm:px-[12px] py-[8px] sm:py-[10px]"
        >
            {/* Custom checkbox with peer for exact style */}
            <span className="relative mt-[2px]">
                <input id={id} name={name} type="checkbox" className="peer sr-only" />
                <span
                    className={cx(
                        "block h-[16px] w-[16px] rounded-[3px] border border-[#D1D5DB] bg-white",
                        "peer-focus-visible:ring-2 peer-focus-visible:ring-[#3D5FD1]/20",
                        "peer-checked:bg-[#3D5FD1] peer-checked:border-[#3D5FD1]"
                    )}
                />
                {/* check mark */}
                <svg
                    className="pointer-events-none absolute left-0 top-0 hidden h-[16px] w-[16px] text-white peer-checked:block"
                    viewBox="0 0 16 16"
                    fill="none"
                >
                    <path d="M4 8.5l2.5 2.5L12 5.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </span>

            <span className="flex-1">
                <span className="block font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] leading-[16px] sm:leading-[17.5px] text-[#364153]">
                    {title}
                </span>
                <span className="block font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px] text-[#9CA3AF]">
                    {subtitle}
                </span>
            </span>
        </label>
    );
});

/* ─────────────────────────────────────────────────────────
   Main component
   ───────────────────────────────────────────────────────── */
interface CoverageData {
    additionalCoverageOptions: string[];
    hasBizInsurance: "Yes" | "No";
    currentCarrier: string;
    policyExpiration: string;
    hadClaims: "Yes" | "No";
    claimsDescription: string;
}

export default function CoverageOptions({
    onBack,
    onContinue,
}: {
    onBack?: () => void;
    onContinue?: (data: CoverageData) => void;
}) {
    const [hasBizInsurance, setHasBizInsurance] = useState<"Yes" | "No">("Yes");
    const [hadClaims, setHadClaims] = useState<"Yes" | "No">("Yes");
    const [formData, setFormData] = useState({
        currentCarrier: "",
        policyExpiration: "",
        claimsDescription: ""
    });
    const [errors, setErrors] = useState<Record<string, string>>({ /* Empty block */ });

    const validateForm = useCallback(() => {
        const newErrors: Record<string, string> = { /* Empty block */ };

        // Current carrier validation (required if has insurance)
        if (hasBizInsurance === "Yes") {
            if (!formData.currentCarrier.trim()) {
                newErrors.currentCarrier = "Current carrier is required when you have insurance";
            } else if (formData.currentCarrier.trim().length < 2) {
                newErrors.currentCarrier = "Carrier name must be at least 2 characters";
            } else if (formData.currentCarrier.trim().length > 100) {
                newErrors.currentCarrier = "Carrier name is too long (maximum 100 characters)";
            }
        }

        // Policy expiration validation (required if has insurance)
        if (hasBizInsurance === "Yes") {
            if (!formData.policyExpiration.trim()) {
                newErrors.policyExpiration = "Policy expiration date is required";
            } else {
                // Validate date format (DD/MM/YYYY or MM/DD/YYYY)
                const datePattern = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/\d{4}$|^(0[1-9]|1[0-2])\/(0[1-9]|[12][0-9]|3[01])\/\d{4}$/;
                if (!datePattern.test(formData.policyExpiration)) {
                    newErrors.policyExpiration = "Please enter a valid date (DD/MM/YYYY or MM/DD/YYYY)";
                } else {
                    // Check if date is in the future
                    const parts = formData.policyExpiration.split('/');
                    const inputDate = new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);

                    if (inputDate <= today) {
                        newErrors.policyExpiration = "Policy expiration date must be in the future";
                    }
                }
            }
        }

        // Claims description validation (required if had claims)
        if (hadClaims === "Yes") {
            if (!formData.claimsDescription.trim()) {
                newErrors.claimsDescription = "Claims description is required when you have had claims";
            } else if (formData.claimsDescription.trim().length < 10) {
                newErrors.claimsDescription = "Please provide more detailed information (minimum 10 characters)";
            } else if (formData.claimsDescription.trim().length > 1000) {
                newErrors.claimsDescription = "Description is too long (maximum 1000 characters)";
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }, [formData, hasBizInsurance, hadClaims]);



    const handleInputChange = useCallback((field: string, value: string) => {
        let formattedValue = value;

        // Apply formatting based on field type
        if (field === 'policyExpiration') {
            formattedValue = formatDate(value);
        }

        setFormData(prev => ({ ...prev, [field]: formattedValue }));

        // Clear error when user starts typing
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: "" }));
        }
    }, [errors]);

    // Handle toggle changes with error clearing
    const handleBizInsuranceChange = useCallback((value: "Yes" | "No") => {
        setHasBizInsurance(value);
        // Clear related errors when switching to "No"
        if (value === "No") {
            setErrors(prev => ({
                ...prev,
                currentCarrier: "",
                policyExpiration: ""
            }));
            // Clear related form data
            setFormData(prev => ({
                ...prev,
                currentCarrier: "",
                policyExpiration: ""
            }));
        }
    }, []);

    const handleClaimsChange = useCallback((value: "Yes" | "No") => {
        setHadClaims(value);
        // Clear related errors when switching to "No"
        if (value === "No") {
            setErrors(prev => ({ ...prev, claimsDescription: "" }));
            // Clear related form data
            setFormData(prev => ({ ...prev, claimsDescription: "" }));
        }
    }, []);

    const handleSubmit = useCallback(() => {
        if (validateForm()) {
            // Collect checkbox values
            const checkboxes = document.querySelectorAll('input[type="checkbox"]:checked');
            const additionalCoverageOptions = Array.from(checkboxes)
                .map(cb => cb.getAttribute('name'))
                .filter((name): name is string => name !== null);

            const data = {
                additionalCoverageOptions,
                hasBizInsurance,
                currentCarrier: formData.currentCarrier,
                policyExpiration: formData.policyExpiration,
                hadClaims,
                claimsDescription: formData.claimsDescription
            };
            onContinue?.(data);
        }
    }, [validateForm, onContinue, hasBizInsurance, hadClaims, formData]);

    const coverageTiles = useMemo(
        () => [
            {
                key: "business_interruption",
                title: "Business Interruption Coverage Needed?",
                subtitle: "Coverage for income loss during downtime",
            },
            {
                key: "cyber_liability",
                title: "Cyber Liability Coverage Needed?",
                subtitle: "Protection against cyber attacks & breaches",
            },
            {
                key: "hno_auto",
                title: "Hired/Non-Owned Auto Coverage?",
                subtitle: "Covers when drive personal/ rented vehicles",
            },
            {
                key: "crime_coverage",
                title: "Crime Coverage Needed?",
                subtitle: "Coverage for employee dishonesty, theft, etc.",
            },
        ],
        []
    );

    return (
        <div className={pageWrap}>
            <h1 className={titleCls}>Coverage Options</h1>
            <p className={subtitleCls}>Coverage types and insurance history</p>

            <section className={cardCls}>
                {/* Additional Coverage Options */}
                <div className="w-full">
                    <label className={sectionLabel}>
                        Additional Coverage Options <span className={optNote}>(Optional)</span>
                    </label>
                    <div className="flex flex-col gap-[10px]">
                        {coverageTiles.map((t) => (
                            <CheckboxTile key={t.key} name={t.key} title={t.title} subtitle={t.subtitle} />
                        ))}
                    </div>
                </div>

                {/* Currently have business insurance? */}
                <div className="w-full">
                    <label className={sectionLabel}>
                        Do you currently have business insurance? <span className={optNote}>(Optional)</span>
                    </label>
                    <BinaryToggle value={hasBizInsurance} onChange={handleBizInsuranceChange} />
                </div>

                {/* Current Carrier & Expiration */}
                <div className="w-full grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2">
                    <div>
                        <label className={sectionLabel}>Current Insurance Carrier</label>
                        <TextInput
                            placeholder="Current Insurance Provider"
                            value={formData.currentCarrier}
                            onChange={(value) => handleInputChange('currentCarrier', value)}
                            hasError={!!errors.currentCarrier}
                        />
                        {errors.currentCarrier && <span className="text-red-500 text-xs mt-1">{errors.currentCarrier}</span>}
                    </div>
                    <div>
                        <label className={sectionLabel}>Policy Expiration Date</label>
                        <TextInput
                            placeholder="DD/MM/YYYY"
                            value={formData.policyExpiration}
                            onChange={(value) => handleInputChange('policyExpiration', value)}
                            hasError={!!errors.policyExpiration}
                        />
                        {errors.policyExpiration && <span className="text-red-500 text-xs mt-1">{errors.policyExpiration}</span>}
                    </div>
                </div>

                {/* Had any claims in 5 years? */}
                <div className="w-full">
                    <label className={sectionLabel}>
                        Have you had any claims in the past 5 years? <span className={optNote}>(Optional)</span>
                    </label>
                    <BinaryToggle value={hadClaims} onChange={handleClaimsChange} />
                </div>

                {/* Claims Description */}
                <div className="w-full">
                    <label className={sectionLabel}>Claims Description</label>
                    <TextArea
                        placeholder="Describe your claims history including dates, types, and amounts"
                        value={formData.claimsDescription}
                        onChange={(value) => handleInputChange('claimsDescription', value)}
                        hasError={!!errors.claimsDescription}
                    />
                    {errors.claimsDescription && <span className="text-red-500 text-xs mt-1">{errors.claimsDescription}</span>}
                </div>

                {/* Actions */}
                <div className="w-full">
                    <button type="button" onClick={handleSubmit} className={primaryButtonCls}>
                        Save & Continue <ArrowRight />
                    </button>
                    <button type="button" onClick={onBack} className={backButtonCls}>
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 20 18"
                            className="w-[16px] h-[15px] sm:w-[19px] sm:h-[18px] aspect-[19/18] fill-[#3D5FD1]"
                            aria-hidden="true"
                        >
                            <path d="M8.97747 8.99955L12.6191 5.54955L12.0586 5.01855L7.85647 8.99955L12.0586 12.9806L12.6191 12.4496L8.97747 8.99955Z" />
                        </svg>
                        Back
                    </button>
                </div>
            </section>
        </div>
    );
}