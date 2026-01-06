import React, { memo, useCallback, useMemo, useReducer } from "react";
import { ArrowRight } from "lucide-react";

/* =========================
   Types
   ========================= */
export type PropertyPayload = {
  propertyType: "Single Family" | "Multi-Family" | "Condo";
  yearBuilt: string;
  homeValue: string;
  squareFootage: string;
  currentProvider: string;
  address: { street: string; city: string; state: string; zip: string };
  securityFeatures: string[];
};

type Props = {
  onBack?: () => void;
  onContinue?: (formData: State) => void;
  onEdit?: () => void;
  propertySummary?: PropertyPayload;
};

type State = {
  firstName: string;
  lastName: string;
  dob: string;
  ssn: string;
  phone: string;
  email: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  gender: string;
  employment: string;
  occupation: string;
  income: string;
};

type Errors = Partial<Record<keyof State, string>>;

type Action =
  | { type: "SET_FIELD"; name: keyof State; value: string }
  | { type: "SET_ERRORS"; errors: Errors };

/* =========================
   Constants
   ========================= */
const initialState: State = {
  firstName: "",
  lastName: "",
  dob: "",
  ssn: "",
  phone: "",
  email: "",
  street: "",
  city: "",
  state: "",
  zip: "",
  gender: "",
  employment: "",
  occupation: "",
  income: "",
};

const formatPhone = (value: string): string => {
  const digits = value.replace(/\D/g, "");
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
};

const formatSSN = (value: string): string => {
  const digits = value.replace(/\D/g, "");
  if (digits.length <= 3) return digits;
  if (digits.length <= 5) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 5)}-${digits.slice(5, 9)}`;
};

const formatDate = (value: string): string => {
  const digits = value.replace(/\D/g, "");
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4, 8)}`;
};

const formatIncome = (value: string): string => {
  const digits = value.replace(/[^\d]/g, "");
  if (!digits) return "";
  return `$${parseInt(digits).toLocaleString('en-US')}`;
};

const validateForm = (state: State): Errors => {
  const errors: Errors = { /* Empty block */ };

  // Name validations
  if (!state.firstName.trim()) {
    errors.firstName = "First name is required";
  } else if (state.firstName.length < 2) {
    errors.firstName = "First name must be at least 2 characters";
  } else if (state.firstName.length > 50) {
    errors.firstName = "First name cannot exceed 50 characters";
  } else if (!/^[A-Za-z\s'-]+$/.test(state.firstName)) {
    errors.firstName = "Only letters, spaces, hyphens and apostrophes allowed";
  }

  if (!state.lastName.trim()) {
    errors.lastName = "Last name is required";
  } else if (state.lastName.length < 2) {
    errors.lastName = "Last name must be at least 2 characters";
  } else if (state.lastName.length > 50) {
    errors.lastName = "Last name cannot exceed 50 characters";
  } else if (!/^[A-Za-z\s'-]+$/.test(state.lastName)) {
    errors.lastName = "Only letters, spaces, hyphens and apostrophes allowed";
  }

  // Date of birth validation
  if (!state.dob.trim()) {
    errors.dob = "Date of birth is required";
  } else if (!/^\d{2}\/\d{2}\/\d{4}$/.test(state.dob)) {
    errors.dob = "Use MM/DD/YYYY format";
  } else {
    const [month, day, year] = state.dob.split('/').map(Number);
    const date = new Date(year, month - 1, day);
    const today = new Date();
    const age = today.getFullYear() - year;

    if (date.getMonth() !== month - 1 || date.getDate() !== day || date.getFullYear() !== year) {
      errors.dob = "Enter a valid date";
    } else if (age < 18) {
      errors.dob = "Must be at least 18 years old";
    } else if (age > 120) {
      errors.dob = "Please enter a valid birth year";
    }
  }

  // SSN validation
  if (!state.ssn.trim()) {
    errors.ssn = "SSN is required";
  } else if (!/^\d{3}-\d{2}-\d{4}$/.test(state.ssn)) {
    errors.ssn = "Use XXX-XX-XXXX format";
  } else {
    const ssnDigits = state.ssn.replace(/\D/g, "");
    if (ssnDigits === "000000000" || ssnDigits.startsWith("000") || ssnDigits.substring(3, 5) === "00" || ssnDigits.substring(5) === "0000") {
      errors.ssn = "Enter a valid SSN";
    }
  }

  // Phone validation
  if (!state.phone.trim()) {
    errors.phone = "Phone number is required";
  } else {
    const phoneDigits = state.phone.replace(/\D/g, "");
    if (phoneDigits.length !== 10) {
      errors.phone = "Enter valid 10-digit phone number";
    } else if (phoneDigits[0] === '0' || phoneDigits[0] === '1') {
      errors.phone = "Phone number cannot start with 0 or 1";
    }
  }

  // Email validation
  if (!state.email.trim()) {
    errors.email = "Email is required";
  } else if (state.email.length > 100) {
    errors.email = "Email cannot exceed 100 characters";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.email)) {
    errors.email = "Enter valid email address";
  }

  // Address validations
  if (!state.street.trim()) {
    errors.street = "Street address is required";
  } else if (state.street.length < 5) {
    errors.street = "Street address must be at least 5 characters";
  } else if (state.street.length > 100) {
    errors.street = "Street address cannot exceed 100 characters";
  }

  if (!state.city.trim()) {
    errors.city = "City is required";
  } else if (state.city.length < 2) {
    errors.city = "City must be at least 2 characters";
  } else if (state.city.length > 50) {
    errors.city = "City cannot exceed 50 characters";
  } else if (!/^[A-Za-z\s'-]+$/.test(state.city)) {
    errors.city = "Only letters, spaces, hyphens and apostrophes allowed";
  }

  if (!state.state) {
    errors.state = "State is required";
  }

  if (!state.zip.trim()) {
    errors.zip = "ZIP code is required";
  } else if (!/^\d{5}$/.test(state.zip)) {
    errors.zip = "Enter valid 5-digit ZIP code";
  }

  // Personal info validations
  if (!state.gender) {
    errors.gender = "Gender is required";
  }

  if (!state.employment) {
    errors.employment = "Employment status is required";
  }

  if (!state.occupation.trim()) {
    errors.occupation = "Occupation is required";
  } else if (state.occupation.length < 2) {
    errors.occupation = "Occupation must be at least 2 characters";
  } else if (state.occupation.length > 50) {
    errors.occupation = "Occupation cannot exceed 50 characters";
  }

  // Income validation
  if (!state.income.trim()) {
    errors.income = "Annual income is required";
  } else {
    const incomeValue = parseInt(state.income.replace(/[^\d]/g, ""));
    if (isNaN(incomeValue) || incomeValue < 1000) {
      errors.income = "Income must be at least $1,000";
    } else if (incomeValue > 10000000) {
      errors.income = "Income cannot exceed $10,000,000";
    }
  }

  return errors;
};

const baseInputClasses = [
  "w-full h-[33px] px-[11.5px] py-[8px] self-stretch",
  "rounded-[6.75px] border border-[#E5E7EB] bg-white",
  "font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px]",
  "text-[#101828] placeholder:text-[#99A1AF]",
  "focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200",
].join(" ");

const labelClasses = "mb-1 text-[#364153] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal self-stretch";

/* =========================
   Reducer
   ========================= */
function reducer(state: State & { errors: Errors }, action: Action): State & { errors: Errors } {
  if (action.type === "SET_FIELD") {
    if (state[action.name] === action.value) return state;
    return { ...state, [action.name]: action.value, errors: { ...state.errors, [action.name]: undefined } };
  }
  if (action.type === "SET_ERRORS") {
    return { ...state, errors: action.errors };
  }
  return state;
}

/* =========================
   Reusable Components
   ========================= */
type InputProps = {
  label: string;
  name: keyof State | string;
  value: string;
  placeholder?: string;
  type?: string;
  error?: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
};

const Input = memo<InputProps>(({ label, name, value, placeholder, type = "text", error, onChange }) => (
  <label className="block">
    <div className={labelClasses}>{label}</div>
    <input
      name={String(name)}
      value={value}
      onChange={onChange}
      type={type}
      placeholder={placeholder}
      className={`${baseInputClasses} ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-200' : ''}`}
    />
    {error && <div className="mt-1 text-red-500 text-[11px]">{error}</div>}
  </label>
));
Input.displayName = "Input";

type SelectProps = {
  label: string;
  name: keyof State | string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  options: { label: string; value: string }[];
  placeholder?: string;
  error?: string;
};

const Select = memo<SelectProps>(({ label, name, value, onChange, options, placeholder, error }) => (
  <label className="block">
    <div className={labelClasses}>{label}</div>
    <div className="relative">
      <select
        name={String(name)}
        value={value}
        onChange={onChange}
        className={`${baseInputClasses} pr-9 text-[#717182] focus:text-[#101828] appearance-none ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-200' : ''}`}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value || option.label} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <svg
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-[16px] h-[16px] text-[#B7BBC4]"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M6 9l6 6 6-6" />
      </svg>
    </div>
    {error && <div className="mt-1 text-red-500 text-[11px]">{error}</div>}
  </label>
));
Select.displayName = "Select";

const Fieldset = memo<{ legend: string; children: React.ReactNode }>(({ legend, children }) => (
  <div className="relative rounded-[20px] border border-[#E5E7EB] bg-white px-[28px] pt-[10px] pb-[28px]">
    <span className="absolute -top-2 left-[20px] bg-white px-2 text-[#717182] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px]">
      {legend}
    </span>
    <div className="pt-[5px]">{children}</div>
  </div>
));
Fieldset.displayName = "Fieldset";

type PillProps = {
  label: string;
  checked: boolean;
  onSelect: () => void;
};

const Pill = memo<PillProps>(({ label, checked, onSelect }) => (
  <button
    type="button"
    onClick={onSelect}
    aria-pressed={checked}
    className={[
      "h-[33px] px-[12px] flex-1",
      "inline-flex items-center justify-between gap-3",
      "rounded-[10px] border transition-colors",
      "font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px]",
      checked
        ? "bg-white text-[#2563eb] border-[#3b82f6] ring-1 ring-[#93c5fd]"
        : "bg-[#F9FAFB] text-[#717182] border-[#E5E7EB] hover:border-indigo-300",
      "focus:outline-none focus:ring-2 focus:ring-indigo-300",
    ].join(" ")}
  >
    <span className="truncate">{label}</span>
    <span
      className={[
        "grid place-items-center shrink-0",
        "w-[19px] h-[19px] rounded-full",
        checked ? "border-2 border-[#2563eb] bg-white" : "border-2 border-[#C6CBD6] bg-white",
      ].join(" ")}
    >
      <span
        className={[
          "rounded-full",
          checked ? "w-[9px] h-[9px] bg-[#2563eb]" : "w-[9px] h-[9px] bg-transparent",
        ].join(" ")}
      />
    </span>
  </button>
));
Pill.displayName = "Pill";

type PillGroupProps = {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  error?: string;
};

const EmploymentPill = memo<PillProps>(({ label, checked, onSelect }) => (
  <button
    type="button"
    onClick={onSelect}
    aria-pressed={checked}
    className={[
      "flex h-[33px] flex-1 items-center justify-between rounded-[6.75px] border px-[11px] pt-[6px] pr-[10.5px] pb-[8px] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal transition-colors",
      checked
        ? "bg-white text-[#2563eb] border-[#3b82f6] ring-1 ring-[#93c5fd]"
        : "bg-[#F9FAFB] text-[#717182] border-[#F3F3F5] hover:border-indigo-300",
      "focus:outline-none focus:ring-2 focus:ring-indigo-300",
    ].join(" ")}
  >
    <span className="truncate">{label}</span>
    <span
      className={[
        "grid place-items-center shrink-0",
        "w-[19px] h-[19px] rounded-full",
        checked ? "border-2 border-[#2563eb] bg-white" : "border-2 border-[#C6CBD6] bg-white",
      ].join(" ")}
    >
      <span
        className={[
          "rounded-full",
          checked ? "w-[9px] h-[9px] bg-[#2563eb]" : "w-[9px] h-[9px] bg-transparent",
        ].join(" ")
        }
      />
    </span>
  </button>
));
EmploymentPill.displayName = "EmploymentPill";

const GenderPill = memo<PillProps>(({ label, checked, onSelect }) => (
  <button
    type="button"
    onClick={onSelect}
    aria-pressed={checked}
    className={[
      "flex h-[33px] flex-1 items-center justify-between rounded-[6.75px] border border-[#F3F3F5] bg-[#F9FAFB] px-[11px] text-[#717182] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal transition-colors",
      checked
        ? "bg-white text-[#2563eb] border-[#3b82f6] ring-1 ring-[#93c5fd]"
        : "hover:border-indigo-300",
      "focus:outline-none focus:ring-2 focus:ring-indigo-300",
    ].join(" ")}
  >
    <span className="truncate">{label}</span>
    <span
      className={[
        "grid place-items-center shrink-0",
        "w-[19px] h-[19px] rounded-full",
        checked ? "border-2 border-[#2563eb] bg-white" : "border-2 border-[#C6CBD6] bg-white",
      ].join(" ")}
    >
      <span
        className={[
          "rounded-full",
          checked ? "w-[9px] h-[9px] bg-[#2563eb]" : "w-[9px] h-[9px] bg-transparent",
        ].join(" ")}
      />
    </span>
  </button>

));
GenderPill.displayName = "GenderPill";

const PillGroup = memo<PillGroupProps>(({ label, options, value, onChange, error }) => {
  const isEmploymentStatus = label === "Employment Status";
  const isGender = label === "Gender";

  return (
    <div className="w-full">
      <div className={labelClasses}>{label}</div>
      <div className="flex flex-wrap gap-[12px] w-full">
        {options.map((option) => {
          if (isEmploymentStatus) {
            return (
              <EmploymentPill
                key={option}
                label={option}
                checked={value === option}
                onSelect={() => onChange(option)}
              />
            );
          }
          if (isGender) {
            return (
              <GenderPill
                key={option}
                label={option}
                checked={value === option}
                onSelect={() => onChange(option)}
              />
            );
          }
          return (
            <Pill
              key={option}
              label={option}
              checked={value === option}
              onSelect={() => onChange(option)}
            />
          );
        })}
      </div>
      {error && <div className="mt-1 text-red-500 text-[11px]">{error}</div>}
    </div>
  );
});
PillGroup.displayName = "PillGroup";

/* =========================
   Left Rail Component
   ========================= */
const LeftRail: React.FC<{ onEdit?: () => void; propertyData?: PropertyPayload }> = memo(({ onEdit, propertyData }) => (
  <aside className="hidden lg:block">
    <div className="w-[360px] rounded-[12.75px] border border-[#E5E7EB] bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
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


          <span className="text-[#009689] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px]">
            Your Property Details
          </span>
        </div>
        <button
          type="button"
          onClick={onEdit}
          className="p-[5px] rounded-full hover:bg-[#3D5FD1]/5 transition-colors"
          aria-label="Edit property details"
        >
          <svg viewBox="0 0 24 25" fill="none" className="w-6 h-6" aria-hidden="true">
            <path d="M4.60791 19.8918L5.80791 15.1398L12.9599 7.98779L16.5119 11.5398L9.35991 18.6918L4.60791 19.8918ZM6.67191 15.6198L5.95191 18.5478L8.87991 17.8278L15.1679 11.5398L12.9599 9.33179L6.67191 15.6198Z" fill="#3D5FD1" />
            <path d="M8.54419 18.4039C8.25619 17.2039 7.29619 16.2439 6.09619 15.9559L6.33619 15.0439C7.87219 15.4279 9.07219 16.6279 9.45619 18.1639L8.54419 18.4039Z" fill="#3D5FD1" />
            <path d="M16.7998 11.2518L13.2478 7.69977L14.6878 6.25977L14.9278 6.30777C16.6558 6.54777 17.9998 7.89177 18.2398 9.61977L18.2878 9.85977L16.7998 11.2518ZM14.5918 7.69977L16.7998 9.90777L17.2318 9.47577C16.9918 8.37177 16.1278 7.50777 15.0238 7.26777L14.5918 7.69977Z" fill="#3D5FD1" />
          </svg>
        </button>
      </div>

      <div className="mt-2 px-7">
        <div className="text-[#101828] font-['Segoe_UI_Symbol'] text-[17.227px] leading-[24.5px]">
          {propertyData?.propertyType || "Single-Family Property"}
        </div>
        <div className="text-[#717182] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px]">
          {[
            propertyData?.squareFootage ? `${propertyData.squareFootage} Sqft` : "2500 Sqft",
            propertyData?.yearBuilt || "2020",
            propertyData?.homeValue || "$485,000"
          ].join(" · ")}
        </div>
      </div>
    </div>

    <div className="mt-4 w-[360px] rounded-[12px] border border-[#E5E7EB] bg-white p-5 shadow-sm">
      <div className="mb-2 text-[#101828] font-['Segoe_UI_Symbol'] text-[17.227px] leading-[24.5px]">
        Security Features
      </div>
      <ul className="space-y-3">
        {(propertyData?.securityFeatures?.length ? propertyData.securityFeatures : ["Security System", "Smoke Detectors", "Burglar Alarm"]).map((feature) => (
          <li key={feature} className="flex items-center gap-2 text-[#4A5565] font-['Segoe_UI_Symbol'] text-[11.723px] leading-[17.5px]">
            <span className="inline-flex items-center justify-center w-[18px] h-[18px]">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="15"
                viewBox="0 0 14 15"
                fill="none"
                className="w-[14px] flex-shrink-0 flex-grow-0"
              >
                <path
                  d="M12.7173 5.96333C12.9837 7.27076 12.7939 8.63 12.1794 9.81438C11.5649 10.9988 10.563 11.9367 9.34069 12.4718C8.11839 13.0068 6.74959 13.1067 5.46257 12.7547C4.17554 12.4027 3.04809 11.6201 2.26822 10.5375C1.48835 9.45484 1.10321 8.13755 1.17703 6.80531C1.25084 5.47306 1.77915 4.20638 2.67385 3.21652C3.56855 2.22665 4.77556 1.57342 6.0936 1.36576C7.41163 1.15811 8.76101 1.40858 9.91672 2.07542"
                  stroke="#00A63E"
                  strokeWidth="1.16667"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M5.25 6.54665L7 8.29665L12.8333 2.46332"
                  stroke="#00A63E"
                  strokeWidth="1.16667"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            {feature}
          </li>
        ))}
      </ul>
    </div>
  </aside>
));
LeftRail.displayName = "LeftRail";

/* =========================
   Main Component
   ========================= */
const AboutYouStep: React.FC<Props> = ({ onBack, onContinue, onEdit, propertySummary }) => {
  const [state, dispatch] = useReducer(reducer, { ...initialState, errors: { /* Empty block */ } });

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const { name, value } = e.target;
      let formattedValue = value;

      // Apply formatting based on field type
      switch (name) {
        case 'firstName':
        case 'lastName':
          formattedValue = value.replace(/[^A-Za-z\s'-]/g, '').slice(0, 50);
          break;
        case 'phone':
          formattedValue = formatPhone(value);
          break;
        case 'ssn':
          formattedValue = formatSSN(value);
          break;
        case 'dob':
          formattedValue = formatDate(value);
          break;
        case 'zip':
          formattedValue = value.replace(/\D/g, '').slice(0, 5);
          break;
        case 'city':
          formattedValue = value.replace(/[^A-Za-z\s'-]/g, '').slice(0, 50);
          break;
        case 'street':
          formattedValue = value.slice(0, 100);
          break;
        case 'occupation':
          formattedValue = value.slice(0, 50);
          break;
        case 'income':
          formattedValue = formatIncome(value);
          break;
        case 'email':
          formattedValue = value.slice(0, 100);
          break;
      }

      dispatch({ type: "SET_FIELD", name: name as keyof State, value: formattedValue });
    },
    []
  );

  const handlePillChange = useCallback(
    (name: keyof State, value: string) => {
      dispatch({ type: "SET_FIELD", name, value });
    },
    []
  );

  const states = useMemo(
    () =>
      [
        "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA", "HI", "IA", "ID", "IL", "IN", "KS", "KY", "LA",
        "MA", "MD", "ME", "MI", "MN", "MO", "MS", "MT", "NC", "ND", "NE", "NH", "NJ", "NM", "NV", "NY", "OH", "OK",
        "OR", "PA", "RI", "SC", "SD", "TN", "TX", "UT", "VA", "VT", "WA", "WI", "WV", "WY",
      ].map((s) => ({ label: s, value: s })),
    []
  );

  const onSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const errors = validateForm(state);
      if (Object.keys(errors).length > 0) {
        dispatch({ type: "SET_ERRORS", errors });
        return;
      }
      onContinue?.(state);
    },
    [state, onContinue]
  );

  const FormContent = useMemo(() => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-[13px]">
      <Input
        label="First Name (Only alphabet)"
        name="firstName"
        value={state.firstName}
        error={state.errors.firstName}
        onChange={handleChange}
      />
      <Input
        label="Last Name (Only alphabet)"
        name="lastName"
        value={state.lastName}
        error={state.errors.lastName}
        onChange={handleChange}
      />

      <Input
        label="Date of Birth"
        name="dob"
        placeholder="MM/DD/YYYY"
        value={state.dob}
        error={state.errors.dob}
        onChange={handleChange}
      />
      <PillGroup
        label="Gender"
        options={["Male", "Female"]}
        value={state.gender}
        error={state.errors.gender}
        onChange={(v) => handlePillChange("gender", v)}
      />

      <div className="md:col-span-2">
        <label className="block">
          <span className="mb-1 block text-[#364153] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal">
            Social Security Number (SSN)
          </span>
          <input
            name="ssn"
            value={state.ssn}
            onChange={handleChange}
            type="text"
            placeholder="XXXX-XX-XXXX"
            className={`flex h-[33px] w-full items-center rounded-[6.75px] border bg-white px-[10px] pt-[7px] pr-[452px] pb-[8px] text-[#717182] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal placeholder:text-[#717182] focus:outline-none focus:ring-2 ${state.errors.ssn ? 'border-red-500 focus:ring-red-200' : 'border-[#E5E7EB] focus:ring-[#3D5FD1]'}`}
          />
          {state.errors.ssn && <div className="mt-1 text-red-500 text-[11px]">{state.errors.ssn}</div>}
        </label>
      </div>


      <div>
        <label className={labelClasses}>Contact Phone</label>
        <div className="flex h-[33px] overflow-hidden rounded-[6.75px] border border-[#E5E7EB] bg-white">
          <span className="flex w-[32px] items-center justify-center border-r border-gray-200 bg-[#F9FAFB] font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#99A1AF]">
            +1
          </span>
          <input
            type="tel"
            name="phone"
            className="h-full flex-1 border-0 bg-transparent px-3 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] outline-none"
            placeholder="(XXX) XXX-XXXX"
            value={state.phone}
            onChange={handleChange}
          />
        </div>
        {state.errors.phone && <span className="text-red-500 text-xs mt-1">{state.errors.phone}</span>}
      </div>
      <Input
        label="Email Address"
        name="email"
        type="email"
        placeholder="example@email.com"
        value={state.email}
        error={state.errors.email}
        onChange={handleChange}
      />

      <div className="md:col-span-2">
        <Fieldset legend="Address">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-[13px]">
            <Input
              label="Street Address"
              name="street"
              placeholder="123 Main Street"
              value={state.street}
              error={state.errors.street}
              onChange={handleChange}
            />
            <Input
              label="City"
              name="city"
              placeholder="City name"
              value={state.city}
              error={state.errors.city}
              onChange={handleChange}
            />
            <Select
              label="State"
              name="state"
              value={state.state}
              error={state.errors.state}
              onChange={handleChange}
              options={states}
              placeholder="Select State"
            />
            <Input
              label="ZIP Code"
              name="zip"
              placeholder="12345"
              value={state.zip}
              error={state.errors.zip}
              onChange={handleChange}
            />
          </div>
        </Fieldset>
      </div>

      <div className="md:col-span-2">
        <PillGroup
          label="Employment Status"
          options={["Employed", "Self-Employed", "Unemployed", "Retired"]}
          value={state.employment}
          error={state.errors.employment}
          onChange={(v) => handlePillChange("employment", v)}
        />
      </div>

      <Input
        label="Occupation"
        name="occupation"
        placeholder="Your job title"
        value={state.occupation}
        error={state.errors.occupation}
        onChange={handleChange}
      />
      <Input
        label="Annual Income"
        name="income"
        placeholder="$50,000"
        value={state.income}
        error={state.errors.income}
        onChange={handleChange}
      />
    </div>
  ), [state, handleChange, handlePillChange, states]);

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA]">
      <div className="max-w-[1316px] mx-auto px-4 sm:px-6">
        <div className="pt-6 sm:pt-2" />
        <h1 className="mt-1 text-center text-[#101828] font-['Segoe_UI_Symbol'] text-[31.5px] leading-[35px] font-normal">
          Tell us about yourself
        </h1>

        {/* Desktop Layout */}
        <div className="mt-6 md:mt-8 hidden lg:grid lg:grid-cols-[360px_minmax(560px,600px)_1fr] lg:gap-6 lg:items-start">
          <LeftRail onEdit={onEdit} propertyData={propertySummary} />

          <form
            onSubmit={onSubmit}
            className="w-full rounded-[12.75px] border border-[#E5E7EB] bg-white shadow-[0_8px_10px_-6px_rgba(0,0,0,0.10)] p-[28px]"
          >
            {FormContent}

            <div className="mt-[13px]">
              <button
                type="submit"
                className="flex h-[41px] w-full px-[194px] py-[10px] justify-center items-center gap-2 self-stretch rounded-[6.75px] bg-[#3D5FD1] text-white font-[Segoe_UI_Symbol] text-[14px] leading-[21px] transition hover:bg-[#3453bf] active:bg-[#2d49ab]"
              >
                Continue
                <ArrowRight className="w-[16px] h-[16px]" strokeWidth={3.5} />
              </button>
              {onBack && (
                <button
                  type="button"
                  onClick={onBack}
                  className="mx-auto mt-3 block text-[13px] text-gray-500 hover:text-gray-700 transition-colors"
                >
                  &lt; Back
                </button>
              )}
            </div>
          </form>

          <div />
        </div>

        {/* Mobile/Tablet Layout */}
        <div className="lg:hidden">
          <form
            onSubmit={onSubmit}
            className="mx-auto w-full max-w-[600px] rounded-[12.75px] border border-[#E5E7EB] bg-white shadow-[0_8px_10px_-6px_rgba(0,0,0,0.10)] p-[28px]"
          >
            {FormContent}

            <div className="mt-[13px]">
              <button
                type="submit"
                className="flex h-[41px] w-full px-[194px] py-[10px] justify-center items-center gap-2 self-stretch rounded-[6.75px] bg-[#3D5FD1] text-white font-[Segoe_UI_Symbol] text-[14px] leading-[21px] transition hover:bg-[#3453bf] active:bg-[#2d49ab]"
              >
                Continue
                <ArrowRight className="w-[16px] h-[16px]" strokeWidth={3.5} />
              </button>
              {onBack && (
                <button
                  type="button"
                  onClick={onBack}
                  className="mt-2 inline-flex items-center gap-1.5 text-[12.3px] leading-[17.5px] font-normal font-[Segoe_UI_Symbol] text-[#667085] hover:text-[#3D5FD1]"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 18"
                    className="w-[19px] h-[18px] aspect-[19/18] fill-[#3D5FD1]"
                    aria-hidden="true"
                  >
                    <path d="M8.97747 8.99955L12.6191 5.54955L12.0586 5.01855L7.85647 8.99955L12.0586 12.9806L12.6191 12.4496L8.97747 8.99955Z" />
                  </svg>
                  Back
                </button>

              )}
            </div>
          </form>

          <div className="mt-6">
            <LeftRail onEdit={onEdit} propertyData={propertySummary} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutYouStep;