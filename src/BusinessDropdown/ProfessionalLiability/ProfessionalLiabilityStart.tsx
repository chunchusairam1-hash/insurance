// ProfessionalLiabilityStart.tsx
import React, {
    memo,
    useCallback,
    useMemo,
    useState,
    useEffect,
    useRef,
} from "react";
import { formatPhoneNumber, formatZip, formatYear, formatNumberWithCommas } from "../../components/shared/ReviewUtils";
import { ArrowRight, Info } from "lucide-react";
import HeaderBar from "../../components/HeadersBar";
import StatsSatisfaction from "../../components/StatsSatisfaction";

import { ProfessionalLiabilityStepBar } from "../../components/StepProgressBarLiability";
import CoverageRequirements from "./CoverageRequirements";
import RiskAssessment from "./RiskAssessment";
import ConsentSubmit from "./ConsentSubmit";
import type { CoverageReqForm } from "./CoverageRequirements";
import type { RiskAssessmentForm } from "./RiskAssessment";

/* ─────────────────────────────
   Tiny util
   ───────────────────────────── */
type ValidationErrors = {
    [K in keyof Form0]?: string;
};

/* ─────────────────────────────
   Tokens (matches your other screens)
   ───────────────────────────── */
const getInputCls = (hasError: boolean) =>
    "h-[33px] w-full self-stretch rounded-[6.75px] bg-white px-3 " +
    "font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] placeholder:text-[#99A1AF] " +
    "outline-none focus:ring-2 focus:ring-blue-100 " +
    (hasError
        ? "border border-red-500 focus:border-red-500"
        : "border border-[#E5E7EB] focus:border-[#3D5FD1]");

const getSelectCls = (hasError: boolean) =>
    "h-[33px] w-full appearance-none rounded-[6.75px] bg-white " +
    "px-[11.5px] pr-[36px] text-left font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#717182] " +
    "outline-none focus:ring-2 focus:ring-blue-100 " +
    (hasError
        ? "border border-red-500 focus:border-red-500"
        : "border border-[#E5E7EB] focus:border-[#3D5FD1]");

const getTextAreaCls = (hasError: boolean) =>
    "min-h-[90px] w-full rounded-[6.75px] bg-white p-[11.5px] " +
    "font-['Segoe_UI_Symbol'] text-[12.3px] leading-[18px] text-[#101828] placeholder:text-[#99A1AF] " +
    "outline-none focus:ring-2 focus:ring-blue-100 " +
    (hasError
        ? "border border-red-500 focus:border-red-500"
        : "border border-[#E5E7EB] focus:border-[#3D5FD1]");

const getPhoneCls = (hasError: boolean) =>
    "flex h-[33px] overflow-hidden rounded-[6.75px] bg-white " +
    (hasError ? "border border-red-500" : "border border-[#E5E7EB]");

const getStatesSelectCls = (hasError: boolean) =>
    "flex h-[33px] w-full items-center justify-between rounded-[6.75px] bg-white px-2 " +
    "focus:outline-none focus:ring-2 focus:ring-blue-100 " +
    (hasError
        ? "border border-red-500 focus:border-red-500"
        : "border border-[#E5E7EB] focus:border-[#3D5FD1]");

const labelCls =
    "mb-1 block self-stretch font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#364153]";

/* ─────────────────────────────
   Step 0 — Business Information (fields exactly as in screenshot)
   ───────────────────────────── */
type Form0 = {
    businessName: string;
    contactName: string;
    contactEmail: string;
    contactPhone: string;
    street: string;
    city: string;
    state: string;
    zip: string;
    businessType: string;
    employees: string;
    yearsInBusiness: string;
    annualRevenue: string;
    description: string;
    statesOfOp: string[];
};

const allStates = [
    "AL",
    "AK",
    "AZ",
    "AR",
    "CA",
    "CO",
    "CT",
    "DE",
    "FL",
    "GA",
    "HI",
    "ID",
    "IL",
    "IN",
    "IA",
    "KS",
    "KY",
    "LA",
    "ME",
    "MD",
    "MA",
    "MI",
    "MN",
    "MS",
    "MO",
    "MT",
    "NE",
    "NV",
    "NH",
    "NJ",
    "NM",
    "NY",
    "NC",
    "ND",
    "OH",
    "OK",
    "OR",
    "PA",
    "RI",
    "SC",
    "SD",
    "TN",
    "TX",
    "UT",
    "VT",
    "VA",
    "WA",
    "WV",
    "WI",
    "WY",
];

/* ─────────────────────────────
   Inline states selector (chips + chevron + popover)
   ───────────────────────────── */
const StatesInlineSelect = memo(function StatesInlineSelect({
    values,
    options,
    onAdd,
    onRemove,
    hasError,
}: {
    values: string[];
    options: string[];
    onAdd: (code: string) => void;
    onRemove: (code: string) => void;
    hasError?: boolean;
}) {
    const [open, setOpen] = useState(false);
    const wrapRef = useRef<HTMLDivElement | null>(null);

    const remaining = useMemo(
        () => options.filter((c) => !values.includes(c)),
        [options, values]
    );

    const toggle = useCallback(() => setOpen((o) => !o), []);
    const close = useCallback(() => setOpen(false), []);
    const onClickAway = useCallback((e: MouseEvent) => {
        if (!wrapRef.current) return;
        if (!wrapRef.current.contains(e.target as Node)) setOpen(false);
    }, []);
    useEffect(() => {
        document.addEventListener("mousedown", onClickAway);
        return () => document.removeEventListener("mousedown", onClickAway);
    }, [onClickAway]);

    return (
        <div className="relative" ref={wrapRef}>
            {/* Input-like bar */}
            <div
                role="button"
                tabIndex={0}
                onClick={toggle}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggle();
                    }
                }}
                className={getStatesSelectCls(hasError || false)}
            >
                <div className="flex min-h-[26px] flex-1 flex-wrap items-center gap-2">
                    {values.map((code) => (
                        <span
                            key={code}
                            className="inline-flex items-center gap-2 rounded-full bg-[#F8FAFC] px-[10px] py-[4px]
                         border border-[#E5E7EB] shadow-[0_1px_0_rgba(0,0,0,0.02)]
                         font-['Segoe_UI_Symbol'] text-[12px] leading-[16px] text-[#374151]"
                        >
                            {code}
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onRemove(code);
                                }}
                                aria-label={`Remove ${code}`}
                                className="grid h-[16px] w-[16px] place-items-center rounded-full border border-[#D8DEE7]
                           text-[#8A94A6] text-[11px] leading-none hover:text-[#4B5563]"
                            >
                                ×
                            </button>
                        </span>
                    ))}
                </div>

                {/* Right chevron (faint) */}
                <svg
                    className="ml-2 h-[14px] w-[14px] text-[#717182] opacity-50"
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
            </div>

            {/* Popover dropdown */}
            {open && (
                <div
                    className="absolute z-10 mt-1 w-full overflow-hidden rounded-[8px] border border-[#E5E7EB]
                     bg-white shadow-[0_8px_24px_rgba(16,24,40,0.08)]"
                    role="listbox"
                >
                    <div className="max-h-[240px] overflow-auto py-1">
                        {values.length > 0 && (
                            <>
                                <div className="px-3 pb-1 pt-2 text-[11px] font-['Segoe_UI_Symbol'] text-[#9AA4B2]">
                                    Selected
                                </div>
                                {values.map((code) => (
                                    <div
                                        key={`sel-${code}`}
                                        className="flex cursor-default items-center justify-between px-3 py-2 text-[#111827] opacity-70"
                                    >
                                        <span className="font-['Segoe_UI_Symbol'] text-[13px]">
                                            {code}
                                        </span>
                                        <svg
                                            width="14"
                                            height="14"
                                            viewBox="0 0 20 20"
                                            fill="none"
                                            aria-hidden
                                        >
                                            <path
                                                d="M16.667 5.833l-8.334 8.334L3.333 9.167"
                                                stroke="currentColor"
                                                strokeWidth="1.6"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                        </svg>
                                    </div>
                                ))}
                                <div className="my-1 h-px bg-[#EEF1F6]" />
                            </>
                        )}

                        <div className="px-3 pb-1 pt-2 text-[11px] font-['Segoe_UI_Symbol'] text-[#9AA4B2]">
                            Available
                        </div>
                        {remaining.map((code) => (
                            <button
                                type="button"
                                key={`opt-${code}`}
                                onClick={() => {
                                    onAdd(code);
                                    close();
                                }}
                                className="flex w-full items-center justify-between px-3 py-2 text-left hover:bg-[#F8FAFF]"
                                role="option"
                            >
                                <span className="font-['Segoe_UI_Symbol'] text-[13px] text-[#111827]">
                                    {code}
                                </span>
                            </button>
                        ))}
                        {remaining.length === 0 && (
                            <div className="px-3 py-2 text-[12px] font-['Segoe_UI_Symbol'] text-[#9AA4B2]">
                                All states selected
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
});

/* ─────────────────────────────
   Step 0 screen
   ───────────────────────────── */
const BusinessScreen = memo(function BusinessScreen({
    form,
    setForm,
    onContinue,
}: {
    form: Form0;
    setForm: React.Dispatch<React.SetStateAction<Form0>>;
    onContinue: () => void;
}) {
    const [errors, setErrors] = useState<ValidationErrors>({ /* Empty block */ });


    const onText = useCallback(
        (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
            const { name, value } = e.currentTarget;
            let formattedValue = value;

            if (name === 'contactPhone') {
                formattedValue = formatPhoneNumber(value);
            } else if (name === 'annualRevenue') {
                formattedValue = formatNumberWithCommas(value);
            } else if (name === "zip") {
                formattedValue = formatZip(value);
            } else if (name === "yearsInBusiness") {
                formattedValue = formatYear(value);
            }

            setForm((p) => ({ ...p, [name]: formattedValue }));
            if (errors[name as keyof Form0]) {
                setErrors(prev => ({ ...prev, [name]: undefined }));
            }
        },
        [setForm, errors]
    );

    const validateForm = useCallback(() => {
        const newErrors: ValidationErrors = { /* Empty block */ };

        // Business name validation
        if (!form.businessName.trim()) {
            newErrors.businessName = "Business name is required";
        } else if (form.businessName.trim().length < 2) {
            newErrors.businessName = "Business name must be at least 2 characters";
        }

        // Contact name validation
        if (!form.contactName.trim()) {
            newErrors.contactName = "Contact name is required";
        } else if (form.contactName.trim().length < 2) {
            newErrors.contactName = "Contact name must be at least 2 characters";
        }

        // Email validation
        if (!form.contactEmail.trim()) {
            newErrors.contactEmail = "Contact email is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail)) {
            newErrors.contactEmail = "Please enter a valid email address";
        }

        // Phone validation
        if (!form.contactPhone.trim()) {
            newErrors.contactPhone = "Contact phone is required";
        } else {
            const phoneDigits = form.contactPhone.replace(/\D/g, '');
            if (phoneDigits.length !== 10) {
                newErrors.contactPhone = "Please enter a valid 10-digit phone number";
            }
        }

        // Address validation
        if (!form.street.trim()) {
            newErrors.street = "Street address is required";
        }
        if (!form.city.trim()) {
            newErrors.city = "City is required";
        } else if (form.city.trim().length < 2) {
            newErrors.city = "City must be at least 2 characters";
        }
        if (!form.state) {
            newErrors.state = "State is required";
        }
        if (!form.zip.trim()) {
            newErrors.zip = "ZIP code is required";
        } else if (!/^\d{5}(-\d{4})?$/.test(form.zip)) {
            newErrors.zip = "Please enter a valid ZIP code (12345 or 12345-6789)";
        }

        // Business type validation
        if (!form.businessType) {
            newErrors.businessType = "Business type is required";
        }

        // Employee count validation
        if (!form.employees) {
            newErrors.employees = "Number of employees is required";
        }

        // Years in business validation
        if (!form.yearsInBusiness.trim()) {
            newErrors.yearsInBusiness = "Years in business is required";
        } else {
            const years = parseInt(form.yearsInBusiness);
            if (isNaN(years) || years < 0) {
                newErrors.yearsInBusiness = "Please enter a valid number of years";
            } else if (years > 200) {
                newErrors.yearsInBusiness = "Years in business cannot exceed 200";
            }
        }

        // Annual revenue validation
        if (!form.annualRevenue.trim()) {
            newErrors.annualRevenue = "Annual revenue is required";
        } else {
            const revenue = parseInt(form.annualRevenue.replace(/[^\d]/g, ''));
            if (isNaN(revenue) || revenue <= 0) {
                newErrors.annualRevenue = "Please enter a valid revenue amount";
            } else if (revenue < 1000) {
                newErrors.annualRevenue = "Annual revenue must be at least $1,000";
            }
        }

        // Description validation
        if (!form.description.trim()) {
            newErrors.description = "Description of services is required";
        } else if (form.description.trim().length < 20) {
            newErrors.description = "Please provide a more detailed description (at least 20 characters)";
        } else if (form.description.trim().length > 1000) {
            newErrors.description = "Description cannot exceed 1000 characters";
        }

        // States of operation validation
        if (form.statesOfOp.length === 0) {
            newErrors.statesOfOp = "At least one state of operation is required";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }, [form]);

    const handleContinue = useCallback(() => {

        // Mark all fields as touched for validation display

        if (validateForm()) {
            onContinue();
        }
    }, [validateForm, onContinue]);


    return (
        <div className="bg-[#F9FAFB] min-h-screen">
            <ProfessionalLiabilityStepBar step={0} />

            {/* Title + ETA */}
            <div className="mx-auto max-w-[1080px] px-4 sm:px-6 lg:px-8">
                <h1 className="self-stretch text-center font-['Segoe_UI_Symbol'] text-[22px] sm:text-[26px] lg:text-[31.5px] leading-[26px] sm:leading-[30px] lg:leading-[35px] text-[#101828]">
                    Who needs{" "}
                    <span className="text-[#3D5FD1]">
                        Professional Liability Insurance?
                    </span>
                </h1>
                <p className="mt-1 flex items-center justify-center gap-1 text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#009689]">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 12 12"
                        className="h-3 w-3"
                        fill="none"
                        aria-hidden
                    >
                        <path
                            d="M6 3v3l2 1M11 6a5 5 0 11-10 0 5 5 0 0110 0Z"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                    Est. 2 minutes
                </p>
            </div>

            {/* Card */}
            <main className="mx-auto w-full max-w-[1080px] px-4 sm:px-6 lg:px-8 pb-10 pt-3">
                <div className="mx-auto w-full max-w-[588px] rounded-[12.75px] bg-white shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),_0_8px_10px_-6px_rgba(0,0,0,0.10)] p-4 sm:p-[28px] sm:pt-[27px]">
                    {/* Row 1 */}
                    <div className="flex flex-col gap-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                                <label className={labelCls}>Business Name</label>
                                <input
                                    name="businessName"
                                    value={form.businessName}
                                    onChange={onText}
                                    className={getInputCls(!!errors.businessName)}
                                />
                                {errors.businessName && (
                                    <p className="mt-1 text-[12px] leading-[16px] text-red-600 font-['Segoe_UI_Symbol']">{errors.businessName}</p>
                                )}
                            </div>
                            <div>
                                <label className={labelCls}>Contact Name</label>
                                <input
                                    name="contactName"
                                    value={form.contactName}
                                    onChange={onText}
                                    className={getInputCls(!!errors.contactName)}
                                />
                                {errors.contactName && (
                                    <p className="mt-1 text-[12px] leading-[16px] text-red-600 font-['Segoe_UI_Symbol']">{errors.contactName}</p>
                                )}
                            </div>
                        </div>

                        {/* Row 2 */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                                <div className="flex items-center gap-[6px]">
                                    <label className={labelCls}>Contact Email</label>
                                    <span
                                        className="relative inline-flex items-center group outline-none"
                                        tabIndex={0}
                                        aria-label="Send quotes"
                                    >
                                        <Info className="h-3 w-3 mb-1 text-gray-400" aria-hidden />
                                        <span
                                            role="tooltip"
                                            className="pointer-events-none absolute bottom-full right-0 z-20 mb-2 h-[28px] w-40 origin-bottom-right rounded-md bg-gray-900 px-2 py-1 text-[11px] leading-[14px] text-white opacity-0 shadow-lg transition group-hover:opacity-100 group-focus-visible:opacity-100"
                                        >
                                            to Send quotes &amp; Documents
                                        </span>
                                    </span>
                                </div>
                                <input
                                    name="contactEmail"
                                    value={form.contactEmail}
                                    onChange={onText}
                                    type="email"
                                    className={getInputCls(!!errors.contactEmail)}
                                />
                                {errors.contactEmail && (
                                    <p className="mt-1 text-[12px] leading-[16px] text-red-600 font-['Segoe_UI_Symbol']">{errors.contactEmail}</p>
                                )}
                            </div>

                            <div>
                                <label className={labelCls}>Contact Phone</label>
                                <div className={getPhoneCls(!!errors.contactPhone)}>
                                    <span className="flex w-[32px] items-center justify-center border-r border-gray-200 bg-[#F9FAFB] font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#99A1AF]">
                                        +1
                                    </span>
                                    <input
                                        name="contactPhone"
                                        value={form.contactPhone}
                                        onChange={onText}
                                        type="tel"
                                        className="h-full flex-1 border-0 bg-transparent px-3 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] outline-none"
                                        placeholder="(555) 123-6565"
                                    />
                                </div>
                                {errors.contactPhone && (
                                    <p className="mt-1 text-[12px] leading-[16px] text-red-600 font-['Segoe_UI_Symbol']">{errors.contactPhone}</p>
                                )}
                            </div>
                        </div>

                        {/* Row 3: Address */}
                        <div>
                            <label className={labelCls}>Business Address</label>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
                                <div>
                                    <input
                                        name="street"
                                        value={form.street}
                                        onChange={onText}
                                        className={getInputCls(!!errors.street)}
                                        placeholder="Street Address"
                                    />
                                    {errors.street && (
                                        <p className="mt-1 text-[12px] leading-[16px] text-red-600 font-['Segoe_UI_Symbol']">{errors.street}</p>
                                    )}
                                </div>
                                <div>
                                    <input
                                        name="city"
                                        value={form.city}
                                        onChange={onText}
                                        className={getInputCls(!!errors.city)}
                                        placeholder="City"
                                    />
                                    {errors.city && (
                                        <p className="mt-1 text-[12px] leading-[16px] text-red-600 font-['Segoe_UI_Symbol']">{errors.city}</p>
                                    )}
                                </div>
                                <div className="relative">
                                    <select
                                        name="state"
                                        value={form.state}
                                        onChange={(e) => {
                                            setForm((p) => ({ ...p, state: e.target.value }));
                                            if (errors.state) {
                                                setErrors(prev => ({ ...prev, state: undefined }));
                                            }
                                        }}
                                        className={getSelectCls(!!errors.state)}
                                    >
                                        <option value="" disabled hidden>
                                            Select State
                                        </option>
                                        {allStates.map((s) => (
                                            <option key={s} value={s}>
                                                {s}
                                            </option>
                                        ))}
                                    </select>
                                    <svg
                                        className="pointer-events-none absolute right-[11.5px] top-1/2 h-[14px] w-[14px] -translate-y-1/2 text-[#717182] opacity-50"
                                        viewBox="0 0 15 15"
                                        fill="none"
                                    >
                                        <path
                                            d="M4 5.75L7.5 9.25L11 5.75"
                                            stroke="currentColor"
                                            strokeWidth="1.16667"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                    {errors.state && (
                                        <p className="mt-1 text-[12px] leading-[16px] text-red-600 font-['Segoe_UI_Symbol']">{errors.state}</p>
                                    )}
                                </div>
                                <div>
                                    <input
                                        name="zip"
                                        value={form.zip}
                                        onChange={onText}
                                        className={getInputCls(!!errors.zip)}
                                        placeholder="Zip Code"
                                    />
                                    {errors.zip && (
                                        <p className="mt-1 text-[12px] leading-[16px] text-red-600 font-['Segoe_UI_Symbol']">{errors.zip}</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Row 4: Types */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                                <label className={labelCls}>Type of Business/Profession</label>
                                <div className="relative">
                                    <select
                                        name="businessType"
                                        value={form.businessType}
                                        onChange={(e) => {
                                            setForm((p) => ({ ...p, businessType: e.target.value }));
                                            if (errors.businessType) {
                                                setErrors(prev => ({ ...prev, businessType: undefined }));
                                            }
                                        }}
                                        className={getSelectCls(!!errors.businessType)}
                                    >
                                        <option value="" disabled hidden>
                                            Select Business Type
                                        </option>
                                        {[
                                            "Retail",
                                            "Restaurant",
                                            "Contractor/Trades",
                                            "Professional Services",
                                            "Tech/Software",
                                            "Manufacturer",
                                            "Other",
                                        ].map((t) => (
                                            <option key={t} value={t}>
                                                {t}
                                            </option>
                                        ))}
                                    </select>
                                    <svg
                                        className="pointer-events-none absolute right-[11.5px] top-1/2 h-[14px] w-[14px] -translate-y-1/2 text-[#717182] opacity-50"
                                        viewBox="0 0 15 15"
                                        fill="none"
                                    >
                                        <path
                                            d="M4 5.75L7.5 9.25L11 5.75"
                                            stroke="currentColor"
                                            strokeWidth="1.16667"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                </div>
                                {errors.businessType && (
                                    <p className="mt-1 text-[12px] leading-[16px] text-red-600 font-['Segoe_UI_Symbol']">{errors.businessType}</p>
                                )}
                            </div>
                            <div>
                                <label className={labelCls}>Number of Employees</label>
                                <div className="relative">
                                    <select
                                        name="employees"
                                        value={form.employees}
                                        onChange={(e) => {
                                            setForm((p) => ({ ...p, employees: e.target.value }));
                                            if (errors.employees) {
                                                setErrors(prev => ({ ...prev, employees: undefined }));
                                            }
                                        }}
                                        className={getSelectCls(!!errors.employees)}
                                    >
                                        <option value="" disabled hidden>
                                            Select Employees
                                        </option>
                                        {[
                                            "1-9 Employees",
                                            "10-50 Employees",
                                            "51-200 Employees",
                                            "200+ Employees",
                                        ].map((r) => (
                                            <option key={r} value={r}>
                                                {r}
                                            </option>
                                        ))}
                                    </select>
                                    <svg
                                        className="pointer-events-none absolute right-[11.5px] top-1/2 h-[14px] w-[14px] -translate-y-1/2 text-[#717182] opacity-50"
                                        viewBox="0 0 15 15"
                                        fill="none"
                                    >
                                        <path
                                            d="M4 5.75L7.5 9.25L11 5.75"
                                            stroke="currentColor"
                                            strokeWidth="1.16667"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                </div>
                                {errors.employees && (
                                    <p className="mt-1 text-[12px] leading-[16px] text-red-600 font-['Segoe_UI_Symbol']">{errors.employees}</p>
                                )}
                            </div>
                        </div>

                        {/* Row 5 */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                                <label className={labelCls}>Years in Business</label>
                                <input
                                    name="yearsInBusiness"
                                    value={form.yearsInBusiness}
                                    onChange={onText}
                                    className={getInputCls(!!errors.yearsInBusiness)}
                                    placeholder="Enter Years"
                                />
                                {errors.yearsInBusiness && (
                                    <p className="mt-1 text-[12px] leading-[16px] text-red-600 font-['Segoe_UI_Symbol']">{errors.yearsInBusiness}</p>
                                )}
                            </div>
                            <div>
                                <label className={labelCls}>Annual Revenue</label>
                                <div className={getPhoneCls(!!errors.annualRevenue)}>
                                    <span className="flex w-[32px] items-center justify-center border-r border-gray-200 bg-[#F9FAFB] font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#99A1AF]">
                                        $
                                    </span>
                                    <input
                                        name="annualRevenue"
                                        value={form.annualRevenue}
                                        onChange={onText}
                                        className="h-full flex-1 border-0 bg-transparent px-3 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] outline-none"
                                        placeholder="250,000"
                                    />
                                </div>
                                {errors.annualRevenue && (
                                    <p className="mt-1 text-[12px] leading-[16px] text-red-600 font-['Segoe_UI_Symbol']">{errors.annualRevenue}</p>
                                )}
                            </div>
                        </div>

                        {/* Description of Services */}
                        <div>
                            <div className="flex items-center gap-[6px]">
                                <label className={labelCls}>Description of Services</label>
                                <Info className="h-3 w-3 mb-[2px] text-gray-400" aria-hidden />
                            </div>
                            <textarea
                                name="description"
                                value={form.description}
                                onChange={onText}
                                className={getTextAreaCls(!!errors.description)}
                                placeholder="Provide a detailed description of the professional services you offer, including any specialized areas or expertise"
                            />
                            {errors.description && (
                                <p className="mt-1 text-[12px] leading-[16px] text-red-600 font-['Segoe_UI_Symbol']">{errors.description}</p>
                            )}
                        </div>

                        {/* States of Operation (inline chips inside one input w/ chevron) */}
                        <div>
                            <label className={labelCls}>States of Operation</label>
                            <StatesInlineSelect
                                values={form.statesOfOp}
                                options={allStates}
                                hasError={!!errors.statesOfOp}
                                onAdd={(code) => {
                                    setForm((p) =>
                                        p.statesOfOp.includes(code)
                                            ? p
                                            : { ...p, statesOfOp: [...p.statesOfOp, code] }
                                    );
                                    if (errors.statesOfOp) {
                                        setErrors(prev => ({ ...prev, statesOfOp: undefined }));
                                    }
                                }}
                                onRemove={(code) =>
                                    setForm((p) => ({
                                        ...p,
                                        statesOfOp: p.statesOfOp.filter((s) => s !== code),
                                    }))
                                }
                            />
                            {errors.statesOfOp && (
                                <p className="mt-1 text-[12px] leading-[16px] text-red-600 font-['Segoe_UI_Symbol']">{errors.statesOfOp}</p>
                            )}
                        </div>
                    </div>

                    {/* CTA */}
                    <button
                        type="button"
                        onClick={handleContinue}
                        className="mt-6 flex h-[41px] w-full items-center justify-center gap-[1px] rounded-[6.75px] bg-[#3D5FD1] px-4 py-[10px] font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] leading-[19px] sm:leading-[21px] text-white transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-blue-100"
                    >
                        Get Started <ArrowRight className="ml-2 h-3 w-3 sm:h-4 sm:w-4" />
                    </button>

                    <p className="mt-2 flex w-full items-center justify-center gap-1 text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#009689]">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 16 16"
                            fill="none"
                            className="h-4 w-4"
                            aria-hidden
                        >
                            <path
                                d="M10.318 8.594L11.328 14.278c.011.067.002.136-.027.197a.37.37 0 01-.134.147.4.4 0 01-.194.044.36.36 0 01-.185-.075L8.401 12.8a.42.42 0 00-.399 0L5.213 14.59a.36.36 0 01-.185.075.4.4 0 01-.194-.044.37.37 0 01-.134-.147.39.39 0 01-.027-.197l1.01-5.684M8 9.334A4 4 0 108 1.334a4 4 0 000 8z"
                                stroke="currentColor"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                        Only certified expert will assist you
                    </p>
                </div>

                {/* Legal */}
                <p className="mx-auto mt-4 max-w-[720px] px-4 text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#009689]">
                    By clicking, you agree to our{" "}
                    <a href="#" className="text-[#3D5FD1] underline">
                        Privacy Policy
                    </a>
                    ,{" "}
                    <a href="#" className="text-[#3D5FD1] underline">
                        Terms of Use
                    </a>{" "}
                    &amp;{" "}
                    <a href="#" className="text-[#3D5FD1] underline">
                        Disclaimers
                    </a>
                    .
                </p>
            </main>

            <StatsSatisfaction />
        </div>
    );
});

/* ─────────────────────────────
   Orchestrator
   ───────────────────────────── */
const ProfessionalLiabilityStart = memo(function ProfessionalLiabilityStart() {
    const [step, setStep] = useState<0 | 1 | 2 | 3>(0);

    const [form0, setForm0] = useState<Form0>({
        businessName: "",
        contactName: "",
        contactEmail: "",
        contactPhone: "",
        street: "",
        city: "",
        state: "",
        zip: "",
        businessType: "",
        employees: "",
        yearsInBusiness: "",
        annualRevenue: "",
        description: "",
        statesOfOp: [],
    });

    const [coverageForm, setCoverageForm] = useState<CoverageReqForm>({
        currentCarrier: "",
        policyExpiry: "",
        coverageLimit: "",
        deductible: "",
        basis: "",
        retroNeeded: "Yes",
        retroDate: "",
    });

    const [riskForm, setRiskForm] = useState<RiskAssessmentForm>({
        priorClaims: "Yes",
        priorClaimDetails: "",
        subcontracted: "Yes",
        subcontractPercent: "",
        coverageFor1099: "",
        legalReviewed: "",
        licenses: "",
        startDate: "",
        additionalInsured: "",
        specialNeeds: "",
    });

    if (step === 1) {
        return (
            <>
                <HeaderBar />
                <div className="bg-[#F9FAFB] min-h-screen">
                    <ProfessionalLiabilityStepBar step={1} />
                    <CoverageRequirements
                        onBack={() => setStep(0)}
                        onContinue={(data) => {
                            setCoverageForm(data);
                            setStep(2);
                        }}
                    />
                </div>
            </>
        );
    }

    if (step === 2) {
        return (
            <>
                <HeaderBar />
                <div className="bg-[#F9FAFB] min-h-screen">
                    <ProfessionalLiabilityStepBar step={2} />
                    <RiskAssessment
                        onBack={() => setStep(1)}
                        onContinue={(data) => {
                            setRiskForm(data);
                            setStep(3);
                        }}
                    />
                </div>
            </>
        );
    }

    if (step === 3) {
        return (
            <>
                <HeaderBar />
                <div className="bg-[#F9FAFB] min-h-screen">
                    <ProfessionalLiabilityStepBar step={3} />
                    <ConsentSubmit
                        business={form0}
                        coverage={coverageForm}
                        risk={riskForm}
                        onBack={() => setStep(2)}
                        onEditBusiness={() => setStep(0)}
                        onEditCoverage={() => setStep(1)}
                        onEditRisk={() => setStep(2)}
                        onSubmit={() => {

                            // Handle form submission
                        }}
                    />
                </div>
            </>
        );
    }

    // step 0
    return (
        <>
            <HeaderBar />
            <BusinessScreen
                form={form0}
                setForm={setForm0}
                onContinue={() => setStep(1)}
            />
        </>
    );
});

export default ProfessionalLiabilityStart;
