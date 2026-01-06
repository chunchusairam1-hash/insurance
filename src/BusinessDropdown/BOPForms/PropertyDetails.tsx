import React, { memo, useState, useCallback } from "react";
import { Info } from "lucide-react";
import { formatCurrency, formatYear } from "../../components/shared/ReviewUtils";

/**
 * Property Details – pixel-accurate form (Tailwind + TSX)
 * - Exact paddings, radii, gaps, and shadows to match the spec.
 * - One state for ownership; other inputs are uncontrolled for minimal re-renders.
 * - Reusable InfoTip applies identical tooltip behavior to *all* info icons.
 */

// Static building types constant (moved outside component for performance)
const BUILDING_TYPES = [
    "Frame",
    "Joisted Masonry",
    "Non-Combustible",
    "Masonry Non-Combustible",
    "Modified Fire Resistive",
    "Fire Resistive",
];

/* ─────────────────────────────
   Small SVGs (memoized)
   ───────────────────────────── */
const ChevronDown = memo(function ChevronDown() {
    return (
        <svg
            className="pointer-events-none absolute right-[11.5px] top-1/2 h-[14px] w-[14px] -translate-y-1/2 text-[#717182] opacity-50"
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
    );
});

const ArrowRight = memo(function ArrowRight() {
    return (
        <svg className="ml-2 h-3 w-3 sm:h-4 sm:w-4 shrink-0" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M11 5l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M4 10h11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
});

/* ─────────────────────────────
   Base classnames
   ───────────────────────────── */
const cardCls = [
    "mx-auto mt-4 max-w-[588px] self-stretch flex flex-col items-start gap-[13px]",
    "rounded-[12.75px] bg-white p-4 sm:p-[28px] sm:pt-[27px]",
    "shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]"
].join(" ");

const labelCls = [
    "self-stretch mb-1 font-normal font-['Segoe_UI_Symbol']",
    "text-[13px] sm:text-[14px] leading-[16px] sm:leading-[17.5px] text-[#364153]"
].join(" ");



const selectBase = [
    "appearance-none w-full h-[33px] rounded-[6.75px] border",
    "[border-color:var(--color-grey-91,_#E5E7EB)]",
    "[background:var(--color-white-solid,_#FFF)]",
    "[color:var(--InsuranceBorder-Storm-Gray,var(--color-grey-48,#717182))]",
    "px-[11.5px] text-left",
    "font-['Segoe_UI_Symbol'] text-[12.3px] not-italic font-[400] leading-[17.5px]",
    "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20",
].join(" ");

/* ─────────────────────────────
   Tooltip wrapper (APPLIES EVERYWHERE)
   ───────────────────────────── */
const InfoTip = memo(function InfoTip({
    children = "to Send quotes & Documents",
    className = "",
}: {
    children?: React.ReactNode;
    className?: string;
}) {
    return (
        <span
            className={`relative inline-flex items-center group outline-none ${className}`}
            tabIndex={0}
            aria-label="Info"
        >
            <Info className="h-3 w-3 mb-[2px] text-gray-400" aria-hidden="true" />
            {/* Tooltip */}
            <span
                role="tooltip"
                className={[
                    "pointer-events-none absolute bottom-full right-0 z-20 mb-2",
                    "h-[28px] w-40 origin-bottom-right rounded-md bg-gray-900 px-2 py-1",
                    "text-[11px] leading-[14px] text-white shadow-lg",
                    "opacity-0 scale-95 transition",
                    "group-hover:opacity-100 group-hover:scale-100",
                    "group-focus-visible:opacity-100 group-focus-visible:scale-100",
                    "after:content-[''] after:absolute after:top-full after:right-2",
                    "after:border-[6px] after:border-transparent after:border-t-gray-900"
                ].join(" ")}
            >
                {children}
            </span>
        </span>
    );
});

/* ─────────────────────────────
   Reusable fields (uncontrolled)
   ───────────────────────────── */


const TextInputSmall = memo(function TextInputSmall({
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
    return (
        <input
            type="text"
            className={[
                "h-[33px] w-full rounded-[6.75px] border px-[10px]",
                hasError ? "border-red-500" : "[border-color:var(--color-grey-91,_#E5E7EB)]",
                "[background:var(--color-white-solid,_#FFF)]",
                "[color:var(--InsuranceBorder-Storm-Gray,var(--color-grey-48,#717182))]",
                "font-['Segoe_UI_Symbol'] text-[12.3px] not-italic font-[400] leading-[17.5px]",
                "outline-none focus:ring-2",
                hasError ? "focus:border-red-500 focus:ring-red-100" : "focus:border-[#3D5FD1] focus:ring-[#3D5FD1]/20",
                "placeholder:[color:var(--InsuranceBorder-Gray-Chateau,var(--color-azure-64,#99A1AF))] placeholder:opacity-100",
            ].join(" ")}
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
    return (
        <textarea
            className={[
                "h-[60px] w-full rounded-[6.75px] border px-[10px] py-[6px]",
                hasError ? "border-red-500" : "[border-color:var(--color-grey-91,_#E5E7EB)]",
                "[background:var(--color-white-solid,_#FFF)]",
                "[color:var(--InsuranceBorder-Storm-Gray,var(--color-grey-48,#717182))]",
                "font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] not-italic font-[400]",
                "overflow-hidden resize-none",
                "outline-none focus:ring-2",
                hasError ? "focus:border-red-500 focus:ring-red-100" : "focus:border-[#3D5FD1] focus:ring-[#3D5FD1]/20",
                "placeholder:[color:var(--InsuranceBorder-Gray-Chateau,var(--color-azure-64,#99A1AF))] placeholder:opacity-100",
            ].join(" ")}
            placeholder={placeholder}
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
        />
    );
});

const CurrencyInput = memo(function CurrencyInput({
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
    return (
        <div className={`flex h-[33px] overflow-hidden rounded-[6.75px] border bg-white ${hasError ? "border-red-500" : "border-[#E5E7EB]"
            }`}>
            <span className="flex w-[32px] items-center justify-center border-r border-gray-200 bg-[#F9FAFB] font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#99A1AF]">
                $
            </span>
            <input
                type="text"
                className="h-full flex-1 border-0 bg-transparent px-3 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] outline-none"
                placeholder={placeholder}
                value={value}
                onChange={(e) => onChange?.(e.target.value)}
            />
        </div>
    );
});

const Select = memo(function Select({
    options,
    value,
    onChange
}: {
    options: string[];
    value?: string;
    onChange?: (value: string) => void;
}) {
    return (
        <div className="relative">
            <select
                className={selectBase}
                value={value || options?.[0] || ""}
                onChange={(e) => onChange?.(e.target.value)}
            >
                {options.map((opt) => (
                    <option key={opt} value={opt}>
                        {opt}
                    </option>
                ))}
            </select>
            <ChevronDown />
        </div>
    );
});

/* ─────────────────────────────
   Segmented control
   ───────────────────────────── */
function OwnershipToggle({
    value,
    onChange,
}: {
    value: "Owned" | "Leased";
    onChange: (v: "Owned" | "Leased") => void;
}) {
    const base = [
        "flex w-full sm:w-[255.5px] h-[33px] items-start justify-between",
        "rounded-[6.75px] border bg-[#F9FAFB]",
        "px-[11px] pt-[6px] pb-[8px]",
        "font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[16px] sm:leading-[17.5px]"
    ].join(" ");

    const radio = (active: boolean) => (
        <span
            className={[
                "inline-flex h-[18px] w-[18px] items-center justify-center rounded-full border",
                active ? "border-[#3D5FD1]" : "border-[#D1D5DB]"
            ].join(" ")}
        >
            <span className={[
                "h-[10px] w-[10px] rounded-full",
                active ? "bg-[#3D5FD1]" : "bg-transparent"
            ].join(" ")} />
        </span>
    );

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
            <button
                type="button"
                onClick={() => onChange("Owned")}
                className={[
                    base,
                    value === "Owned"
                        ? "border-[#8EC5FF] text-[#3D5FD1] bg-white"
                        : "border-[#E5E7EB] text-[#717182]"
                ].join(" ")}
            >
                <span>Owned</span>
                {radio(value === "Owned")}
            </button>

            <button
                type="button"
                onClick={() => onChange("Leased")}
                className={[
                    base,
                    value === "Leased"
                        ? "border-[#8EC5FF] text-[#3D5FD1] bg-white"
                        : "border-[#E5E7EB] text-[#717182]"
                ].join(" ")}
            >
                <span>Leased</span>
                {radio(value === "Leased")}
            </button>
        </div>
    );
}

// Pre-computed class strings for performance
const titleCls = "self-stretch text-center font-normal font-['Segoe_UI_Symbol'] text-[24px] sm:text-[28px] lg:text-[31.5px] leading-[28px] sm:leading-[32px] lg:leading-[35px] text-[#101828]";
const subtitleCls = "mt-1 text-center font-normal font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px] text-[#009689]";
const buttonCls = [
    "flex h-[41px] w-full items-center justify-center gap-[1px] self-stretch",
    "rounded-[6.75px] bg-[#3D5FD1] px-4 py-[10px]",
    "font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] leading-[19px] sm:leading-[21px] font-[400] text-white",
    "transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-blue-100"
].join(" ");

const backButtonCls = [
    "mt-2 inline-flex items-center justify-center gap-[6px] text-center w-full",
    "font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px] font-[400]",
    "text-[#3D5FD1] hover:underline underline-offset-2 focus:outline-none"
].join(" ");

/* ─────────────────────────────
   Main component
   ───────────────────────────── */
interface PropertyData {
    buildingOwnership: "Owned" | "Leased";
    buildingValue: string;
    propertyAddress: string;
    squareFootage: string;
    constructionType: string;
    yearBuilt: string;
    businessPropertyValue: string;
}

export default function PropertyDetailsForm({
    onBack,
    onContinue,
}: {
    onBack?: () => void;
    onContinue?: (data: PropertyData) => void;
}) {
    const [ownership, setOwnership] = useState<"Owned" | "Leased">("Owned");
    const [formData, setFormData] = useState({
        buildingValue: "",
        propertyAddress: "",
        squareFootage: "",
        constructionType: BUILDING_TYPES[0],
        yearBuilt: "",
        businessPropertyValue: ""
    });
    const [errors, setErrors] = useState<Record<string, string>>({ /* Empty block */ });

    const validateForm = useCallback(() => {
        const newErrors: Record<string, string> = { /* Empty block */ };

        // Building value validation (required if owned)
        if (ownership === "Owned") {
            if (!formData.buildingValue.trim()) {
                newErrors.buildingValue = "Building value is required for owned properties";
            } else {
                const value = Number(formData.buildingValue.replace(/[^\d]/g, ''));
                if (isNaN(value) || value < 10000) {
                    newErrors.buildingValue = "Building value must be at least $10,000";
                } else if (value > 50000000) {
                    newErrors.buildingValue = "Building value cannot exceed $50,000,000";
                }
            }
        }

        // Property address validation
        if (!formData.propertyAddress.trim()) {
            newErrors.propertyAddress = "Property address is required";
        } else if (formData.propertyAddress.trim().length < 10) {
            newErrors.propertyAddress = "Please provide a complete address (minimum 10 characters)";
        } else if (formData.propertyAddress.trim().length > 500) {
            newErrors.propertyAddress = "Address is too long (maximum 500 characters)";
        }

        // Square footage validation
        if (!formData.squareFootage.trim()) {
            newErrors.squareFootage = "Square footage is required";
        } else {
            const sqft = Number(formData.squareFootage.replace(/[^\d]/g, ''));
            if (isNaN(sqft) || sqft < 100) {
                newErrors.squareFootage = "Square footage must be at least 100 sq ft";
            } else if (sqft > 1000000) {
                newErrors.squareFootage = "Square footage cannot exceed 1,000,000 sq ft";
            }
        }

        // Year built validation
        if (!formData.yearBuilt.trim()) {
            newErrors.yearBuilt = "Year built is required";
        } else if (!/^\d{4}$/.test(formData.yearBuilt)) {
            newErrors.yearBuilt = "Please enter a valid 4-digit year";
        } else {
            const year = parseInt(formData.yearBuilt);
            const currentYear = new Date().getFullYear();
            if (year < 1800) {
                newErrors.yearBuilt = "Year built cannot be before 1800";
            } else if (year > currentYear) {
                newErrors.yearBuilt = "Year built cannot be in the future";
            }
        }

        // Business property value validation
        if (!formData.businessPropertyValue.trim()) {
            newErrors.businessPropertyValue = "Business property value is required";
        } else {
            const value = Number(formData.businessPropertyValue.replace(/[^\d]/g, ''));
            if (isNaN(value) || value < 1000) {
                newErrors.businessPropertyValue = "Business property value must be at least $1,000";
            } else if (value > 10000000) {
                newErrors.businessPropertyValue = "Business property value cannot exceed $10,000,000";
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }, [formData, ownership]);


    const handleInputChange = useCallback((field: string, value: string) => {
        let formattedValue = value;

        // Apply formatting based on field type
        if (field === 'buildingValue' || field === 'businessPropertyValue') {
            formattedValue = formatCurrency(value);
        } else if (field === 'squareFootage') {
            // Keep square footage local for now as it doesn't need $
            const digits = value.replace(/[^\d]/g, '');
            formattedValue = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        } else if (field === 'yearBuilt') {
            formattedValue = formatYear(value);
        }

        setFormData(prev => ({ ...prev, [field]: formattedValue }));

        // Clear error when user starts typing
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: "" }));
        }
    }, [errors]);

    const handleSubmit = useCallback(() => {
        if (validateForm()) {
            const data = {
                buildingOwnership: ownership,
                buildingValue: formData.buildingValue,
                propertyAddress: formData.propertyAddress,
                squareFootage: formData.squareFootage,
                constructionType: formData.constructionType,
                yearBuilt: formData.yearBuilt,
                businessPropertyValue: formData.businessPropertyValue
            };
            onContinue?.(data);
        }
    }, [validateForm, onContinue, ownership, formData]);

    return (
        <div className="min-h-screen bg-[#F9FAFB] px-4 sm:px-6 lg:px-8">
            {/* Title */}
            <h1 className={titleCls}>
                Property Details
            </h1>
            <p className={subtitleCls}>
                Property information and construction details
            </p>

            {/* Card */}
            <section className={cardCls}>
                {/* Property Owned or Leased? */}
                <div className="w-full">
                    <label className={labelCls}>Property Owned or Leased?</label>
                    <OwnershipToggle value={ownership} onChange={setOwnership} />
                </div>

                {/* Building Value (if owned) */}
                <div className="w-full">
                    <label className={`${labelCls} flex items-center`}>
                        <span>Building Value (if owned)</span>
                        <InfoTip className="ml-1 mt-1" />
                    </label>
                    <CurrencyInput
                        placeholder="$ 350,000"
                        value={formData.buildingValue}
                        onChange={(value) => handleInputChange('buildingValue', value)}
                        hasError={!!errors.buildingValue}
                    />
                    {errors.buildingValue && <span className="text-red-500 text-xs mt-1">{errors.buildingValue}</span>}
                </div>

                {/* Property Address(es) */}
                <div className="w-full">
                    <label className={labelCls}>Property Address(es)</label>
                    <TextArea
                        placeholder="Enter property address(es)"
                        value={formData.propertyAddress}
                        onChange={(value) => handleInputChange('propertyAddress', value)}
                        hasError={!!errors.propertyAddress}
                    />
                    {errors.propertyAddress && <span className="text-red-500 text-xs mt-1">{errors.propertyAddress}</span>}
                </div>

                {/* Row: Square Footage & Building Construction Type */}
                <div className="w-full grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2">
                    <div>
                        <label className={`${labelCls} flex items-center`}>
                            <span>Square Footage</span>
                            <InfoTip className="ml-1 mt-1">Enter total usable interior sq ft</InfoTip>
                        </label>
                        <TextInputSmall
                            placeholder="e.g. 3500"
                            value={formData.squareFootage}
                            onChange={(value) => handleInputChange('squareFootage', value)}
                            hasError={!!errors.squareFootage}
                        />
                        {errors.squareFootage && <span className="text-red-500 text-xs mt-1">{errors.squareFootage}</span>}
                    </div>

                    <div>
                        <label className={`${labelCls} flex items-center`}>
                            <span>Building Construction Type</span>
                            <InfoTip className="ml-1 mt-1">Choose the primary construction</InfoTip>
                        </label>
                        <Select
                            options={BUILDING_TYPES}
                            value={formData.constructionType}
                            onChange={(value) => handleInputChange('constructionType', value)}
                        />
                    </div>
                </div>

                {/* Row: Year Built & Business Personal Property Value */}
                <div className="w-full grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2">
                    <div>
                        <label className={`${labelCls} flex items-center`}>
                            <span>Year Built</span>
                            <InfoTip className="ml-1 mt-1">4-digit year</InfoTip>
                        </label>
                        <TextInputSmall
                            placeholder="YYYY"
                            value={formData.yearBuilt}
                            onChange={(value) => handleInputChange('yearBuilt', value)}
                            hasError={!!errors.yearBuilt}
                        />
                        {errors.yearBuilt && <span className="text-red-500 text-xs mt-1">{errors.yearBuilt}</span>}
                    </div>

                    <div>
                        <label className={`${labelCls} flex items-center`}>
                            <span>Business Personal Property Value</span>
                            <InfoTip className="ml-1 mt-1">Equipment, inventory, furniture</InfoTip>
                        </label>
                        <CurrencyInput
                            placeholder="$ 350,000"
                            value={formData.businessPropertyValue}
                            onChange={(value) => handleInputChange('businessPropertyValue', value)}
                            hasError={!!errors.businessPropertyValue}
                        />
                        {errors.businessPropertyValue && <span className="text-red-500 text-xs mt-1">{errors.businessPropertyValue}</span>}
                    </div>
                </div>

                {/* CTAs */}
                <div className="w-full">
                    <button
                        type="button"
                        onClick={handleSubmit}
                        className={buttonCls}
                    >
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