import React, { memo, useCallback, useMemo, useReducer, useState } from "react";
import { ArrowRight, Info } from "lucide-react";
import {
    validateBusinessName,
    validateEmail,
    validatePhone,
    validateRequired,
    validateZipCode,
    validateYearsInBusiness,
    validateMinLength,
    validateLettersOnly
} from "../../components/shared/ValidationUtils";
import StepProgressBar from "../../components/StepProgressBarLiability";
import HeaderBar from "../../components/HeadersBar";
import StatsSatisfaction from "../../components/StatsSatisfaction";
import DataTechnologyAssessment from "./DataTechnologyAssessment";
import CybersecurityMeasures from "./CybersecurityMeasures";
import CoveragePreferences from "./CoveragePreferences";
import ConsentSubmit from "./SubmitPage";
// <- update path if needed

/* ─────────────────────────────────────────────────────────
   Utilities / Types
   ───────────────────────────────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

type DataTechFormData = {
    recordsCount: string;
    sensitive: Record<string, boolean>;
    useCloud: "yes" | "no";
    cloudDetails: string;
    onlinePct: string;
};

type CybersecurityFormData = {
    frameworks: Record<string, boolean>;
    mfa: "yes" | "no" | null;
    encryption: "yes" | "no" | null;
    endpoint: "yes" | "no" | null;
    training: "yes" | "no" | null;
};

type CoverageFormData = {
    priorCoverage: "yes" | "no";
    previousInsurer: string;
    expirationDate: string;
    priorIncidents: "yes" | "no";
    incidentDesc: string;
    startDate: string;
    coverageLimit: string;
    deductible: string;
    complianceReqs: string;
    vendors: string;
    continuityPlan: "yes" | "no";
    specialNotes: string;
};

type FormState = {
    businessName: string;
    contactName: string;
    contactEmail: string;
    contactPhone: string;
    street: string;
    city: string;
    state: string;
    zip: string;
    website: string;
    industry: string;
    entityType: string;
    ein: string;
    yearsInBusiness: string;
    employees: string;
    annualRevenue: string;
};

type ValidationErrors = {
    businessName?: string;
    contactName?: string;
    contactEmail?: string;
    contactPhone?: string;
    street?: string;
    city?: string;
    state?: string;
    zip?: string;
    website?: string;
    industry?: string;
    entityType?: string;
    ein?: string;
    yearsInBusiness?: string;
    employees?: string;
    annualRevenue?: string;
};

type Action =
    | { type: "SET"; name: keyof FormState; value: string }
    | { type: "RESET" };

const initialForm: FormState = {
    businessName: "",
    contactName: "",
    contactEmail: "",
    contactPhone: "",
    street: "",
    city: "",
    state: "",
    zip: "",
    website: "",
    industry: "",
    entityType: "",
    ein: "",
    yearsInBusiness: "",
    employees: "",
    annualRevenue: "",
};

function reducer(state: FormState, action: Action): FormState {
    switch (action.type) {
        case "SET":
            return { ...state, [action.name]: action.value };
        case "RESET":
            return initialForm;
        default:
            return state;
    }
}

/* ─────────────────────────────────────────────────────────
   Tokens (Typography, Spacing)
   ───────────────────────────────────────────────────────── */
const titleCls =
    "self-stretch text-center font-['Segoe_UI_Symbol'] text-[24px] leading-[28px] " +
    "sm:text-[31.5px] sm:leading-[35px] font-normal text-[#101828]";
const noteGreenCls =
    "text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#009689]";
const labelCls =
    "block font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#364153] mb-1";
const inputCls =
    "h-[33px] w-full rounded-[6.75px] border bg-white px-3 " +
    "font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] " +
    "placeholder:text-[#717182] outline-none focus:ring-2 focus:ring-blue-100";
const inputErrorCls = "border-red-500 focus:border-red-500";
const inputNormalCls = "border-[#E5E7EB] focus:border-[#3D5FD1]";

const selectCls =
    "h-[33px] w-full appearance-none rounded-[6.75px] border bg-white " +
    "px-[11.5px] pr-[36px] text-left font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#717182] " +
    "outline-none focus:ring-2 focus:ring-blue-100";
const selectErrorCls = "border-red-500 focus:border-red-500";
const selectNormalCls = "border-[#E5E7EB] focus:border-[#3D5FD1]";

const cardCls =
    "mx-auto w-full max-w-[588px] flex flex-col items-start gap-[5px] rounded-[12.75px] bg-white " +
    "p-[28px] pt-[27px] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),_0_8px_10px_-6px_rgba(0,0,0,0.10)]";

/* ─────────────────────────────────────────────────────────
   Satisfaction strip
   ───────────────────────────────────────────────────────── */


/* ─────────────────────────────────────────────────────────
   Screen 0: Business Information
   ───────────────────────────────────────────────────────── */
type ScreenProps = {
    state: FormState;
    set(name: keyof FormState, value: string): void;
    onContinue(): void;
    onBypass?: () => void;
    errors: ValidationErrors;
    clearError(name: keyof FormState): void;
};

const BusinessInformation = memo(function BusinessInformation({ state, set, onContinue, errors, clearError }: ScreenProps) {
    const formatPhone = (value: string) => {
        const digits = value.replace(/\D/g, '');
        if (digits.length <= 3) return digits;
        if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
        return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
    };

    const formatCurrency = (value: string) => {
        const digits = value.replace(/[^0-9]/g, '');
        return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    };

    const formatName = (value: string) => {
        return value.replace(/[^a-zA-Z\s'-]/g, '').slice(0, 50);
    };

    const formatBusinessName = (value: string) => {
        return value.replace(/[^a-zA-Z0-9\s&.,'-]/g, '').slice(0, 100);
    };

    const formatZip = (value: string) => {
        const digits = value.replace(/\D/g, '');
        if (digits.length <= 5) return digits;
        return `${digits.slice(0, 5)}-${digits.slice(5, 9)}`;
    };

    const formatYears = (value: string) => {
        const digits = value.replace(/\D/g, '');
        return digits.slice(0, 3);
    };

    const onChange = useCallback(
        (name: keyof FormState) =>
            (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
                let value = e.target.value;

                // Apply field-specific formatting
                switch (name) {
                    case 'contactPhone':
                        value = formatPhone(value);
                        break;
                    case 'businessName':
                        value = formatBusinessName(value);
                        break;
                    case 'contactName':
                        value = formatName(value);
                        break;
                    case 'contactEmail':
                        value = value.toLowerCase().slice(0, 100);
                        break;
                    case 'street':
                        value = value.slice(0, 100);
                        break;
                    case 'city':
                        value = value.replace(/[^a-zA-Z\s'-]/g, '').slice(0, 50);
                        break;
                    case 'zip':
                        value = formatZip(value);
                        break;
                    case 'website':
                        value = value.toLowerCase().replace(/[^a-z0-9.-]/g, '').slice(0, 100);
                        break;
                    case 'yearsInBusiness':
                        value = formatYears(value);
                        break;
                    case 'annualRevenue':
                        value = formatCurrency(value);
                        break;
                    case 'ein': {
                        const einDigits = value.replace(/\D/g, '');
                        if (einDigits.length <= 2) value = einDigits;
                        else value = `${einDigits.slice(0, 2)}-${einDigits.slice(2, 9)}`;
                        break;
                    }
                }

                set(name, value);
                if (errors[name as keyof ValidationErrors]) clearError(name);
            },
        [set, errors, clearError]
    );

    return (
        <main className="mx-auto w-full max-w-[1080px] px-4 pb-12 pt-3">
            <div className={cardCls}>
                {/* Row 1 */}
                <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <label className={labelCls}>Business Name</label>
                        <input
                            className={`${inputCls} ${errors.businessName ? inputErrorCls : inputNormalCls} `}
                            placeholder="Enter business name"
                            value={state.businessName}
                            onChange={onChange("businessName")}
                            maxLength={100}
                        />
                        {errors.businessName && <p className="text-red-500 text-xs mt-1">{errors.businessName}</p>}
                    </div>
                    <div>
                        <label className={labelCls}>Contact Name</label>
                        <input
                            className={`${inputCls} ${errors.contactName ? inputErrorCls : inputNormalCls} `}
                            placeholder="Enter contact name"
                            value={state.contactName}
                            onChange={onChange("contactName")}
                            maxLength={50}
                        />
                        {errors.contactName && <p className="text-red-500 text-xs mt-1">{errors.contactName}</p>}
                    </div>

                    {/* Row 2 */}
                    <div className="w-full">
                        <div className="flex items-center gap-[6px]">
                            <label className={labelCls}>Contact Email</label>
                            <span className="relative inline-flex items-center group outline-none" tabIndex={0} aria-label="Sends quotes & documents">
                                <Info className="h-3 w-3 mb-1 text-gray-400" aria-hidden />
                                <span
                                    role="tooltip"
                                    className="pointer-events-none absolute bottom-full right-0 z-20 mb-2 h-[28px] w-44
                             origin-bottom-right rounded-md bg-gray-900 px-2 py-1 text-[11px] leading-[14px] text-white shadow-lg
                             opacity-0 scale-95 transition group-hover:opacity-100 group-hover:scale-100
                             group-focus-visible:opacity-100 group-focus-visible:scale-100
                             after:absolute after:top-full after:right-2 after:border-[6px] after:border-transparent after:border-t-gray-900"
                                >
                                    Used to send quotes & docs
                                </span>
                            </span>
                        </div>
                        <input
                            type="email"
                            className={`${inputCls} ${errors.contactEmail ? inputErrorCls : inputNormalCls} `}
                            placeholder="Enter email address"
                            value={state.contactEmail}
                            onChange={onChange("contactEmail")}
                            maxLength={100}
                        />
                        {errors.contactEmail && <p className="text-red-500 text-xs mt-1">{errors.contactEmail}</p>}
                    </div>

                    <div>
                        <label className={labelCls}>Contact Phone</label>
                        <div className="flex h-[33px] overflow-hidden rounded-[6.75px] border border-[#E5E7EB] bg-white">
                            <span className="flex w-[32px] items-center justify-center border-r border-gray-200 bg-[#F9FAFB] font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#99A1AF]">
                                +1
                            </span>
                            <input
                                type="tel"
                                className="h-full flex-1 border-0 bg-transparent px-3 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] outline-none"
                                placeholder="(555) 123-4567"
                                value={state.contactPhone}
                                onChange={onChange("contactPhone")}
                                maxLength={14}
                            />
                        </div>
                        {errors.contactPhone && <p className="text-red-500 text-xs mt-1">{errors.contactPhone}</p>}
                    </div>
                </div>

                {/* Row 3: Address */}
                <div className="mt-3 grid w-full grid-cols-1 gap-2 sm:grid-cols-4">
                    <label className={cx("col-span-1 sm:col-span-4", labelCls)}>Business Address</label>

                    <div className="col-span-1">
                        <input
                            className={`${inputCls} ${errors.street ? inputErrorCls : inputNormalCls} `}
                            placeholder="Street Address"
                            value={state.street}
                            onChange={onChange("street")}
                            maxLength={100}
                        />
                        {errors.street && <p className="text-red-500 text-xs mt-1">{errors.street}</p>}
                    </div>
                    <div className="col-span-1">
                        <input
                            className={`${inputCls} ${errors.city ? inputErrorCls : inputNormalCls} `}
                            placeholder="City"
                            value={state.city}
                            onChange={onChange("city")}
                            maxLength={50}
                        />
                        {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city}</p>}
                    </div>

                    <div className="relative col-span-1">
                        <select className={`${selectCls} ${errors.state ? selectErrorCls : selectNormalCls} w - full appearance - none pr - 8`} value={state.state} onChange={onChange("state")}>
                            <option value="" disabled hidden>
                                Select State
                            </option>
                            {[
                                "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA", "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA",
                                "ME", "MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ", "NM", "NY", "NC", "ND", "OH", "OK",
                                "OR", "PA", "RI", "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY",
                            ].map((st) => (
                                <option key={st} value={st}>
                                    {st}
                                </option>
                            ))}
                        </select>
                        <svg
                            className="pointer-events-none absolute right-[11.5px] top-1/2 h-[14px] w-[14px] -translate-y-1/2 text-[#717182] opacity-50"
                            viewBox="0 0 15 15"
                            fill="none"
                        >
                            <path d="M4 5.75L7.5 9.25L11 5.75" stroke="currentColor" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        {errors.state && <p className="text-red-500 text-xs mt-1">{errors.state}</p>}
                    </div>

                    <div className="col-span-1">
                        <input
                            className={`${inputCls} ${errors.zip ? inputErrorCls : inputNormalCls} `}
                            placeholder="12345 or 12345-6789"
                            value={state.zip}
                            onChange={onChange("zip")}
                            maxLength={10}
                        />
                        {errors.zip && <p className="text-red-500 text-xs mt-1">{errors.zip}</p>}
                    </div>
                </div>

                {/* Row 3.5: Website URL (Optional) */}
                <div className="mt-3 w-full">
                    <div className="flex items-center gap-2">
                        <label className={labelCls}>Website URL</label>
                        <span className="font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#99A1AF]">(Optional)</span>
                    </div>
                    <input
                        className={inputCls}
                        placeholder="www.yourwebsiteurl.com"
                        value={state.website}
                        onChange={onChange("website")}
                        maxLength={100}
                    />
                </div>

                {/* Row 4: Types */}
                <div className="mt-3 grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <label className={labelCls}>Type of Business/Industry</label>
                        <div className="relative">
                            <select className={`${selectCls} ${errors.industry ? selectErrorCls : selectNormalCls} `} value={state.industry} onChange={onChange("industry")}>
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
                                <path d="M4 5.75L7.5 9.25L11 5.75" stroke="currentColor" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </div>
                        {errors.industry && <p className="text-red-500 text-xs mt-1">{errors.industry}</p>}
                    </div>

                    <div>
                        <div className="flex items-center gap-2">
                            <label className={labelCls}>Business Entity Type</label>
                            <span className="font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#99A1AF]">(Optional)</span>
                        </div>
                        <div className="relative">
                            <select className={selectCls} value={state.entityType} onChange={onChange("entityType")}>
                                <option value="" disabled hidden>
                                    Select Business Type
                                </option>
                                {["LLC", "S-Corp", "C-Corp", "Sole Proprietor", "Partnership"].map((t) => (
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
                                <path d="M4 5.75L7.5 9.25L11 5.75" stroke="currentColor" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </div>
                    </div>
                </div>

                {/* Row 5 */}
                <div className="mt-3 grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <label className={labelCls}>Years in Business</label>
                        <input
                            className={`${inputCls} ${errors.yearsInBusiness ? inputErrorCls : inputNormalCls} `}
                            placeholder="Enter Years (0-200)"
                            value={state.yearsInBusiness}
                            onChange={onChange("yearsInBusiness")}
                            maxLength={3}
                        />
                        {errors.yearsInBusiness && <p className="text-red-500 text-xs mt-1">{errors.yearsInBusiness}</p>}
                    </div>
                    <div>
                        <label className={labelCls}>Annual Revenue</label>
                        <div className="flex h-[33px] overflow-hidden rounded-[6.75px] border border-[#E5E7EB] bg-white">
                            <span className="flex w-[32px] items-center justify-center border-r border-gray-200 bg-[#F9FAFB] font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#99A1AF]">
                                $
                            </span>
                            <input
                                className="h-full flex-1 border-0 bg-transparent px-3 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] outline-none"
                                placeholder="250,000"
                                value={state.annualRevenue}
                                onChange={onChange("annualRevenue")}
                                maxLength={15}
                            />
                        </div>
                        {errors.annualRevenue && <p className="text-red-500 text-xs mt-1">{errors.annualRevenue}</p>}
                    </div>
                </div>

                {/* Row 6 */}
                <div className="mt-3 grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <label className={labelCls}>Number of Employees</label>
                        <div className="relative">
                            <select className={`${selectCls} ${errors.employees ? selectErrorCls : selectNormalCls} `} value={state.employees} onChange={onChange("employees")}>
                                <option value="" disabled hidden>
                                    Select Employees
                                </option>
                                {["1-9 Employees", "10-50 Employees", "51-200 Employees", "200+ Employees"].map((b) => (
                                    <option key={b} value={b}>
                                        {b}
                                    </option>
                                ))}
                            </select>
                            <svg
                                className="pointer-events-none absolute right-[11.5px] top-1/2 h-[14px] w-[14px] -translate-y-1/2 text-[#717182] opacity-50"
                                viewBox="0 0 15 15"
                                fill="none"
                            >
                                <path d="M4 5.75L7.5 9.25L11 5.75" stroke="currentColor" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </div>
                        {errors.employees && <p className="text-red-500 text-xs mt-1">{errors.employees}</p>}
                    </div>


                </div>

                {/* CTA */}
                <button
                    type="button"
                    onClick={onContinue}
                    className="mt-4 flex h-[41px] w-full items-center justify-center gap-[1px] rounded-[6.75px] bg-[#3D5FD1] px-4 py-[10px] text-white
                     font-['Segoe_UI_Symbol'] text-[14px] leading-[21px] font-[400]
                     transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-blue-100"
                >
                    Get Started <ArrowRight className="ml-2 h-4 w-4" />
                </button>



                <p className={cx("mt-2 w-full flex items-center justify-center gap-1", noteGreenCls)}>
                    <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden>
                        <path
                            d="M10.318 8.594l1.01 5.684c.011.067.001.136-.028.197a.39.39 0 0 1-.134.147.37.37 0 0 1-.194.044.38.38 0 0 1-.185-.074L8.401 12.8a.666.666 0 0 0-.4-.133.666.666 0 0 0-.399.133L5.213 14.59a.38.38 0 0 1-.185.075.37.37 0 0 1-.194-.044.39.39 0 0 1-.134-.147.38.38 0 0 1-.028-.197l1.01-5.684"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                        <path d="M8 9.334a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Only certified expert will assist you
                </p>
            </div>

            {/* Legal */}
            <p className="mx-auto mt-4 max-w-[720px] text-center font-normal font-['Segoe UI Symbol'] text-[12.3px] leading-[17.5px] text-[#009689]">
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
    );
});

/* ─────────────────────────────────────────────────────────
   Placeholder screens to complete flow
   ───────────────────────────────────────────────────────── */

/* ─────────────────────────────────────────────────────────
   Main Page Wrapper (Default Export)
   ───────────────────────────────────────────────────────── */
export default function CyberLiabilityIntake() {
    const [step, setStep] = React.useState(0);
    const [state, dispatch] = useReducer(reducer, initialForm);
    const [errors, setErrors] = useState<ValidationErrors>({ /* Empty block */ });

    // Store data from each step
    const [dataTechData, setDataTechData] = useState<DataTechFormData | null>(null);
    const [cybersecurityData, setCybersecurityData] = useState<CybersecurityFormData | null>(null);
    const [coverageData, setCoverageData] = useState<CoverageFormData | null>(null);

    const setField = useCallback((name: keyof FormState, value: string) => {
        dispatch({ type: "SET", name, value });
    }, []);

    const clearError = useCallback((name: keyof FormState) => {
        setErrors(prev => ({ ...prev, [name]: undefined }));
    }, []);

    const validateForm = useCallback((): boolean => {
        const newErrors: ValidationErrors = { /* Empty block */ };

        // Business name validation
        const businessNameError = validateBusinessName(state.businessName);
        if (businessNameError) newErrors.businessName = businessNameError;

        // Contact name validation
        if (!state.contactName.trim()) {
            newErrors.contactName = "Contact name is required";
        } else if (state.contactName.trim().length < 2) {
            newErrors.contactName = "Contact name must be at least 2 characters";
        } else {
            const lettersError = validateLettersOnly(state.contactName, "Contact name");
            if (lettersError) newErrors.contactName = "Contact name can only contain letters, spaces, hyphens, and apostrophes";
        }

        // Email validation
        const emailError = validateEmail(state.contactEmail);
        if (emailError) newErrors.contactEmail = emailError;

        // Phone validation
        const phoneError = validatePhone(state.contactPhone);
        if (phoneError) newErrors.contactPhone = phoneError === "Phone number is required"
            ? phoneError
            : "Please enter a valid 10-digit phone number";

        // Street address validation
        const streetError = validateRequired(state.street, "Street address")
            || validateMinLength(state.street, 5, "Street address");
        if (streetError) newErrors.street = streetError === "Street address is required"
            ? streetError
            : "Please enter a complete street address";

        // City validation
        if (!state.city.trim()) {
            newErrors.city = "City is required";
        } else if (state.city.trim().length < 2) {
            newErrors.city = "City name must be at least 2 characters";
        } else {
            const cityLettersError = validateLettersOnly(state.city, "City name");
            if (cityLettersError) newErrors.city = "City name can only contain letters, spaces, hyphens, and apostrophes";
        }

        // State validation
        const stateError = validateRequired(state.state, "State");
        if (stateError) newErrors.state = stateError;

        // ZIP validation
        const zipError = validateZipCode(state.zip);
        if (zipError) newErrors.zip = zipError;

        // Website validation (optional)
        if (state.website.trim() && !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(state.website.trim())) {
            newErrors.website = "Please enter a valid website URL (e.g., example.com)";
        }

        // Industry validation
        const industryError = validateRequired(state.industry, "Business type");
        if (industryError) newErrors.industry = industryError;

        // Years in business validation
        const yearsError = validateYearsInBusiness(state.yearsInBusiness);
        if (yearsError) newErrors.yearsInBusiness = yearsError === "Years in business is required"
            ? yearsError
            : "Please enter a valid number between 0 and 200";

        // Employees validation
        const employeesError = validateRequired(state.employees, "Number of employees");
        if (employeesError) newErrors.employees = employeesError;

        // Annual revenue validation
        if (!state.annualRevenue.trim()) {
            newErrors.annualRevenue = "Annual revenue is required";
        } else {
            const revenue = Number(state.annualRevenue.replace(/[^\d]/g, ''));
            if (isNaN(revenue) || revenue < 0) {
                newErrors.annualRevenue = "Please enter a valid revenue amount";
            } else if (revenue > 999999999) {
                newErrors.annualRevenue = "Revenue amount seems too large";
            }
        }

        // EIN validation (optional)
        if (state.ein.trim()) {
            const einDigits = state.ein.replace(/\D/g, '');
            if (einDigits.length !== 9) {
                newErrors.ein = "EIN must be 9 digits (XX-XXXXXXX)";
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }, [state]);

    const handleContinue = useCallback(() => {


        const isValid = validateForm();



        if (isValid) {

            setStep(1);
        } else { /* Empty block */ }
    }, [validateForm]);

    // Temporary bypass function for testing
    const handleBypass = useCallback(() => {

        setStep(1);
    }, []);

    const titleSpan = useMemo(
        () => (
            <>
                Who needs <span className="text-[#3D5FD1]">Cyber Liability Insurance?</span>
            </>
        ),
        []
    );

    return (
        <>
            <HeaderBar />
            <div className="min-h-[1248px] bg-[#F9FAFB]">
                <StepProgressBar step={step} />

                {step === 0 && (
                    <>
                        <div className="mx-auto mt-3 max-w-[1080px] px-4">
                            <h1 className={titleCls}>{titleSpan}</h1>
                            <p className={cx("mt-1 flex items-center justify-center gap-1", noteGreenCls)}>
                                <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" aria-hidden>
                                    <g clipPath="url(#clip0)">
                                        <path d="M6 3V6L8 7M11 6A5 5 0 1 1 1 6a5 5 0 0 1 10 0Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
                                    </g>
                                    <defs>
                                        <clipPath id="clip0">
                                            <rect width="12" height="12" />
                                        </clipPath>
                                    </defs>
                                </svg>
                                Est. 2 minutes
                            </p>
                        </div>
                        <BusinessInformation
                            state={state}
                            set={setField}
                            onContinue={handleContinue}
                            onBypass={handleBypass}
                            errors={errors}
                            clearError={clearError}
                        />
                        <StatsSatisfaction />
                    </>
                )}

                {step === 1 && (
                    <DataTechnologyAssessment
                        onBack={() => setStep(0)}
                        onContinue={(data) => {
                            setDataTechData(data);
                            setStep(2);
                        }}
                        initial={dataTechData || undefined}
                    />
                )}

                {step === 2 && (
                    <CybersecurityMeasures
                        onBack={() => setStep(1)}
                        onContinue={(data) => {
                            setCybersecurityData(data);
                            setStep(3);
                        }}
                        initial={cybersecurityData || undefined}
                    />
                )}

                {step === 3 && (
                    <CoveragePreferences
                        onBack={() => setStep(2)}
                        onContinue={(data) => {
                            setCoverageData(data);
                            setStep(4);
                        }}
                        initial={coverageData || undefined}
                    />
                )}

                {step === 4 && (
                    <ConsentSubmit
                        formData={{
                            businessInfo: {
                                businessName: state.businessName,
                                contactName: state.contactName,
                                contactEmail: state.contactEmail,
                                contactPhone: state.contactPhone,
                                streetAddress: state.street,
                                city: state.city,
                                state: state.state,
                                zipCode: state.zip,
                                website: state.website,
                                industry: state.industry,
                                entityType: state.entityType,
                                yearsInBusiness: state.yearsInBusiness,
                                annualRevenue: state.annualRevenue,
                                numberOfEmployees: state.employees,
                            },
                            dataTechInfo: dataTechData ? {
                                dataRecords: dataTechData.recordsCount,
                                sensitiveDataTypes: Object.keys(dataTechData.sensitive).filter(key => dataTechData.sensitive[key]),
                                cloudUsage: dataTechData.useCloud === 'yes' ? 'Yes' : 'No',
                                cloudProviderDetails: dataTechData.cloudDetails,
                                onlineBusinessPercentage: dataTechData.onlinePct,
                            } : null,
                            cybersecurityInfo: cybersecurityData ? {
                                cybersecurityFrameworks: Object.keys(cybersecurityData.frameworks).filter(key => cybersecurityData.frameworks[key]).join(', ') || 'None',
                                mfaUsed: cybersecurityData.mfa === 'yes' ? 'Yes' : cybersecurityData.mfa === 'no' ? 'No' : 'Not specified',
                                dataEncryption: cybersecurityData.encryption === 'yes' ? 'Yes' : cybersecurityData.encryption === 'no' ? 'No' : 'Not specified',
                                endpointProtection: cybersecurityData.endpoint === 'yes' ? 'Yes' : cybersecurityData.endpoint === 'no' ? 'No' : 'Not specified',
                                awarenessTraining: cybersecurityData.training === 'yes' ? 'Yes' : cybersecurityData.training === 'no' ? 'No' : 'Not specified',
                            } : null,
                            coverageInfo: coverageData ? {
                                priorCoverage: coverageData.priorCoverage,
                                previousInsurer: coverageData.previousInsurer,
                                expirationDate: coverageData.expirationDate,
                                priorIncidents: coverageData.priorIncidents,
                                incidentDesc: coverageData.incidentDesc,
                                startDate: coverageData.startDate,
                                coverageLimit: coverageData.coverageLimit,
                                deductible: coverageData.deductible,
                                complianceReqs: coverageData.complianceReqs,
                                vendors: coverageData.vendors,
                                continuityPlan: coverageData.continuityPlan,
                                specialNotes: coverageData.specialNotes,
                            } : null
                        }}
                        onBack={() => setStep(3)}
                        onContinue={() => alert("Form submitted successfully!")}
                        onSetStep={setStep}
                    />
                )}
            </div>
        </>
    );
}
