import React, { memo, useCallback, useMemo, useReducer, useState } from "react";
import {
    UserRound, PiggyBank, DollarSign, Wallet, Users, Target, Shield, Waves, FileText, ClipboardCheck,
    Info, ArrowRight,
} from "lucide-react";
import type { Step } from "../components/StepProgressBarAnnuity";

import HeaderBar from "../components/HeadersBar";
import StepProgressBarAnnuity from "../components/StepProgressBarAnnuity";
import StatsSatisfaction from "../components/StatsSatisfaction";
import AnnuityType from "./AnnuityType";
import FinancialDetails from "./FinancialDetails";
import AnnuityPayoutPreferences from "./AnnuityPayoutPreferences";
import BeneficiaryInformation from "./Beneficiary";
import RetirementGoals from "./RetirementGoals";
import RiskTolerance from "./RiskTolerance";
import ExistingInsuranceInvestment from "./ExistingInsuranceInvestment";
import AdditionalDetailsPreferences from "./AdditionalDetailsPreferences";
import AnnuityReviewSubmit from "./AnnuityReviewSubmit";

/* cx */
const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

/* Tokens */
const pageBg = "bg-[#F6F8FB]";
const cardCls =
    "mx-auto w-full max-w-[588px] rounded-[12px] sm:rounded-[18px] bg-white shadow-[0_28px_50px_-12px_rgba(16,24,40,0.18)] border border-[#EEF1F6] p-3 sm:p-4 md:p-6 lg:p-8";
const labelCls =
    "mb-[4px] sm:mb-[6px] block self-stretch font-['Segoe_UI_Symbol'] text-[12px] sm:text-[14px] leading-[16px] sm:leading-[17.5px] font-normal text-[#364153]";
const hintMuted = "text-[#99A1AF]";
const inputBase =
    "h-[30px] sm:h-[33px] w-full self-stretch rounded-[6px] sm:rounded-[6.75px] border border-[#E5E7EB] bg-white px-2 sm:px-3 md:px-4 font-['Segoe_UI_Symbol'] text-[12px] sm:text-[13px] md:text-[14px] leading-[16px] sm:leading-[18px] md:leading-[20px] text-[#101828] placeholder:text-[#B4BDCA] outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";
const selectCls =
    "h-[30px] sm:h-[33px] w-full appearance-none [-moz-appearance:none] bg-white bg-none rounded-[8px] sm:rounded-[10px] border border-[#E7E9F2] px-2 sm:px-3 md:px-4 pr-8 sm:pr-10 font-['Segoe_UI_Symbol'] text-[12px] sm:text-[13px] md:text-[14px] leading-[16px] sm:leading-[18px] md:leading-[20px] text-[#101828] placeholder:text-[#B4BDCA] outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";
const caretCls =
    "pointer-events-none absolute right-2 sm:right-3 top-[36px] sm:top-[40px] -translate-y-1/2 h-[12px] w-[12px] sm:h-[14px] sm:w-[14px] md:h-[16px] md:w-[16px] text-[#99A1AF] opacity-70";

/* Gender pills */
const genderBtnBase =
    "inline-flex w-full h-[30px] sm:h-[33px] flex-1 basis-0 select-none transition-colors items-center justify-center gap-8 sm:gap-[50px] rounded-[6px] sm:rounded-[6.75px] border border-[#F3F3F5] bg-[#F9FAFB] px-2 sm:px-[11px] py-1 sm:pt-[6px] sm:pr-[10.75px] sm:pb-[8px] font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[16px] sm:leading-[17.5px] text-[#717182] font-normal";
const genderOn = "border-[#3D5FD1] text-[#3D5FD1] bg-white";
const genderOff = "border-[#F3F3F5] text-[#717182] bg-[#F9FAFB] hover:border-[#BFD0FF]";

/* State */
type State = {
    firstName: string; lastName: string; dob: string; gender: "male" | "female" | "";
    ssn: string; maritalStatus: string; phone: string; email: string;
    street: string; city: string; state: string; zip: string;
};
type Action = { type: "SET"; name: keyof State; value: string };

const initial: State = {
    firstName: "", lastName: "", dob: "", gender: "", ssn: "", maritalStatus: "",
    phone: "", email: "", street: "", city: "", state: "", zip: "",
};
function reducer(s: State, a: Action): State {
    if (a.type === "SET") {
        return { ...s, [a.name]: a.value };
    }
    return s;
}

/* Inputs */
const TextField = memo(function TextField({
    label, placeholder, value, onChange, type = "text", rightHelpIcon = false, error, id,
}: {
    label: React.ReactNode; placeholder?: string; value: string;
    onChange: (v: string) => void; type?: string; rightHelpIcon?: boolean; error?: string; id?: string;
}) {
    const change = useCallback((e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value), [onChange]);
    return (
        <div className="relative">
            <label htmlFor={id} className={labelCls}>{label}</label>
            <input id={id} type={type} className={inputBase} placeholder={placeholder} value={value} onChange={change} />
            {rightHelpIcon && (
                <Info className="absolute right-2 sm:right-3 top-[34px] sm:top-[38px] h-[12px] w-[12px] sm:h-[14px] sm:w-[14px] md:h-[16px] md:w-[16px] text-[#B4BDCA]" />
            )}
            {error && <p className="text-red-500 text-[10px] sm:text-[11px] mt-1 px-1">{error}</p>}
        </div>
    );
});

const SelectField = memo(function SelectField({
    label, placeholder, value, onChange, options, error, id,
}: {
    label: React.ReactNode; placeholder?: string; value: string;
    onChange: (v: string) => void; options: string[]; error?: string; id?: string;
}) {
    const change = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => onChange(e.target.value), [onChange]);
    const empty = value.length === 0;
    return (
        <div className="relative">
            <label htmlFor={id} className={labelCls}>{label}</label>
            <select id={id} className={cx(selectCls, empty && "text-[#B4BDCA]")} value={value} onChange={change}>
                <option value="" hidden disabled>{placeholder ?? "Select"}</option>
                {options.map((o) => (<option key={o} value={o}>{o}</option>))}
            </select>
            <svg className={caretCls} viewBox="0 0 15 15" fill="none" aria-hidden>
                <path d="M4 5.75L7.5 9.25L11 5.75" stroke="currentColor" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {error && <p className="text-red-500 text-[10px] sm:text-[11px] mt-1">{error}</p>}
        </div>
    );
});

const GenderPills = memo(function GenderPills({
    value, onChange, error,
}: { value: "male" | "female" | ""; onChange: (v: "male" | "female") => void; error?: string }) {
    const onMale = useCallback(() => onChange("male"), [onChange]);
    const onFemale = useCallback(() => onChange("female"), [onChange]);

    return (
        <div>
            <label id="gender-label" className={labelCls}>Gender</label>
            <div className="flex gap-1 sm:gap-2 w-full" role="group" aria-labelledby="gender-label">
                <label
                    role="button"
                    aria-pressed={value === "male"}
                    className={cx(genderBtnBase, "cursor-pointer", value === "male" ? genderOn : genderOff)}
                >
                    <input
                        type="radio"
                        name="gender"
                        className="sr-only"
                        checked={value === "male"}
                        onChange={onMale}
                    />
                    Male
                    <span className={cx("inline-flex h-[14px] w-[14px] sm:h-[16px] sm:w-[16px] items-center justify-center rounded-full border", value === "male" ? "border-[#3D5FD1]" : "border-[#CBD3E1]")}>
                        <span className={cx("h-2 w-2 sm:h-[10px] sm:w-[10px] rounded-full", value === "male" ? "bg-[#3D5FD1]" : "bg-transparent")} />
                    </span>
                </label>
                <label
                    role="button"
                    aria-pressed={value === "female"}
                    className={cx(genderBtnBase, "cursor-pointer", value === "female" ? genderOn : genderOff)}
                >
                    <input
                        type="radio"
                        name="gender"
                        className="sr-only"
                        checked={value === "female"}
                        onChange={onFemale}
                    />
                    Female
                    <span className={cx("inline-flex h-[14px] w-[14px] sm:h-[16px] sm:w-[16px] items-center justify-center rounded-full border", value === "female" ? "border-[#3D5FD1]" : "border-[#CBD3E1]")}>
                        <span className={cx("h-2 w-2 sm:h-[10px] sm:w-[10px] rounded-full", value === "female" ? "bg-[#3D5FD1]" : "bg-transparent")} />
                    </span>
                </label>
            </div>
            {error && <p className="text-red-500 text-[10px] sm:text-[11px] mt-1 px-1">{error}</p>}
        </div>
    );
});

/* Page (now handles step 0 → 1) */
type ReviewState = {
    personal?: {
        firstName: string; lastName: string; gender: string; dob: string; ssn: string;
        phone: string; email: string; street: string; city: string; state: string; zip: string;
        maritalStatus: string;
    };
    typeData?: { selectedLabel: string; note: string };
    finance?: {
        amount: string; startDate: string; age: string;
        duration: "single" | "recurring";
        frequency: "monthly" | "quarterly" | "yearly" | "";
    };
    payout?: { payoutAmount: string; payoutOption: string; payoutNote: string };
    beneficiary?: Array<{ id: string; name: string; percentage: string; dob: string; relationship: string }>;
    retirementGoalId?: string;
    risk?: "conservative" | "moderate" | "aggressive";
    existing?: { products?: Record<string, boolean> };
    additional?: { method: "phone" | "email" | "both"; time: "morning" | "afternoon" | "evening" | "anytime"; notes: string };
};

const AnnuityPersonalInfo = memo(function AnnuityPersonalInfo() {
    const [currentStep, setCurrentStep] = useState(0);
    const [state, dispatch] = useReducer(reducer, initial);
    const [review, setReview] = useState<ReviewState>({ /* Empty block */ });
    const [errors, setErrors] = useState<Record<string, string>>({ /* Empty block */ });

    // Format handlers
    const formatters = useMemo(() => ({
        ssn: (value: string) => {
            const digits = value.replace(/\D/g, '').slice(0, 9);
            if (digits.length >= 6) return `${digits.slice(0, 3)}-${digits.slice(3, 5)}-${digits.slice(5)}`;
            if (digits.length >= 4) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
            return digits;
        },
        phone: (value: string) => {
            const digits = value.replace(/\D/g, '').slice(0, 10);
            if (digits.length >= 7) return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
            if (digits.length >= 4) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
            if (digits.length >= 1) return `(${digits}`;
            return digits;
        },
        dob: (value: string) => {
            const digits = value.replace(/\D/g, '').slice(0, 8);
            if (digits.length >= 5) return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
            if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
            return digits;
        },
        firstName: (v: string) => v.replace(/[^A-Za-z\s]/g, '').slice(0, 50),
        lastName: (v: string) => v.replace(/[^A-Za-z\s]/g, '').slice(0, 50),
        city: (v: string) => v.replace(/[^A-Za-z\s.-]/g, '').slice(0, 50),
        zip: (v: string) => v.replace(/\D/g, '').slice(0, 5)
    }), []);

    const set = useCallback((name: keyof State) => (v: string) => {
        const formatter = formatters[name as keyof typeof formatters];
        const formattedValue = formatter ? formatter(v) : v;

        dispatch({ type: "SET", name, value: formattedValue });

        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    }, [formatters, errors]);

    const validators = useMemo(() => ({
        validateName: (value: string, fieldName: string) => {
            if (!value.trim()) return `${fieldName} is required`;
            if (value.length < 2) return `${fieldName} must be at least 2 characters`;
            if (!/^[A-Za-z\s]+$/.test(value.trim())) return "Only letters and spaces allowed";
            return null;
        },
        validateDate: (value: string) => {
            if (!value.trim()) return "Date of birth is required";
            if (!/^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/.test(value)) return "Invalid date format (DD/MM/YYYY)";

            const [day, month, year] = value.split('/').map(Number);
            const birthDate = new Date(year, month - 1, day);
            const today = new Date();
            const age = today.getFullYear() - birthDate.getFullYear() -
                (today.getMonth() < birthDate.getMonth() ||
                    (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate()) ? 1 : 0);

            if (birthDate > today) return "Birth date cannot be in the future";
            if (age < 18) return "Must be at least 18 years old";
            if (age > 100) return "Please enter a valid birth date";
            return null;
        },
        validateSSN: (value: string) => {
            if (!value.trim()) return "SSN is required";
            if (!/^\d{3}-\d{2}-\d{4}$/.test(value)) return "SSN must be in format XXX-XX-XXXX";
            if (['000-00-0000', '111-11-1111', '666-00-0000', '900-00-0000'].includes(value)) return "Please enter a valid SSN";
            return null;
        },
        validateEmail: (value: string) => {
            if (!value.trim()) return "Email is required";
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Please enter a valid email address";
            if (value.length > 254) return "Email address is too long";
            return null;
        },
        validatePhone: (value: string) => {
            if (!value.trim()) return "Phone number is required";
            if (!/^\(\d{3}\)\s\d{3}-\d{4}$/.test(value)) return "Phone must be in format (XXX) XXX-XXXX";
            return null;
        },
        validateRequired: (value: string, message: string) => value ? null : message,
        validateAddress: (value: string, fieldName: string, minLength: number) => {
            if (!value.trim()) return `${fieldName} is required`;
            if (value.length < minLength) return `${fieldName} must be at least ${minLength} characters`;
            return null;
        }
    }), []);

    const validate = useCallback(() => {
        const errs: Record<string, string> = { /* Empty block */ };

        const validationRules = [
            { field: 'firstName', validator: () => validators.validateName(state.firstName, 'First name') },
            { field: 'lastName', validator: () => validators.validateName(state.lastName, 'Last name') },
            { field: 'dob', validator: () => validators.validateDate(state.dob) },
            { field: 'gender', validator: () => validators.validateRequired(state.gender, 'Please select gender') },
            { field: 'ssn', validator: () => validators.validateSSN(state.ssn) },
            { field: 'maritalStatus', validator: () => validators.validateRequired(state.maritalStatus, 'Please select marital status') },
            { field: 'phone', validator: () => validators.validatePhone(state.phone) },
            { field: 'email', validator: () => validators.validateEmail(state.email) },
            { field: 'street', validator: () => validators.validateAddress(state.street, 'Street address', 5) },
            { field: 'city', validator: () => validators.validateName(state.city, 'City') },
            { field: 'state', validator: () => validators.validateRequired(state.state, 'Please select state') },
            {
                field: 'zip', validator: () => {
                    if (!state.zip.trim()) return 'ZIP code is required';
                    if (!/^\d{5}(-\d{4})?$/.test(state.zip)) return 'ZIP code must be 5 digits (XXXXX) or 9 digits (XXXXX-XXXX)';
                    return null;
                }
            }
        ];

        validationRules.forEach(({ field, validator }) => {
            const error = validator();
            if (error) errs[field] = error;
        });

        setErrors(errs);
        return Object.keys(errs).length === 0;
    }, [state, validators]);

    const steps = useMemo<Step[]>(
        () => [
            { label: "Personal Info", icon: UserRound },
            { label: "Annuity Type", icon: PiggyBank },
            { label: "Finance Details", icon: DollarSign },
            { label: "Payout Preferences", icon: Wallet },
            { label: "Beneficiary Info", icon: Users },
            { label: "Retirement & Financial Goals", icon: Target },
            { label: "Risk Tolerance", icon: Shield },
            { label: "Existing Insurance & Investment Info", icon: Waves },
            { label: "Additional Details & Preferences", icon: FileText },
            { label: "Review & Submit", icon: ClipboardCheck },
        ],
        []
    );

    const states = useMemo(() => ["Select State", "CA", "NY", "TX", "FL", "IL", "PA", "OH", "GA", "NC", "MI", "NJ", "VA"], []);
    const maritalStatuses = useMemo(() => ["Select Marital Status", "Single", "Married", "Divorced", "Widowed"], []);

    // Memoized review data transformations for performance
    const reviewData = useMemo(() => ({
        finance: review.finance ? {
            amountRange: review.finance.amount,
            incomeStartDate: review.finance.startDate,
            age: review.finance.age,
            duration: (review.finance.duration === "single" ? "Single Premium" : "Recurring Payments") as "Single Premium" | "Recurring Payments" | "NA",
            frequency: (review.finance.duration === "single" ? "NA" :
                review.finance.frequency === "monthly" ? "Monthly" :
                    review.finance.frequency === "quarterly" ? "Quarterly" :
                        review.finance.frequency === "yearly" ? "Yearly" : "NA") as "NA" | "Monthly" | "Quarterly" | "Yearly" | undefined
        } : undefined,

        payout: review.payout ? {
            payoutPrefAmount: review.payout.payoutAmount,
            payoutOption: review.payout.payoutOption,
            payoutNote: review.payout.payoutNote,
        } : undefined,

        beneficiary: review.beneficiary ? {
            primaryName: review.beneficiary[0]?.name ?? "",
            primaryRelationship: review.beneficiary[0]?.relationship ?? "",
            primaryPercentage: review.beneficiary[0]?.percentage ?? "",
            contingentName: review.beneficiary[1]?.name ?? "",
            contingentRelationship: review.beneficiary[1]?.relationship ?? "",
            contingentPercentage: review.beneficiary[1]?.percentage ?? "",
        } : undefined,

        retirement: review.retirementGoalId ? {
            retirementAge: "—",
            currentSavings: "—",
            monthlyExpenses: "—",
            retirementGoals: review.retirementGoalId,
            otherIncome: "—",
        } : undefined,

        risk: review.risk ? {
            riskTolerance: review.risk[0].toUpperCase() + review.risk.slice(1),
            investmentExperience: "—",
            timeHorizon: "—",
            liquidityNeeds: "—",
        } : undefined,

        insurance: review.existing ? {
            hasLifeInsurance: review.existing.products?.["Life Insurance"] ? "Yes" : "No",
            lifeInsuranceAmount: "—",
            hasDisabilityInsurance: review.existing.products?.["Disability Insurance"] ? "Yes" : "No",
            hasExistingAnnuities: review.existing.products?.["Annuities"] ? "Yes" : "No",
            currentInvestments: "—",
            investmentAmount: "—",
        } : undefined,

        additional: review.additional ? {
            preferredContact: review.additional.method === "phone" ? "Phone" :
                review.additional.method === "email" ? "Email" : "Both",
            contactTime: review.additional.time === "anytime" ? "Anytime" :
                review.additional.time[0].toUpperCase() + review.additional.time.slice(1),
            specialRequests: review.additional.notes,
            marketingConsent: false,
        } : undefined
    }), [review]);

    return (
        <div className={cx(pageBg, "min-h-screen pb-16")}>
            <HeaderBar />
            <StepProgressBarAnnuity steps={steps} current={currentStep} onStepClick={setCurrentStep} />

            {/* Titles per step */}
            <div className="mt-1">
                {currentStep === 0 && (
                    <h1 className="text-center font-['Segoe_UI_Symbol'] text-[24px] leading-[30px] sm:text-[28px] sm:leading-[34px] md:text-[34px] md:leading-[40px] font-[400] text-[#101828]">
                        Who needs <span className="text-[#3164F4]">Annuity</span> coverage?
                    </h1>
                )}
                {currentStep === 1 && (
                    <h1 className="text-center font-['Segoe_UI_Symbol'] text-[24px] leading-[30px] sm:text-[28px] sm:leading-[34px] md:text-[34px] md:leading-[40px] font-[400] text-[#101828]">
                        Select Your <span className="text-[#3164F4]">Annuity</span> Type
                    </h1>
                )}
            </div>

            {/* Step 0: Personal Info */}
            {currentStep === 0 && (
                <section className="mt-4 sm:mt-6 px-3 sm:px-4 md:px-6">
                    <div className={cardCls}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-3 md:gap-4">
                            <TextField id="firstName" label={<>First Name <span className={hintMuted}>(Only alphabet)</span></>} value={state.firstName} onChange={set("firstName")} error={errors.firstName} />
                            <TextField id="lastName" label={<>Last Name <span className={hintMuted}>(Only alphabet)</span></>} value={state.lastName} onChange={set("lastName")} error={errors.lastName} />
                            <TextField id="dob" label="Date of Birth" value={state.dob} onChange={set("dob")} placeholder="DD/MM/YYYY" error={errors.dob} />
                            <GenderPills value={state.gender} onChange={(v) => set("gender")(v)} error={errors.gender} />
                            <TextField id="ssn" label={<>Social Security Number (SSN) <Info className="inline-block h-[14px] w-[14px] text-[#99A1AF] align-[-2px]" /></>} value={state.ssn} onChange={set("ssn")} error={errors.ssn} />
                            <SelectField id="maritalStatus" label="Marital Status" value={state.maritalStatus} onChange={set("maritalStatus")} placeholder="Select Marital Status" options={maritalStatuses.slice(1)} error={errors.maritalStatus} />
                            <div>
                                <label htmlFor="phone" className={labelCls}>Contact Phone</label>
                                <div className="flex h-[33px] overflow-hidden rounded-[6.75px] border border-[#E5E7EB] bg-white">
                                    <span className="flex w-[32px] items-center justify-center border-r border-gray-200 bg-[#F9FAFB] font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#99A1AF]">
                                        +1
                                    </span>
                                    <input
                                        id="phone"
                                        type="tel"
                                        className="h-full flex-1 border-0 bg-transparent px-3 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] outline-none"
                                        placeholder="(XXX) XXX-XXXX"
                                        value={state.phone}
                                        onChange={(e) => set("phone")(e.target.value)}
                                    />
                                </div>
                                {errors.phone && <span className="text-red-500 text-xs mt-1">{errors.phone}</span>}
                            </div>
                            <TextField id="email" label="Email Address" value={state.email} onChange={set("email")} error={errors.email} />
                        </div>

                        <fieldset className="relative mt-3 sm:mt-4 flex w-full flex-col items-start gap-2 sm:gap-[10px] rounded-[16px] sm:rounded-[20px] border border-[#E5E7EB] bg-[#FBFCFF] px-3 sm:px-4 md:px-6 pt-2 sm:pt-[10px] pb-4 sm:pb-[20px]">
                            <legend className="absolute -top-[9px] sm:-top-[11px] left-3 sm:left-[14px] px-1 sm:px-2 bg-[#FBFCFF] font-['Segoe_UI_Symbol'] text-[12px] sm:text-[14px] leading-[16px] sm:leading-[17.5px] text-[#364153]">
                                Address
                            </legend>

                            <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-3 md:gap-4">
                                <TextField id="street" label="Street Address" value={state.street} onChange={set("street")} error={errors.street} />
                                <TextField id="city" label="City" value={state.city} onChange={set("city")} error={errors.city} />
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 md:gap-4 md:col-span-2">
                                    <SelectField id="state" label="State" value={state.state} onChange={set("state")} placeholder="Select State" options={states.slice(1)} error={errors.state} />
                                    <TextField id="zip" label="ZIP Code" value={state.zip} onChange={set("zip")} error={errors.zip} />
                                </div>
                            </div>
                        </fieldset>

                        <button
                            type="button"
                            onClick={() => {
                                if (validate()) {
                                    setReview(r => ({
                                        ...r,
                                        personal: {
                                            firstName: state.firstName,
                                            lastName: state.lastName,
                                            gender: state.gender,
                                            dob: state.dob,
                                            ssn: state.ssn,
                                            phone: state.phone,
                                            email: state.email,
                                            street: state.street,
                                            city: state.city,
                                            state: state.state,
                                            zip: state.zip,
                                            maritalStatus: state.maritalStatus,
                                        }
                                    }));
                                    setCurrentStep(1);
                                }
                            }}
                            className="mt-3 sm:mt-4 flex h-[38px] sm:h-[41px] w-full items-center justify-center gap-1 sm:gap-[6px] rounded-[6px] sm:rounded-[6.75px] bg-[#3D5FD1] px-3 sm:px-4 py-2 sm:py-[10px] font-['Segoe_UI_Symbol'] text-[12px] sm:text-[13px] md:text-[14px] leading-[18px] sm:leading-[19px] md:leading-[21px] font-[400] text-white transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-blue-100"
                        >
                            Get Started <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        </button>

                        <p className="mt-2 w-full flex items-center justify-center gap-1 text-center font-['Segoe UI Symbol'] font-normal text-[10px] sm:text-[11px] md:text-[12.3px] leading-[14px] sm:leading-[15px] md:leading-[17.5px] text-[#009689]">
                            🧑💼 Only certified expert will assist you
                        </p>
                    </div>

                    <p className="mx-auto mt-3 sm:mt-4 max-w-[720px] px-3 sm:px-4 text-center font-['Segoe UI Symbol'] font-normal text-[10px] sm:text-[11px] md:text-[12.3px] leading-[14px] sm:leading-[15px] md:leading-[17.5px] text-[#009689]">
                        By clicking, you agree to our <a href="#" className="text-[#3D5FD1] underline">Privacy Policy</a>,{" "}
                        <a href="#" className="text-[#3D5FD1] underline">Terms of Use</a> &{" "}
                        <a href="#" className="text-[#3D5FD1] underline">Disclaimers</a>.
                    </p>
                    <div className="mt-6 sm:mt-8">
                        <StatsSatisfaction />
                    </div>
                </section>
            )}

            {/* Step 1: Annuity Type */}
            {currentStep === 1 && (
                <AnnuityType
                    onContinue={(selectedId) => {
                        const annuityTypeMap = {
                            deferred: { selectedLabel: "Deferred Annuity", note: "Earns interest now; payout starts at a later date" },
                            immediate: { selectedLabel: "Immediate Annuity", note: "Provides payouts right after you make an initial investment" },
                            fixed: { selectedLabel: "Fixed Annuity", note: "Offers a guaranteed interest rate over a set period" },
                            variable: { selectedLabel: "Variable Annuity", note: "Returns vary based on the performance of underlying investments" },
                            indexed: { selectedLabel: "Indexed Annuity", note: "Returns linked to the performance of a specific market index" },
                        };
                        const info = annuityTypeMap[selectedId as keyof typeof annuityTypeMap] ?? { selectedLabel: selectedId, note: "" };
                        setReview(r => ({ ...r, typeData: info }));
                        setCurrentStep(2);
                    }}
                    onBack={() => setCurrentStep(0)}
                />
            )}
            {currentStep === 2 && (
                <FinancialDetails
                    onContinue={(data) => {
                        setReview(r => ({ ...r, finance: data }));
                        setCurrentStep(3);
                    }}
                    onBack={() => setCurrentStep(1)}
                />
            )}
            {currentStep === 3 && (
                <AnnuityPayoutPreferences
                    onContinue={(data) => {
                        setReview(r => ({ ...r, payout: data }));
                        setCurrentStep(4);
                    }}
                    onBack={() => setCurrentStep(2)}
                />
            )}
            {currentStep === 4 && (
                <BeneficiaryInformation
                    onContinue={(list) => {
                        setReview(r => ({ ...r, beneficiary: list }));
                        setCurrentStep(5);
                    }}
                    onBack={() => setCurrentStep(3)}
                />
            )}
            {currentStep === 5 && (
                <RetirementGoals
                    onContinue={(goalId) => {
                        setReview(r => ({ ...r, retirementGoalId: goalId }));
                        setCurrentStep(6);
                    }}
                    onBack={() => setCurrentStep(4)}
                />
            )}
            {currentStep === 6 && (
                <RiskTolerance
                    onContinue={(riskId) => {
                        setReview(r => ({ ...r, risk: riskId }));
                        setCurrentStep(7);
                    }}
                    onBack={() => setCurrentStep(5)}
                />
            )}
            {currentStep === 7 && (
                <ExistingInsuranceInvestment
                    onContinue={(data) => {
                        setReview(r => ({ ...r, existing: data }));
                        setCurrentStep(8);
                    }}
                    onBack={() => setCurrentStep(6)}
                />
            )}
            {currentStep === 8 && (
                <AdditionalDetailsPreferences
                    onContinue={(d) => {
                        setReview(r => ({ ...r, additional: d }));
                        setCurrentStep(9);
                    }}
                    onBack={() => setCurrentStep(7)}
                />
            )}
            {currentStep === 9 && (
                <AnnuityReviewSubmit
                    onBack={() => setCurrentStep(8)}
                    onStepChange={setCurrentStep}
                    personal={review.personal}
                    typeData={review.typeData}
                    finance={reviewData.finance}
                    payout={reviewData.payout}
                    beneficiary={reviewData.beneficiary}
                    retirement={reviewData.retirement}
                    risk={reviewData.risk}
                    insurance={reviewData.insurance}
                    additional={reviewData.additional}
                />
            )}
        </div>
    );
});

export default AnnuityPersonalInfo;