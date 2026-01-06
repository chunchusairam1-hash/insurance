import React, { useMemo, useRef, useState } from "react";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";

// --- Types ---
type ContactMethod = "email" | "phone" | "both";

interface Props {
  readonly defaultEmail?: string;
  readonly defaultPhone?: string;
  readonly defaultMethod?: ContactMethod;
  readonly onBack?: () => void;
  readonly onSubmit?: (data: { email: string; phone?: string; method: ContactMethod }) => void;
}

/** Custom radio icon: 19x18, keeps aspect, changes color by state */
const RadioIcon: React.FC<{ checked: boolean }> = ({ checked }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="19"
    height="18"
    viewBox="0 0 19 18"
    className={`w-[19px] h-[18px] shrink-0 aspect-[19/18] ${
      checked ? "text-indigo-600" : "[color:var(--InsuranceBorder-Storm-Gray,var(--color-grey-48,#717182))]"
    }`}
  >
    <path
      d="M9.50039 2.69999C8.6271 2.69999 7.76236 2.86294 6.95555 3.17955C6.14873 3.49615 5.41564 3.96021 4.79813 4.54521C4.18062 5.13022 3.69079 5.82473 3.35659 6.58908C3.0224 7.35343 2.85039 8.17266 2.85039 8.99999C2.85039 9.82732 3.0224 10.6465 3.35659 11.4109C3.69079 12.1752 4.18062 12.8698 4.79813 13.4548C5.41564 14.0398 6.14873 14.5038 6.95555 14.8204C7.76236 15.137 8.6271 15.3 9.50039 15.3C11.2641 15.3 12.9555 14.6362 14.2027 13.4548C15.4498 12.2733 16.1504 10.6709 16.1504 8.99999C16.1504 7.32912 15.4498 5.72669 14.2027 4.54521C12.9555 3.36374 11.2641 2.69999 9.50039 2.69999ZM1.90039 8.99999C1.90039 7.09043 2.7011 5.25908 4.12638 3.90882C5.55166 2.55856 7.48475 1.79999 9.50039 1.79999C11.516 1.79999 13.4491 2.55856 14.8744 3.90882C16.2997 5.25908 17.1004 7.09043 17.1004 8.99999C17.1004 10.9095 16.2997 12.7409 14.8744 14.0912C13.4491 15.4414 11.516 16.2 9.50039 16.2C7.48475 16.2 5.55166 15.4414 4.12638 14.0912C2.7011 12.7409 1.90039 10.9095 1.90039 8.99999Z"
      fill="currentColor"
    />
    {checked && <circle cx="9.5" cy="9" r="4" fill="currentColor" />}
  </svg>
);

// --- Pill (unchanged visuals) ---
const Pill: React.FC<{
  label: string;
  value: ContactMethod;
  selected: boolean;
  onSelect: (v: ContactMethod) => void;
}> = ({ label, value, selected, onSelect }) => (
  <button
    type="button"
    onClick={() => onSelect(value)}
    className={
      `flex items-start justify-center w-[172px] h-[33px]
       pt-[6px] pr-[11px] pb-[8px] pl-[11px] gap-[101px]
       rounded-[6.75px] border transition-all ` +
      (selected
        ? "border-indigo-600 bg-indigo-50 text-indigo-700 shadow-sm"
        : "border-[var(--color-grey-96,#F3F3F5)] [background:var(--color-grey-98,#F9FAFB)]")
    }
  >
    <span
      className={
        `[font-family:var(--font-family-Font-1,'Segoe UI Symbol')]
         [font-size:12.3px]
         font-[var(--font-weight-400,400)]
         leading-[var(--font-size-17_5,17.5px)] ` +
        (selected
          ? "text-indigo-700"
          : "[color:var(--InsuranceBorder-Storm-Gray,var(--color-grey-48,#717182))]")
      }
    >
      {label}
    </span>
    <RadioIcon checked={selected} />
  </button>
);

export default function ContactDeliveryStep({
  defaultEmail = "",
  defaultPhone = "",
  defaultMethod = "email",
  onBack,
  onSubmit,
}: Props) {
  const [email, setEmail] = useState(defaultEmail);
  const [phone, setPhone] = useState(defaultPhone);
  const [method, setMethod] = useState<ContactMethod>(defaultMethod);
  const [submitted, setSubmitted] = useState(false);

  // refs to focus first invalid field after submit
  const emailRef = useRef<HTMLInputElement | null>(null);
  const phoneRef = useRef<HTMLInputElement | null>(null);

  // --- Helpers ---
  const requiresEmail = method === "email" || method === "both";
  const requiresPhone = method === "phone" || method === "both";
  const emailPattern = useMemo(() => /^(?:[^\s@]+)@(?:[^\s@]+\.)+[^\s@]+$/, []);
  const numericPhone = useMemo(() => (phone || "").replaceAll(/\D/g, ""), [phone]);
  const phoneLooksValid = useMemo(() => numericPhone.length >= 10, [numericPhone]);

  // --- Field-level errors (logic unchanged) ---
  const emailError = useMemo(() => {
    if (requiresEmail) {
      if (!email) return "Email is required.";
      if (!emailPattern.test(email)) return "Please enter a valid email address.";
      return "";
    }
    if (email && !emailPattern.test(email)) return "Please enter a valid email address.";
    return "";
  }, [email, emailPattern, requiresEmail]);

  const phoneError = useMemo(() => {
    if (requiresPhone) {
      if (!numericPhone) return "Mobile number is required.";
      if (!phoneLooksValid) return "Please enter a valid mobile number.";
      return "";
    }
    if (numericPhone && !phoneLooksValid) return "Please enter a valid mobile number.";
    return "";
  }, [numericPhone, phoneLooksValid, requiresPhone]);

  // --- Form submit availability (unchanged) ---
  const canSubmit = useMemo(() => {
    const emailOk = !emailError && (requiresEmail ? !!email : true);
    const phoneOk = !phoneError && (requiresPhone ? !!numericPhone : true);
    return emailOk && phoneOk;
  }, [emailError, phoneError, requiresEmail, requiresPhone, email, numericPhone]);

  // focus the first invalid field
  const focusFirstError = () => {
    if (emailError && requiresEmail) {
      emailRef.current?.focus();
      return;
    }
    if (phoneError && requiresPhone) {
      phoneRef.current?.focus();
      return;
    }
    if (emailError && email) {
      emailRef.current?.focus();
      return;
    }
    if (phoneError && numericPhone) {
      phoneRef.current?.focus();
    }
  };

  // --- Submit handler ---
  const handleSubmit = () => {
    setSubmitted(true);
    if (!canSubmit) {
      focusFirstError();
      return;
    }
    onSubmit?.({ email, phone: phone || undefined, method });
    globalThis.location.href = "/InsuranceQuotespage";
  };

  // 👉 Show errors ONLY after first submit attempt
  const showEmailError = submitted && !!emailError;
  const showPhoneError = submitted && !!phoneError;

  return (
    <div className="mx-auto max-w-2xl px-4 py-5 sm:px-6 lg:px-8">
      {/* Title & description */}
      <header className="py-2 text-center">
        <h2
          className="text-center self-stretch
             [font-family:var(--font-family-Font-1,'Segoe UI Symbol')]
             [font-size:var(--line-height-31_5,31.5px)]
             font-[var(--font-weight-400,400)]
             leading-[var(--line-height-35,35px)]
             [color:var(--InsuranceBorder-Ebony,var(--color-azure-11,#101828))]"
        >
          Contact &amp; delivery
        </h2>

        <p
          className="mx-auto mt-2 max-w-xl text-center
             [font-family:var(--font-family-Font-1,'Segoe UI Symbol')]
             [font-size:13.891px]
             font-[var(--font-weight-400,400)]
             leading-[var(--line-height-21,21px)]
             [color:var(--InsuranceBorder-River-Bed,var(--color-azure-34,#4A5565))]"
        >
          How would you like to receive your personalized life insurance quotes?
        </p>
      </header>

      {/* Card */}
      <section
        className="rounded-[12.75px] [background:var(--color-white-solid,#FFF)]
             shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]
             flex px-[28px] pt-[27px] pb-[28px] flex-col items-start gap-[11px] self-stretch"
      >
        {/* Email */}
        <label
          htmlFor="email"
          className="block self-stretch
             [font-family:var(--font-family-Font-1,'Segoe UI Symbol')]
             [font-size:12.3px]
             font-[var(--font-weight-400,400)]
             leading-[var(--font-size-17_5,17.5px)]
             [color:var(--InsuranceBorder-Oxford-Blue,var(--color-azure-27,#364153))]"
        >
          Email Address
        </label>

        <input
          id="email"
          ref={emailRef}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={showEmailError}
          className={
            "rounded-[6.75px] border [background:var(--color-white-solid,#FFF)] h-[33px] self-stretch px-[11.5px] " +
            (showEmailError ? "border-red-500 focus:outline-red-500" : "border-[var(--color-grey-91,#E5E7EB)]")
          }
        />
        {showEmailError && <p className="mt-1 text-xs text-red-600">{emailError}</p>}

        {/* Phone */}
        <div className="mt-2 w-full">
          <div className="flex items-baseline gap-2">
            <label
              htmlFor="phone"
              className="block self-stretch
               [font-family:var(--font-family-Font-1,'Segoe UI Symbol')]
               [font-size:12.3px]
               font-[var(--font-weight-400,400)]
               leading-[var(--font-size-17_5,17.5px)]
               [color:var(--InsuranceBorder-Oxford-Blue,var(--color-azure-27,#364153))]"
            >
              Mobile Number
            </label>
            <span
              className="self-stretch mb-2
               [font-family:var(--font-family-Font-1,'Segoe UI Symbol')]
               [font-size:12.3px]
               font-[var(--font-weight-400,400)]
               leading-[var(--font-size-17_5,17.5px)]
               [color:var(--InsuranceBorder-Gray-Chateau,var(--color-azure-64,#99A1AF))]"
            >
              (Optional)
            </span>
          </div>

          <div className="w-full">
            <div
              className={
                "self-stretch h-[33px] rounded-[6.75px] border w-full bg-white overflow-visible relative z-10 " +
                (showPhoneError ? "border-red-500" : "border-[var(--color-grey-91,#E5E7EB)]")
              }
            >
              <PhoneInput
                country="us"
                value={phone}
                onChange={(_value, _country, _e, formattedValue) => setPhone(formattedValue || "")}
                inputProps={{
                  id: "phone",
                  name: "phone",
                  required: requiresPhone,
                  autoComplete: "tel",
                  ref: (el: unknown) => {
                    phoneRef.current = el as HTMLInputElement | null;
                  },
                  "aria-invalid": showPhoneError,
                }}
                enableSearch
                countryCodeEditable={false}
                placeholder="(555) 555-1245"
                containerStyle={{
                  width: "100%",
                  height: "100%",
                  borderRadius: "5px",
                  backgroundColor: "#fff",
                  zIndex: 10,
                }}
                inputStyle={{
                  width: "100%",
                  height: "100%",
                  paddingLeft: "58px",
                  fontSize: "18px",
                  fontWeight: 400,
                  color: "#000",
                  border: "none",
                  borderRadius: "5px",
                }}
                buttonStyle={{
                  backgroundColor: "#f2f2f2",
                  border: "none",
                  borderRight: "1px solid #BCB2B2",
                  borderRadius: "5px 0 0 5px",
                  width: "58px",
                }}
                dropdownStyle={{
                  zIndex: 9999,
                  maxHeight: "240px",
                  overflowY: "auto",
                  border: "1px solid #ccc",
                  boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
                  marginTop: "2px",
                }}
              />
            </div>
          </div>

          {showPhoneError && <p className="mt-1 text-xs text-red-600">{phoneError}</p>}
        </div>

        {/* Preferred method */}
        <div>
          <div
            className="block self-stretch
             [font-family:var(--font-family-Font-1,'Segoe UI Symbol')]
             [font-size:12.3px]
             font-[var(--font-weight-400,400)]
             leading-[var(--font-size-17_5,17.5px)]
             [color:var(--InsuranceBorder-Oxford-Blue,var(--color-azure-27,#364153))]"
          >
            Preferred Contact Method
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Pill label="Email" value="email" selected={method === "email"} onSelect={setMethod} />
            <Pill label="Phone" value="phone" selected={method === "phone"} onSelect={setMethod} />
            <Pill label="Both" value="both" selected={method === "both"} onSelect={setMethod} />
          </div>
        </div>

        {/* CTA */}
        <div className="mt-8 w-full">
          <button
            type="button"
            onClick={handleSubmit}
            className={`group inline-flex w-full items-center justify-center rounded-xl px-4 py-3 text-sm font-medium text-white shadow-sm transition ${
              canSubmit
                ? "bg-indigo-600 hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50"
                : "bg-indigo-300 hover:bg-indigo-300"
            }`}
          >
            <span>Review &amp; Submit</span>
            <svg
              className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-0.5"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12.293 4.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 11-1.414-1.414L14.586 10H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => onBack?.()}
            className="mt-4 w-full text-center text-sm font-medium text-gray-500 hover:text-gray-700"
          >
            Back
          </button>
        </div>
      </section>
    </div>
  );
}
