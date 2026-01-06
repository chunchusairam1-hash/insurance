import React, { memo, useCallback, useReducer, useState } from "react";
import { ArrowRight, Info } from "lucide-react";

import RiskAssessmentHistory from "./RiskAssessmentHistory";
import CoverageRequirements from "./CoverageRequirements";

import HeaderBar from "../../../../components/HeadersBar";

import StepBar from "../../../../components/StepBar";
import StatsSatisfaction from "../../../../components/StatsSatisfaction";

/* Utils */
const cx = (...c: Array<string | false | null | undefined>) =>
    c.filter(Boolean).join(" ");

/* Form State */
type FormState = {
    businessName: string;
    contactName: string;
    contactEmail: string;
    contactPhone: string;
    streetAddress: string;
    city: string;
    state: string;
    zipCode: string;
    businessType: string;
    entityType: string;
    yearsInOperation: string;
    fein: string;
    numEmployees: string;
    annualGrossRevenue: string;
    annualPayroll: string; // optional
    primaryActivities: string;
    premisesOwnedOrLeased: string;
    squareFootage: string; // optional
};

type ValidationErrors = {
    [K in keyof FormState]?: string;
};

type Action =
    | { type: "SET"; name: keyof FormState; value: string }
    | { type: "RESET" };

const initialForm: FormState = {
    businessName: "",
    contactName: "",
    contactEmail: "",
    contactPhone: "",
    streetAddress: "",
    city: "",
    state: "",
    zipCode: "",
    businessType: "",
    entityType: "",
    yearsInOperation: "",
    fein: "",
    numEmployees: "",
    annualGrossRevenue: "",
    annualPayroll: "",
    primaryActivities: "",
    premisesOwnedOrLeased: "",
    squareFootage: "",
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

/* Reusable classes */
const inputCls =
    "h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white px-3 " +
    "font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] " +
    "outline-none placeholder:text-[#99A1AF] focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

const inputErrorCls =
    "h-[33px] w-full rounded-[6.75px] border border-red-500 bg-white px-3 " +
    "font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] " +
    "outline-none placeholder:text-[#99A1AF] focus:border-red-500 focus:ring-2 focus:ring-red-100";

/* Hide native arrow everywhere, reserve space for our caret */
const selectBase =
    "h-[33px] w-full appearance-none [-moz-appearance:none] bg-white bg-none " +
    "rounded-[6.75px] border border-[#E5E7EB] " +
    "px-[11.5px] pr-[36px] text-left font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] " +
    "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

/* Unified caret style (centered vertically) */
const caretCls =
    "pointer-events-none absolute right-[11.5px] top-[40px] -translate-y-1/2 h-[14px] w-[14px] text-[#717182] opacity-50";
const caretCls1 =
    "pointer-events-none absolute right-[11.5px] top-1/2 -translate-y-1/2 h-[14px] w-[14px] text-[#717182] opacity-50";

const labelCls =
    "self-stretch mb-1 block font-['Segoe_UI_Symbol'] font-normal text-[14px] leading-[17.5px] text-[#364153]";

const textareaCls =
    "min-h-[72px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white p-3 " +
    "font-['Segoe_UI_Symbol'] text-[14px] leading-[19px] text-[#101828] outline-none " +
    "placeholder:text-[#99A1AF] focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

/* Main */
type GeneralLiabilityIntakeProps = {
    onBack?: () => void;
    onNext?: (data: unknown) => void;
};

const GeneralLiabilityIntake = memo(function GeneralLiabilityIntake({
    onBack: propOnBack,
    onNext: propOnNext,
}: GeneralLiabilityIntakeProps) {
    const [step, setStep] = useState(0);
    const [state, dispatch] = useReducer(reducer, initialForm);
    const [errors, setErrors] = useState<ValidationErrors>({ /* Empty block */ });

    const setField = useCallback(
        (name: keyof FormState, value: string) => {
            dispatch({ type: "SET", name, value });
            if (errors[name]) {
                setErrors(prev => ({ ...prev, [name]: undefined }));
            }
        },
        [errors]
    );

    const formatPhone = (value: string): string => {
        const digits = value.replace(/\D/g, '').slice(0, 10);
        if (digits.length <= 3) return digits;
        if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
        return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
    };

    const formatFEIN = (value: string): string => {
        const digits = value.replace(/\D/g, '').slice(0, 9);
        if (digits.length <= 2) return digits;
        return `${digits.slice(0, 2)}-${digits.slice(2)}`;
    };

    const formatCurrency = (value: string): string => {
        const digits = value.replace(/[^\d]/g, '');
        return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    };

    const validateForm = useCallback((): boolean => {
        const newErrors: ValidationErrors = { /* Empty block */ };

        if (!state.businessName.trim()) {
            newErrors.businessName = "Business name is required";
        }

        if (!state.contactName.trim()) {
            newErrors.contactName = "Contact name is required";
        }

        if (!state.contactEmail.trim()) {
            newErrors.contactEmail = "Contact email is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.contactEmail)) {
            newErrors.contactEmail = "Invalid email format";
        }

        if (!state.contactPhone.trim()) {
            newErrors.contactPhone = "Contact phone is required";
        } else if (state.contactPhone.replace(/\D/g, '').length !== 10) {
            newErrors.contactPhone = "Phone number must be 10 digits";
        }

        if (!state.streetAddress.trim()) {
            newErrors.streetAddress = "Street address is required";
        }

        if (!state.city.trim()) {
            newErrors.city = "City is required";
        }

        if (!state.state) {
            newErrors.state = "State is required";
        }

        if (!state.zipCode.trim()) {
            newErrors.zipCode = "ZIP code is required";
        } else if (!/^\d{5}(-\d{4})?$/.test(state.zipCode)) {
            newErrors.zipCode = "Invalid ZIP code format";
        }

        if (!state.businessType) {
            newErrors.businessType = "Business type is required";
        }

        if (!state.yearsInOperation.trim()) {
            newErrors.yearsInOperation = "Years in operation is required";
        }

        if (!state.fein.trim()) {
            newErrors.fein = "FEIN is required";
        } else if (!/^\d{2}-\d{7}$/.test(state.fein)) {
            newErrors.fein = "FEIN must be in XX-XXXXXXX format";
        }

        if (!state.numEmployees) {
            newErrors.numEmployees = "Number of employees is required";
        }

        if (!state.annualGrossRevenue.trim()) {
            newErrors.annualGrossRevenue = "Annual gross revenue is required";
        }

        if (!state.primaryActivities.trim()) {
            newErrors.primaryActivities = "Primary business activities is required";
        }

        if (!state.premisesOwnedOrLeased) {
            newErrors.premisesOwnedOrLeased = "Please specify if premises are owned or leased";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }, [state]);

    const onChange =
        (name: keyof FormState) =>
            (
                e:
                    | React.ChangeEvent<HTMLInputElement>
                    | React.ChangeEvent<HTMLSelectElement>
                    | React.ChangeEvent<HTMLTextAreaElement>
            ) => {
                let value = e.target.value;

                if (name === 'contactPhone') {
                    value = formatPhone(value);
                } else if (name === 'fein') {
                    value = formatFEIN(value);
                } else if (name === 'annualGrossRevenue' || name === 'annualPayroll') {
                    value = formatCurrency(value);
                } else if (name === 'yearsInOperation' || name === 'squareFootage') {
                    value = value.replace(/\D/g, '');
                }

                setField(name, value);
            };

    const handleBack = useCallback(() => {
        if (step === 0) {
            propOnBack?.();
        } else {
            setStep(prev => Math.max(0, prev - 1));
        }
    }, [step, propOnBack]);

    const handleContinue = useCallback(() => {
        if (step === 0) {
            if (!validateForm()) {
                return;
            }
            setStep(prev => prev + 1);
        } else {
            propOnNext?.(state);
        }
    }, [step, state, propOnNext, validateForm]);

    if (step === 1) {
        return (
            <RiskAssessmentHistory
                onBack={handleBack}
                onContinue={handleContinue}
            />
        );
    }

    if (step === 2) {
        return (
            <CoverageRequirements
                onBack={handleBack}
                onContinue={handleContinue}
            />
        );
    }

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
                                    Who needs{" "}
                                    <span className="text-[#3D5FD1]">General Liability Insurance?</span>
                                </h1>
                                <p className="mt-1 flex items-center justify-center gap-1 text-center font-['Segoe UI Symbol'] font-normal text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px] text-[#009689]">
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 12 12"
                                        className="h-3 w-3"
                                        fill="none"
                                        aria-hidden="true"
                                    >
                                        <g clipPath="url(#clip0)">
                                            <path
                                                d="M6 3V6L8 7M11 6C11 8.761 8.761 11 6 11S1 8.761 1 6 3.239 1 6 1s5 2.239 5 5Z"
                                                stroke="currentColor"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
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

                            {/* Form Card */}
                            <main className="mx-auto w-full max-w-[1080px] px-4 sm:px-6 lg:px-8 pb-8 sm:pb-12 pt-3">
                                <div className="mx-auto w-full max-w-[588px] flex p-4 sm:p-[28px] sm:pt-[27px] lg:p-7 flex-col items-start gap-[8px] rounded-[12.75px] bg-white shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]">
                                    {/* Row 1 */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 w-full">
                                        <div>
                                            <label htmlFor="businessName" className={labelCls}>Business Name</label>
                                            <input
                                                id="businessName"
                                                className={errors.businessName ? inputErrorCls : inputCls}
                                                value={state.businessName}
                                                onChange={onChange("businessName")}
                                            />
                                            {errors.businessName && (
                                                <p className="mt-1 text-xs text-red-500">{errors.businessName}</p>
                                            )}
                                        </div>
                                        <div>
                                            <label htmlFor="contactName" className={labelCls}>Contact Name</label>
                                            <input
                                                id="contactName"
                                                className={errors.contactName ? inputErrorCls : inputCls}
                                                value={state.contactName}
                                                onChange={onChange("contactName")}
                                            />
                                            {errors.contactName && (
                                                <p className="mt-1 text-xs text-red-500">{errors.contactName}</p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Row 2 */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 w-full">
                                        <div className="w-full">
                                            <div className="flex items-center gap-[6px]">
                                                <label htmlFor="contactEmail" className={labelCls}>Contact Email</label>
                                                <span
                                                    className="relative inline-flex items-center group outline-none"
                                                    tabIndex={0}
                                                    aria-label="Send quotes"
                                                >
                                                    <Info className="h-3 w-3 mb-[2px] text-gray-400" />
                                                    <span
                                                        role="tooltip"
                                                        className="pointer-events-none absolute bottom-full right-0 z-20 mb-2 h-[28px] w-44 origin-bottom-right rounded-md bg-gray-900 px-2 py-1 text-[11px] leading-[14px] text-white shadow-lg opacity-0 scale-95 transition group-hover:opacity-100 group-hover:scale-100 group-focus-visible:opacity-100 group-focus-visible:scale-100 after:content-[''] after:absolute after:top-full after:right-2 after:border-[6px] after:border-transparent after:border-t-gray-900"
                                                    >
                                                        to send quotes & documents
                                                    </span>
                                                </span>
                                            </div>
                                            <input
                                                id="contactEmail"
                                                type="email"
                                                className={errors.contactEmail ? inputErrorCls : inputCls}
                                                value={state.contactEmail}
                                                onChange={onChange("contactEmail")}
                                            />
                                            {errors.contactEmail && (
                                                <p className="mt-1 text-xs text-red-500">{errors.contactEmail}</p>
                                            )}
                                        </div>

                                        <div>
                                            <label htmlFor="contactPhone" className={labelCls}>Contact Phone</label>
                                            <div className={`flex h-[33px] overflow-hidden rounded-[6.75px] border bg-white ${errors.contactPhone ? 'border-red-500' : 'border-[#E5E7EB]'
                                                }`}>
                                                <span className="flex w-[32px] items-center justify-center border-r border-gray-200 bg-[#F9FAFB] font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#99A1AF]">
                                                    +1
                                                </span>
                                                <input
                                                    id="contactPhone"
                                                    type="tel"
                                                    className="h-full flex-1 border-0 bg-transparent px-3 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] outline-none placeholder:text-[#99A1AF]"
                                                    placeholder="(555) 123-6565"
                                                    value={state.contactPhone}
                                                    onChange={onChange("contactPhone")}
                                                />
                                            </div>
                                            {errors.contactPhone && (
                                                <p className="mt-1 text-xs text-red-500">{errors.contactPhone}</p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Address */}
                                    <div className="grid w-full grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
                                        <label className={cx(labelCls, "col-span-1 sm:col-span-2 md:col-span-4")}>
                                            Business Address
                                        </label>

                                        <div className="col-span-1 sm:col-span-2 md:col-span-1">
                                            <input
                                                className={errors.streetAddress ? inputErrorCls : inputCls}
                                                placeholder="Street Address"
                                                value={state.streetAddress}
                                                onChange={onChange("streetAddress")}
                                            />
                                            {errors.streetAddress && (
                                                <p className="mt-1 text-xs text-red-500">{errors.streetAddress}</p>
                                            )}
                                        </div>
                                        <div className="col-span-1">
                                            <input
                                                className={errors.city ? inputErrorCls : inputCls}
                                                placeholder="City"
                                                value={state.city}
                                                onChange={onChange("city")}
                                            />
                                            {errors.city && (
                                                <p className="mt-1 text-xs text-red-500">{errors.city}</p>
                                            )}
                                        </div>

                                        {/* State select */}
                                        <div className="relative col-span-1">
                                            <select
                                                aria-label="Select states of operation"
                                                className={cx(
                                                    errors.state ? "h-[33px] w-full appearance-none [-moz-appearance:none] bg-white bg-none rounded-[6.75px] border border-red-500 px-[11.5px] pr-[36px] text-left font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100" : selectBase,
                                                    !state.state ? "text-[#99A1AF]" : "text-[#364153]"
                                                )}
                                                value={state.state}
                                                onChange={onChange("state")}
                                            >
                                                <option value="" disabled>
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
                                            <svg className={caretCls1} viewBox="0 0 15 15" fill="none">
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

                                        <div className="col-span-1">
                                            <input
                                                className={errors.zipCode ? inputErrorCls : inputCls}
                                                placeholder="Zip Code"
                                                value={state.zipCode}
                                                onChange={onChange("zipCode")}
                                            />
                                            {errors.zipCode && (
                                                <p className="mt-1 text-xs text-red-500">{errors.zipCode}</p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Business type + Entity */}
                                    <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 w-full">
                                        {/* Business Type */}
                                        <div className="relative">
                                            <label htmlFor="businessType" className={labelCls}>Type of Business/Industry</label>
                                            <select
                                                id="businessType"
                                                className={cx(
                                                    errors.businessType ? "h-[33px] w-full appearance-none [-moz-appearance:none] bg-white bg-none rounded-[6.75px] border border-red-500 px-[11.5px] pr-[36px] text-left font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100" : selectBase,
                                                    !state.businessType ? "text-[#99A1AF]" : "text-[#364153]"
                                                )}
                                                value={state.businessType}
                                                onChange={onChange("businessType")}
                                            >
                                                <option value="" disabled>
                                                    Select Business Type
                                                </option>
                                                {[
                                                    "Retail",
                                                    "Restaurant",
                                                    "Contractor/Trades",
                                                    "Professional Services",
                                                    "Technology/Software",
                                                    "Manufacturing",
                                                    "Other",
                                                ].map((t) => (
                                                    <option key={t} value={t}>
                                                        {t}
                                                    </option>
                                                ))}
                                            </select>
                                            <svg className={caretCls} viewBox="0 0 15 15" fill="none">
                                                <path
                                                    d="M4 5.75L7.5 9.25L11 5.75"
                                                    stroke="currentColor"
                                                    strokeWidth="1.16667"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                            </svg>
                                            {errors.businessType && (
                                                <p className="mt-1 text-xs text-red-500">{errors.businessType}</p>
                                            )}
                                        </div>

                                        {/* Entity Type */}
                                        <div className="relative">
                                            <div className="flex items-center gap-2">
                                                <label htmlFor="entityType" className={labelCls}>Business Entity Type</label>
                                                <span className="font-['Segoe_UI_Symbol'] font-normal text-[12.3px] leading-[17.5px] text-[#99A1AF]">
                                                    (Optional)
                                                </span>
                                            </div>

                                            <select
                                                id="entityType"
                                                className={cx(
                                                    selectBase,
                                                    !state.entityType ? "text-[#99A1AF]" : "text-[#364153]"
                                                )}
                                                value={state.entityType}
                                                onChange={onChange("entityType")}
                                            >
                                                <option value="" disabled>
                                                    Select Business Type
                                                </option>
                                                {["LLC", "S-Corp", "C-Corp", "Sole Proprietor", "Partnership"].map(
                                                    (t) => (
                                                        <option key={t} value={t}>
                                                            {t}
                                                        </option>
                                                    )
                                                )}
                                            </select>

                                            <svg className={caretCls} viewBox="0 0 15 15" fill="none">
                                                <path
                                                    d="M4 5.75L7.5 9.25L11 5.75"
                                                    stroke="currentColor"
                                                    strokeWidth="1.16667"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                            </svg>
                                        </div>
                                    </div>

                                    {/* Years / FEIN / Employees */}
                                    <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 w-full">
                                        <div>
                                            <label htmlFor="yearsInOperation" className={labelCls}>Years in Operation</label>
                                            <input
                                                id="yearsInOperation"
                                                className={errors.yearsInOperation ? inputErrorCls : inputCls}
                                                placeholder="Enter Years"
                                                value={state.yearsInOperation}
                                                onChange={onChange("yearsInOperation")}
                                            />
                                            {errors.yearsInOperation && (
                                                <p className="mt-1 text-xs text-red-500">{errors.yearsInOperation}</p>
                                            )}
                                        </div>
                                        <div>
                                            <label htmlFor="fein" className={labelCls}>FEIN</label>
                                            <input
                                                id="fein"
                                                className={errors.fein ? inputErrorCls : inputCls}
                                                placeholder="XX-XXXXXXX"
                                                value={state.fein}
                                                onChange={onChange("fein")}
                                            />
                                            {errors.fein && (
                                                <p className="mt-1 text-xs text-red-500">{errors.fein}</p>
                                            )}
                                        </div>
                                        <div className="relative">
                                            <label htmlFor="numEmployees" className={labelCls}>Number of Employees</label>
                                            <select
                                                id="numEmployees"
                                                className={cx(
                                                    errors.numEmployees ? "h-[33px] w-full appearance-none [-moz-appearance:none] bg-white bg-none rounded-[6.75px] border border-red-500 px-[11.5px] pr-[36px] text-left font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100" : selectBase,
                                                    !state.numEmployees ? "text-[#99A1AF]" : "text-[#364153]"
                                                )}
                                                value={state.numEmployees}
                                                onChange={onChange("numEmployees")}
                                            >
                                                <option value="" disabled>
                                                    Select
                                                </option>
                                                {[
                                                    "1-5 Employees",
                                                    "6-10 Employees",
                                                    "10-50 Employees",
                                                    "51-100 Employees",
                                                    "100+ Employees",
                                                ].map((v) => (
                                                    <option key={v} value={v}>
                                                        {v}
                                                    </option>
                                                ))}
                                            </select>
                                            <svg className={caretCls} viewBox="0 0 15 15" fill="none">
                                                <path
                                                    d="M4 5.75L7.5 9.25L11 5.75"
                                                    stroke="currentColor"
                                                    strokeWidth="1.16667"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                            </svg>
                                            {errors.numEmployees && (
                                                <p className="mt-1 text-xs text-red-500">{errors.numEmployees}</p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Revenue / Payroll */}
                                    <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 w-full">
                                        <div>
                                            <label htmlFor="annualGrossRevenue" className={labelCls}>Estimated Annual Gross Revenue</label>
                                            <div className={`flex h-[33px] overflow-hidden rounded-[6.75px] border bg-white ${errors.annualGrossRevenue ? 'border-red-500' : 'border-[#E5E7EB]'
                                                }`}>
                                                <span className="flex w-[32px] items-center justify-center border-r border-gray-200 bg-[#F9FAFB] font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#99A1AF]">
                                                    $
                                                </span>
                                                <input
                                                    id="annualGrossRevenue"
                                                    className="h-full flex-1 border-0 bg-transparent px-3 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] outline-none placeholder:text-[#99A1AF]"
                                                    placeholder="250,000"
                                                    value={state.annualGrossRevenue}
                                                    onChange={onChange("annualGrossRevenue")}
                                                />
                                            </div>
                                            {errors.annualGrossRevenue && (
                                                <p className="mt-1 text-xs text-red-500">{errors.annualGrossRevenue}</p>
                                            )}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <label htmlFor="annualPayroll" className={labelCls}>Estimated Annual Payroll</label>
                                                <span className="font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px] text-[#99A1AF]">
                                                    (Optional)
                                                </span>
                                            </div>
                                            <div className="flex h-[33px] overflow-hidden rounded-[6.75px] border border-[#E5E7EB] bg-white">
                                                <span className="flex w-[32px] items-center justify-center border-r border-gray-200 bg-[#F9FAFB] font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#99A1AF]">
                                                    $
                                                </span>
                                                <input
                                                    id="annualPayroll"
                                                    className="h-full flex-1 border-0 bg-transparent px-3 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] outline-none placeholder:text-[#99A1AF]"
                                                    placeholder="250,000"
                                                    value={state.annualPayroll}
                                                    onChange={onChange("annualPayroll")}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-3 w-full">
                                        <div className="flex items-center gap-[6px]">
                                            <label htmlFor="primaryActivities" className={labelCls}>Primary Business Activities</label>
                                            <span
                                                className="relative inline-flex items-center group outline-none"
                                                tabIndex={0}
                                            >
                                                <Info className="h-3 w-3 mb-[2px] text-gray-400" />
                                                <span
                                                    role="tooltip"
                                                    className="pointer-events-none absolute bottom-full left-0 z-20 mb-2 h-[28px] w-56 origin-bottom-left rounded-md bg-gray-900 px-2 py-1 text-[11px] leading-[14px] text-white shadow-lg opacity-0 scale-95 transition group-hover:opacity-100 group-hover:scale-100 group-focus-visible:opacity-100 group-focus-visible:scale-100 after:content-[''] after:absolute after:top-full after:left-2 after:border-[6px] after:border-transparent after:border-t-gray-900"
                                                >
                                                    Describe services, products, and operations
                                                </span>
                                            </span>
                                        </div>
                                        <textarea
                                            id="primaryActivities"
                                            className={errors.primaryActivities ? "min-h-[72px] w-full rounded-[6.75px] border border-red-500 bg-white p-3 font-['Segoe_UI_Symbol'] text-[14px] leading-[19px] text-[#101828] outline-none placeholder:text-[#99A1AF] focus:border-red-500 focus:ring-2 focus:ring-red-100" : textareaCls}
                                            placeholder="Describe your primary business activities, services, and products in detail"
                                            value={state.primaryActivities}
                                            onChange={onChange("primaryActivities")}
                                        />
                                        {errors.primaryActivities && (
                                            <p className="mt-1 text-xs text-red-500">{errors.primaryActivities}</p>
                                        )}
                                    </div>

                                    {/* Premises / Sq Ft */}
                                    <div className="mt-1 grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 w-full">
                                        <div className="relative">
                                            <label htmlFor="premisesOwnedOrLeased" className={labelCls}>Premises Owned or Leased?</label>
                                            <select
                                                id="premisesOwnedOrLeased"
                                                className={cx(
                                                    errors.premisesOwnedOrLeased ? "h-[33px] w-full appearance-none [-moz-appearance:none] bg-white bg-none rounded-[6.75px] border border-red-500 px-[11.5px] pr-[36px] text-left font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100" : selectBase,
                                                    !state.premisesOwnedOrLeased ? "text-[#99A1AF]" : "text-[#364153]"
                                                )}
                                                value={state.premisesOwnedOrLeased}
                                                onChange={onChange("premisesOwnedOrLeased")}
                                            >
                                                <option value="" disabled>
                                                    Owned / Leased
                                                </option>
                                                <option value="Owned">Owned</option>
                                                <option value="Leased">Leased</option>
                                            </select>
                                            <svg className={caretCls} viewBox="0 0 15 15" fill="none">
                                                <path
                                                    d="M4 5.75L7.5 9.25L11 5.75"
                                                    stroke="currentColor"
                                                    strokeWidth="1.16667"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                            </svg>
                                            {errors.premisesOwnedOrLeased && (
                                                <p className="mt-1 text-xs text-red-500">{errors.premisesOwnedOrLeased}</p>
                                            )}
                                        </div>

                                        <div>
                                            <div className="flex items-center gap-2">
                                                <label htmlFor="squareFootage" className={labelCls}>Square Footage of Premises</label>
                                                <span className="font-['Segoe_UI_Symbol'] font-normal text-[12.3px] leading-[17.5px] text-[#99A1AF]">
                                                    (Optional)
                                                </span>
                                            </div>
                                            <input
                                                id="squareFootage"
                                                className={inputCls}
                                                placeholder="Enter square footage"
                                                value={state.squareFootage}
                                                onChange={onChange("squareFootage")}
                                            />
                                        </div>
                                    </div>

                                    {/* CTA */}
                                    <div className="mt-4 w-full">
                                        <button
                                            type="button"
                                            onClick={handleContinue}
                                            className="flex h-[41px] w-full items-center justify-center gap-[6px] rounded-[6.75px] bg-[#3D5FD1] px-4 sm:px-8 lg:px-[194px] py-[10px] font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] leading-[19px] sm:leading-[21px] font-[400] text-white transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-blue-100"
                                        >
                                            Get Started <ArrowRight className="h-4 w-4" />
                                        </button>

                                        <button
                                            type="button"
                                            onClick={handleBack}
                                            className="mt-3 mx-auto inline-flex w-full items-center justify-center text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal text-[#3D5FD1] underline-offset-2 hover:underline focus:outline-none"
                                        >
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                viewBox="0 0 20 18"
                                                className="h-[18px] w-[20px]"
                                                aria-hidden="true"
                                            >
                                                <path
                                                    d="M8.977 9.001 12.619 5.55l-.561-.53L7.856 9l4.202 3.982.56-.531L8.977 9Z"
                                                    fill="currentColor"
                                                />
                                            </svg>
                                            Back
                                        </button>
                                    </div>

                                    <p className="mt-2 w-full flex items-center justify-center gap-1 text-center font-['Segoe UI Symbol'] font-normal text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px] text-[#009689]">
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            viewBox="0 0 16 16"
                                            fill="none"
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        >
                                            <path
                                                d="M10.3178 8.59375L11.3278 14.2778C11.3391 14.3447 11.3298 14.4135 11.3009 14.4749C11.2721 14.5364 11.2252 14.5875 11.1665 14.6216C11.1077 14.6557 11.04 14.671 10.9724 14.6656C10.9047 14.6601 10.8403 14.6341 10.7878 14.5911L8.40117 12.7997C8.28595 12.7137 8.14599 12.6672 8.00217 12.6672C7.85835 12.6672 7.71838 12.7137 7.60317 12.7997L5.2125 14.5904C5.16005 14.6334 5.09574 14.6593 5.02816 14.6648C4.96059 14.6702 4.89295 14.655 4.83428 14.621C4.7756 14.587 4.72868 14.536 4.69978 14.4746C4.67088 14.4133 4.66136 14.3446 4.6725 14.2778L5.68183 8.59375"
                                                stroke="currentColor"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                            <path
                                                d="M8 9.33398C10.2091 9.33398 12 7.54312 12 5.33398C12 3.12485 10.2091 1.33398 8 1.33398C5.79086 1.33398 4 3.12485 4 5.33398C4 7.54312 5.79086 9.33398 8 9.33398Z"
                                                stroke="currentColor"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                        </svg>
                                        Only certified expert will assist you
                                    </p>
                                </div>

                                {/* Legal */}
                                <p className="mx-auto mt-4 max-w-[720px] px-4 text-center font-['Segoe UI Symbol'] font-normal text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px] text-[#009689]">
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

                            {step === 0 && <StatsSatisfaction />}
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
});

export default GeneralLiabilityIntake;
