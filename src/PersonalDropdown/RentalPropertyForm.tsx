import React, { useMemo, useState, useCallback } from "react";
import { Home, UserRound, ClipboardCheck, ShieldCheck, ArrowRight } from "lucide-react";
import StepProgressBar from "../components/StepProgressBar";
import type { Step } from "../components/StepProgressBar";
import HeaderBar from "../components/HeadersBar";
import AboutYouRenterForm from "./AboutYouRenterForm";
import ReviewAndSubmit from "./ReviewAndSubmit";
import StatsSatisfaction from "../components/StatsSatisfaction";

/* ----------------------- Utils ----------------------- */
const cn = (...parts: Array<string | undefined | false>) => parts.filter(Boolean).join(" ");

/* ----------------------- Types ----------------------- */
export type RentalFormValues = {
  propertyType: string;
  currentProvider: string;
  personalPropertyValue?: string;
  liabilityCoverage?: string;
  street?: string;
  city?: string;
  state?: string;
  zip?: string;
};

export type PersonalFormData = {
  firstName: string;
  lastName: string;
  dob: string;
  gender: string;
  ssn: string;
  phone: string;
  email: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  employment: string;
  occupation: string;
  income: string;
};

/* ----------------------- Small form primitives ----------------------- */
type FieldProps = {
  label: string;
  htmlFor?: string;
  required?: boolean;
  children: React.ReactNode;
  error?: string;
};

const Field = ({ label, htmlFor, children, error }: FieldProps) => (
  <div className="w-full">
    <label
      htmlFor={htmlFor}
      className="mb-1 block self-stretch text-[#364153] font-[Segoe_UI_Symbol] text-[14px] leading-[17.5px] font-normal"
    >
      {label}
    </label>
    {children}
    {error && (
      <p className="mt-1 text-[12px] text-rose-600" role="alert">
        {error}
      </p>
    )}
  </div>
);

/* ----------------------- Input styles (separate) ----------------------- */
/** Shared shell for inputs */
const inputShell =
  "block w-full h-[40px] sm:h-[33px] self-stretch rounded-[6.75px] border bg-white shadow-sm outline-none transition";
/** Shared focus for inputs */
const inputFocus = "focus:border-indigo-400 focus:ring-4 focus:ring-indigo-200";
/** Typography for text inputs */
const textInputTypography =
  "px-3 text-[13.5px] placeholder-[#99A1AF]";
/** Specific classes for text input */
const textInputClass = cn(inputShell, "border-[#E5E7EB]", textInputTypography, inputFocus);
/** Error variants */
const textInputError = "border-rose-500 focus:border-rose-500 focus:ring-rose-200";

/* Components with separate styles */
type TextInputProps = React.InputHTMLAttributes<HTMLInputElement> & { error?: boolean };
const TextInput: React.FC<TextInputProps> = ({ className, error, ...props }) => (
  <input {...props} className={cn(textInputClass, error && textInputError, className)} />
);

type SelectInputProps = React.SelectHTMLAttributes<HTMLSelectElement> & {
  error?: boolean;
  withChevron?: boolean;
  /** center selected value (native dropdown list alignment varies by OS/browser) */
  center?: boolean;
};

const SelectInput: React.FC<SelectInputProps> = ({
  className,
  error,
  withChevron = false,
  center = true,
  children,
  ...props
}) => {
  return (
    <div
      className={[
        "relative flex h-[40px] sm:h-[33px] px-[11.5px] py-[8px] items-center flex-[1_0_0]",
        "rounded-[6.75px] border bg-white",
        error ? "border-rose-500" : "border-[#E5E7EB]",
        error
          ? "focus-within:border-rose-500 focus-within:ring-4 focus-within:ring-rose-200"
          : "focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-200",
        "text-[#717182] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal text-center",
        center ? "justify-center [text-align-last:left]" : "",
        className,
      ].join(" ")}
    >
      <select
        {...props}
        className={[
          "w-full h-full appearance-none bg-transparent outline-none pl-[3px]",
          "text-center",
          withChevron ? "pr-8" : "",
        ].join(" ")}
      >
        {children}
      </select>

      {withChevron && (
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 15 15"
            className="w-[14px] h-[14px] opacity-50 text-[#717182]"
            fill="none"
          >
            <path
              d="M4 5.75L7.5 9.25L11 5.75"
              stroke="currentColor"
              strokeWidth="1.16667"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      )}
    </div>
  );
};

/* ----------------------- Constants ----------------------- */
const US_STATES = [
  { code: "AL", name: "Alabama" }, { code: "AK", name: "Alaska" }, { code: "AZ", name: "Arizona" },
  { code: "AR", name: "Arkansas" }, { code: "CA", name: "California" }, { code: "CO", name: "Colorado" },
  { code: "CT", name: "Connecticut" }, { code: "DE", name: "Delaware" }, { code: "FL", name: "Florida" },
  { code: "GA", name: "Georgia" }, { code: "HI", name: "Hawaii" }, { code: "ID", name: "Idaho" },
  { code: "IL", name: "Illinois" }, { code: "IN", name: "Indiana" }, { code: "IA", name: "Iowa" },
  { code: "KS", name: "Kansas" }, { code: "KY", name: "Kentucky" }, { code: "LA", name: "Louisiana" },
  { code: "ME", name: "Maine" }, { code: "MD", name: "Maryland" }, { code: "MA", name: "Massachusetts" },
  { code: "MI", name: "Michigan" }, { code: "MN", name: "Minnesota" }, { code: "MS", name: "Mississippi" },
  { code: "MO", name: "Missouri" }, { code: "MT", name: "Montana" }, { code: "NE", name: "Nebraska" },
  { code: "NV", name: "Nevada" }, { code: "NH", name: "New Hampshire" }, { code: "NJ", name: "New Jersey" },
  { code: "NM", name: "New Mexico" }, { code: "NY", name: "New York" }, { code: "NC", name: "North Carolina" },
  { code: "ND", name: "North Dakota" }, { code: "OH", name: "Ohio" }, { code: "OK", name: "Oklahoma" },
  { code: "OR", name: "Oregon" }, { code: "PA", name: "Pennsylvania" }, { code: "RI", name: "Rhode Island" },
  { code: "SC", name: "South Carolina" }, { code: "SD", name: "South Dakota" }, { code: "TN", name: "Tennessee" },
  { code: "TX", name: "Texas" }, { code: "UT", name: "Utah" }, { code: "VT", name: "Vermont" },
  { code: "VA", name: "Virginia" }, { code: "WA", name: "Washington" }, { code: "WV", name: "West Virginia" },
  { code: "WI", name: "Wisconsin" }, { code: "WY", name: "Wyoming" },
];

/* ----------------------- Step 1 ----------------------- */
export const RentalPropertyStep1: React.FC<{ onNext?: (data: RentalFormValues) => void }> = ({ onNext }) => {
  const [formData, setFormData] = useState<RentalFormValues>({
    propertyType: "", // start empty to show placeholder
    currentProvider: "",
    personalPropertyValue: "250,000",
    liabilityCoverage: "450,000",
    street: "",
    city: "",
    state: "",
    zip: "90001",
  });

  // --- NEW: touched + errors + submitted
  const [touched, setTouched] = useState<Record<keyof RentalFormValues, boolean>>({
    propertyType: false,
    currentProvider: false,
    personalPropertyValue: false,
    liabilityCoverage: false,
    street: false,
    city: false,
    state: false,
    zip: false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({ /* Empty block */ });
  const [submitted, setSubmitted] = useState(false);

  const markTouched = (field: keyof RentalFormValues) =>
    setTouched((t) => ({ ...t, [field]: true }));

  const handleChange =
    (field: keyof RentalFormValues) =>
      (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        let value = e.target.value;

        // Apply formatting based on field type
        switch (field) {
          case 'personalPropertyValue':
          case 'liabilityCoverage': {
            // Format currency input - remove non-digits, add commas
            const digits = value.replace(/[^\d]/g, '');
            if (digits) {
              const num = parseInt(digits);
              if (num <= 99999999) { // Max 99,999,999
                value = num.toLocaleString('en-US');
              } else {
                return; // Don't update if exceeds max
              }
            } else {
              value = '';
            }
            break;
          }
          case 'street': {
            // Limit street address length
            value = value.slice(0, 100);
            break;
          }
          case 'city': {
            // Only letters, spaces, hyphens, apostrophes for city
            value = value.replace(/[^A-Za-z\s'-]/g, '').slice(0, 50);
            break;
          }
          case 'zip': {
            // Only digits and hyphens for ZIP, max 10 chars
            value = value.replace(/[^\d-]/g, '').slice(0, 10);
            break;
          }
          case 'currentProvider': {
            // Limit provider name length
            value = value.slice(0, 100);
            break;
          }
        }

        setFormData((prev) => ({ ...prev, [field]: value }));
        if ((submitted || touched[field]) && errors[field]) {
          // re-validate this single field
          const fieldErr = validateField(field, value);
          setErrors((p) => ({ ...p, [field]: fieldErr || "" }));
        }
      };

  const handleBlur =
    (field: keyof RentalFormValues) =>
      () => {
        markTouched(field);
        const fieldErr = validateField(field, formData[field] ?? "");
        setErrors((p) => ({ ...p, [field]: fieldErr || "" }));
      };

  // --- Validation helpers
  const zipRe = /^(\d{5})(-\d{4})?$/;

  const isEmpty = (v?: string) => !v || !v.trim();
  const normalizeMoney = (v?: string) => (v ? v.replace(/^\$\s*/, "").replace(/,/g, "").trim() : v);
  const moneyValid = (v?: string) => {
    const val = normalizeMoney(v);
    if (!val) return false;
    const num = parseFloat(val);
    return !isNaN(num) && num >= 1000 && num <= 99999999;
  };

  const isValidCity = (v?: string) => {
    if (!v) return false;
    return /^[A-Za-z\s'-]{2,50}$/.test(v.trim());
  };

  const isValidStreet = (v?: string) => {
    if (!v) return false;
    return v.trim().length >= 5 && v.trim().length <= 100;
  };

  function validateField(field: keyof RentalFormValues, rawValue: string): string | null {
    const value = rawValue ?? "";

    switch (field) {
      case "propertyType":
        if (isEmpty(value)) return "Property type is required";
        break;

      case "personalPropertyValue":
        if (isEmpty(value)) return "Personal property value is required";
        if (!moneyValid(value)) {
          const num = parseFloat(normalizeMoney(value) || '0');
          if (num < 1000) return "Minimum value is $1,000";
          if (num > 99999999) return "Maximum value is $99,999,999";
          return "Enter a valid amount (e.g., 250,000)";
        }
        break;

      case "liabilityCoverage":
        if (isEmpty(value)) return "Liability coverage is required";
        if (!moneyValid(value)) {
          const num = parseFloat(normalizeMoney(value) || '0');
          if (num < 1000) return "Minimum coverage is $1,000";
          if (num > 99999999) return "Maximum coverage is $99,999,999";
          return "Enter a valid amount (e.g., 450,000)";
        }
        break;

      case "street":
        if (isEmpty(value)) return "Street address is required";
        if (!isValidStreet(value)) {
          if (value.trim().length < 5) return "Street address must be at least 5 characters";
          if (value.trim().length > 100) return "Street address cannot exceed 100 characters";
        }
        break;

      case "city":
        if (isEmpty(value)) return "City is required";
        if (!isValidCity(value)) {
          if (value.trim().length < 2) return "City must be at least 2 characters";
          if (value.trim().length > 50) return "City cannot exceed 50 characters";
          return "Only letters, spaces, hyphens and apostrophes allowed";
        }
        break;

      case "state":
        if (isEmpty(value)) return "State is required";
        break;

      case "zip":
        if (isEmpty(value)) return "ZIP code is required";
        if (!zipRe.test(value)) return "Enter valid ZIP code (5 digits or ZIP+4)";
        break;

      case "currentProvider":
        // Optional field - only validate if provided
        if (value && value.trim().length > 100) {
          return "Provider name cannot exceed 100 characters";
        }
        break;
    }

    return null;
  }

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = { /* Empty block */ };
    (Object.keys(formData) as (keyof RentalFormValues)[]).forEach((k) => {
      const err = validateField(k, formData[k] ?? "");
      if (err) newErrors[k] = err;
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    // mark all as touched so messages render consistently
    setTouched({
      propertyType: true,
      currentProvider: true,
      personalPropertyValue: true,
      liabilityCoverage: true,
      street: true,
      city: true,
      state: true,
      zip: true,
    });
    if (!validateForm()) return;
    const norm = (v?: string) => (v ? normalizeMoney(v) : v);
    onNext?.({
      ...formData,
      personalPropertyValue: norm(formData.personalPropertyValue),
      liabilityCoverage: norm(formData.liabilityCoverage),
    });
  };

  const showErr = (field: keyof RentalFormValues) =>
    (submitted || touched[field]) ? errors[field] : "";

  return (
    <div className="w-full min-h-screen bg-[#F7F8FA] pb-8">
      {/* Title + Form container */}
      <div className="mx-auto max-w-[720px] px-4 sm:px-6 lg:px-8 lg:mt-[-27px]">
        <div className="pt-4 sm:pt-6 lg:pt-8 mb-6 sm:mb-8 text-center">
          <h1 className="self-stretch text-center text-[#101828] font-[Segoe_UI_Symbol] text-[24px] sm:text-[28px] md:text-[31.5px] leading-[28px] sm:leading-[32px] md:leading-[35px] font-normal px-2">
            Tell us about your rental property
          </h1>

          <p className="mt-2 flex flex-wrap items-center justify-center gap-1 text-[#4A5565] font-[Segoe_UI_Symbol] text-[12px] sm:text-[13.891px] leading-[18px] sm:leading-[21px] font-normal px-2">
            <span className="text-center">We just need your address & a few basic details.</span>
            <span className="shrink-0 inline-flex items-center px-1 align-middle">
              <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 11 11" fill="none">
                <path
                  d="M1.75003 6.12516C1.66724 6.12545 1.58607 6.10223 1.51594 6.05822C1.44582 6.0142 1.38963 5.95119 1.35389 5.87651C1.31816 5.80183 1.30434 5.71854 1.31406 5.63633C1.32377 5.55411 1.35662 5.47633 1.40878 5.41204L5.74003 0.949538C5.77252 0.912036 5.81679 0.886694 5.86558 0.877671C5.91437 0.868648 5.96478 0.876481 6.00853 0.899883C6.05229 0.923286 6.08678 0.960868 6.10636 1.00646C6.12594 1.05205 6.12944 1.10295 6.11628 1.15079L5.27628 3.78454C5.25151 3.85083 5.24319 3.92214 5.25204 3.99235C5.26088 4.06257 5.28663 4.12959 5.32707 4.18766C5.3675 4.24574 5.42143 4.29314 5.48421 4.3258C5.54699 4.35845 5.61676 4.37539 5.68753 4.37516H8.75003C8.83282 4.37488 8.91399 4.3981 8.98411 4.44211C9.05423 4.48612 9.11043 4.54913 9.14616 4.62381C9.1819 4.69849 9.19571 4.78178 9.186 4.864C9.17628 4.94622 9.14344 5.02399 9.09128 5.08829L4.76003 9.55079C4.72754 9.58829 4.68326 9.61363 4.63447 9.62265C4.58568 9.63168 4.53527 9.62385 4.49152 9.60044C4.44777 9.57704 4.41327 9.53946 4.39369 9.49387C4.37411 9.44827 4.37062 9.39738 4.38378 9.34954L5.22378 6.71579C5.24855 6.6495 5.25686 6.57819 5.24802 6.50797C5.23917 6.43776 5.21343 6.37074 5.17299 6.31266C5.13255 6.25459 5.07863 6.20719 5.01584 6.17453C4.95306 6.14187 4.88329 6.12493 4.81253 6.12516H1.75003Z"
                  stroke="#EFB100"
                  strokeWidth="0.875"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span className="shrink-0 text-[#009689] font-[Segoe_UI_Symbol] text-[14px] leading-[14px]">Renew in just</span>
            <span className="shrink-0 text-[#009689] font-inter text-[14px] leading-[14px] font-bold">1 minute</span>
          </p>
        </div>

        {/* Centered form */}
        <div className="mx-auto max-w-[588px] px-2 sm:px-4 lg:px-6">
          <form
            onSubmit={handleSubmit}
            className="mx-auto w-full lg:mt-[-10px] flex flex-col items-start gap-[2px] self-stretch rounded-[12.75px] bg-white shadow-[0_8px_10px_-6px_rgba(0,0,0,0.10)] pt-[20px] sm:pt-[27px] pb-[20px] sm:pb-[28px] px-[16px] sm:px-[28px]"
            noValidate
          >
            {/* Top row */}
            <div className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-2 w-full">
              <Field label="Property Type" required htmlFor="property-type" error={showErr("propertyType")}>
                <SelectInput
                  id="property-type"
                  aria-label="Property Type"
                  withChevron
                  error={!!showErr("propertyType")}
                  value={formData.propertyType}
                  onChange={handleChange("propertyType")}
                  onBlur={handleBlur("propertyType")}
                  center
                >
                  <option value="" disabled>
                    Select Property Type
                  </option>
                  <option value="Apartment">Apartment</option>
                  <option value="Condo">Condo</option>
                  <option value="Single Family">Single Family</option>
                  <option value="Townhome">Townhome</option>
                </SelectInput>
              </Field>

              <Field label="Current Renters Insurance Provider" htmlFor="current-provider">
                <TextInput
                  id="current-provider"
                  className="h-[33px] self-stretch rounded-[6.75px] border border-[#E5E7EB] bg-white px-3"
                  placeholder="State Farm, Allstate, etc."
                  maxLength={100}
                  value={formData.currentProvider}
                  onChange={handleChange("currentProvider")}
                  onBlur={handleBlur("currentProvider")}
                />
              </Field>
            </div>

            {/* Money row */}
            <div className="mt-3 sm:mt-4 w-full grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-2">
              {/* Personal Property Value */}
              <Field label="Personal Property Value" required htmlFor="personal-property" error={showErr("personalPropertyValue")}>
                <div className="flex w-full overflow-hidden rounded-[6.75px] border border-[#E5E7EB] bg-white focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-200">
                  <span className="flex bg-[#F9FAFB]  w-[32px] sm:w-[29px] h-[40px] sm:h-[33px] flex-col justify-center shrink-0 text-center text-[#99A1AF] font-[Segoe_UI_Symbol] text-[14px] leading-[17.5px]">
                    $
                  </span>
                  <TextInput
                    id="personal-property"
                    className="h-[40px] sm:h-[33px] flex-1 rounded-none border-0 shadow-none focus:border-transparent focus:ring-0 px-3
                      placeholder:text-[#99A1AF]
                      placeholder:font-[Segoe_UI_Symbol]
                      placeholder:text-[14px]
                      placeholder:leading-[17.5px]
                      placeholder:font-normal"
                    inputMode="numeric"
                    placeholder="250,000"
                    value={formData.personalPropertyValue}
                    onChange={handleChange("personalPropertyValue")}
                    onBlur={handleBlur("personalPropertyValue")}
                    error={!!showErr("personalPropertyValue")}
                  />
                </div>
              </Field>

              {/* Liability Coverage Amount */}
              <Field label="Liability Coverage Amount" required htmlFor="liability-coverage" error={showErr("liabilityCoverage")}>
                <div className="flex w-full overflow-hidden rounded-[6.75px] border border-[#E5E7EB] bg-white focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-200">
                  <span className="flex bg-[#F9FAFB]  w-[32px] sm:w-[29px] h-[40px] sm:h-[33px] flex-col justify-center shrink-0 text-center text-[#99A1AF] font-[Segoe_UI_Symbol] text-[14px] leading-[17.5px]">
                    $
                  </span>
                  <TextInput
                    id="liability-coverage"
                    className="h-[40px] sm:h-[33px] flex-1 rounded-none border-0 shadow-none focus:border-transparent focus:ring-0 px-3
                      placeholder:text-[#99A1AF]
                      placeholder:font-[Segoe_UI_Symbol]
                      placeholder:text-[14px]
                      placeholder:leading-[17.5px]
                      placeholder:font-normal"
                    inputMode="numeric"
                    placeholder="450,000"
                    value={formData.liabilityCoverage}
                    onChange={handleChange("liabilityCoverage")}
                    onBlur={handleBlur("liabilityCoverage")}
                    error={!!showErr("liabilityCoverage")}
                  />
                </div>
              </Field>
            </div>

            {/* Address group */}
            <fieldset className="mt-4 sm:mt-5 w-full rounded-xl sm:rounded-2xl border border-[#E5E7EB] p-3 sm:p-4 shadow-sm">
              <legend className="bg-white px-2 text-[11px] sm:text-[12.5px] text-gray-500">Property Address</legend>
              <div className="mt-1 w-full grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-2">
                <Field label="Street Address" required htmlFor="street" error={showErr("street")}>
                  <TextInput
                    id="street"
                    placeholder="123 Main Street"
                    maxLength={100}
                    value={formData.street}
                    onChange={handleChange("street")}
                    onBlur={handleBlur("street")}
                    error={!!showErr("street")}
                  />
                </Field>
                <Field label="City" required htmlFor="city" error={showErr("city")}>
                  <TextInput
                    id="city"
                    placeholder="Los Angeles"
                    maxLength={50}
                    value={formData.city}
                    onChange={handleChange("city")}
                    onBlur={handleBlur("city")}
                    error={!!showErr("city")}
                  />
                </Field>
                <Field label="State" required htmlFor="state" error={showErr("state")}>
                  <SelectInput
                    id="state"
                    aria-label="State"
                    value={formData.state}
                    onChange={handleChange("state")}
                    onBlur={handleBlur("state")}
                    withChevron
                    center
                    error={!!showErr("state")}
                  >
                    <option value="" disabled>
                      Select State
                    </option>
                    {US_STATES.map((s) => (
                      <option value={s.code} key={s.code}>
                        {s.name}
                      </option>
                    ))}
                  </SelectInput>
                </Field>
                <Field label="ZIP Code" required htmlFor="zip" error={showErr("zip")}>
                  <TextInput
                    id="zip"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="90001"
                    value={formData.zip}
                    onChange={handleChange("zip")}
                    onBlur={handleBlur("zip")}
                    error={!!showErr("zip")}
                  />
                </Field>
              </div>
            </fieldset>

            {/* CTA */}
            <button
              type="submit"
              className="flex h-[41px] w-full justify-center items-center gap-[1px] self-stretch
             px-4 py-[10px] sm:px-[194px]
             rounded-[6.75px] bg-[#3D5FD1] text-white
             font-['Segoe_UI_Symbol'] text-[14px] leading-[21px] font-[400] mt-6"
            >
              Get Started <ArrowRight className="h-4 w-4" />
            </button>



            <div className="mt-2 sm:mt-3 w-full flex items-center justify-center gap-2 text-xs sm:text-sm text-emerald-600">
              <ShieldCheck className="h-3 w-3 sm:h-4 sm:w-4" />
              <span>Only certified expert will assist you</span>
            </div>
          </form>

          <p className="mt-4 sm:mt-5 text-center font-[Segoe_UI_Symbol] text-[11px] sm:text-[12.3px] leading-[16px] sm:leading-[17.5px] text-[#009689] px-2">
            By clicking, you agree to our{" "}
            <a className="underline decoration-solid text-[#3D5FD1]" href="#">Privacy Policy</a>,{" "}
            <a className="underline decoration-solid text-[#3D5FD1]" href="#">Terms of Use</a> &{" "}
            <a className="underline decoration-solid text-[#3D5FD1]" href="#">+ Disclaimers</a>
          </p>

        </div>
      </div>
      <div className="mt-8">
        <StatsSatisfaction />
      </div>
    </div>
  );
};

/* ----------------------- Flow scaffold with stepper ----------------------- */
export type StepIdx = 0 | 1 | 2;

const ProgressScaffold: React.FC<{ current: StepIdx; children: React.ReactNode }> = ({ current, children }) => {
  const steps: Step[] = useMemo(
    () => [
      { label: "Rental Property Info", Icon: Home },
      { label: "About You", Icon: UserRound },
      { label: "Review & Submit", Icon: ClipboardCheck },
    ],
    []
  );

  return (
    <>
      <HeaderBar />
      <div className="w-full bg-[#F7F8FA] min-h-screen">
        <StepProgressBar currentStep={current} steps={steps} />
        {children}
      </div>
    </>
  );
};

const RentalPropertyFlow: React.FC = () => {
  const [step, setStep] = useState<StepIdx>(0);
  const [propertyData, setPropertyData] = useState<RentalFormValues | null>(null);
  const [personalData, setPersonalData] = useState<PersonalFormData | null>(null);

  const handlePropertyNext = useCallback((data: RentalFormValues) => {
    setPropertyData(data);
    setStep(1);
  }, []);

  const handlePersonalNext = useCallback((data: PersonalFormData) => {
    setPersonalData(data);
    setStep(2);
  }, []);

  const handleBackToProperty = useCallback(() => {
    setStep(0);
  }, []);

  const handleBackToPersonal = useCallback(() => {
    setStep(1);
  }, []);

  const transformedData = useMemo(() => {
    if (!propertyData || !personalData) return null;

    return {
      property: {
        propertyType: propertyData.propertyType,
        personalPropertyValue: `$${propertyData.personalPropertyValue}`,
        liabilityCoverageAmount: `$${propertyData.liabilityCoverage}`,
        propertyAddress: `${propertyData.street}, ${propertyData.city}, ${propertyData.state} - ${propertyData.zip}`,
        currentInsuranceProvider: propertyData.currentProvider || "None"
      },
      about: {
        ownerName: `${personalData.firstName} ${personalData.lastName}`,
        dobMasked: personalData.dob ? `**/**/****` : "",
        gender: personalData.gender,
        phone: personalData.phone,
        emailMasked: personalData.email ? `***${personalData.email.slice(-10)}` : "",
        ssnMasked: personalData.ssn ? `*****${personalData.ssn.slice(-4)}` : "",
        address: personalData.street ? `${personalData.street}, ${personalData.city}, ${personalData.state} - ${personalData.zip}` : "",
        employmentType: personalData.employment,
        occupation: personalData.occupation,
        annualIncome: personalData.income ? `$${personalData.income}` : ""
      }
    };
  }, [propertyData, personalData]);

  const handleSubmit = useCallback(() => {
    // final guard (in case downstream consumers call submit directly)
    if (!propertyData || !personalData) {
      // send user back to the first missing step
      setStep(!propertyData ? 0 : 1);
      return;
    }
    // Handle final submission here
    // eslint-disable-next-line no-console
    console.log("Form submitted!", transformedData);
  }, [propertyData, personalData, transformedData]);


  return (
    <ProgressScaffold current={step}>
      {step === 0 ? (
        <RentalPropertyStep1 onNext={handlePropertyNext} />
      ) : step === 1 ? (
        <AboutYouRenterForm
          propertyData={propertyData || undefined}
          onContinue={handlePersonalNext}
          onBack={handleBackToProperty}
        />
      ) : (
        transformedData ? (
          <ReviewAndSubmit
            data={transformedData}
            onEditProperty={handleBackToProperty}
            onEditAbout={handleBackToPersonal}
            onSubmit={handleSubmit}
            onBack={handleBackToPersonal}
          />
        ) : (
          <div className="p-8 text-center">
            <h2 className="text-2xl font-semibold">Loading...</h2>
          </div>
        )
      )}
    </ProgressScaffold>
  );
};

export default RentalPropertyFlow;
