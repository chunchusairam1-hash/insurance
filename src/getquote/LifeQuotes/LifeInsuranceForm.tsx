import React, { useState } from 'react';
import {
    User,
    Layers,
    HeartPulse,
    Mail,
    DollarSign,
    ArrowRight,

    Lock,

} from 'lucide-react';

/** 14x14 check SVG as a React component */
const SolidCheck: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg
        viewBox="0 0 14 15"
        fill="none"
        className={"w-[14px] h-[14px] shrink-0 " + (props.className ?? "")}
        xmlns="http://www.w3.org/2000/svg"
    >
        <path
            d="M12.7172 6.3332C12.9836 7.64063 12.7937 8.99987 12.1793 10.1843C11.5648 11.3686 10.5629 12.3066 9.34057 12.8416C8.11826 13.3767 6.74947 13.4766 5.46244 13.1246C4.17542 12.7726 3.04796 11.99 2.2681 10.9074C1.48823 9.82471 1.10309 8.50743 1.17691 7.17518C1.25072 5.84293 1.77903 4.57626 2.67373 3.58639C3.56843 2.59652 4.77544 1.94329 6.09347 1.73564C7.41151 1.52798 8.76089 1.77846 9.9166 2.44529"
            stroke="white"
            strokeWidth="1.16667"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
        <path
            d="M5.25 6.91683L7 8.66683L12.8333 2.8335"
            stroke="white"
            strokeWidth="1.16667"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
);
import HeaderBar from '../../components/HeadersBar';
import HealthLifestyle from './HealthLifestyle';
import ContactDeliveryStep from './ContactDeliveryStep';
import StatsSatisfaction from '../../components/StatsSatisfaction';
import CoverageGoals from './CoverageGoals';
import LifeReviewSubmit from './LifeReviewSubmit';
import { useNavigate } from 'react-router-dom';





const steps = [
    { label: 'Who Needs Coverage', Icon: User },
    { label: 'Coverage Goals', Icon: Layers },
    { label: 'Health & Lifestyle', Icon: HeartPulse },
    { label: 'Contact Info', Icon: Mail },
    { label: 'Review & Submit', Icon: DollarSign },
];

const applicantTypes = ['Self', 'Spouse', 'Son', 'Daughter', 'Mother', 'Father', 'Other'];



/** Geometry: circle size + 1px rail gap */
const CIRCLE = 36;
const RADIUS = CIRCLE / 2;
const GAP_PX = 1;
const EDGE = RADIUS + GAP_PX;



/* =========================
   VALIDATION HELPERS (ENHANCED)
   ========================= */
const onlyLetters = (v: string) => /^[A-Za-z\s'-]+$/.test(v.trim());
const parseDDMMYYYY = (v: string) => {
    const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(v.trim());
    if (!m) return null;
    const dd = parseInt(m[1], 10);
    const mm = parseInt(m[2], 10);
    const yyyy = parseInt(m[3], 10);
    if (mm < 1 || mm > 12 || dd < 1 || dd > 31) return null;
    const d = new Date(yyyy, mm - 1, dd);
    if (d.getFullYear() !== yyyy || d.getMonth() !== mm - 1 || d.getDate() !== dd) return null;
    return d;
};
const ageFrom = (birthDate: Date) => {
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
    return age;
};
const formatDateInput = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.length <= 2) return cleaned;
    if (cleaned.length <= 4) return `${cleaned.slice(0, 2)}/${cleaned.slice(2)}`;
    return `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}/${cleaned.slice(4, 8)}`;
};

type Step0Errors = Partial<{
    applicants: string;
    firstName: string;
    lastName: string;
    dob: string;
    gender: string;
    state: string;
}>;

type ContactErrors = Partial<{
    email: string;
    phone: string;
    method: string;
}>;


const LifeInsuranceForm: React.FC = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(0);
    const [selectedApplicants, setSelectedApplicants] = useState<string[]>([]);

    const [gender, setGender] = useState('');
    const [form, setForm] = useState({ firstName: '', lastName: '', dob: '', state: '' });

    // ==== Contact (Step 3) local state ====
    const [contactEmail, setContactEmail] = useState('');
    const [contactPhone, setContactPhone] = useState('');
    const [contactMethod, setContactMethod] = useState<'email' | 'phone' | 'both'>('email');

    // ==== Coverage Goals & Health data ====
    const [coverageGoalsData, setCoverageGoalsData] = useState({
        insuranceType: '',
        amount: '',
        payFreq: '',
        termLength: '',
        purpose: ''
    });
    const [healthStatus, setHealthStatus] = useState('Good');
    const [lifestyleStatus, setLifestyleStatus] = useState('Standard');
    const [heightData, setHeightData] = useState('5\'10"');
    const [weightData, setWeightData] = useState('180 lbs');
    const [tobaccoData, setTobaccoData] = useState('No');

    // ==== Validation error state ====
    const [step0Errors, setStep0Errors] = useState<Step0Errors>({ /* Empty block */ });
    // eslint-disable-next-line no-empty-pattern
    const [] = useState<ContactErrors>({ /* Empty block */ });

    const toggleApplicant = (type: string) => {
        setSelectedApplicants((prev) => (prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]));
        setStep0Errors((e) => ({ ...e, applicants: undefined }));
    };

    const handleInput = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
        setStep0Errors((prev) => ({ ...prev, [name]: undefined }));
    };

    const validateStep0 = (): boolean => {
        const errs: Step0Errors = { /* Empty block */ };

        if (selectedApplicants.length === 0) {
            errs.applicants = 'Select at least one applicant.';
        }
        if (!form.firstName.trim()) {
            errs.firstName = 'First name is required.';
        } else if (form.firstName.trim().length < 2) {
            errs.firstName = 'First name must be at least 2 characters.';
        } else if (!onlyLetters(form.firstName)) {
            errs.firstName = 'Use letters, spaces, apostrophes, or hyphens only.';
        }
        if (!form.lastName.trim()) {
            errs.lastName = 'Last name is required.';
        } else if (form.lastName.trim().length < 2) {
            errs.lastName = 'Last name must be at least 2 characters.';
        } else if (!onlyLetters(form.lastName)) {
            errs.lastName = 'Use letters, spaces, apostrophes, or hyphens only.';
        }
        if (!form.dob.trim()) {
            errs.dob = 'Date of Birth is required.';
        } else {
            const d = parseDDMMYYYY(form.dob);
            if (!d) errs.dob = 'Use format DD/MM/YYYY with a real date.';
            else {
                const age = ageFrom(d);
                if (age < 0) errs.dob = 'Date cannot be in the future.';
                else if (age > 85) errs.dob = 'Age must be 85 or younger.';
            }
        }
        if (!gender) errs.gender = 'Please select gender.';
        if (!form.state) errs.state = 'Select a US state.';

        setStep0Errors(errs);
        return Object.keys(errs).length === 0;
    };




    const withError = (base: string, hasError?: boolean) =>
        hasError ? `${base} border-red-500 focus:ring-red-500 focus:border-red-500` : base;

    return (
        <>
            <HeaderBar />

            <div className="bg-[#F9FAFB] min-h-screen pb-12">
                {/* ===== PROGRESS BAR ===== */}
                <div className="w-full py-4 sm:py-6">
                    <div className="mx-auto w-full max-w-6xl px-4">
                        {/* ===== DESKTOP: HORIZONTAL (original style) ===== */}
                        <div className="hidden lg:block">
                            <div className="relative flex items-center">
                                {steps.map((s, i) => {
                                    const isActive = i === step;
                                    const isCompleted = i < step;
                                    const isFirst = i === 0;
                                    const isLast = i === steps.length - 1;

                                    return (
                                        <div key={s.label} className="relative flex-1 flex flex-col items-center text-center">
                                            {!isFirst && (
                                                <div
                                                    aria-hidden
                                                    className="absolute top-1/2 -translate-y-1/2 left-0 h-[2px] bg-gray-300 rounded"
                                                    style={{ right: `calc(50% + ${EDGE}px)` }}
                                                />
                                            )}
                                            {!isLast && (
                                                <div
                                                    aria-hidden
                                                    className="absolute top-1/2 -translate-y-1/2 right-0 h-[2px] bg-gray-300 rounded"
                                                    style={{ left: `calc(50% + ${EDGE}px)` }}
                                                />
                                            )}

                                            {!isFirst && i <= step && (
                                                <div
                                                    aria-hidden
                                                    className="absolute top-1/2 -translate-y-1/2 left-0 h-[2px] bg-blue-500 rounded"
                                                    style={{ right: `calc(50% + ${EDGE}px)` }}
                                                />
                                            )}
                                            {!isLast && i < step && (
                                                <div
                                                    aria-hidden
                                                    className="absolute top-1/2 -translate-y-1/2 right-0 h-[2px] bg-blue-500 rounded"
                                                    style={{ left: `calc(50% + ${EDGE}px)` }}
                                                />
                                            )}

                                            <div
                                                className={[
                                                    "w-9 h-9 rounded-full flex items-center justify-center transition-colors relative z-[1] mt-4",
                                                    isCompleted
                                                        ? "bg-gray-500 text-white"
                                                        : isActive
                                                            ? "bg-blue-100 text-blue-600"
                                                            : "bg-gray-100 text-teal-600",
                                                ].join(" ")}
                                                aria-current={isActive ? "step" : undefined}
                                            >
                                                {isCompleted ? <SolidCheck /> : <s.Icon size={18} strokeWidth={2} />}
                                            </div>

                                            <span
                                                className={[
                                                    "mt-2 text-xs whitespace-nowrap",
                                                    isActive ? "text-blue-600 font-medium" : isCompleted ? "text-gray-500" : "text-gray-600",
                                                ].join(" ")}
                                            >
                                                {s.label}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* ===== TABLET (md-lg) - horizontal with smaller spacing ===== */}
                        <div className="hidden md:flex lg:hidden items-center justify-center space-x-4 pb-8">
                            {steps.map((s, i) => {
                                const isActive = i === step;
                                const isCompleted = i < step;

                                return (
                                    <React.Fragment key={i}>
                                        <div className="flex flex-col items-center text-center">
                                            <div
                                                className={[
                                                    "w-10 h-10 rounded-full flex items-center justify-center border-2 mb-2",
                                                    isCompleted
                                                        ? "bg-indigo-600 border-indigo-600 text-white"
                                                        : isActive
                                                            ? "bg-blue-50 border-blue-500 text-blue-600"
                                                            : "bg-gray-100 border-gray-300 text-gray-500",
                                                ].join(" ")}
                                            >
                                                {isCompleted ? <SolidCheck /> : <s.Icon size={16} />}
                                            </div>
                                            <span
                                                className={[
                                                    "text-xs font-medium max-w-[80px] leading-tight",
                                                    isActive ? "text-blue-600" : isCompleted ? "text-gray-600" : "text-gray-500",
                                                ].join(" ")}
                                            >
                                                {s.label}
                                            </span>
                                        </div>
                                        {i < steps.length - 1 && (
                                            <div className="flex-1 h-[2px] mx-2 max-w-[60px]">
                                                <div className={["h-full w-full", i < step ? "bg-indigo-600" : "bg-gray-300"].join(" ")} />
                                            </div>
                                        )}
                                    </React.Fragment>
                                );
                            })}
                        </div>

                        {/* ===== MOBILE (sm and below) - vertical timeline ===== */}
                        <div className="block md:hidden">
                            <div className="relative">
                                {steps.map((s, i) => {
                                    const isActive = i === step;
                                    const isCompleted = i < step;

                                    return (
                                        <div key={i} className="relative flex items-start pb-8 last:pb-0">
                                            {/* Vertical line */}
                                            {i < steps.length - 1 && (
                                                <div className="absolute left-4 top-8 bottom-0 w-[2px] bg-gray-200">
                                                    {i < step && <div className="w-full h-full bg-indigo-600" />}
                                                </div>
                                            )}

                                            {/* Step circle */}
                                            <div
                                                className={[
                                                    "relative z-10 w-8 h-8 rounded-full flex items-center justify-center border-2 mr-4 shrink-0",
                                                    isCompleted
                                                        ? "bg-indigo-600 border-indigo-600 text-white"
                                                        : isActive
                                                            ? "bg-blue-50 border-blue-500 text-blue-600"
                                                            : "bg-white border-gray-300 text-gray-400",
                                                ].join(" ")}
                                            >
                                                {isCompleted ? <SolidCheck /> : <s.Icon size={14} />}
                                            </div>

                                            {/* Step label */}
                                            <div className="pt-1">
                                                <span
                                                    className={[
                                                        "text-sm font-medium",
                                                        isActive ? "text-blue-600" : isCompleted ? "text-gray-700" : "text-gray-500",
                                                    ].join(" ")}
                                                >
                                                    {s.label}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>



                {/* ===== Step 0 ===== */}
                {step === 0 && (
                    <>
                        <div className="text-center mt-4 px-4">
                            <h2 className="font-[Segoe_UI_Symbol] text-[26px] sm:text-[31.5px] leading-[32px] sm:leading-[35px] font-normal text-[#101828] text-center">
                                Who needs <span className="text-[#3D5FD1]">Life Insurance</span> coverage?
                            </h2>
                            <p className="font-[Segoe_UI_Symbol] text-[13.891px] leading-[21px] font-normal text-[#4A5565] text-center mt-1">
                                Tell us about the person who will be covered by this life insurance policy
                            </p>
                        </div>

                        <div className="max-w-2xl mx-auto mt-4 flex flex-col items-stretch sm:items-start p-[27px] pr-[28px] pb-[28px] gap-[21px] self-stretch rounded-[12.75px] bg-white shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)] px-4 sm:px-[27px]">
                            {/* Applicant Type */}
                            <div className="w-full">
                                <label className="block font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal text-[#364153] self-stretch mb-2">
                                    Applicant Type
                                </label>

                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                                    {applicantTypes.map((type) => {
                                        const isSelected = selectedApplicants.includes(type);
                                        return (
                                            <button
                                                key={type}
                                                type="button"
                                                onClick={() => toggleApplicant(type)}
                                                className={`flex w-full sm:w-[122px] px-[15px] py-[6px] justify-between items-center rounded-[50px] border bg-white
    ${isSelected
                                                        ? "border-blue-500 font-[Segoe_UI_Symbol] text-[13.891px] leading-[21px] font-normal text-[#3D5FD1]"
                                                        : "border-gray-300 hover:border-blue-400 font-[Segoe_UI_Symbol] text-[13.891px] leading-[21px] font-normal text-[#4A5565]"
                                                    }`}
                                            >
                                                <span className="w-full text-center">{type}</span>
                                                <span className="ml-2">
                                                    {isSelected ? (
                                                        // ✅ Selected state: fixed size square with blue background + check icon
                                                        <span className="inline-flex items-center justify-center w-[16px] h-[16px] rounded-[2px] border border-blue-600 bg-blue-600">
                                                            <svg
                                                                viewBox="0 0 16 16"
                                                                className="w-[12px] h-[12px] text-white"
                                                                fill="none"
                                                                xmlns="http://www.w3.org/2000/svg"
                                                            >
                                                                <path
                                                                    d="M3.5 8.5l2.5 2.5 6-6"
                                                                    stroke="white"
                                                                    strokeWidth="2"
                                                                    strokeLinecap="round"
                                                                    strokeLinejoin="round"
                                                                />
                                                            </svg>
                                                        </span>
                                                    ) : (
                                                        // ❌ Unselected state: fixed size square border only
                                                        <span className="inline-flex items-center justify-center w-[16px] h-[16px] rounded-[2px] border border-gray-300 bg-white">
                                                            <svg
                                                                viewBox="0 0 16 16"
                                                                className="w-[12px] h-[12px] text-transparent"
                                                                fill="none"
                                                                xmlns="http://www.w3.org/2000/svg"
                                                            >
                                                                <path
                                                                    d="M3.5 8.5l2.5 2.5 6-6"
                                                                    stroke="white"
                                                                    strokeWidth="2"
                                                                    strokeLinecap="round"
                                                                    strokeLinejoin="round"
                                                                />
                                                            </svg>
                                                        </span>
                                                    )}
                                                </span>
                                            </button>

                                        );
                                    })}
                                </div>
                                {step0Errors.applicants && <p className="mt-2 text-xs text-red-600">{step0Errors.applicants}</p>}
                            </div>

                            {/* First / Last */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full">
                                <div>
                                    <label className="self-stretch font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal text-[#364153] mb-1">
                                        First Name <span className="text-[#99A1AF]">(Only alphabet)</span>
                                    </label>

                                    <input
                                        name="firstName"
                                        value={form.firstName}
                                        onChange={(e) => {
                                            const value = e.target.value.replace(/[^A-Za-z\s'-]/g, '');
                                            setForm((prev) => ({ ...prev, firstName: value }));
                                            setStep0Errors((prev) => ({ ...prev, firstName: undefined }));
                                        }}
                                        onBlur={() => {
                                            setStep0Errors((prev) => ({
                                                ...prev,
                                                firstName: !form.firstName.trim()
                                                    ? 'First name is required.'
                                                    : form.firstName.trim().length < 2
                                                        ? 'First name must be at least 2 characters.'
                                                        : !onlyLetters(form.firstName)
                                                            ? 'Use letters, spaces, apostrophes, or hyphens only.'
                                                            : undefined,
                                            }));
                                        }}
                                        type="text"
                                        className={withError(
                                            'h-[33px] self-stretch rounded-[6.75px] border border-[#E5E7EB] bg-white w-full px-3 py-2 text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500',
                                            !!step0Errors.firstName
                                        )}
                                    />
                                    {step0Errors.firstName && <p className="mt-1 text-xs text-red-600">{step0Errors.firstName}</p>}
                                </div>
                                <div>
                                    <label className="self-stretch font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal text-[#364153] mb-1">
                                        Last Name <span className="text-[#99A1AF]">(Only alphabet)</span>
                                    </label>
                                    <input
                                        name="lastName"
                                        value={form.lastName}
                                        onChange={(e) => {
                                            const value = e.target.value.replace(/[^A-Za-z\s'-]/g, '');
                                            setForm((prev) => ({ ...prev, lastName: value }));
                                            setStep0Errors((prev) => ({ ...prev, lastName: undefined }));
                                        }}
                                        onBlur={() => {
                                            setStep0Errors((prev) => ({
                                                ...prev,
                                                lastName: !form.lastName.trim()
                                                    ? 'Last name is required.'
                                                    : form.lastName.trim().length < 2
                                                        ? 'Last name must be at least 2 characters.'
                                                        : !onlyLetters(form.lastName)
                                                            ? 'Use letters, spaces, apostrophes, or hyphens only.'
                                                            : undefined,
                                            }));
                                        }}
                                        type="text"
                                        className={withError(
                                            'h-[33px] self-stretch rounded-[6.75px] border border-[#E5E7EB] bg-white w-full px-3 py-2 text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500',
                                            !!step0Errors.lastName
                                        )}
                                    />
                                    {step0Errors.lastName && <p className="mt-1 text-xs text-red-600">{step0Errors.lastName}</p>}
                                </div>
                            </div>

                            {/* DOB / Gender */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full ">
                                <div>
                                    <label className="self-stretch font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal text-[#364153] mb-1">
                                        Date of Birth <span className="text-[#99A1AF]">(Must be age 0–85)</span>
                                    </label>

                                    <input
                                        name="dob"
                                        value={form.dob}
                                        onChange={(e) => {
                                            const formatted = formatDateInput(e.target.value);
                                            setForm((prev) => ({ ...prev, dob: formatted }));
                                            setStep0Errors((prev) => ({ ...prev, dob: undefined }));
                                        }}
                                        maxLength={10}
                                        onBlur={() => {
                                            let msg: string | undefined = undefined;
                                            if (!form.dob.trim()) msg = 'Date of Birth is required.';
                                            else {
                                                const d = parseDDMMYYYY(form.dob);
                                                if (!d) msg = 'Use format DD/MM/YYYY with a real date.';
                                                else {
                                                    const a = ageFrom(d);
                                                    if (a < 0) msg = 'Date cannot be in the future.';
                                                    else if (a > 85) msg = 'Age must be 85 or younger.';
                                                }
                                            }
                                            setStep0Errors((prev) => ({ ...prev, dob: msg }));
                                        }}
                                        type="text"
                                        placeholder="DD/MM/YYYY"
                                        className={withError(
                                            'h-[33px]          flex items-center self-stretch pt-[7px] pr-[168.5px] pb-[8px] pl-[10px] rounded-[6.75px] border [border-color:var(--color-grey-91,_#E5E7EB)] bg-[var(--color-white-solid,_#FFF)]       px-[10px]  sm:pr-[168.5px]  w-full py-2 text-sm text-gray-700 placeholder:font-[Segoe_UI_Symbol] placeholder:text-[12.3px] placeholder:leading-[17.5px] placeholder:font-normal placeholder:text-[#717182] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500',
                                            !!step0Errors.dob
                                        )}
                                    />
                                    {step0Errors.dob && <p className="mt-1 text-xs text-red-600">{step0Errors.dob}</p>}
                                </div>

                                <div>
                                    <label className="self-stretch font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal text-[#364153] mb-1">
                                        Gender
                                    </label>
                                    <div className="grid grid-cols-2 gap-3 ">
                                        {['Male', 'Female'].map((g) => {
                                            const selected = gender === g;
                                            return (
                                                <button
                                                    key={g}
                                                    type="button"
                                                    onClick={() => {
                                                        setGender(g);
                                                        setStep0Errors((prev) => ({ ...prev, gender: undefined }));
                                                    }}
                                                    className={`flex h-[33px] w-full items-center justify-between rounded-[6.75px] border px-3
          ${selected ? 'border-[#3D5FD1] bg-white shadow-sm' : 'border-[#E5E7EB] bg-[#F9FAFB]'}`}
                                                >
                                                    <span className="font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal text-[#717182]">{g}</span>
                                                    <span
                                                        className={`inline-flex w-[19px] h-[18px] aspect-[19/18] shrink-0 items-center justify-center rounded-full border ${selected ? 'border-[#3D5FD1]' : 'border-[#99A1AF]'
                                                            }`}
                                                        aria-hidden
                                                    >
                                                        <span className={`h-[9px] w-[9px] rounded-full ${selected ? 'bg-[#3D5FD1]' : 'bg-transparent'}`} />
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                    {step0Errors.gender && <p className="mt-2 text-xs text-red-600">{step0Errors.gender}</p>}
                                </div>
                            </div>

                            {/* State */}
                            <div className="w-full relative">
                                <label className="block self-stretch font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal text-[#364153] mb-1">
                                    State of Residence{' '}
                                    <span className="text-[#99A1AF] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal">
                                        (US State required)
                                    </span>
                                </label>

                                <select
                                    name="state"
                                    value={form.state}
                                    onChange={handleInput}
                                    onBlur={() => {
                                        setStep0Errors((prev) => ({
                                            ...prev,
                                            state: !form.state ? 'Select a US state.' : undefined,
                                        }));
                                    }}
                                    className={withError(
                                        'flex h-[33px] w-full px-[11.5px] pr-8 justify-between items-center self-stretch rounded-[6.75px] border border-[#E5E7EB] bg-white font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal text-[#717182] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none',
                                        !!step0Errors.state
                                    )}
                                >
                                    <option value="">Select State</option>
                                    <option value="NY">New York</option>
                                    <option value="CA">California</option>
                                    <option value="TX">Texas</option>
                                </select>

                                {/* Dropdown arrow */}
                                <svg
                                    className="pointer-events-none absolute right-[10px] top-1/2 -translate-y-1/2 w-[20px] h-[30px] mt-[10px]"
                                    viewBox="0 0 20 20"
                                    fill="none"
                                    aria-hidden="true"
                                >
                                    <path d="M6 8l4 4 4-4" stroke="#99A1AF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                                {step0Errors.state && <p className="mt-1 text-xs text-red-600">{step0Errors.state}</p>}
                            </div>

                            {/* CTA */}
                            <button
                                className="w-full h-[42px] self-stretch rounded-[6.75px] bg-[#3D5FD1]
             flex items-center justify-center gap-0 hover:bg-blue-700 transition"
                                onClick={() => {
                                    if (validateStep0()) setStep(1);
                                }}
                            >
                                <span className="[font-family:var(--font-family-Font-1,_'Segoe UI Symbol')]
                   text-[14px] leading-[21px] font-normal text-white">
                                    Get Started
                                </span>
                                <ArrowRight className="w-6 h-3 text-white mt-[2px]" strokeWidth={3.8} />
                            </button>


                            <p className=" flex justify-center items-start self-stretch gap-1">
                                <Lock className="w-4 h-4 text-[#009689] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal" />
                                <span className="text-[#009689] text-center font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal">
                                    Only certified expert will assist you
                                </span>
                            </p>
                        </div>

                        <p className="text-center font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal text-[#009689] mt-4 px-4">
                            By clicking, you agree to our{' '}
                            <a className="text-[#3D5FD1] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal underline" href="#">
                                Privacy Policy
                            </a>
                            ,{' '}
                            <a className="text-[#3D5FD1] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal underline" href="#">
                                Terms of Use
                            </a>{' '}
                            & +Disclaimers{' '}
                        </p>

                        <div className="mt-8 px-4">
                            <StatsSatisfaction />
                        </div>
                    </>
                )}

                {/* ===== Step 1 ===== */}
                {step === 1 && (
                    <CoverageGoals
                        onNext={(data) => {
                            if (data) {
                                setCoverageGoalsData({
                                    insuranceType: data.insuranceType || '',
                                    amount: data.amount || '',
                                    payFreq: data.payFreq || '',
                                    termLength: data.termLength || '',
                                    purpose: data.purpose || ''
                                });
                            }
                            setStep(2);
                        }}
                    />
                )}

                {/* ===== Step 2 ===== */}
                {step === 2 && (
                    <HealthLifestyle
                        onBack={() => setStep(1)}
                        onNext={(healthData) => {
                            if (healthData) {
                                setHeightData(healthData.height);
                                setWeightData(healthData.weight);
                                setTobaccoData(healthData.tobaccoUse);
                                setHealthStatus(healthData.healthConditions);
                                setLifestyleStatus(healthData.lifestyle);
                            }
                            setStep(3);
                        }}
                    />
                )}

                {/* ===== Step 3 ===== */}
                {step === 3 && (
                    <ContactDeliveryStep
                        defaultEmail={contactEmail}
                        defaultPhone={contactPhone}
                        defaultMethod={contactMethod}
                        onBack={() => setStep(2)}
                        onSubmit={(data) => {
                            setContactEmail(data.email);
                            setContactPhone(data.phone || '');
                            setContactMethod(data.method);
                            setStep(4);
                        }}
                    />
                )}

                {/* ===== Step 4 ===== */}
                {step === 4 && (
                    <LifeReviewSubmit
                        summary={{
                            applicantType: selectedApplicants.join(', '),
                            applicants: `${form.firstName} ${form.lastName}`,
                            dateOfBirth: form.dob,
                            gender: gender,
                            goals: coverageGoalsData.purpose || coverageGoalsData.insuranceType || 'Not specified',
                            coverageAmount: coverageGoalsData.amount || "$100,000",
                            coverageTerm: coverageGoalsData.termLength || "20 Years",
                            productType: coverageGoalsData.insuranceType || "Term Life",
                            health: healthStatus,
                            lifestyle: lifestyleStatus,
                            height: heightData,
                            weight: weightData,
                            tobaccoUse: tobaccoData,
                            phone: contactPhone,
                            email: contactEmail,
                            state: form.state,
                            address: "123 Main St, New York, NY",
                            contactMethod: contactMethod
                        }}
                        onEditCoverage={() => setStep(0)}
                        onEditGoals={() => setStep(1)}
                        onEditHealth={() => setStep(2)}
                        onEditContact={() => setStep(3)}
                        onBack={() => setStep(3)}
                        onSubmit={() => navigate("/insurance/life-quote-submitted")}
                    />
                )}

            </div>
        </>
    );
};

export default LifeInsuranceForm;
