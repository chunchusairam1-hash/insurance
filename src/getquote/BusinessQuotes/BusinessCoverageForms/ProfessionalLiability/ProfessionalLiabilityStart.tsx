// ProfessionalLiabilityStart.tsx
import React, {
    memo,
    useCallback,
    useMemo,
    useState,
    useEffect,
    useRef,
} from "react";
import { ArrowRight, Info } from "lucide-react";

import CoverageRequirements from "./CoverageRequirements";
import RiskAssessment from "./RiskAssessment";

import type { CoverageReqForm } from "./CoverageRequirements";
import type { RiskAssessmentForm } from "./RiskAssessment";


import HeaderBar from "../../../../components/HeadersBar";
import StepBar from "../../../../components/StepBar";

/* ─────────────────────────────
   Tiny util
   ───────────────────────────── */

/* ─────────────────────────────
   Tokens (matches your other screens)
   ───────────────────────────── */
const inputCls =
    "h-[33px] w-full self-stretch rounded-[6.75px] border border-[#E5E7EB] bg-white px-3 " +
    "font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] placeholder:text-[#99A1AF] " +
    "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

const inputErrorCls =
    "h-[33px] w-full self-stretch rounded-[6.75px] border border-red-500 bg-white px-3 " +
    "font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] placeholder:text-[#99A1AF] " +
    "outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100";

const selectCls =
    "h-[33px] w-full appearance-none rounded-[6.75px] border bg-[var(--color-white-solid,#FFF)] border-[var(--color-grey-91,#E5E7EB)] rounded-[6.75px] bg-white " +
    "px-[11.5px] pr-[36px] text-left font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#717182] " +
    "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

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

type ValidationErrors = {
    [K in keyof Form0]?: string;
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
            <button
                type="button"
                onClick={toggle}
                className={`flex h-[33px] w-full items-center justify-between rounded-[6.75px]
                   border bg-white px-2 focus:outline-none ${
                   hasError 
                     ? 'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-100'
                     : 'border-[#E5E7EB] focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100'
                   }`}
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
            </button>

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
    onBack,
}: {
    form: Form0;
    setForm: React.Dispatch<React.SetStateAction<Form0>>;
    onContinue: () => void;
    onBack?: () => void;
}) {
    const [errors, setErrors] = useState<ValidationErrors>({ /* Empty block */ });

    const formatPhone = (value: string): string => {
        const digits = value.replace(/\D/g, '').slice(0, 10);
        if (digits.length <= 3) return digits;
        if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
        return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
    };

    const formatCurrency = (value: string): string => {
        const digits = value.replace(/[^\d]/g, '');
        return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    };

    const onText = useCallback(
        (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
            const { name, value } = e.currentTarget;
            let formattedValue = value;
            
            if (name === 'contactPhone') {
                formattedValue = formatPhone(value);
            } else if (name === 'annualRevenue') {
                formattedValue = formatCurrency(value);
            } else if (name === 'yearsInBusiness') {
                formattedValue = value.replace(/\D/g, '').slice(0, 2);
            }
            
            setForm((p) => ({ ...p, [name]: formattedValue }));
            if (errors[name as keyof ValidationErrors]) {
                setErrors(prev => ({ ...prev, [name]: undefined }));
            }
        },
        [setForm, errors]
    );

    const validateForm = useCallback((): boolean => {
        const newErrors: ValidationErrors = { /* Empty block */ };
        
        if (!form.businessName.trim()) {
            newErrors.businessName = "Business name is required";
        }
        
        if (!form.contactName.trim()) {
            newErrors.contactName = "Contact name is required";
        }
        
        if (!form.contactEmail.trim()) {
            newErrors.contactEmail = "Contact email is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail)) {
            newErrors.contactEmail = "Invalid email format";
        }
        
        if (!form.contactPhone.trim()) {
            newErrors.contactPhone = "Contact phone is required";
        } else if (form.contactPhone.replace(/\D/g, '').length !== 10) {
            newErrors.contactPhone = "Phone number must be 10 digits";
        }
        
        if (!form.street.trim()) {
            newErrors.street = "Street address is required";
        }
        
        if (!form.city.trim()) {
            newErrors.city = "City is required";
        }
        
        if (!form.state) {
            newErrors.state = "State is required";
        }
        
        if (!form.zip.trim()) {
            newErrors.zip = "ZIP code is required";
        } else if (!/^\d{5}(-\d{4})?$/.test(form.zip)) {
            newErrors.zip = "Invalid ZIP code format";
        }
        
        if (!form.businessType) {
            newErrors.businessType = "Business type is required";
        }
        
        if (!form.employees) {
            newErrors.employees = "Number of employees is required";
        }
        
        if (!form.yearsInBusiness.trim()) {
            newErrors.yearsInBusiness = "Years in business is required";
        } else if (parseInt(form.yearsInBusiness) < 0) {
            newErrors.yearsInBusiness = "Years must be 0 or greater";
        }
        
        if (!form.annualRevenue.trim()) {
            newErrors.annualRevenue = "Annual revenue is required";
        }
        
        if (!form.description.trim()) {
            newErrors.description = "Description of services is required";
        }
        
        if (form.statesOfOp.length === 0) {
            newErrors.statesOfOp = "At least one state of operation is required";
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }, [form]);

    const handleContinue = useCallback(() => {
        if (!validateForm()) {
            return;
        }
        onContinue();
    }, [validateForm, onContinue]);


    return (
        <div>
            <h1 className="mb-6 text-center text-2xl sm:text-3xl text-[#101828]">
                Professional Liability Insurance
            </h1>

            <div className="mx-auto w-full max-w-[588px] rounded-[12.75px] bg-white shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),_0_8px_10px_-6px_rgba(0,0,0,0.10)] p-4 sm:p-[28px] sm:pt-[27px]">
                    {/* Row 1 */}
                    <div className="flex flex-col gap-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                                <label htmlFor="businessName" className={labelCls}>Business Name</label>
                                <input
                                    id="businessName"
                                    name="businessName"
                                    value={form.businessName}
                                    onChange={onText}
                                    className={errors.businessName ? inputErrorCls : inputCls}
                                />
                                {errors.businessName && (
                                    <p className="mt-1 text-xs text-red-500">{errors.businessName}</p>
                                )}
                            </div>
                            <div>
                                <label htmlFor="contactName" className={labelCls}>Contact Name</label>
                                <input
                                    id="contactName"
                                    name="contactName"
                                    value={form.contactName}
                                    onChange={onText}
                                    className={errors.contactName ? inputErrorCls : inputCls}
                                />
                                {errors.contactName && (
                                    <p className="mt-1 text-xs text-red-500">{errors.contactName}</p>
                                )}
                            </div>
                        </div>

                        {/* Row 2 */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                                <div className="flex items-center gap-[6px]">
                                    <label htmlFor="contactEmail" className={labelCls}>Contact Email</label>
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
                                    id="contactEmail"
                                    name="contactEmail"
                                    value={form.contactEmail}
                                    onChange={onText}
                                    type="email"
                                    className={errors.contactEmail ? inputErrorCls : inputCls}
                                />
                                {errors.contactEmail && (
                                    <p className="mt-1 text-xs text-red-500">{errors.contactEmail}</p>
                                )}
                            </div>

                            <div>
                                <label className={labelCls}>Contact Phone</label>
                                <div className={`flex h-[33px] overflow-hidden rounded-[6.75px] border bg-white ${
                                    errors.contactPhone ? 'border-red-500' : 'border-[#E5E7EB]'
                                }`}>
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
                                    <p className="mt-1 text-xs text-red-500">{errors.contactPhone}</p>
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
                                        className={errors.street ? inputErrorCls : inputCls}
                                        placeholder="Street Address"
                                    />
                                    {errors.street && (
                                        <p className="mt-1 text-xs text-red-500">{errors.street}</p>
                                    )}
                                </div>
                                <div>
                                    <input
                                        name="city"
                                        value={form.city}
                                        onChange={onText}
                                        className={errors.city ? inputErrorCls : inputCls}
                                        placeholder="City"
                                    />
                                    {errors.city && (
                                        <p className="mt-1 text-xs text-red-500">{errors.city}</p>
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
                                        className={errors.state ? 
                                            selectCls.replace('border-[var(--color-grey-91,#E5E7EB)]', 'border-red-500') + ' focus:border-red-500 focus:ring-red-100' :
                                            selectCls
                                        }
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
                                        <p className="mt-1 text-xs text-red-500">{errors.state}</p>
                                    )}
                                </div>
                                <div>
                                    <input
                                        name="zip"
                                        value={form.zip}
                                        onChange={onText}
                                        className={errors.zip ? inputErrorCls : inputCls}
                                        placeholder="Zip Code"
                                    />
                                    {errors.zip && (
                                        <p className="mt-1 text-xs text-red-500">{errors.zip}</p>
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
                                        className={errors.businessType ? 
                                            selectCls.replace('border-[var(--color-grey-91,#E5E7EB)]', 'border-red-500') + ' focus:border-red-500 focus:ring-red-100' :
                                            selectCls
                                        }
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
                                    <p className="mt-1 text-xs text-red-500">{errors.businessType}</p>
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
                                        className={errors.employees ? 
                                            selectCls.replace('border-[var(--color-grey-91,#E5E7EB)]', 'border-red-500') + ' focus:border-red-500 focus:ring-red-100' :
                                            selectCls
                                        }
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
                                    <p className="mt-1 text-xs text-red-500">{errors.employees}</p>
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
                                    className={errors.yearsInBusiness ? inputErrorCls : inputCls}
                                    placeholder="Enter Years"
                                />
                                {errors.yearsInBusiness && (
                                    <p className="mt-1 text-xs text-red-500">{errors.yearsInBusiness}</p>
                                )}
                            </div>
                            <div>
                                <label className={labelCls}>Annual Revenue</label>
                                <div className={`flex h-[33px] overflow-hidden rounded-[6.75px] border bg-white ${
                                    errors.annualRevenue ? 'border-red-500' : 'border-[#E5E7EB]'
                                }`}>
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
                                    <p className="mt-1 text-xs text-red-500">{errors.annualRevenue}</p>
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
                                className={`min-h-[90px] w-full rounded-[6.75px] border bg-white p-[11.5px] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[18px] text-[#101828] placeholder:text-[#99A1AF] outline-none ${
                                    errors.description 
                                        ? 'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-100'
                                        : 'border-[#E5E7EB] focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100'
                                }`}
                                placeholder="Provide a detailed description of the professional services you offer, including any specialized areas or expertise"
                            />
                            {errors.description && (
                                <p className="mt-1 text-xs text-red-500">{errors.description}</p>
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
                                <p className="mt-1 text-xs text-red-500">{errors.statesOfOp}</p>
                            )}
                        </div>
                    </div>

                    {/* CTA */}
                    <div className="mt-4 flex flex-col items-center gap-2 w-full">
                        <button
                            type="button"
                            onClick={handleContinue}
                            className="w-full h-[41px] rounded-[6.75px] bg-[#3D5FD1] text-white font-['Segoe_UI_Symbol'] text-[14px] leading-[19px] flex items-center justify-center gap-2 hover:bg-[#3453bf] active:bg-[#2d49ab] transition-colors"
                        >
                            Get Started
                            <ArrowRight className="h-4 w-4" />
                        </button>

                        {onBack && (
                            <button
                                type="button"
                                onClick={onBack}
                                className="text-[#3D5FD1] text-[13px] leading-[18px] font-['Segoe_UI_Symbol'] underline-offset-2 hover:underline flex items-center mt-[2px]"
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 20 18"
                                    className="h-[18px] w-[18px]"
                                    aria-hidden="true"
                                >
                                    <path
                                        d="M8.977 9.001 12.619 5.55l-.561-.53L7.856 9l4.202 3.982.56-.531L8.977 9Z"
                                        fill="currentColor"
                                    />
                                </svg>
                                Back
                            </button>
                        )}
                    </div>

                    <p className="mt-1 flex items-center justify-center gap-1 text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#009689]">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 16 16"
                            fill="none"
                            className="h-4 w-4"
                            aria-hidden
                        >
                            <path
                                d="M10.318 8.594 11.328 14.278c.011.067.002.136-.026.197a.36.36 0 0 1-.134.147.34.34 0 0 1-.194.044.34.34 0 0 1-.185-.075L8.401 12.8a.67.67 0 0 0-.399-.133.67.67 0 0 0-.399.133L5.212 14.59a.34.34 0 0 1-.216.074.34.34 0 0 1-.194-.044.36.36 0 0 1-.134-.147.39.39 0 0 1-.026-.197L5.682 8.594"
                                stroke="currentColor"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                            <path
                                d="M8 9.334a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"
                                stroke="currentColor"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                        Only certified expert will assist you
                    </p>
                </div>
            </div>
    );
});

/* ─────────────────────────────
   Props interface
   ───────────────────────────── */
export type ProfessionalLiabilityStartProps = {
  className?: string;
  selectedCoverages?: string[];
  currentCoverageIndex?: number;
  onBack?: () => void;
  onNext?: (data: unknown) => void;
};

/* ─────────────────────────────
   Orchestrator
   ───────────────────────────── */
const ProfessionalLiabilityStart = memo(function ProfessionalLiabilityStart({
  onBack,
  onNext,
}: ProfessionalLiabilityStartProps) {
    const [step, setStep] = useState<0 | 1 | 2 | 3>(0);

    const ALL_STEPS = useMemo(
        () => [
            "Business Info",
            "Insurance History",
            "Select Coverages",
            "Professional Liability",
            "Risk & Asset Details",
            "Coverage Preferences",
            "Additional Info",
            "Review & Submit",
        ],
        []
    );

    const handleBack = useCallback(() => {
        if (step === 0) {
            onBack?.();
        } else {
            setStep(prev => Math.max(0, prev - 1) as 0 | 1 | 2 | 3);
        }
    }, [step, onBack]);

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

    const [, setRiskForm] = useState<RiskAssessmentForm>({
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
                  
                    <RiskAssessment
                        onBack={() => setStep(1)}
                        onContinue={(data) => {
                            setRiskForm(data);
                            // Move to main RiskFactors step instead of ConsentSubmit
                            onNext?.({
                                business: form0,
                                coverage: coverageForm,
                                risk: data
                            });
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
            <section className="w-full bg-[#F6F8FB] min-h-screen">
                <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 pb-16 pt-10">
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
                        <div className="lg:sticky lg:top-10 lg:h-fit">
                            <StepBar
                                steps={ALL_STEPS}
                                active={3}
                                progressLabel="Application 40% completed"
                            />
                        </div>
                        <div className="w-full">
                            <BusinessScreen
                                form={form0}
                                setForm={setForm0}
                                onContinue={() => setStep(1)}
                                onBack={handleBack}
                            />
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
});

export default ProfessionalLiabilityStart;
