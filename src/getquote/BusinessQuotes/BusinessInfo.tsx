import React, { memo, useCallback, useMemo, useReducer } from "react";
import { ArrowRight, ShieldCheck, Clock, Shield, Award } from "lucide-react";

import HeaderBar from "../../components/HeadersBar";
import StepBar from "../../components/StepBar";

/* =========================
   Types
   ========================= */
type State = {
  businessName: string;
  businessType: string;
  industry: string;
  ein: string;
  yearEstablished: string;
  employees: string;
  annualRevenue: string; // numeric string
  street: string;
  city: string;
  state: string;
  zip: string;
  fullName: string;
  title: string;
  phone: string;
  email: string;
};

type ValidationErrors = {
  [K in keyof State]?: string;
};

type Action = { type: "SET"; name: keyof State; value: string } | { type: "SET_ERRORS"; errors: ValidationErrors };

export type BusinessInfoProps = {
  className?: string;
  onSubmit?: (data: State) => void;
  onNext?: (data: State) => void;
};

/* =========================
   State
   ========================= */
const initialState: State = {
  businessName: "",
  businessType: "",
  industry: "",
  ein: "",
  yearEstablished: "",
  employees: "",
  annualRevenue: "",
  street: "",
  city: "",
  state: "",
  zip: "",
  fullName: "",
  title: "",
  phone: "",
  email: "",
};

type CombinedState = {
  formData: State;
  errors: ValidationErrors;
};

const initialCombinedState: CombinedState = {
  formData: initialState,
  errors: { /* Empty block */ },
};

function reducer(state: CombinedState, action: Action): CombinedState {
  if (action.type === "SET") {
    return {
      ...state,
      formData: { ...state.formData, [action.name]: action.value },
      errors: { ...state.errors, [action.name]: undefined }, // Clear error when user types
    };
  }
  if (action.type === "SET_ERRORS") {
    return { ...state, errors: action.errors };
  }
  return state;
}

// Validation functions
const validateField = (name: keyof State, value: string): string | undefined => {
  switch (name) {
    case 'businessName':
      return !value.trim() ? 'Business name is required' : undefined;
    case 'businessType':
      return !value ? 'Business type is required' : undefined;
    case 'industry':
      return !value ? 'Industry is required' : undefined;
    case 'ein': {
      if (!value.trim()) return 'Federal Tax ID (EIN) is required';
      const einDigits = value.replace(/\D/g, '');
      if (einDigits.length !== 9) return 'EIN must be 9 digits (XX-XXXXXXX)';
      return undefined;
    }
    case 'yearEstablished': {
      if (!value) return 'Year established is required';
      const year = parseInt(value);
      const currentYear = new Date().getFullYear();
      if (!/^\d{4}$/.test(value)) return 'Year must be 4 digits';
      if (year < 1800 || year > currentYear) return `Year must be between 1800 and ${currentYear}`;
      return undefined;
    }
    case 'employees':
      return !value ? 'Number of employees is required' : undefined;
    case 'annualRevenue':
      return !value.trim() ? 'Annual revenue is required' : undefined;
    case 'street':
      return !value.trim() ? 'Street address is required' : undefined;
    case 'city':
      return !value.trim() ? 'City is required' : undefined;
    case 'state':
      return !value ? 'State is required' : undefined;
    case 'zip':
      if (!value.trim()) return 'Zip code is required';
      if (!/^\d{5}(-\d{4})?$/.test(value)) return 'Invalid zip code format';
      return undefined;
    case 'fullName':
      return !value.trim() ? 'Full name is required' : undefined;
    case 'phone': {
      if (!value.trim()) return 'Phone number is required';
      const phoneDigits = value.replace(/\D/g, '');
      if (phoneDigits.length < 10) return 'Phone number must be 10 digits';
      if (phoneDigits.length > 10) return 'Phone number must be exactly 10 digits';
      // Validate US phone number format
      if (phoneDigits.length === 10) {
        const areaCode = phoneDigits.slice(0, 3);
        const exchange = phoneDigits.slice(3, 6);
        // Area code cannot start with 0 or 1
        if (areaCode[0] === '0' || areaCode[0] === '1') return 'Invalid area code';
        // Exchange cannot start with 0 or 1
        if (exchange[0] === '0' || exchange[0] === '1') return 'Invalid phone number format';
      }
      return undefined;
    }
    case 'email':
      if (!value.trim()) return 'Email is required';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Invalid email format';
      return undefined;
    default:
      return undefined;
  }
};

const validateForm = (formData: State): ValidationErrors => {
  const errors: ValidationErrors = { /* Empty block */ };
  (Object.keys(formData) as Array<keyof State>).forEach(key => {
    const error = validateField(key, formData[key]);
    if (error) errors[key] = error;
  });
  return errors;
};

/* =========================
   Utilities
   ========================= */
const cx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/* =========================
   Atoms (memoized)
   ========================= */
const Label = memo<{ children: React.ReactNode; htmlFor?: string }>(function Label({ children, htmlFor }) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1 block font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#364153]"
    >
      {children}
    </label>
  );
});

const ErrorMessage = memo<{ error?: string }>(function ErrorMessage({ error }) {
  if (!error) return null;
  return (
    <div className="mt-1 text-[11px] leading-[14px] text-red-500 font-[Segoe_UI_Symbol]">
      {error}
    </div>
  );
});

const BaseInput = memo<React.InputHTMLAttributes<HTMLInputElement>>(
  function BaseInput({ className, ...props }) {
    return (
      <input
        {...props}
        className={cx(
          "h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white px-[11px] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#717182] outline-none",
          "placeholder:text-[#717182] focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20",
          className
        )}
      />
    );
  }
);

const BaseSelect = memo<
  React.SelectHTMLAttributes<HTMLSelectElement>
>(function BaseSelect({ className, children, ...props }) {
  return (
    <div className="relative">
      <select
        {...props}
        className={cx(
          "h-[33px] w-full appearance-none rounded-[6.75px] border border-[#E5E7EB] bg-white px-[11px] pr-8 font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#717182] outline-none",
          "focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20",
          className
        )}
      >
        {children}
      </select>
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
  );
});

/** Single-control addon input (for $ and +1) */
const AddonInput = memo<{
  id?: string;
  value: string;
  onChange: (v: string) => void;
  addon: string;
  placeholder?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
}>(function AddonInput({
  id,
  value,
  onChange,
  addon,
  placeholder,
  inputMode,
}) {
  const handle = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value),
    [onChange]
  );
  return (
    <div className="flex h-[33px] w-full overflow-hidden rounded-[6.75px] border border-[#E5E7EB] bg-white">
      <div className="grid place-items-center bg-[#F3F4F6] px-3 font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#717182]">
        {addon}
      </div>
      <input
        id={id}
        value={value}
        onChange={handle}
        placeholder={placeholder}
        inputMode={inputMode}
        className="flex-1 bg-white px-[11px] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#717182] outline-none focus:ring-2 focus:ring-[#3D5FD1]/20"
      />
    </div>
  );
});

/* =========================
   Main Component
   ========================= */
const BusinessInfo: React.FC<BusinessInfoProps> = ({ className, onSubmit, onNext }) => {
  const [state, dispatch] = useReducer(reducer, initialCombinedState);
  const { formData, errors } = state;

  const industries = useMemo(
    () => ["Construction", "Retail", "Healthcare", "Technology", "Hospitality", "Other"],
    []
  );
  const types = useMemo(
    () => ["LLC", "S-Corp", "C-Corp", "Sole Proprietor", "Partnership", "Non-Profit"],
    []
  );
  const employees = useMemo(
    () => ["1–9 Employees", "10–50 Employees", "51–200 Employees", "200+ Employees"],
    []
  );
  const states = useMemo(
    () =>
      [
        "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DC", "DE", "FL", "GA", "HI", "IA", "ID", "IL", "IN", "KS", "KY", "LA", "MA", "MD", "ME", "MI", "MN", "MO", "MS", "MT", "NC", "ND", "NE", "NH", "NJ", "NM", "NV", "NY", "OH", "OK", "OR", "PA", "RI", "SC", "SD", "TN", "TX", "UT", "VA", "VT", "WA", "WI", "WV", "WY",
      ],
    []
  );
  const steps = useMemo(
    () => [
      "Business Info",
      "Insurance History",
      "Select Coverages",
      "Risk & Asset Details",
      "Coverage Preferences",
      "Additional Info",
      "Review & Submit",
    ],
    []
  );

  const set =
    (name: keyof State) =>
      (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        dispatch({ type: "SET", name, value: e.target.value });
      };

  const setYear4 = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value.replace(/\D/g, "").slice(0, 4);
    dispatch({ type: "SET", name: "yearEstablished", value: v });
  };

  const setEIN = (e: React.ChangeEvent<HTMLInputElement>) => {
    let v = e.target.value.replace(/\D/g, "");
    if (v.length > 2) {
      v = v.slice(0, 2) + "-" + v.slice(2, 9);
    }
    dispatch({ type: "SET", name: "ein", value: v });
  };

  const setPhone = (v: string) => {
    // Remove all non-digits first
    const digits = v.replace(/\D/g, '');

    // Format as (XXX) XXX-XXXX
    let formatted = '';
    if (digits.length > 0) {
      if (digits.length <= 3) {
        formatted = `(${digits}`;
      } else if (digits.length <= 6) {
        formatted = `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
      } else {
        formatted = `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
      }
    }

    dispatch({ type: "SET", name: "phone", value: formatted });
  };

  const setRevenue = (v: string) => {
    const formatted = v.replace(/[^\d,]/g, "");
    dispatch({ type: "SET", name: "annualRevenue", value: formatted });
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateForm(formData);

    if (Object.keys(validationErrors).length > 0) {
      dispatch({ type: "SET_ERRORS", errors: validationErrors });
      return;
    }

    onSubmit?.(formData);
    onNext?.(formData);
  };

  return (
    <>
      <HeaderBar />
      <section className={cx("w-full bg-[#F6F8FB] min-h-screen", className)}>
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 pb-16 pt-6">
          {/* Layout */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr] xl:grid-cols-[300px_1fr]">
            {/* Left: Stepbar */}
            <div className="lg:sticky lg:top-6 lg:h-fit">
              <StepBar steps={steps} active={0} progressLabel="Application 0% completed" />
            </div>

            {/* Right */}
            <div className="w-full">
              {/* Title */}
              <div className="mb-6">
                <h1 className="text-center text-[#101828] font-[Segoe_UI_Symbol] text-2xl sm:text-3xl lg:text-[31.5px] leading-tight lg:leading-[35px] font-normal">
                  Who needs <span className="text-[#3D5FD1]">Business Insurance</span> ?
                </h1>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-center text-[#009689] font-['Segoe_UI_Symbol'] text-xs sm:text-[12.3px] leading-[17.5px] font-normal">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-4 w-4" /> Est. 2 minutes
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Shield className="h-4 w-4" /> Secure &amp; Private
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Award className="h-4 w-4" /> Licensed Agents
                  </span>
                </div>
              </div>

              {/* Card */}
              <div className="flex justify-center">
                <div className="w-full max-w-[588px]">
                  <form
                    onSubmit={submit}
                    noValidate
                    className="flex flex-col items-start p-4 sm:p-6 lg:pt-[27px] lg:pr-[28px] lg:pb-[28px] lg:pl-[28px] gap-4 lg:gap-[13px] rounded-[12.75px] bg-white shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)] border border-[#E5E7EB]"
                  >
                    {/* Row 1 */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 w-full">
                      <div>
                        <Label htmlFor="businessName">Business Name</Label>
                        <BaseInput
                          id="businessName"
                          value={formData.businessName}
                          onChange={set("businessName")}
                          placeholder="Enter business name"
                          className={errors.businessName ? 'border-red-500' : ''}
                        />
                        <ErrorMessage error={errors.businessName} />
                      </div>

                      <div>
                        <Label htmlFor="businessType">Business Type</Label>
                        <BaseSelect
                          id="businessType"
                          value={formData.businessType}
                          onChange={set("businessType")}
                          className={errors.businessType ? 'border-red-500' : ''}
                        >
                          <option value="">Select Business Type</option>
                          {types.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </BaseSelect>
                        <ErrorMessage error={errors.businessType} />
                      </div>
                    </div>

                    {/* Row 2 */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 w-full">
                      <div>
                        <Label htmlFor="industry">Industry</Label>
                        <BaseSelect
                          id="industry"
                          value={formData.industry}
                          onChange={set("industry")}
                          className={errors.industry ? 'border-red-500' : ''}
                        >
                          <option value="">Select Industry</option>
                          {industries.map((ind) => (
                            <option key={ind} value={ind}>
                              {ind}
                            </option>
                          ))}
                        </BaseSelect>
                        <ErrorMessage error={errors.industry} />
                      </div>

                      <div>
                        <Label htmlFor="ein">Federal Tax ID(EIN)</Label>
                        <BaseInput
                          id="ein"
                          value={formData.ein}
                          onChange={setEIN}
                          placeholder="12-3456789"
                          inputMode="numeric"
                          maxLength={10}
                          className={errors.ein ? 'border-red-500' : ''}
                        />
                        <ErrorMessage error={errors.ein} />
                      </div>
                    </div>

                    {/* Row 3 */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 w-full">
                      <div>
                        <Label htmlFor="yearEstablished">Year Established</Label>
                        <BaseInput
                          id="yearEstablished"
                          value={formData.yearEstablished}
                          onChange={setYear4}
                          placeholder="YYYY"
                          inputMode="numeric"
                          pattern="\d{4}"
                          maxLength={4}
                          className={errors.yearEstablished ? 'border-red-500' : ''}
                        />
                        <ErrorMessage error={errors.yearEstablished} />
                      </div>

                      <div>
                        <Label htmlFor="employees">Number of Employees</Label>
                        <BaseSelect
                          id="employees"
                          value={formData.employees}
                          onChange={set("employees")}
                          className={errors.employees ? 'border-red-500' : ''}
                        >
                          <option value="">Select</option>
                          {employees.map((e) => (
                            <option key={e} value={e}>
                              {e}
                            </option>
                          ))}
                        </BaseSelect>
                        <ErrorMessage error={errors.employees} />
                      </div>

                      <div>
                        <Label htmlFor="annualRevenue">Annual Revenue</Label>
                        <div className={errors.annualRevenue ? 'border-red-500 rounded-[6.75px]' : ''}>
                          <AddonInput
                            id="annualRevenue"
                            value={formData.annualRevenue}
                            onChange={setRevenue}
                            addon="$"
                            placeholder="250,000"
                            inputMode="numeric"
                          />
                        </div>
                        <ErrorMessage error={errors.annualRevenue} />
                      </div>
                    </div>

                    {/* Business Location (label + 4-inline fields) */}
                    <div className="mt-2 w-full">
                      <p className="mb-2 text-[12.3px] leading-[17.5px] text-[#717182]">
                        Business Location
                      </p>
                      <div className="space-y-2 sm:space-y-0 sm:grid sm:grid-cols-12 sm:gap-2">
                        <div className="sm:col-span-12 md:col-span-5">
                          <BaseInput
                            id="street"
                            aria-label="Street Address"
                            value={formData.street}
                            onChange={set("street")}
                            placeholder="Street Address"
                            className={errors.street ? 'border-red-500' : ''}
                          />
                          <ErrorMessage error={errors.street} />
                        </div>
                        <div className="sm:col-span-6 md:col-span-3">
                          <BaseInput
                            id="city"
                            aria-label="City"
                            value={formData.city}
                            onChange={set("city")}
                            placeholder="City"
                            className={errors.city ? 'border-red-500' : ''}
                          />
                          <ErrorMessage error={errors.city} />
                        </div>
                        <div className="sm:col-span-3 md:col-span-2">
                          <BaseSelect
                            id="state"
                            aria-label="State"
                            value={formData.state}
                            onChange={set("state")}
                            className={errors.state ? 'border-red-500' : ''}
                          >
                            <option value="">State</option>
                            {states.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </BaseSelect>
                          <ErrorMessage error={errors.state} />
                        </div>
                        <div className="sm:col-span-3 md:col-span-2">
                          <BaseInput
                            id="zip"
                            aria-label="Zip Code"
                            value={formData.zip}
                            onChange={set("zip")}
                            placeholder="Zip Code"
                            inputMode="numeric"
                            className={errors.zip ? 'border-red-500' : ''}
                          />
                          <ErrorMessage error={errors.zip} />
                        </div>
                      </div>
                    </div>

                    {/* Contact Person */}
                    <fieldset className="mt-2 rounded-[12px] border border-[#E6EAF2] p-4 sm:p-5 w-full">
                      <legend className="px-1 font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#717182]">
                        Contact Person Info
                      </legend>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <Label htmlFor="fullName">Full Name</Label>
                          <BaseInput
                            id="fullName"
                            value={formData.fullName}
                            onChange={set("fullName")}
                            className={errors.fullName ? 'border-red-500' : ''}
                          />
                          <ErrorMessage error={errors.fullName} />
                        </div>
                        <div>
                          <Label htmlFor="title">Title/Position</Label>
                          <BaseInput
                            id="title"
                            value={formData.title}
                            onChange={set("title")}
                          />
                        </div>

                        <div>
                          <Label htmlFor="phone">Phone Number</Label>
                          <div className={errors.phone ? 'border-red-500 rounded-[6.75px]' : ''}>
                            <AddonInput
                              id="phone"
                              value={formData.phone}
                              onChange={setPhone}
                              addon="+1"
                              placeholder="(555) 123-4567"
                              inputMode="tel"
                            />
                          </div>
                          <ErrorMessage error={errors.phone} />
                        </div>
                        <div>
                          <Label htmlFor="email">Email</Label>
                          <BaseInput
                            id="email"
                            value={formData.email}
                            onChange={set("email")}
                            type="email"
                            className={errors.email ? 'border-red-500' : ''}
                          />
                          <ErrorMessage error={errors.email} />
                        </div>
                      </div>
                    </fieldset>

                    {/* CTA */}
                    <div className="w-full">
                      <button
                        type="submit"
                        className="flex h-[41px] w-full items-center justify-center gap-[6px] rounded-[6.75px] bg-[#3D5FD1] px-4 font-[Segoe_UI_Symbol] text-[14px] leading-[21px] text-white transition-colors hover:bg-[#3453bf] active:bg-[#2d49ab]"
                      >
                        Get Started <ArrowRight className="h-[16px] w-[16px]" />
                      </button>

                      <div className="mt-3 text-center">
                        <div className="flex items-center justify-center gap-2 font-[Segoe_UI_Symbol] text-[11px] sm:text-[12px] leading-[14px] sm:leading-[16px] text-[#10B981]">
                          <ShieldCheck className="h-3 w-3 sm:h-4 sm:w-4" />
                          Only certified expert will assist you
                        </div>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
              {/* /card */}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default memo(BusinessInfo);
