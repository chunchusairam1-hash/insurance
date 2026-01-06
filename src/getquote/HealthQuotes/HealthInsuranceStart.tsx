import React, { memo, useCallback, useMemo, useReducer, useState } from "react";
import { ArrowRight, Clock, ShieldCheck } from "lucide-react";
import HeaderBar from "../../components/HeadersBar";
import { HealthStepProgressBar } from "../../components/StepProgressBar";

import StatsSatisfaction from "../../components/StatsSatisfaction";
import HealthLifestyle from "./HealthLifestyle";
import HouseholdIncome from "./HouseholdIncome";
import CoveragePreferencesForm from "./CoveragePreferencesForm";
import ConsentSubmit from "./ConsentSubmit";

/* ============================
   Types
   ============================ */
type Gender = "male" | "female";

export type HealthQuotePayload = {
  firstName: string;
  lastName: string;
  dob: string; // DD/MM/YYYY
  gender: Gender;
  email: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zip: string;
};

export type HealthInsuranceStartProps = {
  onSubmit?: (data: HealthQuotePayload) => void;
  className?: string;
};

/* ============================
   Internal state
   ============================ */
type State = HealthQuotePayload;

type Action =
  | { type: "SET"; name: keyof State; value: string }
  | { type: "SET_GENDER"; gender: Gender };

const initialState: State = {
  firstName: "",
  lastName: "",
  dob: "",
  gender: "male",
  email: "",
  phone: "",
  street: "",
  city: "",
  state: "",
  zip: "",
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "SET":
      return { ...state, [action.name]: action.value } as State;
    case "SET_GENDER":
      return { ...state, gender: action.gender };
    default:
      return state;
  }
}

/* ============================
   Small building blocks (memoized)
   ============================ */
const cx = (...cls: (string | false | null | undefined)[]) =>
  cls.filter(Boolean).join(" ");

const Label = memo(({ children }: { children: React.ReactNode }) => (
  <label className="mb-1 block font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#364153]">
    {children}
  </label>
));
Label.displayName = "Label";

const BaseInput = memo(
  ({
    className,
    ...props
  }: React.InputHTMLAttributes<HTMLInputElement> & {
    className?: string;
  }) => (
    <input
      className={cx(
        "h-[33px] w-full rounded-[6.75px] border bg-white px-[11px] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#717182] outline-none",
        "border-[#E5E7EB] placeholder:text-[#717182] focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20",
        className
      )}
      {...props}
    />
  )
);
BaseInput.displayName = "BaseInput";

const BaseSelect = memo(
  ({
    className,
    children,
    ...props
  }: React.SelectHTMLAttributes<HTMLSelectElement> & {
    className?: string;
  }) => (
    <div className="relative">
      <select
        className={cx(
          "h-[33px] w-full appearance-none rounded-[6.75px] border bg-white px-[11px] pr-8 font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#717182] outline-none",
          "border-[#E5E7EB] focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20",
          className
        )}
        {...props}
      >
        {children}
      </select>
      {/* chevron */}
      <svg
        className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2"
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
      >
        <path d="M6 9l6 6 6-6" stroke="#98A2B3" strokeWidth="2" fill="none" />
      </svg>
    </div>
  )
);
BaseSelect.displayName = "BaseSelect";

const PrimaryButton = memo(
  ({
    children,
    className,
    ...props
  }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
    <button
      {...props}
      className={cx(
        "flex h-[41px] w-full items-center justify-center gap-[6px] rounded-[6.75px] bg-[#3D5FD1] px-4 font-[Segoe_UI_Symbol] text-[14px] leading-[21px] text-white transition-colors",
        "hover:bg-[#3453bf] active:bg-[#2d49ab]",
        className
      )}
    >
      {children}
    </button>
  )
);
PrimaryButton.displayName = "PrimaryButton";

/** Phone input grouped like the mock: a small disabled +1 box followed by the main field */
const PhoneGroup = memo(
  ({
    value,
    onChange,
    placeholder = "(555) 123-6565",
  }: {
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    placeholder?: string;
  }) => (
    <div className="flex">
      <input
        value="+1"
        disabled
        className="mr-2 h-[33px] w-[48px] rounded-[6.75px] border border-[#E5E7EB] bg-[#F3F4F6] px-[8px] text-center font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#717182]"
      />
      <BaseInput
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        inputMode="tel"
        className="flex-1"
      />
    </div>
  )
);
PhoneGroup.displayName = "PhoneGroup";

/* ============================
   Validation helpers
   ============================ */
type Errors = Partial<Record<keyof State, string>>;

// Formatting functions
const formatPhone = (value: string): string => {
  const digits = value.replace(/\D/g, "");
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
};

const formatDate = (value: string): string => {
  const digits = value.replace(/\D/g, "");
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4, 8)}`;
};

// Validation functions
const onlyAlpha = (v: string) => /^[A-Za-z\s'-]+$/.test(v.trim());
const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
const phoneOk = (v: string) => {
  const digits = v.replace(/\D/g, "");
  return digits.length === 10 && digits[0] !== '0' && digits[0] !== '1';
};
const zipOk = (v: string) => /^\d{5}$/.test(v.trim());

function parseDDMMYYYY(s: string) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s.trim());
  if (!m) return null;
  const [, dd, mm, yyyy] = m;
  const d = Number(dd), mth = Number(mm) - 1, y = Number(yyyy);
  const dt = new Date(y, mth, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== mth || dt.getDate() !== d) return null;
  return dt;
}

function ageFrom(dob: Date) {
  const today = new Date();
  let a = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) a--;
  return a;
}

function validateAll(state: State): Errors {
  const errors: Errors = { /* Empty block */ };

  // Name validations
  if (!state.firstName.trim()) {
    errors.firstName = "First name is required.";
  } else if (state.firstName.length < 2) {
    errors.firstName = "First name must be at least 2 characters.";
  } else if (state.firstName.length > 50) {
    errors.firstName = "First name cannot exceed 50 characters.";
  } else if (!onlyAlpha(state.firstName)) {
    errors.firstName = "Only letters, spaces, hyphens and apostrophes allowed.";
  }

  if (!state.lastName.trim()) {
    errors.lastName = "Last name is required.";
  } else if (state.lastName.length < 2) {
    errors.lastName = "Last name must be at least 2 characters.";
  } else if (state.lastName.length > 50) {
    errors.lastName = "Last name cannot exceed 50 characters.";
  } else if (!onlyAlpha(state.lastName)) {
    errors.lastName = "Only letters, spaces, hyphens and apostrophes allowed.";
  }

  // Date of birth validation
  if (!state.dob.trim()) {
    errors.dob = "Date of birth is required.";
  } else if (!/^\d{2}\/\d{2}\/\d{4}$/.test(state.dob)) {
    errors.dob = "Use DD/MM/YYYY format.";
  } else {
    const dt = parseDDMMYYYY(state.dob);
    if (!dt) {
      errors.dob = "Enter a valid date.";
    } else {
      const a = ageFrom(dt);
      if (a < 0) {
        errors.dob = "Birth date cannot be in the future.";
      } else if (a > 85) {
        errors.dob = "Age cannot exceed 85 years.";
      }
    }
  }

  // Email validation
  if (!state.email.trim()) {
    errors.email = "Email is required.";
  } else if (state.email.length > 100) {
    errors.email = "Email cannot exceed 100 characters.";
  } else if (!emailOk(state.email)) {
    errors.email = "Enter a valid email address.";
  }

  // Phone validation
  if (!state.phone.trim()) {
    errors.phone = "Phone is required.";
  } else if (!phoneOk(state.phone)) {
    errors.phone = "Enter a valid 10-digit phone number.";
  }

  // Address validations
  if (!state.street.trim()) {
    errors.street = "Street address is required.";
  } else if (state.street.length < 5) {
    errors.street = "Street address must be at least 5 characters.";
  } else if (state.street.length > 100) {
    errors.street = "Street address cannot exceed 100 characters.";
  }

  if (!state.city.trim()) {
    errors.city = "City is required.";
  } else if (state.city.length < 2) {
    errors.city = "City must be at least 2 characters.";
  } else if (state.city.length > 50) {
    errors.city = "City cannot exceed 50 characters.";
  } else if (!onlyAlpha(state.city)) {
    errors.city = "Only letters, spaces, hyphens and apostrophes allowed.";
  }

  if (!state.state.trim()) {
    errors.state = "Select a state.";
  }

  if (!state.zip.trim()) {
    errors.zip = "ZIP is required.";
  } else if (!zipOk(state.zip)) {
    errors.zip = "ZIP must be 5 digits.";
  }

  return errors;
}

/* ============================
   Main component
   ============================ */
const HealthInsuranceStart: React.FC<HealthInsuranceStartProps> = ({
  // onSubmit,
  className,
}) => {
  const [step, setStep] = useState(0);
  const [state, dispatch] = useReducer(reducer, initialState);

  // Show errors only after the first submit click
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);

  const set = useCallback(
    (name: keyof State) =>
      (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        let formattedValue = e.target.value;

        // Apply formatting based on field type
        switch (name) {
          case 'firstName':
          case 'lastName':
            formattedValue = e.target.value.replace(/[^A-Za-z\s'-]/g, '').slice(0, 50);
            break;
          case 'phone':
            formattedValue = formatPhone(e.target.value);
            break;
          case 'dob':
            formattedValue = formatDate(e.target.value);
            break;
          case 'zip':
            formattedValue = e.target.value.replace(/\D/g, '').slice(0, 5);
            break;
          case 'city':
            formattedValue = e.target.value.replace(/[^A-Za-z\s'-]/g, '').slice(0, 50);
            break;
          case 'street':
            formattedValue = e.target.value.slice(0, 100);
            break;
          case 'email':
            formattedValue = e.target.value.slice(0, 100);
            break;
        }

        dispatch({ type: "SET", name, value: formattedValue });
      },
    []
  );

  const setGender = useCallback((gender: Gender) => {
    dispatch({ type: "SET_GENDER", gender });
  }, []);

  const stateOptions = useMemo(
    () => ["CA", "CO", "IA", "IL", "IN", "KS", "NE", "OH", "TX", "WI"],
    []
  );

  // Compute errors every render; display them only if attemptedSubmit === true
  const allErrors = useMemo(() => validateAll(state), [state]);
  const canSubmit = useMemo(() => Object.keys(allErrors).length === 0, [allErrors]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setAttemptedSubmit(true);
      if (canSubmit) {
        setStep(1);
      }
    },
    [canSubmit]
  );

  // Error helpers (conditioned on attemptedSubmit)
  const errClass = (name: keyof State) =>
    attemptedSubmit && allErrors[name]
      ? "border-red-500 focus:border-red-500 focus:ring-red-200"
      : "";

  const errText = (name: keyof State) =>
    attemptedSubmit && allErrors[name] ? (
      <p className="mt-1 text-[11px] leading-[14px] text-red-500">{allErrors[name]}</p>
    ) : null;

  return (
    <div className={cx("min-h-[1305px] w-full bg-[#F6F8FB]", className)}>
      <HeaderBar />

      <div className="mx-auto max-w-[1316px] px-4 sm:px-6">
        <div className="pt-6 sm:pt-2" />

        {/* Step Bar */}
        <HealthStepProgressBar currentStep={step} />

        {step === 0 && (
          <>
            <h1 className=" mt-2 self-stretch text-center text-[#101828] font-[Segoe_UI_Symbol] text-[31.5px] leading-[35px] font-normal">
              Who needs <span className="text-[#3D5FD1]">Health Insurance</span> coverage?
            </h1>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-6">
              <span className="inline-flex items-center gap-1 text-[#009689] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px]">
                <Clock className="h-[14px] w-[14px]" />
                Est. 2 minutes
              </span>
              <span className="inline-flex items-center gap-1 text-[#009689] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px]">
                <ShieldCheck className="h-[14px] w-[14px]" />
                HIPAA Compliant
              </span>
            </div>
            <div className="mt-1" />

            {/* Card */}
            <div className="mt-6 flex justify-center">
              <div className="w-full max-w-[588px]">
                <form onSubmit={handleSubmit} noValidate>
                  <div className=" border border-[#E5E7EB]  p-4 sm:p-[28px]   flex flex-col items-start pt-[27px] pr-[28px] pb-[28px] pl-[28px] gap-[13px] self-stretch rounded-[12.75px] bg-white shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]">
                    {/* Rows 1–3 */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {/* Row 1 */}
                      <div>
                        <Label>
                          First Name <span className="text-[#9AA3AF]">(Only alphabet)</span>
                        </Label>
                        <BaseInput
                          value={state.firstName}
                          onChange={set("firstName")}
                          placeholder="John"
                          className={errClass("firstName")}
                          aria-invalid={!!(attemptedSubmit && allErrors.firstName)}
                        />
                        {errText("firstName")}
                      </div>
                      <div>
                        <Label>
                          Last Name <span className="text-[#9AA3AF]">(Only alphabet)</span>
                        </Label>
                        <BaseInput
                          value={state.lastName}
                          onChange={set("lastName")}
                          placeholder="Doe"
                          className={errClass("lastName")}
                          aria-invalid={!!(attemptedSubmit && allErrors.lastName)}
                        />
                        {errText("lastName")}
                      </div>

                      {/* Row 2 */}
                      <div>
                        <Label>
                          Date of Birth <span className="text-[#9AA3AF]">(Must be age 0–85)</span>
                        </Label>
                        <BaseInput
                          value={state.dob}
                          onChange={set("dob")}
                          placeholder="DD/MM/YYYY"
                          inputMode="numeric"
                          className={errClass("dob")}
                          aria-invalid={!!(attemptedSubmit && allErrors.dob)}
                        />
                        {errText("dob")}
                      </div>
                      <div>
                        <Label>Gender</Label>
                        <div className="flex h-[33px] items-center gap-2">
                          <label className="  flex h-[33px] pt-[6px] pr-[10.75px] pb-[8px] pl-[11px] justify-center items-start gap-[55px] grow shrink-0 basis-0 rounded-[6.75px] border border-[#F3F3F5] bg-[#F9FAFB]">
                            <input
                              type="radio"
                              name="gender"
                              checked={state.gender === "male"}
                              onChange={() => setGender("male")}
                              className="h-[16px] w-[16px] accent-[#3D5FD1]"
                            />
                            <span className="font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#364153]">
                              Male
                            </span>
                          </label>
                          <label className="flex h-[33px] pt-[6px] pr-[10.75px] pb-[8px] pl-[11px] justify-center items-start gap-[55px] grow shrink-0 basis-0 rounded-[6.75px] border border-[#F3F3F5] bg-[#F9FAFB]">
                            <input
                              type="radio"
                              name="gender"
                              checked={state.gender === "female"}
                              onChange={() => setGender("female")}
                              className="h-[16px] w-[16px] accent-[#3D5FD1]"
                            />
                            <span className="font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#364153]">
                              Female
                            </span>
                          </label>
                        </div>
                      </div>

                      {/* Row 3 */}
                      <div>
                        <Label>
                          Email Address{" "}
                          <span className="inline-block align-middle text-[#9AA3AF]">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="14"
                              height="14"
                              viewBox="0 0 14 14"
                              fill="none"
                            >
                              <path
                                d="M6.99984 9.91699C7.16512 9.91699 7.30375 9.86099 7.41575 9.74899C7.52775 9.63699 7.58356 9.49855 7.58317 9.33366V7.00033C7.58317 6.83505 7.52717 6.6966 7.41517 6.58499C7.30317 6.47338 7.16473 6.41738 6.99984 6.41699C6.83495 6.4166 6.6965 6.4726 6.5845 6.58499C6.4725 6.69738 6.4165 6.83583 6.4165 7.00033V9.33366C6.4165 9.49894 6.4725 9.63758 6.5845 9.74957C6.6965 9.86158 6.83495 9.91738 6.99984 9.91699ZM6.99984 5.25033C7.16512 5.25033 7.30375 5.19433 7.41575 5.08233C7.52775 4.97033 7.58356 4.83188 7.58317 4.66699C7.58278 4.5021 7.52678 4.36366 7.41517 4.25166C7.30356 4.13966 7.16512 4.08366 6.99984 4.08366C6.83456 4.08366 6.69612 4.13966 6.5845 4.25166C6.47289 4.36366 6.41689 4.5021 6.4165 4.66699C6.41612 4.83188 6.47212 4.97052 6.5845 5.08291C6.69689 5.1953 6.83534 5.2511 6.99984 5.25033ZM6.99984 12.8337C6.19289 12.8337 5.43456 12.6804 4.72484 12.374C4.01512 12.0675 3.39775 11.652 2.87275 11.1274C2.34775 10.6028 1.93223 9.98544 1.62617 9.27532C1.32012 8.56521 1.16689 7.80688 1.1665 7.00033C1.16612 6.19377 1.31934 5.43544 1.62617 4.72533C1.933 4.01521 2.34853 3.39785 2.87275 2.87324C3.39698 2.34863 4.01434 1.9331 4.72484 1.62666C5.43534 1.32021 6.19367 1.16699 6.99984 1.16699C7.806 1.16699 8.56434 1.32021 9.27484 1.62666C9.98534 1.9331 10.6027 2.34863 11.1269 2.87324C11.6511 3.39785 12.0669 4.01521 12.3741 4.72533C12.6813 5.43544 12.8343 6.19377 12.8332 7.00033C12.832 7.80688 12.6788 8.56521 12.3735 9.27532C12.0682 9.98544 11.6527 10.6028 11.1269 11.1274C10.6011 11.652 9.98378 12.0677 9.27484 12.3746C8.56589 12.6814 7.80756 12.8344 6.99984 12.8337ZM6.99984 11.667C8.30262 11.667 9.40609 11.2149 10.3103 10.3107C11.2144 9.40658 11.6665 8.3031 11.6665 7.00033C11.6665 5.69755 11.2144 4.59408 10.3103 3.68991C9.40609 2.78574 8.30262 2.33366 6.99984 2.33366C5.69706 2.33366 4.59359 2.78574 3.68942 3.68991C2.78525 4.59408 2.33317 5.69755 2.33317 7.00033C2.33317 8.3031 2.78525 9.40658 3.68942 10.3107C4.59359 11.2149 5.69706 11.667 6.99984 11.667Z"
                                fill="#99A1AF"
                              />
                            </svg>
                          </span>
                        </Label>
                        <BaseInput
                          type="email"
                          value={state.email}
                          onChange={set("email")}
                          placeholder="john.doe@example.com"
                          className={errClass("email")}
                          aria-invalid={!!(attemptedSubmit && allErrors.email)}
                        />
                        {errText("email")}
                      </div>
                      <div>
                        <Label>Phone Number</Label>
                        <div className="flex h-[33px] overflow-hidden rounded-[6.75px] border border-[#E5E7EB] bg-white">
                          <span className="flex w-[32px] items-center justify-center border-r border-gray-200 bg-[#F9FAFB] font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#99A1AF]">
                            +1
                          </span>
                          <input
                            type="tel"
                            value={state.phone}
                            onChange={set("phone")}
                            className={`h-full flex-1 border-0 bg-transparent px-3 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] outline-none ${errClass("phone")}`}
                            placeholder="(XXX) XXX-XXXX"
                            aria-invalid={!!(attemptedSubmit && allErrors.phone)}
                          />
                        </div>
                        {errText("phone")}
                      </div>
                    </div>

                    {/* Address fieldset */}
                    <fieldset className="mt-2 rounded-[12px] border border-[#E6EAF2] p-4 sm:p-5 w-full">
                      <legend className="px-1 font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#717182]">
                        Address
                      </legend>

                      <div className=" grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <div className="sm:col-span-1">
                          <Label>Street Address</Label>
                          <BaseInput
                            value={state.street}
                            onChange={set("street")}
                            placeholder="123 Main Street"
                            className={errClass("street")}
                            aria-invalid={!!(attemptedSubmit && allErrors.street)}
                          />
                          {errText("street")}
                        </div>
                        <div className="sm:col-span-1">
                          <Label>City</Label>
                          <BaseInput
                            value={state.city}
                            onChange={set("city")}
                            placeholder="City name"
                            className={errClass("city")}
                            aria-invalid={!!(attemptedSubmit && allErrors.city)}
                          />
                          {errText("city")}
                        </div>

                        <div>
                          <Label>State</Label>
                          <BaseSelect
                            value={state.state}
                            onChange={set("state")}
                            className={errClass("state")}
                            aria-invalid={!!(attemptedSubmit && allErrors.state)}
                          >
                            <option value="">Select State</option>
                            {stateOptions.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </BaseSelect>
                          {errText("state")}
                        </div>
                        <div>
                          <Label>ZIP Code</Label>
                          <BaseInput
                            value={state.zip}
                            onChange={set("zip")}
                            placeholder="90001"
                            inputMode="numeric"
                            className={errClass("zip")}
                            aria-invalid={!!(attemptedSubmit && allErrors.zip)}
                          />
                          {errText("zip")}
                        </div>
                      </div>
                    </fieldset>

                    {/* CTA */}
                    <div className="mt-6 w-full">
                      {attemptedSubmit && !canSubmit && (
                        <div className="mb-3 text-center text-[12px] text-red-500">
                          Please fix the highlighted fields to continue
                        </div>
                      )}

                      {/* Note: always enabled so click triggers first validation */}
                      <PrimaryButton type="submit" aria-disabled={false}>
                        Get Started <ArrowRight className="h-[16px] w-[16px]" />
                      </PrimaryButton>

                      {/* helper line */}
                      <div className="mt-3 text-center">
                        <div className="flex items-center justify-center gap-2 font-[Segoe_UI_Symbol] text-[11px] sm:text-[12px] leading-[14px] sm:leading-[16px] text-[#10B981]">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="14"
                            height="14"
                            viewBox="0 0 16 16"
                            fill="none"
                            className="sm:h-4 sm:w-4"
                          >
                            <path
                              d="M10.3178 8.59375L11.3278 14.2778C11.3391 14.3447 11.3298 14.4135 11.3009 14.4749C11.2721 14.5364 11.2252 14.5875 11.1665 14.6216C11.1077 14.6557 11.04 14.671 10.9724 14.6656C10.9047 14.6601 10.8403 14.6341 10.7878 14.5911L8.40117 12.7997C8.28595 12.7137 8.14599 12.6672 8.00217 12.6672C7.85835 12.6672 7.71838 12.7137 7.60317 12.7997L5.2125 14.5904C5.16005 14.6334 5.09574 14.6593 5.02816 14.6648C4.96059 14.6702 4.89295 14.655 4.83428 14.621C4.7756 14.587 4.72868 14.536 4.69978 14.4746C4.67088 14.4133 4.66136 14.3446 4.6725 14.2778L5.68183 8.59375"
                              stroke="#009689"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M8 9.33301C10.2091 9.33301 12 7.54215 12 5.33301C12 3.12387 10.2091 1.33301 8 1.33301C5.79086 1.33301 4 3.12387 4 5.33301C4 7.54215 5.79086 9.33301 8 9.33301Z"
                              stroke="#009689"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                          Only certified expert will assist you
                        </div>
                      </div>
                    </div>
                  </div>
                </form>

                {/* Terms */}
                <p className="mt-4 px-2 text-center font-[Segoe_UI_Symbol] text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px] text-[#009689]">
                  By clicking, you agree to our{" "}
                  <a className="text-[#3D5FD1] underline" href="#">
                    Privacy Policy
                  </a>
                  ,{" "}
                  <a className="text-[#3D5FD1] underline" href="#">
                    Terms of Use
                  </a>{" "}
                  & Disclaimers
                </p>
              </div>
            </div>
            <div className="mt-8 px-4">
              <StatsSatisfaction />
            </div>
          </>
        )}

        {step === 1 && (
          <HealthLifestyle
            currentStep={1}
            onBack={() => setStep(0)}
            onSubmit={() => {

              setStep(2);
            }}
          />
        )}

        {step === 2 && (
          <HouseholdIncome
            currentStep={2}
            onBack={() => setStep(1)}
            onSubmit={() => {

              setStep(3);
            }}
          />
        )}

        {step === 3 && (
          <CoveragePreferencesForm
            currentStep={3}
            onBack={() => setStep(2)}
            onSubmit={() => {

              setStep(4);
            }}
          />
        )}

        {step === 4 && (
          <ConsentSubmit
            currentStep={4}
            onBack={() => setStep(3)}
            onSubmit={() => {

              // Final submission - could navigate to confirmation page
            }}
            setStep={setStep}

            whoNeedsCoverage={{
              applicantName: `${state.firstName} ${state.lastName}`,
              applicantMeta: `${state.gender === "male" ? "M" : "F"} · ${state.dob}`,
              email: state.email,
              phone: state.phone,
            }}
            healthLifestyle={{
              currentPlan: "None",
              tobaccoUse: "no",
              rxMeds: "no",
            }}
            householdIncome={{
              householdSize: "1 Person",
              annualIncome: "$80,000",
              address: `${state.street}, ${state.city}, ${state.state} - ${state.zip}`,
              dependentInfo: "Just me",
            }}
            coveragePreferences={{
              startDate: "01/01/2025",
              monthlyBudget: "50",
              planType: "HMO",
              preferredCarriers: "Blue Cross Blue Shield",
              doctorName: "Dr. Sarah Lin",
              topConcerns: "None",
            }}
          />
        )}
      </div>
    </div>
  );
};

export default memo(HealthInsuranceStart);
