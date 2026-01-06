import React, { memo, useCallback, useMemo, useReducer, useState } from "react";
import { Info, ArrowRight } from "lucide-react";
import StatsSatisfaction from "../components/StatsSatisfaction";

/* cx */
const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

/* Tokens */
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
  phone: "", email: "", street: "", city: "", state: "", zip: "90001",
};
function reducer(s: State, a: Action): State { return a.type === "SET" ? { ...s, [a.name]: a.value } : s; }

/* Inputs */
const TextField = memo(function TextField({
  id, label, placeholder, value, onChange, type = "text", rightHelpIcon = false, error,
}: {
  id?: string; label: React.ReactNode; placeholder?: string; value: string;
  onChange: (v: string) => void; type?: string; rightHelpIcon?: boolean; error?: string;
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
  id, label, placeholder, value, onChange, options, error,
}: {
  id?: string; label: React.ReactNode; placeholder?: string; value: string;
  onChange: (v: string) => void; options: string[]; error?: string;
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
      {error && <p className="text-red-500 text-[11px] mt-1">{error}</p>}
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
      <span id="gender-label" className={labelCls}>Gender</span>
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

/* Step Component Props */
type Props = {
  onNext?: (data: State) => void;
};

/* Page (with validations) */
const AnnuityPersonalInfoStep = memo(function AnnuityPersonalInfoStep({ onNext }: Props) {
  const [state, dispatch] = useReducer(reducer, initial);
  const [errors, setErrors] = useState<Record<string, string>>({ /* Empty block */ });

  const set = useCallback((name: keyof State) => (v: string) => dispatch({ type: "SET", name, value: v }), []);

  const validate = useCallback(() => {
    const errs: Record<string, string> = { /* Empty block */ };
    const nameRegex = /^[A-Za-z]+$/;
    const dateRegex = /^(0[1-9]|[12][0-9]|3[01])[/](0[1-9]|1[0-2])[/]\d{4}$/;
    const ssnRegex = /^\d{9}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^\d{10}$/;
    const zipRegex = /^\d{5}$/;

    if (!state.firstName.trim()) errs.firstName = "First name is required.";
    else if (!nameRegex.test(state.firstName)) errs.firstName = "Only alphabets allowed.";

    if (!state.lastName.trim()) errs.lastName = "Last name is required.";
    else if (!nameRegex.test(state.lastName)) errs.lastName = "Only alphabets allowed.";

    if (!state.dob.trim()) errs.dob = "Date of birth is required.";
    else if (!dateRegex.test(state.dob)) errs.dob = "Invalid date format (DD/MM/YYYY).";

    if (!state.gender) errs.gender = "Please select gender.";

    if (!state.ssn.trim()) errs.ssn = "SSN is required.";
    else if (!ssnRegex.test(state.ssn)) errs.ssn = "SSN must be 9 digits.";

    if (!state.maritalStatus) errs.maritalStatus = "Please select marital status.";

    if (!state.phone.trim()) errs.phone = "Phone number is required.";
    else if (!phoneRegex.test(state.phone)) errs.phone = "Invalid phone number.";

    if (!state.email.trim()) errs.email = "Email is required.";
    else if (!emailRegex.test(state.email)) errs.email = "Invalid email format.";

    if (!state.street.trim()) errs.street = "Street is required.";
    if (!state.city.trim()) errs.city = "City is required.";

    if (!state.state) errs.state = "Please select state.";

    if (!state.zip.trim()) errs.zip = "ZIP code is required.";
    else if (!zipRegex.test(state.zip)) errs.zip = "Invalid ZIP code.";

    setErrors(errs);
    return Object.keys(errs).length === 0;
  }, [state]);

  const handleNext = useCallback(() => {
    if (validate()) onNext?.(state);
  }, [onNext, state, validate]);

  const states = useMemo(() => ["Select State", "CA", "NY", "TX", "FL", "IL", "PA", "OH", "GA", "NC", "MI", "NJ", "VA"], []);
  const maritalStatuses = useMemo(() => ["Select Marital Status", "Single", "Married", "Divorced", "Widowed"], []);

  return (
    <section className="mt-4 sm:mt-6 px-3 sm:px-4 md:px-6">
      <div className={cardCls}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-3 md:gap-4">
          <TextField id="firstName" label={<>First Name <span className={hintMuted}>(Only alphabet)</span></>} value={state.firstName} onChange={set("firstName")} error={errors.firstName} />
          <TextField id="lastName" label={<>Last Name <span className={hintMuted}>(Only alphabet)</span></>} value={state.lastName} onChange={set("lastName")} error={errors.lastName} />
          <TextField id="dob" label="Date of Birth" value={state.dob} onChange={set("dob")} placeholder="DD/MM/YYYY" error={errors.dob} />
          <GenderPills value={state.gender} onChange={(v) => set("gender")(v)} error={errors.gender} />
          <TextField id="ssn" label={<>Social Security Number (SSN) <Info className="inline-block h-[14px] w-[14px] text-[#99A1AF] align-[-2px]" /></>} value={state.ssn} onChange={set("ssn")} error={errors.ssn} />
          <SelectField id="maritalStatus" label="Marital Status" value={state.maritalStatus} onChange={set("maritalStatus")} placeholder="Select Marital Status" options={maritalStatuses.slice(1)} error={errors.maritalStatus} />
          <TextField id="phone" label="Phone Number" value={state.phone} onChange={set("phone")} error={errors.phone} />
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
          onClick={handleNext}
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
  );
});

export default AnnuityPersonalInfoStep;
