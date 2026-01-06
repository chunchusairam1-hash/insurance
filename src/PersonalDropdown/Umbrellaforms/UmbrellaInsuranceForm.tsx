import React, { memo, useReducer, useCallback, useState } from "react";
import { ArrowRight, Info } from "lucide-react";
import HeaderBar from "../../components/HeadersBar";
import { UmbrellaStepProgressBar } from "../../components/StepProgressBar";
import PropertyAssets from "./PropertyAssets";
import RiskFactorsStep from "./RiskFactors";
import FinancialOverview from "./FinancialOverview";
import ReviewAndSubmit from "./ReviewAndSubmit";
import StatsSatisfaction from "../../components/StatsSatisfaction";

/* =========================================================
   FORM UTILS / TYPES
   ========================================================= */
const cx = (...cls: (string | false | null | undefined)[]) =>
  cls.filter(Boolean).join(" ");

// Formatting functions
const formatName = (v: string) => v.replace(/[^A-Za-z\s'-]/g, '').slice(0, 50);
const formatDob = (v: string) => {
  const digits = v.replace(/\D/g, '');
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4, 8)}`;
};
const formatPhone = (v: string) => {
  const digits = v.replace(/\D/g, '');
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
};
const formatCity = (v: string) => v.replace(/[^A-Za-z\s-]/g, '').slice(0, 50);
const formatZip = (v: string) => v.replace(/[^0-9]/g, '').slice(0, 5);

type State = {
  firstName: string;
  lastName: string;
  dob: string;
  gender: "male" | "female" | "";
  email: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zip: string;
};
type Action = { type: "SET"; name: keyof State; value: string };

const initial: State = {
  firstName: "",
  lastName: "",
  dob: "",
  gender: "",
  email: "",
  phone: "",
  street: "",
  city: "",
  state: "",
  zip: "",
};

function reducer(s: State, a: Action): State {
  if (a.type === "SET") return { ...s, [a.name]: a.value };
  return s;
}

/* -------------------- Validation helpers -------------------- */
type Errors = Partial<Record<keyof State, string>>;
type Touched = Partial<Record<keyof State, boolean>>;

const onlyLetters = /^[a-zA-Z\s'-]+$/;
const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const phoneRx = /^\(\d{3}\) \d{3}-\d{4}$/;
const zipRx = /^\d{5}$/;

function parseDOB(d: string) {
  // Expect DD/MM/YYYY
  const m = d.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return null;
  const dd = Number(m[1]);
  const mm = Number(m[2]) - 1;
  const yyyy = Number(m[3]);
  const dt = new Date(yyyy, mm, dd);
  // Check calendar-valid and not in the future
  const valid =
    dt.getFullYear() === yyyy &&
    dt.getMonth() === mm &&
    dt.getDate() === dd &&
    dt.getTime() <= Date.now();
  return valid ? dt : null;
}

function validateField(name: keyof State, value: string): string | "" {
  switch (name) {
    case "firstName":
    case "lastName":
      if (!value.trim()) return "This field is required.";
      if (value.trim().length < 2) return "Must be at least 2 characters.";
      if (!onlyLetters.test(value.trim())) return "Use letters, spaces, ' or - only.";
      return "";
    case "dob": {
      if (!value.trim()) return "Date of birth is required.";
      const dt = parseDOB(value.trim());
      if (!dt) return "Use format DD/MM/YYYY with a valid date.";
      const age = Math.floor((Date.now() - dt.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
      if (age < 18) return "You must be 18 or older.";
      if (age > 120) return "Please enter a valid age.";
      return "";
    }
    case "gender":
      if (!value) return "Please select a gender.";
      return "";
    case "email":
      if (!value.trim()) return "Email is required.";
      if (!emailRx.test(value.trim())) return "Enter a valid email address.";
      return "";
    case "phone":
      if (!value.trim()) return "Phone number is required.";
      if (!phoneRx.test(value.trim())) return "Enter a valid phone number (XXX) XXX-XXXX.";
      return "";
    case "street":
      if (!value.trim()) return "Street address is required.";
      if (value.trim().length < 5) return "Street address must be at least 5 characters.";
      return "";
    case "city":
      if (!value.trim()) return "City is required.";
      if (value.trim().length < 2) return "City must be at least 2 characters.";
      return "";
    case "state":
      if (!value) return "Please select a state.";
      return "";
    case "zip":
      if (!value.trim()) return "ZIP code is required.";
      if (!zipRx.test(value.trim())) return "Enter a 5-digit ZIP code.";
      return "";
    default:
      return "";
  }
}

function validateAll(values: State): Errors {
  const errs: Errors = { /* Empty block */ };
  (Object.keys(values) as (keyof State)[]).forEach((k) => {
    const msg = validateField(k, values[k]);
    if (msg) errs[k] = msg;
  });
  return errs;
}

/* =========================================================
   SMALL REUSABLE UI
   ========================================================= */
const Label = memo(({ children, htmlFor, id }: { children: React.ReactNode; htmlFor?: string; id?: string }) => (
  <label id={id} htmlFor={htmlFor} className="self-stretch block mb-[4px] font-['Segoe_UI_Symbol'] font-normal text-[14px] leading-[17.5px] text-[#364153]">
    {children}
  </label>
));
Label.displayName = "Label";

const ErrorText = memo(({ msg }: { msg?: string }) =>
  msg ? (
    <p className="mt-1 font-['Segoe_UI_Symbol'] text-[11.5px] leading-[16px] text-[#D92D20]">{msg}</p>
  ) : null
);
ErrorText.displayName = "ErrorText";

const Input = memo(
  ({
    id,
    value,
    onChange,
    placeholder,
    type = "text",
    invalid,
    onBlur,
  }: {
    id?: string;
    value: string;
    onChange: (val: string) => void;
    placeholder?: string;
    type?: string;
    invalid?: boolean;
    onBlur?: () => void;
  }) => (
    <input
      id={id}
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
      placeholder={placeholder}
      className={cx(
        "self-stretch h-[33px] w-full rounded-[6.75px] border bg-white px-3",
        "font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px]",
        "outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100",
        invalid ? "border-[#D92D20]" : "border-gray-200"
      )}
    />
  )
);
Input.displayName = "Input";

const Select = memo(
  ({
    id,
    value,
    onChange,
    children,
    invalid,
    onBlur,
  }: {
    id?: string;
    value: string;
    onChange: (val: string) => void;
    children: React.ReactNode;
    invalid?: boolean;
    onBlur?: () => void;
  }) => (
    <div className="relative self-stretch">
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        className={cx(
          "h-[33px] w-full appearance-none rounded-[6.75px] bg-white",
          "px-[11.5px] pr-[36px] text-left",
          "font-['Segoe_UI_Symbol'] font-normal text-[12.3px] leading-[17.5px] text-[#717182]",
          "outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100",
          invalid ? "border border-[#D92D20]" : "border border-gray-200"
        )}
      >
        {children}
      </select>

      {/* Chevron */}
      <svg
        className="pointer-events-none absolute right-[11.5px] top-1/2 h-4 w-4 -translate-y-1/2 text-[#B7BCCB]"
        viewBox="0 0 20 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M6 8l4 4 4-4"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  )
);
Select.displayName = "Select";

const RadioGroup = memo(
  ({
    value,
    onChange,
    invalid,
    labelId,
  }: {
    value: string;
    onChange: (val: "male" | "female") => void;
    invalid?: boolean;
    labelId?: string;
  }) => (
    <div className="flex gap-3" role="radiogroup" aria-labelledby={labelId}>
      {(["male", "female"] as const).map((g) => {
        const selected = value === g;
        return (
          <label
            key={g}
            className={cx(
              "relative flex h-[33px] w-full grow shrink-0 basis-0 items-start justify-between gap-2",
              "rounded-[6.75px] border bg-[#F9FAFB]",
              "pt-[6px] pr-[10.75px] pb-[8px] pl-[11px]",
              "cursor-pointer select-none",
              "font-['Segoe_UI_Symbol'] font-normal text-[12.3px] leading-[17.5px]",
              selected
                ? "border-[#3D5FD1] bg-white text-[#364153]"
                : invalid
                  ? "border-[#D92D20] bg-white text-[#364153]"
                  : "border-[#F3F3F5] text-[#717182]"
            )}
          >
            <input
              type="radio"
              name="gender"
              value={g}
              checked={selected}
              onChange={() => onChange(g)}
              className="sr-only"
            />
            <span className="capitalize">{g}</span>
            <span
              className={cx(
                "mt-[1px] h-[18px] w-[18px] rounded-full border-2 flex items-center justify-center",
                selected ? "border-[#3D5FD1]" : invalid ? "border-[#D92D20]" : "border-[#717182]"
              )}
            >
              <span
                className={cx(
                  "h-[8px] w-[8px] rounded-full",
                  selected ? "bg-[#3D5FD1]" : "bg-transparent"
                )}
              />
            </span>
          </label>
        );
      })}
    </div>
  )
);
RadioGroup.displayName = "RadioGroup";

/* =========================================================
   PAGE: UmbrellaInsuranceForm
   ========================================================= */
const UmbrellaInsuranceForm: React.FC = () => {
  const [step, setStep] = useState(0);
  const [state, dispatch] = useReducer(reducer, initial);
  const [errors, setErrors] = useState<Errors>({ /* Empty block */ });
  const [touched, setTouched] = useState<Touched>({ /* Empty block */ });
  const [propertyData, setPropertyData] = useState<{
    homeStatus?: "own" | "rent" | "";
    homeProvider?: string;
    rentalOwns?: "yes" | "no" | "";
    vehiclesCount?: string;
    autoProvider?: string;
    recVehicles?: "yes" | "no" | "";
  }>({ /* Empty block */ });

  const [riskData, setRiskData] = useState<{
    teenDrivers?: "yes" | "no" | "unset";
    highRiskPets?: "yes" | "no" | "unset";
    liabilityClaims?: "yes" | "no" | "unset";
  }>({ /* Empty block */ });

  const [financialData, setFinancialData] = useState<{
    annualIncome?: string;
    netWorth?: string;
    umbrellaAmount?: string;
  }>({ /* Empty block */ });

  const set = useCallback(
    (name: keyof State) => (val: string) => {
      let value = val;

      // Apply formatting based on field type
      switch (name) {
        case 'firstName':
        case 'lastName':
          value = formatName(val);
          break;
        case 'dob':
          value = formatDob(val);
          break;
        case 'phone':
          value = formatPhone(val);
          break;
        case 'city':
          value = formatCity(val);
          break;
        case 'street':
          value = val.slice(0, 100);
          break;
        case 'zip':
          value = formatZip(val);
          break;
      }

      dispatch({ type: "SET", name, value });

      if (touched[name]) {
        setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
      }
    },
    [touched,]
  );

  const markTouched = (name: keyof State) =>
    setTouched((t) => (t[name] ? t : { ...t, [name]: true }));

  const handleBlur = (name: keyof State) => {
    markTouched(name);
    setErrors((prev) => ({ ...prev, [name]: validateField(name, state[name]) }));
  };

  const tryContinue = () => {
    const allErrs = validateAll(state);
    setErrors(allErrs);

    // mark everything touched when trying to continue
    const allTouched: Touched = { /* Empty block */ };
    (Object.keys(state) as (keyof State)[]).forEach((k) => (allTouched[k] = true));
    setTouched(allTouched);

    const hasErrors = Object.values(allErrs).some(Boolean);
    if (!hasErrors) setStep(1);
  };

  if (step === 1) {
    return (
      <>
        <HeaderBar />
        <div className="bg-[#F9FAFB] min-h-screen">
          <UmbrellaStepProgressBar step={1} />
          <PropertyAssets
            onBack={() => setStep(0)}
            onContinue={(data) => {
              setPropertyData(data);
              setStep(2);
            }}
          />
        </div>
      </>
    );
  }

  if (step === 2) {
    return (
      <>
        <HeaderBar />
        <div className="bg-[#F9FAFB] min-h-screen">
          <UmbrellaStepProgressBar step={2} />
          <RiskFactorsStep
            onBack={() => setStep(1)}
            onContinue={(data) => {
              setRiskData(data);
              setStep(3);
            }}
          />
        </div>
      </>
    );
  }

  if (step === 3) {
    return (
      <>
        <HeaderBar />
        <div className="bg-[#F9FAFB] min-h-screen">
          <UmbrellaStepProgressBar step={3} />
          <FinancialOverview
            onBack={() => setStep(2)}
            onContinue={(data) => {
              setFinancialData(data);
              setStep(4);
            }}
          />
        </div>
      </>
    );
  }

  if (step === 4) {
    return (
      <>
        <HeaderBar />
        <div className="bg-[#F9FAFB] min-h-screen">
          <UmbrellaStepProgressBar step={4} />
          <ReviewAndSubmit
            personalData={state}
            propertyData={propertyData}
            riskData={riskData}
            financialData={financialData}
            onBack={() => setStep(3)}
            onEdit={() => setStep(0)}
            onEditProperty={() => setStep(1)}
            onEditRisk={() => setStep(2)}
            onEditFinancial={() => setStep(3)}
          />
        </div>
      </>
    );
  }

  return (
    <>
      <HeaderBar />

      <div className="bg-[#F9FAFB] min-h-screen">
        {/* Stepper (same as Life Insurance) */}
        <UmbrellaStepProgressBar step={step} />

        <main className="mx-auto max-w-[1320px] items-center px-3 pb-12 pt-2">
          {/* Title / badges */}
          <h1 className="mb-1 self-stretch text-center font-normal text-[24px] sm:text-[31.5px] leading-[28px] sm:leading-[35px] text-[#101828] font-['Segoe_UI_Symbol']">
            Who needs <span className="text-[#3D5FD1]">Umbrella Insurance</span> coverage?
          </h1>

          <p className="mb-4 text-center font-['Segoe_UI_Symbol'] font-normal text-[12.3px] leading-[17.5px] text-[#009689]">
            <span className="mr-3 inline-flex items-center gap-1">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12" className="h-3 w-3" fill="none">
                <g clipPath="url(#clip0)">
                  <path
                    d="M6 3V6L8 7M11 6C11 8.76142 8.76142 11 6 11C3.23858 11 1 8.76142 1 6C1 3.23858 3.23858 1 6 1C8.76142 1 11 3.23858 11 6Z"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
                <defs>
                  <clipPath id="clip0">
                    <rect width="12" height="12" fill="white" />
                  </clipPath>
                </defs>
              </svg>
              Est. 2 minutes
            </span>

            <span className="inline-flex items-center gap-1">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12" className="h-3 w-3" fill="none">
                <path
                  d="M6 11C6 11 10 9 10 6V2.5L6 1L2 2.5V6C2 9 6 11 6 11Z"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Secure &amp; Private
            </span>
          </p>

          {/* ====== 2-column layout: left info card, right form  ====== */}
          <div className="grid grid-cols-1 gap-2 lg:grid-cols-12">
            {/* Left Card (narrower) */}
            <aside className="lg:col-span-4">
              <section className="w-full max-w-[360px] lg:w-[360px] shadow-sm flex flex-col items-start rounded-[12px] border border-gray-200 bg-white p-4 sm:p-5">
                <div className="mb-2 flex items-center gap-1">
                  <span className="flex h-[22px] w-[22px] items-center justify-center aspect-[1/1] pt-[2.75px] pr-[1.833px] pb-[2.373px] pl-[1.833px]">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 19" className="h-[16.877px] w-[18.333px] shrink-0" fill="none">
                      <path
                        d="M13.3329 9.91667C11.1109 7.69467 8.88892 7.69467 6.66692 9.91667C4.38809 7.96417 3.11209 7.96417 0.833252 9.91667C0.833252 4.85392 4.93717 0.75 9.99992 0.75C15.0627 0.75 19.1666 4.85392 19.1666 9.91667C16.8878 7.96417 15.6118 7.96417 13.3329 9.91667Z"
                        stroke="#3D5FD1"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M9.99992 8.54102V15.2079C9.99992 18.4337 4.95825 18.4337 4.95825 15.2079"
                        stroke="#3D5FD1"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <h2 className="font-['Segoe_UI_Symbol'] font-normal text-[15px] sm:text-[17.227px] leading-[20px] sm:leading-[24.5px] text-[#101828]">
                    What is Umbrella Insurance?
                  </h2>
                </div>

                <p className="mt-2 w-full max-w-[264px] text-left font-['Segoe_UI_Symbol'] font-normal text-[11.723px] leading-[17.5px] text-[#4A5565]">
                  Umbrella insurance provides extra liability protection beyond your auto
                  and home insurance limits. It protects your assets and future earnings
                  from major lawsuits.
                </p>

                <div className="mt-3 font-['Segoe_UI_Symbol'] font-normal text-[12.3px] leading-[17.5px] text-[#101828]">
                  Key Benefits:
                </div>

                <ul className="ml-5 mt-1 w-full list-disc space-y-1 font-['Segoe_UI_Symbol'] font-normal text-[11.723px] leading-[17.5px] text-[#4A5565] lg:[&>li]:whitespace-nowrap">
                  <li>Covers legal and liability costs beyond main policies</li>
                  <li>Protects against injury, damage, and lawsuits</li>
                  <li>Shields savings, property, and income</li>
                </ul>
              </section>
            </aside>

            {/* Right Form (wider) */}
            <section className="lg:col-span-8 ml-0 lg:ml-[-40px]">
              <form
                className="w-full max-w-[588px] lg:w-[588px] border border-gray-200 p-4 sm:p-6 lg:pt-[27px] lg:pr-[28px] lg:pb-[28px] lg:pl-[28px] flex flex-col items-start gap-[13px] rounded-[12.75px] bg-white shadow-[0_8px_10px_-6px_rgba(0,0,0,0.10)]"
                onSubmit={(e) => e.preventDefault()}
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 w-full">
                  <div>
                    <Label htmlFor="firstName">
                      First Name{" "}
                      <span className="ml-1 font-['Segoe_UI_Symbol'] font-normal text-[12px] sm:text-[14px] leading-[17.5px] text-[#99A1AF]">
                        (Only alphabet)
                      </span>
                    </Label>
                    <Input
                      id="firstName"
                      value={state.firstName}
                      onChange={set("firstName")}
                      onBlur={() => handleBlur("firstName")}
                      invalid={touched.firstName && !!errors.firstName}
                      placeholder="Enter first name"
                    />
                    <ErrorText msg={touched.firstName ? errors.firstName : undefined} />
                  </div>

                  <div>
                    <Label htmlFor="lastName">
                      Last Name{" "}
                      <span className="ml-1 font-['Segoe_UI_Symbol'] font-normal text-[12px] sm:text-[14px] leading-[17.5px] text-[#99A1AF]">
                        (Only alphabet)
                      </span>
                    </Label>
                    <Input
                      id="lastName"
                      value={state.lastName}
                      onChange={set("lastName")}
                      onBlur={() => handleBlur("lastName")}
                      invalid={touched.lastName && !!errors.lastName}
                      placeholder="Enter last name"
                    />
                    <ErrorText msg={touched.lastName ? errors.lastName : undefined} />
                  </div>

                  <div>
                    <Label htmlFor="dob">Date of Birth</Label>
                    <Input
                      id="dob"
                      value={state.dob}
                      onChange={set("dob")}
                      onBlur={() => handleBlur("dob")}
                      invalid={touched.dob && !!errors.dob}
                      placeholder="DD/MM/YYYY"
                    />
                    <ErrorText msg={touched.dob ? errors.dob : undefined} />
                  </div>

                  <div>
                    <Label id="label-gender">Gender</Label>
                    <RadioGroup
                      labelId="label-gender"
                      value={state.gender}
                      onChange={(val) => {
                        set("gender")(val);
                        markTouched("gender");
                        setErrors((prev) => ({
                          ...prev,
                          gender: validateField("gender", val),
                        }));
                      }}
                      invalid={touched.gender && !!errors.gender}
                    />
                    <ErrorText msg={touched.gender ? errors.gender : undefined} />
                  </div>

                  <div>
                    <Label htmlFor="email">
                      Email Address <Info className="ml-1 inline h-3 w-3 text-gray-400" />
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={state.email}
                      onChange={set("email")}
                      onBlur={() => handleBlur("email")}
                      invalid={touched.email && !!errors.email}
                      placeholder="Enter email address"
                    />
                    <ErrorText msg={touched.email ? errors.email : undefined} />
                  </div>

                  {/* Phone Number */}
                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <div
                      className={cx(
                        "flex h-[33px] self-stretch overflow-hidden rounded-[6.75px] bg-white",
                        "focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100",
                        touched.phone && errors.phone ? "border border-[#D92D20]" : "border border-gray-200"
                      )}
                    >
                      <span
                        className="flex items-center justify-center bg-[#F9FAFB] text-[#99A1AF]
                 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px]
                 w-[32px] sm:w-[29px] h-full border-r border-gray-200"
                      >
                        +1
                      </span>

                      <input
                        id="phone"
                        type="tel"
                        value={state.phone}
                        onChange={(e) => set("phone")(e.target.value)}
                        onBlur={() => handleBlur("phone")}
                        placeholder="(XXX) XXX-XXXX"
                        className="flex-1 h-full bg-transparent outline-none border-0 px-3
                 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828]"
                      />
                    </div>
                    <ErrorText msg={touched.phone ? errors.phone : undefined} />
                  </div>
                </div>

                {/* Address block */}
                <fieldset
                  className={cx(
                    "mt-2 flex w-full lg:w-[532px] flex-col items-start gap-[5px]",
                    "rounded-[20px] border px-4 sm:px-[26px] pt-[10px] pb-[20px]",
                    Object.keys(errors).some((k) =>
                      ["street", "city", "state", "zip"].includes(k)
                    ) && Object.keys(touched).some((k) =>
                      ["street", "city", "state", "zip"].includes(k)
                    )
                      ? "border-[#D92D20]"
                      : "border-gray-200"
                  )}
                >
                  <legend className="px-2 font-['Segoe_UI_Symbol'] font-normal text-[14px] leading-[17.5px] text-[#717182]">
                    Address
                  </legend>

                  <div className="mt-[5px] grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <Input
                        id="street"
                        value={state.street}
                        onChange={set("street")}
                        onBlur={() => handleBlur("street")}
                        invalid={touched.street && !!errors.street}
                        placeholder="Enter street address"
                      />
                      <ErrorText msg={touched.street ? errors.street : undefined} />
                    </div>

                    <div>
                      <Input
                        id="city"
                        value={state.city}
                        onChange={set("city")}
                        onBlur={() => handleBlur("city")}
                        invalid={touched.city && !!errors.city}
                        placeholder="Enter city"
                      />
                      <ErrorText msg={touched.city ? errors.city : undefined} />
                    </div>

                    <div>
                      <Select
                        id="state"
                        value={state.state}
                        onChange={set("state")}
                        onBlur={() => handleBlur("state")}
                        invalid={touched.state && !!errors.state}
                      >
                        <option value="">Select State</option>
                        <option value="California">California</option>
                        <option value="New York">New York</option>
                        <option value="Florida">Florida</option>
                        <option value="Texas">Texas</option>
                        <option value="Illinois">Illinois</option>
                        <option value="Pennsylvania">Pennsylvania</option>
                        <option value="Ohio">Ohio</option>
                        <option value="Georgia">Georgia</option>
                        <option value="North Carolina">North Carolina</option>
                        <option value="Michigan">Michigan</option>
                      </Select>
                      <ErrorText msg={touched.state ? errors.state : undefined} />
                    </div>

                    <div>
                      <Input
                        id="zip"
                        value={state.zip}
                        onChange={set("zip")}
                        onBlur={() => handleBlur("zip")}
                        invalid={touched.zip && !!errors.zip}
                        placeholder="12345"
                      />
                      <ErrorText msg={touched.zip ? errors.zip : undefined} />
                    </div>
                  </div>
                </fieldset>

                <button
                  type="button"
                  onClick={tryContinue}
                  className="mt-2 gap-1 w-full self-stretch h-[42px] rounded-[6.75px] bg-[#3D5FD1] text-white
             inline-flex items-center justify-center px-4 font-medium
             transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-blue-100"
                >
                  Get Started <ArrowRight className="h-4 w-4" />
                </button>

                <p
                  className="mt-2 inline-flex w-full items-center justify-center gap-1
               text-center font-['Segoe_UI_Symbol'] font-normal
               text-[12.3px] leading-[17.5px] text-[#009689]"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 16 16"
                    className="h-4 w-4"
                    fill="none"
                  >
                    <path
                      d="M10.3178 8.59375L11.3278 14.2778C11.3391 14.3447 11.3298 14.4135 11.3009 14.4749C11.2721 14.5364 11.2252 14.5875 11.1665 14.6216C11.1077 14.6557 11.04 14.671 10.9724 14.6656C10.9047 14.6601 10.8403 14.6341 10.7878 14.5911L8.40117 12.7997C8.28595 12.7137 8.14599 12.6672 8.00217 12.6672C7.85835 12.6672 7.71838 12.7137 7.60317 12.7997L5.2125 14.5904C5.16005 14.6334 5.09574 14.6593 5.02816 14.6648C4.96059 14.6702 4.89295 14.655 4.83428 14.621C4.7756 14.587 4.72868 14.536 4.69978 14.4746C4.67088 14.4133 4.66136 14.3446 4.6725 14.2778L5.68183 8.59375"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M8 9.33398C10.2091 9.33398 12 7.54312 12 5.33398C12 3.12485 10.2091 1.33398 8 1.33398C5.79086 1.33398 4 3.12485 4 5.33398C4 7.54312 5.79086 9.33398 8 9.33398Z"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  Only certified expert will assist you
                </p>
              </form>
            </section>
          </div>
        </main>
        <div className="mt-8">
          <StatsSatisfaction />
        </div>
      </div>
    </>
  );
};

export default memo(UmbrellaInsuranceForm);
