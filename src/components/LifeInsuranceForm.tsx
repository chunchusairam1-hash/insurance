import React, { useState } from 'react';
import {
    User,
    Layers,
    HeartPulse,
    Mail,
    DollarSign,
    ArrowRight,
    Check,
    Lock,
    Clock,
    ShieldCheck,
    TrendingUp,
    BarChart3,
} from 'lucide-react';
import HealthLifestyle from './HealthLifestyle';
import HeaderBar from './HeadersBar';
import ContactDeliveryStep from './ContactDeliveryStep';

const steps = [
    { label: 'Who Needs Coverage', Icon: User },
    { label: 'Coverage Goals', Icon: Layers },
    { label: 'Health & Lifestyle', Icon: HeartPulse },
    { label: 'Contact Info', Icon: Mail },
    { label: 'Review & Submit', Icon: DollarSign },
];

const applicantTypes = ['Self', 'Spouse', 'Son', 'Daughter', 'Mother', 'Father', 'Other'];

const insuranceOptions = [
    { title: 'Term Insurance', description: 'Pure life insurance for a specific time period', Icon: Clock },
    { title: 'Whole Life Insurance', description: 'Permanent coverage with guaranteed cash value growth', Icon: ShieldCheck },
    { title: 'Universal Life', description: 'Adjustable premiums and death benefits with cash value', Icon: Layers },
    { title: 'Indexed Universal', description: 'Growth linked to market index with downside protection', Icon: TrendingUp },
    { title: 'Variable Universal', description: 'Direct investment control with highest growth potential', Icon: BarChart3 },
];

/** Geometry: circle size + 1px rail gap */
const CIRCLE = 36;
const RADIUS = CIRCLE / 2;
const GAP_PX = 1;
const EDGE = RADIUS + GAP_PX;

/* ==== ADDED: customer satisfaction card (memoized, no props/state) ==== */
const STATS = [
    { value: '$2.3B+', label: 'Claims Paid Annually', color: 'text-[#3D5FD1]' },
    { value: '3.2M+', label: 'Policies in Force', color: 'text-[#18A957]' },
    { value: '39', label: 'Years of Service', color: 'text-[#7A3CFF]' },
];

const Stars: React.FC = React.memo(() => (
    <div className="flex gap-[3px]" aria-hidden>
        {Array.from({ length: 5 }).map((_, i) => (
            <svg key={i} className="w-5 h-5" viewBox="0 0 20 20" fill="#FFC107">
                <path d="M10 1.8l2.47 5.01 5.53.8-4 3.9.94 5.5L10 14.98l-4.94 2.53.94-5.5-4-3.9 5.53-.8L10 1.8z" />
            </svg>
        ))}
    </div>
));

const StatsSatisfaction: React.FC = React.memo(() => (
    <section
        className=" ring-1 ring-black/5 max-w-[960px] mx-auto 
               w-full sm:w-[840px] px-4 sm:px-6 md:px-8 py-6
                    flex  p-[28px] items-start gap-[var(--item-spacing-28,_28px)] rounded-[14px] bg-[var(--color-white-solid,_#FFF)]"
        aria-label="Customer Satisfaction"
    >
        <div className="grid grid-cols-1 md:grid-cols-5 items-center gap-6 md:gap-4 w-full">
            <div className="md:col-span-2 text-center md:text-left">
                <h3 className="self-stretch font-[Segoe_UI_Symbol] text-[21px] leading-[28px] font-normal text-[#101828]">
                    Customer Satisfaction
                </h3>
                <p className="mt-1 self-stretch font-[Segoe_UI_Symbol] text-[14px] leading-[21px] font-normal text-[#4A5565]">
                    What our customers say about us
                </p>
            </div>

            <div className="md:col-span-1 flex flex-col w-full md:w-[133px] justify-center items-center md:items-start">
                <Stars />
                <div className="mt-1 text-[#101828] text-center font-[Segoe_UI_Symbol] text-[26.3px] leading-[31.5px] font-normal">
                    4.8/5
                </div>
                <div className="text-[#4A5565] text-center font-[Segoe_UI_Symbol] text-[14px] leading-[21px] font-normal">
                    Average Rating
                </div>
            </div>

            <div className="md:col-span-2 flex flex-col sm:flex-row items-center justify-evenly gap-4 w-full">
                {STATS.map((s) => (
                    <div key={s.label} className="text-center">
                        <div className={`text-center font-[Segoe_UI_Symbol] text-[21px] leading-[28px] font-normal self-stretch ${s.color}`}>
                            {s.value}
                        </div>
                        <div className="text-[#4A5565] text-center whitespace-nowrap font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal self-stretch">
                            {s.label}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    </section>
));
/* ==== /ADDED ==== */

/* =========================
   VALIDATION HELPERS (ADDED)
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
    const [step, setStep] = useState(0);
    const [selectedApplicants, setSelectedApplicants] = useState<string[]>([]);
    const [selectedInsurance, setSelectedInsurance] = useState<string | null>(null);
    const [gender, setGender] = useState('');
    const [form, setForm] = useState({ firstName: '', lastName: '', dob: '', state: '' });

    // ==== Contact (Step 3) local state ====
    // eslint-disable-next-line no-empty-pattern
    const [] = useState('');
    // eslint-disable-next-line no-empty-pattern
    const [] = useState('');
    // eslint-disable-next-line no-empty-pattern
    const [] = useState<'email' | 'phone' | 'both'>('email');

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
        } else if (!onlyLetters(form.firstName)) {
            errs.firstName = 'Use letters, spaces, apostrophes, or hyphens only.';
        }
        if (!form.lastName.trim()) {
            errs.lastName = 'Last name is required.';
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
                if (age < 0 || age > 85) errs.dob = 'Age must be between 0 and 85.';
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
                <div className="w-full py-6">
                    <div className="max-w-[1200px] mx-auto px-4 sm:px-6  ">

                        {/* ===== Mobile & Tablet: VERTICAL (no rail, tight alignment) ===== */}
                        <div className="block lg:hidden ">
                            <ol className="space-y-3">
                                {steps.map((s, i) => {
                                    const isActive = i === step;
                                    const isCompleted = i < step;

                                    return (
                                        <li
                                            key={s.label}
                                            className="grid grid-cols-[36px_1fr] items-center gap-3"
                                        >
                                            {/* Dot (no line behind; fixed size; proper bg) */}
                                            <div
                                                className={[
                                                    "w-9 h-9 rounded-full flex items-center justify-center",
                                                    isCompleted
                                                        ? "bg-blue-500 text-white"
                                                        : isActive
                                                            ? "bg-blue-100 text-blue-600"
                                                            : "bg-gray-100 text-teal-600",
                                                ].join(" ")}
                                                aria-current={isActive ? "step" : undefined}
                                            >
                                                {isCompleted ? (
                                                    <Check size={18} strokeWidth={2} />
                                                ) : (
                                                    <s.Icon size={18} strokeWidth={2} />
                                                )}
                                            </div>

                                            {/* Label */}
                                            <div
                                                className={[
                                                    "text-[13px] leading-5 break-words",
                                                    isActive
                                                        ? "text-blue-600 font-medium"
                                                        : isCompleted
                                                            ? "text-gray-600"
                                                            : "text-gray-700",
                                                ].join(" ")}
                                            >
                                                {s.label}
                                            </div>
                                        </li>
                                    );
                                })}
                            </ol>
                        </div>

                        {/* ===== Desktop: HORIZONTAL (unchanged) ===== */}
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
                                                {isCompleted ? <Check size={18} strokeWidth={2} /> : <s.Icon size={18} strokeWidth={2} />}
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
                        {/* ===== /Desktop ===== */}
                    </div>
                </div>



                {/* ===== Step 0 ===== */}
                {step === 0 && (
                    <>
                        <div className="text-center mt-4 px-4">
                            <div className="font-[Segoe_UI_Symbol] text-[26px] sm:text-[31.5px] leading-[32px] sm:leading-[35px] font-normal text-[#101828] text-center">
                                Who needs <span className="text-[#3D5FD1]">Life Insurance</span> coverage?
                            </div>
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
                                    <label htmlFor="firstName" className="self-stretch font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal text-[#364153] mb-1">
                                        First Name <span className="text-[#99A1AF]">(Only alphabet)</span>
                                    </label>

                                    <input
                                        id="firstName"
                                        name="firstName"
                                        value={form.firstName}
                                        onChange={(e) => setForm((prev) => ({ ...prev, firstName: e.target.value }))}
                                        onBlur={() => {
                                            setStep0Errors((prev) => ({
                                                ...prev,
                                                firstName: !form.firstName.trim()
                                                    ? 'First name is required.'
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
                                    <label htmlFor="lastName" className="self-stretch font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal text-[#364153] mb-1">
                                        Last Name <span className="text-[#99A1AF]">(Only alphabet)</span>
                                    </label>
                                    <input
                                        id="lastName"
                                        name="lastName"
                                        value={form.lastName}
                                        onChange={(e) => setForm((prev) => ({ ...prev, lastName: e.target.value }))}
                                        onBlur={() => {
                                            setStep0Errors((prev) => ({
                                                ...prev,
                                                lastName: !form.lastName.trim()
                                                    ? 'Last name is required.'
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
                                    <label htmlFor="dob" className="self-stretch font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal text-[#364153] mb-1">
                                        Date of Birth <span className="text-[#99A1AF]">(Must be age 0–85)</span>
                                    </label>

                                    <input
                                        id="dob"
                                        name="dob"
                                        value={form.dob}
                                        onChange={(e) => setForm((prev) => ({ ...prev, dob: e.target.value }))}
                                        onBlur={() => {
                                            let msg: string | undefined = undefined;
                                            if (!form.dob.trim()) msg = 'Date of Birth is required.';
                                            else {
                                                const d = parseDDMMYYYY(form.dob);
                                                if (!d) msg = 'Use format DD/MM/YYYY with a real date.';
                                                else {
                                                    const a = ageFrom(d);
                                                    if (a < 0 || a > 85) msg = 'Age must be between 0 and 85.';
                                                }
                                            }
                                            setStep0Errors((prev) => ({ ...prev, dob: msg }));
                                        }}
                                        type="text"
                                        placeholder="DD/MM/YYYY"
                                        maxLength={10}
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
                                                    aria-label={`Select ${g}`}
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
                                <label htmlFor="state" className="block self-stretch font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal text-[#364153] mb-1">
                                    State of Residence{' '}
                                    <span className="text-[#99A1AF] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal">
                                        (US State required)
                                    </span>
                                </label>

                                <select
                                    id="state"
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


                            <div className=" flex justify-center items-start self-stretch gap-1">
                                <Lock className="w-4 h-4 text-[#009689] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal" />
                                <span className="text-[#009689] text-center font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal">
                                    Only certified expert will assist you
                                </span>
                            </div>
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
                    <>
                        <div className="text-center mb-6 px-4">
                            <h2 className="text-[#101828] text-center font-[Segoe_UI_Symbol] text-[26px] sm:text-[31.5px] leading-[32px] sm:leading-[35px] font-normal self-stretch">
                                Coverage goals
                            </h2>
                            <p className="text-[#4A5565] text-center font-[Segoe_UI_Symbol] text-[13.891px] leading-[21px] font-normal mt-1">
                                Help us understand your coverage needs and financial protection goals.
                            </p>
                        </div>

                        <div className="max-w-2xl mx-auto mt-4 px-4 sm:px-6 py-6 space-y-6 flex flex-col items-center gap-[11px] self-stretch rounded-[12.75px] bg-white shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)] pt-[27px] pr-[28px] pb-[28px]">
                            <span className="text-[#364153] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal self-stretch mb-1 sm:ml-[28px] text-center sm:text-left">
                                Choose Insurance Types
                            </span>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                                {insuranceOptions.map((option) => {
                                    const isSelected = selectedInsurance === option.title;
                                    return (
                                        <button
                                            key={option.title}
                                            onClick={() => {
                                                setSelectedInsurance(option.title);
                                                setStep(2);
                                            }}
                                            className={`flex px-[10px] py-[15px] flex-col justify-center items-center gap-[10px] flex-[1_0_0] rounded-[18px] border border-[#E5E7EB] text-center transition duration-150 
                                               ${isSelected
                                                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                                                    : 'border-gray-300 text-gray-700 hover:border-blue-400'
                                                }`}
                                        >
                                            <option.Icon className="w-[30px] h-[30px] mb-2 text-blue-400" />
                                            <h4
                                                className={`text-center font-[Segoe_UI_Symbol] text-[14px] leading-[21px] font-normal self-stretch hover:text-blue-400 ${isSelected ? 'text-blue-600' : 'text-[#4A5565]'
                                                    }`}
                                            >
                                                {option.title}
                                            </h4>

                                            <p className="text-[#717182] text-center font-[Segoe_UI_Symbol] text-[10.336px] leading-[14px] font-normal">
                                                {option.description}
                                            </p>
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="text-[#3D5FD1] text-center font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal">
                                <button className="text-sm text-blue-600 hover:underline flex items-center gap-1" onClick={() => setStep(0)}>
                                    <svg xmlns="http://www.w3.org/2000/svg" className="w-[19px] h-[18px] aspect-[19/18]" viewBox="0 0 20 18" fill="none">
                                        <path d="M8.97747 8.99998L12.6191 5.54998L12.0586 5.01898L7.85647 8.99998L12.0586 12.981L12.6191 12.45L8.97747 8.99998Z" fill="#3D5FD1" />
                                    </svg>
                                    Back
                                </button>
                            </div>
                        </div>
                    </>
                )}

                {/* ===== Step 2 ===== */}
                {step === 2 && <HealthLifestyle onBack={() => setStep(1)} onNext={() => setStep(3)} />}

                {/* ===== Step 3 ===== */}
                {step === 3 && (
                    <ContactDeliveryStep
                        onBack={() => setStep(2)}
                        onSubmit={() => {
                            // handle the data
                            setStep(4); // go to next step
                        }}
                    />
                )}



                {/* ===== Step 4 (placeholder) =====
                {step === 4 && (
                    <InsuranceQuotesPage  />
                )} */}
            </div>
        </>
    );
};

export default LifeInsuranceForm;
