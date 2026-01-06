import React, { memo, useState } from "react";
import { ArrowRight, Pencil } from "lucide-react";

/* =====================================
   Types
   ===================================== */
type CarData = {
    make?: string;
    model?: string;
    trim?: string;
    fuelType?: string;
    year?: string;
    licensePlate?: string;
    state?: string;
};

type Props = {
    onBack?: () => void;
    onContinue?: (data: FormState) => void;
    carData?: CarData;
    onEditVehicle?: () => void;
};

type FormState = {
    firstName: string;
    lastName: string;
    dob: string;
    zip: string;
    phone: string;
    email: string;
};

type FormErrors = {
    firstName?: string;
    lastName?: string;
    dob?: string;
    zip?: string;
    phone?: string;
    email?: string;
};

/* =====================================
   Small building blocks (memoized)
   ===================================== */



const Field = memo(
    ({
        placeholder,
        value,
        onChange,
        type = "text",
        label,
        error,
        onBlur,
    }: {
        placeholder?: string;
        value: string;
        onChange: (v: string) => void;
        type?: string;
        label?: string;
        error?: string;
        onBlur?: () => void;
    }) => (
        <label className="block">
            {label && <div className="mb-1 text-[#364153] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal self-stretch">{label}</div>}
            <input
                type={type}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onBlur={onBlur}
                placeholder={placeholder}
                className={`w-full h-[33px] px-[11.5px] py-[8px] self-stretch rounded-[6.75px] border bg-white font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#101828] placeholder:text-[#99A1AF] focus:ring-2 ${
                    error 
                        ? 'border-red-500 focus:border-red-500 focus:ring-red-200' 
                        : 'border-[#E5E7EB] focus:border-indigo-500 focus:ring-indigo-200'
                }`}
            />
            {error && <div className="mt-1 text-red-500 font-[Segoe_UI_Symbol] text-[11px] leading-[15px]">{error}</div>}
        </label>
    )
);



const CarFoundCard = memo(({ carData, onEdit }: { carData?: CarData; onEdit?: () => void }) => {
    const carName = carData?.make && carData?.model ? `${carData.make} ${carData.model}` : 'Toyota Camry';
    const carDetails = [
        carData?.trim,
        carData?.fuelType,
        carData?.year,
        carData?.licensePlate,
        carData?.state
    ].filter(Boolean).join(' · ') || 'XSE · Petrol · 2022 · 6TRJ244 · California';

    return (
        <div className="shadow-[0_8px_10px_-6px_rgba(0,0,0,0.10)] flex w-full sm:w-[360px] p-4 sm:p-5 flex-col items-start rounded-[12.75px] border border-[#E5E7EB] bg-white">
            <div className="flex items-start justify-between gap-4 w-full">
                <div className="flex p-[5px] items-center gap-[10px] rounded-[50px]">
                    <div>
                        <div className="flex items-center gap-2">
                            <svg
                                viewBox="0 0 18 17"
                                aria-hidden="true"
                                className="w-[16.159px] h-[15.31px] shrink-0 text-[#009689]"
                                fill="none"
                            >
                                {/* Badge outline */}
                                <path
                                    d="M2.57725 4.77C2.5915 5.4522 2.19915 6.3765 1.689 6.8589C1.21591 7.30776 0.950195 7.91614 0.950195 8.55045C0.950195 9.18476 1.21591 9.79314 1.689 10.242C2.1925 10.7181 2.563 11.5425 2.57725 12.2148C2.59055 12.8106 2.8366 13.4028 3.31635 13.8573C3.75897 14.2775 4.35108 14.5262 4.97695 14.5548C5.7284 14.5908 6.7126 15.0039 7.2446 15.5088C7.7184 15.957 8.36058 16.2087 9.03013 16.2087C9.69968 16.2087 10.3419 15.957 10.8157 15.5088C11.3477 15.0039 12.3319 14.5908 13.0833 14.5548C13.7092 14.5262 14.3013 14.2775 14.7439 13.8573C15.2051 13.421 15.4697 12.8322 15.4821 12.2148C15.4973 11.5425 15.8678 10.7181 16.3703 10.242C16.8434 9.79314 17.1091 9.18476 17.1091 8.55045C17.1091 7.91614 16.8434 7.30776 16.3703 6.8589C15.8611 6.3765 15.4678 5.4522 15.483 4.7709C15.4903 4.44865 15.4285 4.12835 15.3015 3.82934C15.1745 3.53033 14.9848 3.25882 14.7439 3.0312C14.4944 2.79418 14.195 2.60957 13.8652 2.4894C13.5353 2.36923 13.1825 2.31618 12.8297 2.3337C12.1514 2.3661 11.2954 2.0547 10.8157 1.5993C10.3418 1.15083 9.69944 0.898926 9.02965 0.898926C8.35987 0.898926 7.71749 1.15083 7.24365 1.5993C6.76485 2.0547 5.90795 2.3661 5.22965 2.3337C4.87693 2.3163 4.5243 2.36942 4.19467 2.48959C3.86503 2.60976 3.56578 2.79429 3.31635 3.0312C3.07558 3.25871 2.88596 3.53008 2.75893 3.82893C2.6319 4.12777 2.5701 4.4479 2.57725 4.77Z"
                                    stroke="currentColor"
                                    strokeWidth="1.2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                                {/* Check mark */}
                                <path
                                    d="M5.2 8.7L8.0 10.6L11.5 5.9"
                                    stroke="currentColor"
                                    strokeWidth="1.6"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                            <p className="text-[#009689] font-[Segoe_UI_Symbol] text-[12.3px] font-normal leading-[17.5px]">We have found your car</p>
                        </div>
                        <h3 className="text-[#101828] text-left font-[Segoe_UI_Symbol] text-[17.227px] font-normal leading-[24.5px] ml-[20px]">{carName}</h3>
                        <p className="text-[#717182] font-[Segoe_UI_Symbol] text-[12.3px] font-normal leading-[17.5px] mt-1 ml-[20px]">{carDetails}</p>
                    </div>
                </div>
                <button onClick={onEdit} className="p-1 text-[#3D5FD1] hover:text-[#2b49a8] flex-shrink-0">
                    <Pencil className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
});

/* =====================================
   Page Component
   ===================================== */

const AboutYouFormPage: React.FC<Props> = ({ onBack, onContinue, carData, onEditVehicle }) => {
    const [form, setForm] = useState<FormState>({
        firstName: "",
        lastName: "",
        dob: "",
        zip: "",
        phone: "",
        email: "",
    });
    const [errors, setErrors] = useState<FormErrors>({ /* Empty block */ });
    const [touched, setTouched] = useState<Record<keyof FormState, boolean>>({ /* Empty block */ } as Record<keyof FormState, boolean>);

    const formatPhone = (value: string): string => {
        // Remove all non-digits
        const digits = value.replace(/\D/g, '');
        
        // Return empty if no digits
        if (digits.length === 0) return '';
        
        // Format as (XXX) XXX-XXXX without +1 prefix
        if (digits.length <= 3) {
            return `(${digits}`;
        }
        if (digits.length <= 6) {
            return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
        }
        if (digits.length <= 10) {
            return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
        }
        // Limit to 10 digits
        return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
    };

    const formatDOB = (value: string): string => {
        const digits = value.replace(/\D/g, '');
        if (digits.length <= 2) return digits;
        if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
        return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4, 8)}`;
    };

    const validateField = (field: keyof FormState, value: string): string | undefined => {
        switch (field) {
            case 'firstName':
            case 'lastName': {
                if (!value.trim()) return `${field === 'firstName' ? 'First' : 'Last'} name is required`;
                if (value.trim().length < 2) return 'Must be at least 2 characters';
                if (value.trim().length > 50) return 'Must be less than 50 characters';
                if (!/^[a-zA-Z\s'-]+$/.test(value.trim())) return 'Only letters, spaces, hyphens and apostrophes allowed';
                break;
            }
            case 'dob': {
                if (!value.trim()) return 'Date of birth is required';
                if (!/^\d{2}\/\d{2}\/\d{4}$/.test(value)) return 'Format: MM/DD/YYYY';
                const [month, day, year] = value.split('/').map(Number);
                if (month < 1 || month > 12) return 'Invalid month';
                if (day < 1 || day > 31) return 'Invalid day';
                if (year < 1900 || year > new Date().getFullYear()) return 'Invalid year';
                const date = new Date(year, month - 1, day);
                if (date.getMonth() !== month - 1 || date.getDate() !== day) return 'Invalid date';
                const today = new Date();
                const age = today.getFullYear() - year - (today.getMonth() < month - 1 || (today.getMonth() === month - 1 && today.getDate() < day) ? 1 : 0);
                if (age < 16) return 'Must be at least 16 years old';
                if (age > 100) return 'Must be less than 100 years old';
                break;
            }
            case 'zip': {
                if (!value.trim()) return 'ZIP code is required';
                if (!/^\d{5}$/.test(value)) return 'Must be exactly 5 digits';
                break;
            }
            case 'phone': {
                if (!value.trim()) return 'Phone number is required';
                const digits = value.replace(/\D/g, '');
                if (digits.length < 10) return 'Must be 10 digits';
                if (digits.length > 10) return 'Too many digits';
                break;
            }
            case 'email': {
                if (!value.trim()) return 'Email is required';
                if (value.length > 254) return 'Email too long';
                const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
                if (!emailRegex.test(value.trim())) return 'Invalid email format';
                break;
            }
        }
        return undefined;
    };

    const set = (k: keyof FormState) => (v: string) => {
        let formattedValue = v;
        
        // Apply formatting and restrictions
        switch (k) {
            case 'firstName':
            case 'lastName':
                formattedValue = v.replace(/[^a-zA-Z\s'-]/g, '').slice(0, 50);
                break;
            case 'dob':
                formattedValue = formatDOB(v);
                break;
            case 'zip':
                formattedValue = v.replace(/\D/g, '').slice(0, 5);
                break;
            case 'phone': {
                // Only allow digits and limit to 10
                const digits = v.replace(/\D/g, '').slice(0, 10);
                formattedValue = formatPhone(digits);
                break;
            }
            case 'email':
                formattedValue = v.toLowerCase().trim().slice(0, 254);
                break;
        }
        
        setForm((s) => ({ ...s, [k]: formattedValue }));
        if (touched[k]) {
            const error = validateField(k, v);
            setErrors(prev => ({ ...prev, [k]: error }));
        }
    };

    const handleBlur = (field: keyof FormState) => () => {
        setTouched(prev => ({ ...prev, [field]: true }));
        const error = validateField(field, form[field]);
        setErrors(prev => ({ ...prev, [field]: error }));
    };

    const handleContinue = () => {
        const newErrors: FormErrors = { /* Empty block */ };
        let hasErrors = false;

        (Object.keys(form) as Array<keyof FormState>).forEach(field => {
            const error = validateField(field, form[field]);
            if (error) {
                newErrors[field] = error;
                hasErrors = true;
            }
        });

        setErrors(newErrors);
        setTouched(Object.keys(form).reduce((acc, key) => ({ ...acc, [key]: true }), { /* Empty block */ } as Record<keyof FormState, boolean>));

        if (!hasErrors) {
            onContinue?.(form);
        }
    };

    return (
        <div className="max-w-[1316px] mx-auto px-4 sm:px-6">
            <div className="pt-6 sm:pt-2" />
            <h1 className="mt-1 text-center text-[#101828] font-['Segoe_UI_Symbol'] text-[24px] sm:text-[28px] lg:text-[31.5px] leading-[28px] sm:leading-[32px] lg:leading-[35px] font-normal">
                Tell us about yourself
            </h1>

            <div className="mt-6 md:mt-8 flex flex-col lg:flex-row gap-6 lg:gap-8">
                {/* Left Rail */}
                <div className="lg:w-[300px] xl:w-[350px] flex-shrink-0">
                    <CarFoundCard carData={carData} onEdit={onEditVehicle} />
                </div>

                {/* Main Content */}
                <div className="flex-1 max-w-[600px] lg:max-w-none">
                    <form
                        className="w-full max-w-[588px] rounded-[12.75px] border border-[#E5E7EB] bg-white shadow-[0_8px_10px_-6px_rgba(0,0,0,0.10)] p-4 sm:p-[28px]"
                    >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-[13px]">
                            <Field 
                                label="First Name (Only alphabet)" 
                                value={form.firstName} 
                                onChange={set("firstName")} 
                                error={errors.firstName}
                                onBlur={handleBlur('firstName')}
                            />
                            <Field 
                                label="Last Name (Only alphabet)" 
                                value={form.lastName} 
                                onChange={set("lastName")} 
                                error={errors.lastName}
                                onBlur={handleBlur('lastName')}
                            />
                            <Field 
                                label="Date of Birth" 
                                placeholder="MM/DD/YYYY" 
                                value={form.dob} 
                                onChange={set("dob")} 
                                error={errors.dob}
                                onBlur={handleBlur('dob')}
                            />
                            <Field 
                                label="ZIP Code" 
                                value={form.zip} 
                                onChange={set("zip")} 
                                error={errors.zip}
                                onBlur={handleBlur('zip')}
                            />
                            <div>
                                <div className="mb-1 text-[#364153] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal self-stretch">Phone Number</div>
                                <div className="flex h-[33px] overflow-hidden rounded-[6.75px] border border-[#E5E7EB] bg-white">
                                    <span className="flex w-[32px] items-center justify-center border-r border-gray-200 bg-[#F9FAFB] font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#99A1AF]">
                                        +1
                                    </span>
                                    <input
                                        type="tel"
                                        className="h-full flex-1 border-0 bg-transparent px-3 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] outline-none"
                                        placeholder="(XXX) XXX-XXXX"
                                        value={form.phone}
                                        onChange={(e) => set("phone")(e.target.value)}
                                        onBlur={handleBlur('phone')}
                                    />
                                </div>
                                {errors.phone && <div className="mt-1 text-red-500 font-[Segoe_UI_Symbol] text-[11px] leading-[15px]">{errors.phone}</div>}
                            </div>
                            <Field 
                                label="Email Address" 
                                value={form.email} 
                                onChange={set("email")} 
                                error={errors.email}
                                onBlur={handleBlur('email')}
                            />
                        </div>

                        <div className="mt-[13px]">
                            <button
                                type="button"
                                onClick={handleContinue}
                                className="flex h-[41px] w-full px-4 sm:px-[194px] py-[10px] justify-center items-center gap-1 self-stretch rounded-[6.75px] bg-[#3D5FD1] text-white font-[Segoe_UI_Symbol] text-[14px] leading-[21px] transition hover:bg-[#3453bf] active:bg-[#2d49ab]"
                            >
                                Continue<ArrowRight className="w-[16px] h-[16px] mt-0.7" strokeWidth={3.5} />
                            </button>
                            <div className="text-center">
                                <button
                                    type="button"
                                    onClick={onBack}
                                    className="mt-2 inline-flex items-center gap-1.5 text-[12.3px] leading-[17.5px] font-normal font-[Segoe_UI_Symbol] text-[#667085] hover:text-[#3D5FD1]"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 18" className="w-[19px] h-[18px] aspect-[19/18] fill-[#3D5FD1]" aria-hidden="true">
                                        <path d="M8.97747 8.99955L12.6191 5.54955L12.0586 5.01855L7.85647 8.99955L12.0586 12.9806L12.6191 12.4496L8.97747 8.99955Z" />
                                    </svg>
                                    Back
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AboutYouFormPage;
