/* HomeQuoteStep1.tsx — Flow with working progress bar */
import React, { memo, useCallback, useMemo, useState } from "react";
import { Home, UserRound, ClipboardCheck, Check, ArrowRight } from "lucide-react";
import StepProgressBar from "../../components/StepProgressBar";
import type { Step } from "../../components/StepProgressBar";
import HeaderBar from "../../components/HeadersBar";
import AboutYouStep from "./AboutYouStep";
import ReviewSubmit from "./ReviewSubmit";

/* ---------- Types ---------- */
export type PropertyPayload = {
  propertyType: "Single Family" | "Multi-Family" | "Condo";
  yearBuilt: string;
  homeValue: string;
  squareFootage: string;
  currentProvider: string;
  address: { street: string; city: string; state: string; zip: string };
  securityFeatures: string[];
};

export type ApplicantFormData = {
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

/* Use AboutYouStep with typed props */
type AboutYouStepProps = {
  onBack: () => void;
  onContinue: (data: ApplicantFormData) => void;
  onEdit?: () => void;
  propertySummary?: PropertyPayload;
};
const AboutYou = AboutYouStep as unknown as React.ComponentType<AboutYouStepProps>;

/* ---------- Small, memoized building blocks ---------- */
type PillProps = { label: string; checked: boolean; onSelect: () => void };

/** Radio-like pill for choices */
const Pill = memo<PillProps>(({ label, checked, onSelect }) => (
  <button
    type="button"
    onClick={onSelect}
    aria-pressed={checked}
    className={[
      "group w-full h-[33px] px-[11px] pr-[12px]",
      "flex items-center justify-between",
      "rounded-[10px] border transition-colors",
      "font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px]",
      checked
        ? "bg-white text-indigo-600 border-indigo-500 ring-1 ring-indigo-200"
        : "bg-[#F9FAFB] text-[#717182] border-[#E5E7EB] hover:border-indigo-300",
      "focus:outline-none focus:ring-2 focus:ring-indigo-300",
    ].join(" ")}
  >
    <span className="truncate">{label}</span>
    <span
      className={[
        "grid place-items-center shrink-0",
        "w-[19px] h-[18px] rounded-full border-2",
        checked ? "border-indigo-500" : "border-gray-400",
      ].join(" ")}
    >
      <span
        className={[
          "rounded-full transition-all",
          checked ? "w-[10px] h-[10px] bg-indigo-600" : "w-[10px] h-[10px] bg-transparent",
        ].join(" ")}
      />
    </span>
  </button>
));
Pill.displayName = "Pill";

type BoxProps = { label: string; checked: boolean; onToggle: () => void };
const CheckBox: React.FC<BoxProps> = ({ label, checked, onToggle }) => (
  <label
    className={[
      "flex h-[33px] w-full items-center gap-3 px-[11.5px]",
      "rounded-[6.75px] border bg-white cursor-pointer select-none",
      checked ? "border-indigo-500 ring-2 ring-indigo-200" : "border-[#E5E7EB] hover:border-indigo-300",
    ].join(" ")}
  >
    <input type="checkbox" checked={checked} onChange={onToggle} className="hidden" />
    <span
      className={[
        "grid place-content-center w-[18px] h-[18px] rounded-[4px] border aspect-square",
        checked ? "bg-indigo-600 border-indigo-600" : "bg-white border-gray-300",
      ].join(" ")}
    >
      {checked && <Check className="w-3 h-3 text-white" />}
    </span>
    <span className="flex-1 min-w-0 truncate whitespace-nowrap text-[#717182] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px]">
      {label}
    </span>
  </label>
);
CheckBox.displayName = "CheckBox";

/* ----------------------- Step 0: Property Info form ---------------------------- */
type PropertyType = "Single Family" | "Multi-Family" | "Condo";

type FormErrors = {
  year?: string;
  homeValue?: string;
  sqft?: string;
  street?: string;
  city?: string;
  state?: string;
  zip?: string;
};

export const HomeQuoteStep1: React.FC<{ onNext?: (data: PropertyPayload) => void }> = ({ onNext }) => {
  const [ptype, setPtype] = useState<PropertyType>("Single Family");
  const [year, setYear] = useState("");
  const [homeValue, setHomeValue] = useState("$ 450,000");
  const [sqft, setSqft] = useState("");
  const [provider, setProvider] = useState("");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [stateUS, setStateUS] = useState("");
  const [zip, setZip] = useState("");
  const [errors, setErrors] = useState<FormErrors>({ /* Empty block */ });
  const [submitted, setSubmitted] = useState(false);

  const secList = useMemo(
    () => [
      "Security System",
      "Burglar Alarm",
      "Smoke Detectors",
      "Security Cameras",
      "Motion Sensors",
      "Deadbolt Locks",
      "Smart Locks",
      "Video Doorbell",
      "Fire Alarm System",
    ],
    []
  );
  const [secChecked, setSecChecked] = useState<Record<string, boolean>>({ /* Empty block */ });
  const toggleSec = useCallback((k: string) => setSecChecked((m) => ({ ...m, [k]: !m[k] })), []);

  const years = useMemo(() => {
    const now = new Date().getFullYear();
    return Array.from({ length: 120 }, (_, i) => String(now - i));
  }, []);

  const states = useMemo(
    () => [
      "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA", "HI", "IA", "ID", "IL", "IN", "KS", "KY", "LA",
      "MA", "MD", "ME", "MI", "MN", "MO", "MS", "MT", "NC", "ND", "NE", "NH", "NJ", "NM", "NV", "NY", "OH", "OK",
      "OR", "PA", "RI", "SC", "SD", "TN", "TX", "UT", "VA", "VT", "WA", "WI", "WV", "WY",
    ],
    []
  );

  const formatCurrency = (value: string): string => {
    const digits = value.replace(/[^\d]/g, '');
    if (!digits) return '';
    const num = parseInt(digits);
    return `$ ${num.toLocaleString('en-US')}`;
  };

  const formatSquareFootage = (value: string): string => {
    const digits = value.replace(/[^\d]/g, '');
    if (!digits) return '';
    const num = parseInt(digits);
    return num.toLocaleString('en-US');
  };

  const validateForm = useCallback((): boolean => {
    const newErrors: FormErrors = { /* Empty block */ };

    // Year validation
    if (!year) {
      newErrors.year = "Year built is required";
    } else {
      const yearNum = parseInt(year);
      const currentYear = new Date().getFullYear();
      if (yearNum < 1800 || yearNum > currentYear) {
        newErrors.year = `Year must be between 1800 and ${currentYear}`;
      }
    }

    // Home value validation
    if (!homeValue.trim()) {
      newErrors.homeValue = "Home value is required";
    } else {
      const digits = homeValue.replace(/[^\d]/g, '');
      const value = parseInt(digits);
      if (!digits || value < 10000) {
        newErrors.homeValue = "Home value must be at least $10,000";
      } else if (value > 50000000) {
        newErrors.homeValue = "Home value cannot exceed $50,000,000";
      }
    }

    // Square footage validation
    if (!sqft.trim()) {
      newErrors.sqft = "Square footage is required";
    } else {
      const digits = sqft.replace(/[^\d]/g, '');
      const value = parseInt(digits);
      if (!digits || value < 100) {
        newErrors.sqft = "Square footage must be at least 100 sq ft";
      } else if (value > 100000) {
        newErrors.sqft = "Square footage cannot exceed 100,000 sq ft";
      }
    }

    // Street address validation
    if (!street.trim()) {
      newErrors.street = "Street address is required";
    } else if (street.trim().length < 5) {
      newErrors.street = "Street address must be at least 5 characters";
    } else if (!/^[a-zA-Z0-9\s.,#-]+$/.test(street.trim())) {
      newErrors.street = "Street address contains invalid characters";
    }

    // City validation
    if (!city.trim()) {
      newErrors.city = "City is required";
    } else if (city.trim().length < 2) {
      newErrors.city = "City must be at least 2 characters";
    } else if (!/^[a-zA-Z\s.-]+$/.test(city.trim())) {
      newErrors.city = "City can only contain letters, spaces, periods, and hyphens";
    }

    // State validation
    if (!stateUS) {
      newErrors.state = "State is required";
    }

    // ZIP code validation
    if (!zip.trim()) {
      newErrors.zip = "ZIP code is required";
    } else if (!/^\d{5}$/.test(zip.replace(/[^\d]/g, ''))) {
      newErrors.zip = "ZIP code must be exactly 5 digits";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [year, homeValue, sqft, street, city, stateUS, zip]);

  const onSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setSubmitted(true);

      if (!validateForm()) return;

      const payload: PropertyPayload = {
        propertyType: ptype,
        yearBuilt: year,
        homeValue,
        squareFootage: sqft,
        currentProvider: provider,
        address: { street, city, state: stateUS, zip },
        securityFeatures: Object.keys(secChecked).filter((k) => secChecked[k]),
      };
      onNext?.(payload);
    },
    [ptype, year, homeValue, sqft, provider, street, city, stateUS, zip, secChecked, onNext, validateForm]
  );

  return (
    <div className="w-full min-h-screen bg-[#F7F8FA] pb-8">
      {/* Title + Form container (max content width 650, centered) */}
      <div className="mx-auto max-w-[720px] px-4 sm:px-6">
        <div className="mt-1 sm:mt-1 text-center">
          <h1 className="self-stretch text-center text-[#101828] font-[Segoe_UI_Symbol] text-[31.5px] leading-[35px] font-normal">
            Tell us about your home
          </h1>

          <p className="mt-2 text-center text-[#4A5565] font-[Segoe_UI_Symbol] text-[13.891px] leading-[21px] font-normal">
            We just need your address &amp; a few basic details.
            <span className="text-amber-500 w-[10.5px] flex-[1_0_0] px-1">⚡</span>
            <span className="text-[#009689] font-[Segoe_UI_Symbol] text-[14px] leading-[14px] font-normal">
              {" "}Renew in just{" "}
            </span>
            <span className="text-[#009689] font-inter text-[14px] leading-[14px] font-bold">2 minutes</span>
          </p>
        </div>

        {/* Centered, fixed-width form like the screenshot */}
        <div className="mx-auto max-w-[650px] px-4 sm:px-6">
          <form
            onSubmit={onSubmit}
            className={[
              "mt-6 mb-10 w-full",
              "flex flex-col items-start self-stretch",
              "pt-[27px] pb-[28px] px-[28px]",
              "gap-[13px]",
              "rounded-[12.75px] bg-white",
              "shadow-[0_8px_10px_-6px_rgba(0,0,0,0.10)]",
            ].join(" ")}
          >
            {/* Property Type */}
            <section className="w-full">
              <label className="block mb-2 self-stretch text-[#364153] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px]">
                Property Type
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-[13px]">
                {(["Single Family", "Multi-Family", "Condo"] as PropertyType[]).map((t) => (
                  <Pill key={t} label={t} checked={ptype === t} onSelect={() => setPtype(t)} />
                ))}
              </div>
            </section>

            {/* Year / Value / Sq Ft */}
            <section className="w-full">
              <div className="grid gap-[13px] sm:grid-cols-3">
                {/* Year Built */}
                <div>
                  <label className="block mb-1 text-[#364153] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] self-stretch">
                    Year Built
                  </label>
                  <div className="relative">
                    <select
                      value={year}
                      onChange={(e) => {
                        setYear(e.target.value);
                        if (submitted) setErrors(prev => ({ ...prev, year: undefined }));
                      }}
                      className={[
                        "appearance-none w-full h-[33px] px-[11.5px] py-[8px]",
                        "rounded-[6.75px] border bg-white",
                        "font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px]",
                        "text-[#717182] focus:text-[#101828]",
                        "focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200",
                        submitted && errors.year ? "border-red-500" : "border-[#E5E7EB]",
                      ].join(" ")}
                    >
                      <option value="" disabled>
                        Select Year
                      </option>
                      {years.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                    {submitted && errors.year && <p className="mt-1 text-xs text-red-600">{errors.year}</p>}
                    {/* caret */}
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
                </div>

                {/* Home Value */}
                <div>
                  <label className="block mb-1 text-[#364153] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] self-stretch">
                    Home Value
                  </label>
                  <input
                    value={homeValue}
                    onChange={(e) => {
                      const formatted = formatCurrency(e.target.value);
                      setHomeValue(formatted);
                      if (submitted) setErrors(prev => ({ ...prev, homeValue: undefined }));
                    }}
                    placeholder="$ 450,000"
                    className={[
                      "w-full h-[33px] px-[11.5px] py-[8px] flex items-center self-stretch",
                      "rounded-[6.75px] border bg-white",
                      "text-[#101828] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px]",
                      "placeholder:text-[#99A1AF]",
                      "focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200",
                      submitted && errors.homeValue ? "border-red-500" : "border-[#E5E7EB]",
                    ].join(" ")}
                  />
                  {submitted && errors.homeValue && <p className="mt-1 text-xs text-red-600">{errors.homeValue}</p>}
                </div>

                {/* Square Footage */}
                <div>
                  <label className="block mb-1 text-[#364153] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] self-stretch">
                    Square Footage
                  </label>
                  <input
                    value={sqft}
                    onChange={(e) => {
                      const formatted = formatSquareFootage(e.target.value);
                      setSqft(formatted);
                      if (submitted) setErrors(prev => ({ ...prev, sqft: undefined }));
                    }}
                    placeholder="e.g., 1,800"
                    className={[
                      "w-full h-[33px] px-[11.5px] py-[8px] self-stretch",
                      "rounded-[6.75px] border bg-white",
                      "text-[#101828] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px]",
                      "placeholder:text-[#99A1AF]",
                      "focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200",
                      submitted && errors.sqft ? "border-red-500" : "border-[#E5E7EB]",
                    ].join(" ")}
                  />
                  {submitted && errors.sqft && <p className="mt-1 text-xs text-red-600">{errors.sqft}</p>}
                </div>
              </div>
            </section>

            {/* Current Provider */}
            <section className="w-full">
              <label className="block mb-1 self-stretch font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#364153]">
                Current Insurance Provider{" "}
                <span className="text-[#99A1AF]">(If any)</span>
              </label>
              <input
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
                placeholder="Type your provider"
                className={[
                  "w-full h-[33px] self-stretch px-[11.5px] py-[8px]",
                  "rounded-[6.75px] border border-[#E5E7EB] bg-white",
                  "font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#101828]",
                  "focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200",
                ].join(" ")}
              />
            </section>

            {/* Property Address (fieldset card) */}
            <section className="w-full">
              <div className="mt-3 relative w-full bg-white flex flex-col items-start px-[28px] pt-[10px] pb-[28px] rounded-[20px] border border-[#E5E7EB]">
                <span className="absolute -top-2 left-[20px] px-2 bg-white text-[#717182] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px]">
                  Property Address
                </span>

                <div className="w-full pt-[5px] space-y-[13px]">
                  <div className="grid sm:grid-cols-2 gap-[13px] text-left">
                    <div>
                      <label className="block mb-1 text-[#364153] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] self-stretch">
                        Street Address
                      </label>
                      <input
                        value={street}
                        onChange={(e) => {
                          const value = e.target.value.slice(0, 100); // Limit to 100 characters
                          setStreet(value);
                          if (submitted) setErrors(prev => ({ ...prev, street: undefined }));
                        }}
                        placeholder="Enter street address"
                        className={`w-full self-stretch h-[33px] rounded-[6.75px] border bg-white px-[11.5px] py-[8px] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#101828] placeholder:text-[#99A1AF] focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 ${submitted && errors.street ? "border-red-500" : "border-[#E5E7EB]"
                          }`}
                      />
                      {submitted && errors.street && <p className="mt-1 text-xs text-red-600">{errors.street}</p>}
                    </div>
                    <div>
                      <label className="block mb-1 text-[#364153] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] self-stretch">
                        City
                      </label>
                      <input
                        value={city}
                        onChange={(e) => {
                          const value = e.target.value.replace(/[^a-zA-Z\s.-]/g, '').slice(0, 50);
                          setCity(value);
                          if (submitted) setErrors(prev => ({ ...prev, city: undefined }));
                        }}
                        placeholder="City"
                        className={`w-full h-[33px] self-stretch rounded-[6.75px] border bg-white px-[11.5px] py-[8px] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#101828] placeholder:text-[#99A1AF] focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 ${submitted && errors.city ? "border-red-500" : "border-[#E5E7EB]"
                          }`}
                      />
                      {submitted && errors.city && <p className="mt-1 text-xs text-red-600">{errors.city}</p>}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-[13px]">
                    <div>
                      <label className="block mb-1 text-[#364153] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] self-stretch">
                        State
                      </label>
                      <div className="relative">
                        <select
                          value={stateUS}
                          onChange={(e) => {
                            setStateUS(e.target.value);
                            if (submitted) setErrors(prev => ({ ...prev, state: undefined }));
                          }}
                          className={`appearance-none w-full h-[33px] self-stretch rounded-[6.75px] border bg-white px-[11.5px] pr-9 py-[8px] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#717182] focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 ${submitted && errors.state ? "border-red-500" : "border-[#E5E7EB]"
                            }`}
                        >
                          <option value="" disabled>
                            Select State
                          </option>
                          {states.map((s) => (
                            <option key={s} value={s === "Select State" ? "" : s}>
                              {s}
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
                      {submitted && errors.state && <p className="mt-1 text-xs text-red-600">{errors.state}</p>}
                    </div>

                    <div>
                      <label className="block mb-1 text-[#364153] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] self-stretch">
                        ZIP Code
                      </label>
                      <input
                        value={zip}
                        onChange={(e) => {
                          const value = e.target.value.replace(/[^\d]/g, '').slice(0, 5);
                          setZip(value);
                          if (submitted) setErrors(prev => ({ ...prev, zip: undefined }));
                        }}
                        placeholder="90001"
                        className={`w-full h-[33px] self-stretch px-[11.5px] py-[8px] rounded-[6.75px] border bg-white font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#101828] placeholder:text-[#99A1AF] focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 ${submitted && errors.zip ? "border-red-500" : "border-[#E5E7EB]"
                          }`}
                      />
                      {submitted && errors.zip && <p className="mt-1 text-xs text-red-600">{errors.zip}</p>}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Security Features */}
            <section className="w-full">
              <label className="block mb-2 text-[#364153] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px]">
                Security Features
              </label>
              <div className="grid gap-[13px] sm:grid-cols-2 lg:grid-cols-3">
                {secList.map((k) => (
                  <CheckBox key={k} label={k} checked={!!secChecked[k]} onToggle={() => toggleSec(k)} />
                ))}
              </div>
            </section>

            {/* CTA */}
            <section className="w-full pt-[13px]">
              <button
                type="submit"
                className="flex h-[41px] w-full px-4 sm:px-[194px] py-[10px] justify-center items-center gap-2 self-stretch rounded-[6.75px] bg-[#3D5FD1] text-white font-[Segoe_UI_Symbol] text-[14px] leading-[21px] transition hover:bg-[#3453bf] active:bg-[#2d49ab]"
              >
                Get Started
                <ArrowRight className="w-[16px] h-[16px]" strokeWidth={3.5} />
              </button>
              <p className="mt-3 text-center text-[12.5px] text-emerald-600">🧑‍💼 Only certified expert will assist you</p>
            </section>
          </form>
        </div>
      </div>

      <p className="text-center font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#009689] mt-4 px-4">
        By clicking, you agree to our{" "}
        <a className="text-[#3D5FD1] underline" href="#">
          Privacy Policy
        </a>
        ,{" "}
        <a className="text-[#3D5FD1] underline" href="#">
          Terms of Use
        </a>{" "}
        & +Disclaimers
      </p>
    </div>
  );
};

/* ----------------------- HomeQuoteFlow (progress bar lives here) ------------------ */
export type StepIdx = 0 | 1 | 2;

const ProgressScaffold: React.FC<{ current: StepIdx; children: React.ReactNode }> = ({ current, children }) => {
  const steps: Step[] = useMemo(
    () => [
      { label: "Property Info", Icon: Home },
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

const HomeQuoteFlow: React.FC = () => {
  const [step, setStep] = useState<StepIdx>(0);
  const [property, setProperty] = useState<PropertyPayload | null>(null);
  const [applicant, setApplicant] = useState<ApplicantFormData | null>(null);

  const handleHomeNext = useCallback((data: PropertyPayload) => {
    setProperty(data);
    setStep(1);
  }, []);

  const handleAboutBack = useCallback(() => setStep(0), []);

  const handleAboutNext = useCallback((data: ApplicantFormData) => {
    setApplicant(data);
    setStep(2);
  }, []);

  const handleReviewBack = useCallback(() => setStep(1), []);

  return (
    <ProgressScaffold current={step}>
      {step === 0 ? (
        <HomeQuoteStep1 onNext={handleHomeNext} />
      ) : step === 1 ? (
        <AboutYou onBack={handleAboutBack} onContinue={handleAboutNext} onEdit={() => setStep(0)} propertySummary={property ?? undefined} />
      ) : (
        <ReviewSubmit
          property={{
            propertyType: property?.propertyType || '',
            yearBuilt: Number(property?.yearBuilt || 0),
            squareFootage: Number(property?.squareFootage?.replace(/[^0-9]/g, '') || 0),
            homeValue: property?.homeValue || '',
            address: `${property?.address.street}, ${property?.address.city}, ${property?.address.state} ${property?.address.zip}`,
            securityFeatures: property?.securityFeatures?.join(', ') || '',
            currentInsuranceProvider: property?.currentProvider
          }}
          applicant={{
            name: `${applicant?.firstName || ''} ${applicant?.lastName || ''}`.trim(),
            dob: applicant?.dob || '',
            gender: applicant?.gender || '',
            phone: applicant?.phone || '',
            email: applicant?.email || '',
            ssn: applicant?.ssn || '',
            address: `${applicant?.street || ''}, ${applicant?.city || ''}, ${applicant?.state || ''} ${applicant?.zip || ''}`.trim(),
            employmentType: applicant?.employment || '',
            occupation: applicant?.occupation || '',
            annualIncome: applicant?.income || ''
          }}
          onBack={handleReviewBack}
          onEditProperty={() => setStep(0)}
          onEditApplicant={() => setStep(1)}
          onSubmit={() => { /* Empty block */ }}
        />
      )}
    </ProgressScaffold>
  );
};

export default HomeQuoteFlow;
