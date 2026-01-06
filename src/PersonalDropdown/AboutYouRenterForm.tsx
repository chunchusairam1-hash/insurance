import React, { memo, useCallback, useMemo, useReducer, useState } from "react";
import { Pencil, ArrowRight } from "lucide-react";


const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

// Formatting functions
const formatName = (v: string) => v.replace(/[^A-Za-z\s'-]/g, '').slice(0, 50);
const formatDob = (v: string) => {
  const digits = v.replace(/\D/g, '');
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4, 8)}`;
};
const formatSSN = (v: string) => {
  const digits = v.replace(/\D/g, '');
  if (digits.length <= 3) return digits;
  if (digits.length <= 5) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 5)}-${digits.slice(5, 9)}`;
};
const formatPhone = (v: string) => {
  const digits = v.replace(/\D/g, '');
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
};
const formatCity = (v: string) => v.replace(/[^A-Za-z\s-]/g, '').slice(0, 50);
const formatZip = (v: string) => {
  const clean = v.replace(/[^0-9-]/g, '');
  if (clean.length <= 5) return clean;
  return clean.slice(0, 10);
};
const formatIncome = (v: string) => {
  const digits = v.replace(/[^0-9]/g, '');
  if (!digits) return '';
  return Number(digits).toLocaleString('en-US');
};

type State = {
  firstName: string; lastName: string; dob: string; gender: "male" | "female" | "";
  ssn: string; phone: string; email: string; street: string; city: string; state: string; zip: string;
  employment: "employed" | "self" | "unemployed" | "retired" | "";
  occupation: string; income: string;
};
type Action = { type: "SET"; name: keyof State; value: string };

const initial: State = {
  firstName: "", lastName: "", dob: "", gender: "", ssn: "", phone: "", email: "",
  street: "", city: "", state: "", zip: "", employment: "", occupation: "", income: ""
};

function reducer(s: State, a: Action): State { if (a.type === "SET") return { ...s, [a.name]: a.value }; return s; }

const Label = memo(({ children }: { children: React.ReactNode }) => (
  <label className="self-stretch font-[Segoe_UI_Symbol] text-[14px] leading-[17.5px] font-normal text-[#364153]">
    {children}
  </label>
));

const BaseInput = memo(
  (props: React.InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) => {
    const { className, invalid, ...rest } = props;
    return (
      <input
        {...rest}
        className={cx(
          "h-[40px] sm:h-[33px] w-full self-stretch rounded-[6.75px] border px-3 outline-none",
          "border-[#E5E7EB] bg-white placeholder:text-[#99A1AF]",
          "font-[Segoe_UI_Symbol] text-[14px] leading-[21px] text-[#364153]",
          "focus:border-[#3D5FD1] focus:ring-0",
          invalid && "border-red-400",
          className
        )}
        aria-invalid={invalid ? "true" : "false"}
      />
    );
  }
);

const BaseSelect = memo(
  (props: React.SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }) => {
    const { className, invalid, ...rest } = props;
    return (
      <div className="relative w-full">
        <select
          {...rest}
          className={cx(
            "h-[40px] sm:h-[33px] w-full self-stretch rounded-[6.75px] border outline-none",
            "py-[8px] pl-[11px] pr-[34px] justify-between text-center",
            "appearance-none",
            "border-[#E5E7EB] bg-white",
            "font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#717182] font-normal text-left",
            "focus:border-[#3D5FD1] focus:ring-0",
            invalid && "border-red-400",
            className
          )}
          aria-invalid={invalid ? "true" : "false"}
        />
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 15 15"
          className="pointer-events-none absolute right-[11.5px] top-1/2 h-[14px] w-[14px] -translate-y-1/2 opacity-50"
          fill="none"
        >
          <path
            d="M4 5.75L7.5 9.25L11 5.75"
            stroke="#717182"
            strokeWidth="1.16667"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }
);

// ---- Error text (tiny, subtle) ----
const ErrText = memo(({ message }: { message?: string }) =>
  !message ? null : (
    <p className="mt-1 text-[12px] leading-[16px] text-red-500">{message}</p>
  )
);

// ===== RadioChip (unchanged visuals) =====
type RadioChipProps = {
  name: string;
  value: string;
  checked: boolean;
  onChange: (v: string) => void;
  children: React.ReactNode;
  className?: string;
};

const RadioChip = memo(function RadioChip({
  name, value, checked, onChange, children, className,
}: RadioChipProps) {
  return (
    <label
      className={cx(
        "flex h-[40px] sm:h-[33px] w-full items-center justify-between gap-2",
        "pt-[6px] pb-[8px] pl-[11px] pr-[10.75px]",
        "rounded-[6.75px] border border-[#F3F3F5] bg-[#F9FAFB]",
        "cursor-pointer select-none",
        "font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#717182]",
        checked && "border-[#3D5FD1]",
        className
      )}
    >
      <span className="whitespace-nowrap font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal text-[#717182]">
        {children}
      </span>
      <input
        type="radio"
        className="sr-only"
        name={name}
        value={value}
        checked={checked}
        onChange={(e) => onChange(e.target.value)}
      />
      <span
        className={cx(
          "ml-auto inline-block h-[16px] w-[16px] rounded-full border",
          checked ? "border-[#3D5FD1]" : "border-[#CBD5E1]"
        )}
      >
        <span
          className={cx(
            "block m-[3px] h-[8px] w-[8px] rounded-full",
            checked ? "bg-[#3D5FD1]" : "bg-transparent"
          )}
        />
      </span>
    </label>
  );
});

const SummaryCard = memo(function SummaryCard({
  propertyData,
  onEdit
}: {
  propertyData?: { propertyType?: string; personalPropertyValue?: string; liabilityCoverage?: string; street?: string; city?: string; state?: string; zip?: string; };
  onEdit?: () => void;
}) {
  return (
    <div
      className={cx(
        "w-full max-w-[360px] self-start",
        "rounded-[12px] border border-[#E5E7EB] bg-white p-5 shadow-sm "
      )}
    >
      <div className="flex items-start gap-2">
        {/* icon omitted for brevity (unchanged) */}
        <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 17 17" fill="none"><path fillRule="evenodd" clipRule="evenodd" d="M11.2983 5.564C11.3557 5.59591 11.4063 5.63881 11.4471 5.69025C11.4879 5.7417 11.5182 5.80068 11.5362 5.86382C11.5542 5.92696 11.5596 5.99304 11.5521 6.05827C11.5445 6.1235 11.5243 6.18661 11.4923 6.244L8.71534 11.244C8.68343 11.3014 8.64052 11.3519 8.58908 11.3927C8.53764 11.4335 8.47866 11.4638 8.41552 11.4818C8.35237 11.4998 8.2863 11.5052 8.22107 11.4977C8.15584 11.4902 8.09273 11.4699 8.03534 11.438C7.97795 11.4061 7.92741 11.3632 7.8866 11.3117C7.8458 11.2603 7.81552 11.2013 7.79751 11.1382C7.77949 11.075 7.77409 11.009 7.78161 10.9437C7.78913 10.8785 7.80943 10.8154 7.84134 10.758L10.6183 5.758C10.6502 5.70061 10.6931 5.65007 10.7446 5.60926C10.796 5.56845 10.855 5.53818 10.9182 5.52016C10.9813 5.50215 11.0474 5.49675 11.1126 5.50427C11.1778 5.51179 11.241 5.53209 11.2983 5.564Z" fill="#009689" /><path fillRule="evenodd" clipRule="evenodd" d="M5.11019 8.46652C5.19303 8.36321 5.31346 8.29698 5.44507 8.28236C5.57667 8.26773 5.7087 8.30591 5.81219 8.38852L8.59019 10.6105C8.69376 10.6934 8.76016 10.814 8.77479 10.9459C8.78942 11.0777 8.75107 11.2099 8.66819 11.3135C8.58531 11.4171 8.46469 11.4835 8.33285 11.4981C8.20101 11.5127 8.06876 11.4744 7.96519 11.3915L5.18819 9.17052C5.1369 9.12949 5.09419 9.07876 5.0625 9.02122C5.03082 8.96368 5.01078 8.90046 5.00354 8.83518C4.99629 8.76989 5.00199 8.70382 5.02029 8.64074C5.03859 8.57765 5.06914 8.51879 5.11019 8.46752" fill="#009689" /><path fillRule="evenodd" clipRule="evenodd" d="M3.19818 3.07722C3.04002 3.23481 2.91548 3.42286 2.83212 3.62998C2.74875 3.83711 2.70829 4.059 2.71318 4.28222C2.72318 4.83222 2.58318 5.41422 2.38018 5.91822C2.17718 6.42322 1.87418 6.94022 1.48618 7.32922C1.17566 7.64042 1.00127 8.06209 1.00127 8.50172C1.00127 8.94134 1.17566 9.36301 1.48618 9.67422C2.19618 10.3852 2.69218 11.5472 2.71318 12.5532C2.72108 12.9728 2.88818 13.3737 3.18062 13.6747C3.47307 13.9757 3.86899 14.1542 4.28818 14.1742C4.83818 14.2012 5.41718 14.3682 5.92518 14.5942C6.43218 14.8192 6.94418 15.1362 7.33318 15.5252C7.64439 15.8357 8.06606 16.0101 8.50568 16.0101C8.9453 16.0101 9.36698 15.8357 9.67818 15.5252C10.0672 15.1362 10.5782 14.8192 11.0862 14.5932C11.5942 14.3682 12.1732 14.2012 12.7232 14.1742C13.1424 14.1545 13.5385 13.976 13.831 13.6749C14.1235 13.3739 14.2905 12.9729 14.2982 12.5532C14.3182 11.5472 14.8142 10.3852 15.5252 9.67322C15.8354 9.36205 16.0096 8.9406 16.0096 8.50122C16.0096 8.06184 15.8354 7.64038 15.5252 7.32922C15.1362 6.94022 14.8342 6.42322 14.6312 5.91922C14.4272 5.41422 14.2872 4.83122 14.2982 4.28222C14.3029 4.05893 14.2623 3.83699 14.1788 3.62986C14.0952 3.42273 13.9705 3.23472 13.8122 3.07722C13.6486 2.9128 13.4522 2.78471 13.2358 2.70132C13.0194 2.61792 12.7878 2.58109 12.5562 2.59322C11.5602 2.64322 10.3832 2.19122 9.67818 1.48622C9.36698 1.1757 8.9453 1.00131 8.50568 1.00131C8.06606 1.00131 7.64439 1.1757 7.33318 1.48622C6.62818 2.19122 5.45118 2.64322 4.45518 2.59322C4.2234 2.58094 3.99164 2.61771 3.77504 2.70111C3.55844 2.78451 3.36188 2.91267 3.19818 3.07722ZM1.71318 4.30022C1.72818 5.05822 1.31518 6.08522 0.778181 6.62122C0.280193 7.11995 0.000488281 7.79593 0.000488281 8.50072C0.000488281 9.2055 0.280193 9.88148 0.778181 10.3802C1.30818 10.9092 1.69818 11.8252 1.71318 12.5722C1.72718 13.2342 1.98618 13.8922 2.49118 14.3972C2.9571 14.8641 3.58037 15.1404 4.23918 15.1722C5.03018 15.2122 6.06618 15.6712 6.62618 16.2322C7.12491 16.7302 7.80089 17.0099 8.50568 17.0099C9.21047 17.0099 9.88645 16.7302 10.3852 16.2322C10.9452 15.6712 11.9812 15.2122 12.7722 15.1722C13.431 15.1404 14.0543 14.8641 14.5202 14.3972C15.0057 13.9124 15.2842 13.2582 15.2972 12.5722C15.3132 11.8252 15.7032 10.9092 16.2322 10.3802C16.7302 9.88148 17.0099 9.2055 17.0099 8.50072C17.0099 7.79593 16.7302 7.11995 16.2322 6.62122C15.6962 6.08522 15.2822 5.05822 15.2982 4.30122C15.3058 3.94316 15.2409 3.58727 15.1071 3.25504C14.9734 2.92281 14.7737 2.62112 14.5202 2.36822C14.2575 2.10486 13.9423 1.89974 13.5952 1.76622C13.248 1.63269 12.8766 1.57375 12.5052 1.59322C11.7912 1.62922 10.8902 1.28322 10.3852 0.777216C9.88641 0.278922 9.21021 -0.000976563 8.50518 -0.000976562C7.80015 -0.000976563 7.12395 0.278922 6.62518 0.777216C6.12118 1.28322 5.21918 1.62922 4.50518 1.59322C4.1339 1.57389 3.7627 1.6329 3.41572 1.76643C3.06874 1.89995 2.75373 2.10499 2.49118 2.36822C2.23774 2.62101 2.03813 2.92253 1.90442 3.25458C1.7707 3.58663 1.70565 3.94233 1.71318 4.30022Z" fill="#009689" /></svg>
        <p className="font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#009689]">
          Your Rental Property Details
        </p>
      </div>

      <div className="mt-2 flex items-start justify-between">
        <h3 className="text-center font-[Segoe_UI_Symbol] text-[17.227px] leading-[24.5px] font-normal text-[#101828]">
          {propertyData?.propertyType || "Apartment"}
        </h3>
        <button type="button" onClick={onEdit} className="text-[#3D5FD1] hover:opacity-80" aria-label="Edit">
          <Pencil className="h-4 w-4" />
        </button>
      </div>

      <ul className="mt-2 space-y-1.5">
        <li className="font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#717182]">
          Personal Property Value: <span className="text-[#364153]">${propertyData?.personalPropertyValue || "250,000"}</span>
        </li>
        <li className="font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#717182]">
          Liability Coverage Amount: <span className="text-[#364153]">${propertyData?.liabilityCoverage || "450,000"}</span>
        </li>
        <li className="font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#717182]">
          Address: <span className="text-[#364153]">
            {propertyData?.street ?
              `${propertyData.street}, ${propertyData.city}, ${propertyData.state} - ${propertyData.zip}` :
              "123 Street, Tampa, Florida - 500091"
            }
          </span>
        </li>
      </ul>
    </div>
  );
});

// ===== Validation helpers =====
type Errors = Partial<Record<keyof State, string>>;
type Touched = Partial<Record<keyof State, boolean>>;

const nameRe = /^[A-Za-z\s'-]{2,}$/;
const ssnRe = /^\d{3}-\d{2}-\d{4}$/;
const phoneRe = /^\(\d{3}\) \d{3}-\d{4}$/;
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
const zipRe = /^\d{5}(-\d{4})?$/;
const moneyRe = /^[\d,]+$/;

function parseDob(dob: string) {
  // expects DD/MM/YYYY
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(dob);
  if (!m) return null;
  const d = Number(m[1]), mo = Number(m[2]) - 1, y = Number(m[3]);
  const date = new Date(y, mo, d);
  if (date.getFullYear() !== y || date.getMonth() !== mo || date.getDate() !== d) return null;
  return date;
}
function ageFrom(date: Date) {
  const now = new Date();
  let age = now.getFullYear() - date.getFullYear();
  const m = now.getMonth() - date.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < date.getDate())) age--;
  return age;
}

function validate(state: State): Errors {
  const e: Errors = { /* Empty block */ };

  if (!state.firstName.trim()) e.firstName = "First name is required.";
  else if (!nameRe.test(state.firstName)) e.firstName = "Enter a valid first name (letters only).";

  if (!state.lastName.trim()) e.lastName = "Last name is required.";
  else if (!nameRe.test(state.lastName)) e.lastName = "Enter a valid last name (letters only).";

  if (!state.dob) e.dob = "Date of birth is required.";
  else {
    const dt = parseDob(state.dob);
    if (!dt) e.dob = "Use DD/MM/YYYY format.";
    else if (ageFrom(dt) < 18) e.dob = "You must be 18 or older.";
    else if (ageFrom(dt) > 120) e.dob = "Please enter a valid age.";
  }

  if (!state.gender) e.gender = "Please select your gender.";

  if (state.ssn && !ssnRe.test(state.ssn)) e.ssn = "Use SSN format 123-45-6789.";

  if (!state.phone) e.phone = "Phone number is required.";
  else if (!phoneRe.test(state.phone)) e.phone = "Enter a valid phone number (XXX) XXX-XXXX.";

  if (!state.email) e.email = "Email address is required.";
  else if (!emailRe.test(state.email)) e.email = "Enter a valid email address.";

  if (!state.street.trim()) e.street = "Street address is required.";
  else if (state.street.length < 5) e.street = "Street address must be at least 5 characters.";

  if (!state.city.trim()) e.city = "City is required.";
  else if (state.city.length < 2) e.city = "City must be at least 2 characters.";

  if (!state.state) e.state = "Please select a state.";

  if (!state.zip) e.zip = "ZIP code is required.";
  else if (!zipRe.test(state.zip)) e.zip = "Enter a valid ZIP (12345 or 12345-6789).";

  if (!state.employment) e.employment = "Please choose employment status.";

  if (state.income) {
    const numIncome = Number(state.income.replace(/,/g, ''));
    if (!moneyRe.test(state.income) || numIncome < 0) e.income = "Enter a valid income amount.";
    else if (numIncome > 10000000) e.income = "Income amount seems too high.";
  }

  return e;
}

export default function AboutYouRenterForm({
  propertyData,
  onContinue, onBack, className,
}: {
  propertyData?: { propertyType?: string; personalPropertyValue?: string; liabilityCoverage?: string; street?: string; city?: string; state?: string; zip?: string; };
  onContinue?: (data: State) => void; onBack?: () => void; className?: string;
}) {
  const [state, dispatch] = useReducer(reducer, initial);
  const [touched, setTouched] = useState<Touched>({ /* Empty block */ });
  const handleChange = (name: keyof State) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      let value = e.target.value;

      // Apply formatting based on field type
      switch (name) {
        case 'firstName':
        case 'lastName':
          value = formatName(value);
          break;
        case 'dob':
          value = formatDob(value);
          break;
        case 'ssn':
          value = formatSSN(value);
          break;
        case 'phone':
          value = formatPhone(value);
          break;
        case 'city':
          value = formatCity(value);
          break;
        case 'street':
          value = value.slice(0, 100);
          break;
        case 'zip':
          value = formatZip(value);
          break;
        case 'income':
          value = formatIncome(value);
          break;
        case 'occupation':
          value = value.slice(0, 50);
          break;
      }

      if (!touched[name]) setTouched((t) => ({ ...t, [name]: true }));
      dispatch({ type: "SET", name, value });
    };
  const onBlur = (name: keyof State) => () => setTouched((t) => ({ ...t, [name]: true }));

  const setGender = useCallback((v: string) => {
    setTouched((t) => ({ ...t, gender: true }));
    dispatch({ type: "SET", name: "gender", value: v });
  }, []);
  const setEmployment = useCallback((v: string) => {
    setTouched((t) => ({ ...t, employment: true }));
    dispatch({ type: "SET", name: "employment", value: v });
  }, []);

  const errors = useMemo(() => validate(state), [state]);

  const requiredOk = !!(state.firstName && state.lastName && state.dob && state.gender && state.phone && state.email && state.street && state.city && state.state && state.zip && state.employment);
  const noErrors = Object.keys(errors).length === 0;
  const canContinue = requiredOk && noErrors;

  const showOrTouchAll = () => {
    // mark all fields as touched to reveal errors
    const all: Touched = { /* Empty block */ };
    (Object.keys(state) as (keyof State)[]).forEach((k) => (all[k] = true));
    setTouched(all);
  };

  const tryContinue = () => {
    if (canContinue) onContinue?.(state);
    else showOrTouchAll();
  };

  return (
    <div className={cx("min-h-screen w-full bg-[#F6F8FB]", className)}>
      <div className="mx-auto max-w-[1160px] px-4 sm:px-6 pt-6 sm:pt-8 md:px-10" />
      <h1 className="self-stretch text-center font-[Segoe_UI_Symbol] text-[24px] sm:text-[28px] md:text-[31.5px] leading-[28px] sm:leading-[32px] md:leading-[35px] font-normal text-[#101828] px-4">
        Tell us about yourself
      </h1>

      <div className="mx-auto mt-4 sm:mt-6 grid max-w-[1394px] grid-cols-1 items-start justify-center gap-y-4 sm:gap-y-6 px-4 sm:px-6 lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-x-[40px] md:px-10">
        <SummaryCard propertyData={propertyData} onEdit={onBack} />

        <div className="border border-[#E5E7EB] w-full max-w-[588px] flex flex-col items-start pt-[20px] sm:pt-[27px] pr-[16px] sm:pr-[28px] pb-[20px] sm:pb-[28px] pl-[16px] sm:pl-[28px] gap-[10px] sm:gap-[13px] rounded-[12.75px] bg-white shadow-[0_8px_10px_-6px_rgba(0,0,0,0.10)]">
          <div className="grid grid-cols-1 gap-x-[27px] gap-y-[13px] md:grid-cols-2">
            <div>
              <Label>First Name <span className="text-[#99A1AF]">(Only alphabet)</span></Label>
              <BaseInput
                value={state.firstName}
                onChange={handleChange("firstName")}
                onBlur={onBlur("firstName")}
                invalid={!!(touched.firstName && errors.firstName)}
                placeholder="Enter first name"
              />
              <ErrText message={touched.firstName ? errors.firstName : undefined} />
            </div>
            <div>
              <Label>Last Name <span className="text-[#99A1AF]">(Only alphabet)</span></Label>
              <BaseInput
                value={state.lastName}
                onChange={handleChange("lastName")}
                onBlur={onBlur("lastName")}
                invalid={!!(touched.lastName && errors.lastName)}
                placeholder="Enter last name"
              />
              <ErrText message={touched.lastName ? errors.lastName : undefined} />
            </div>

            <div>
              <Label>Date of Birth</Label>
              <BaseInput
                placeholder="DD/MM/YYYY"
                value={state.dob}
                onChange={handleChange("dob")}
                onBlur={onBlur("dob")}
                invalid={!!(touched.dob && errors.dob)}
                maxLength={10}
              />
              <ErrText message={touched.dob ? errors.dob : undefined} />
            </div>
            <div>
              <Label>Gender</Label>
              <div className="mt-[5px] flex items-center gap-3">
                <RadioChip name="gender" value="male" checked={state.gender === "male"} onChange={setGender} className="justify-between">
                  Male
                </RadioChip>
                <RadioChip name="gender" value="female" checked={state.gender === "female"} onChange={setGender} className="justify-between">
                  Female
                </RadioChip>
              </div>
              <ErrText message={touched.gender ? errors.gender : undefined} />
            </div>

            <div className="md:col-span-2">
              <Label>Social Security Number (SSN) <span className="text-[#99A1AF]">(Optional)</span></Label>
              <BaseInput
                placeholder="XXXX-XX-XXXX"
                value={state.ssn}
                onChange={handleChange("ssn")}
                onBlur={onBlur("ssn")}
                invalid={!!(touched.ssn && errors.ssn)}
                maxLength={11}
              />
              <ErrText message={touched.ssn ? errors.ssn : undefined} />
            </div>

            <div>
              <Label>Phone Number</Label>
              <div className="flex h-[40px] sm:h-[33px] overflow-hidden rounded-[6.75px] border border-[#E5E7EB] bg-white">
                <span className="flex w-[32px] items-center justify-center border-r border-gray-200 bg-[#F9FAFB] font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#99A1AF]">
                  +1
                </span>
                <input
                  type="tel"
                  className={cx(
                    "h-full flex-1 border-0 bg-transparent px-3 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] outline-none",
                    !!(touched.phone && errors.phone) && "border-red-400"
                  )}
                  placeholder="(XXX) XXX-XXXX"
                  value={state.phone}
                  onChange={handleChange("phone")}
                  onBlur={onBlur("phone")}
                  maxLength={14}
                />
              </div>
              <ErrText message={touched.phone ? errors.phone : undefined} />
            </div>
            <div>
              <Label>Email Address</Label>
              <BaseInput
                type="email"
                value={state.email}
                onChange={handleChange("email")}
                onBlur={onBlur("email")}
                invalid={!!(touched.email && errors.email)}
                placeholder="Enter email address"
              />
              <ErrText message={touched.email ? errors.email : undefined} />
            </div>

            <fieldset className="relative lg:col-span-2 rounded-[8px] sm:rounded-[12px] border border-[#E5E7EB] p-3 sm:p-4">
              <legend className="absolute -top-3 left-3 sm:left-4 bg-white px-2 font-[Segoe_UI_Symbol] text-[11px] sm:text-[12.3px] leading-[16px] sm:leading-[17.5px] text-[#364153]">
                Address
              </legend>
              <div className="grid grid-cols-1 gap-x-[27px] gap-y-[13px] md:grid-cols-2">
                <div>
                  <Label>Street Address</Label>
                  <BaseInput
                    value={state.street}
                    onChange={handleChange("street")}
                    onBlur={onBlur("street")}
                    invalid={!!(touched.street && errors.street)}
                    placeholder="Enter street address"
                  />
                  <ErrText message={touched.street ? errors.street : undefined} />
                </div>
                <div>
                  <Label>City</Label>
                  <BaseInput
                    value={state.city}
                    onChange={handleChange("city")}
                    onBlur={onBlur("city")}
                    invalid={!!(touched.city && errors.city)}
                    placeholder="Enter city"
                  />
                  <ErrText message={touched.city ? errors.city : undefined} />
                </div>
                <div>
                  <Label>State</Label>
                  <BaseSelect
                    value={state.state}
                    onChange={handleChange("state")}
                    onBlur={onBlur("state")}
                    invalid={!!(touched.state && errors.state)}
                  >
                    <option value="">Select State</option>
                    <option value="Florida">Florida</option>
                    <option value="California">California</option>
                    <option value="New York">New York</option>
                    <option value="Texas">Texas</option>
                    <option value="Illinois">Illinois</option>
                    <option value="Pennsylvania">Pennsylvania</option>
                    <option value="Ohio">Ohio</option>
                    <option value="Georgia">Georgia</option>
                    <option value="North Carolina">North Carolina</option>
                    <option value="Michigan">Michigan</option>
                  </BaseSelect>
                  <ErrText message={touched.state ? errors.state : undefined} />
                </div>
                <div>
                  <Label>ZIP Code</Label>
                  <BaseInput
                    value={state.zip}
                    onChange={handleChange("zip")}
                    onBlur={onBlur("zip")}
                    invalid={!!(touched.zip && errors.zip)}
                    placeholder="12345 or 12345-6789"
                    maxLength={10}
                  />
                  <ErrText message={touched.zip ? errors.zip : undefined} />
                </div>
              </div>
            </fieldset>

            <div className="md:col-span-2">
              <Label>Employment Status</Label>
              <div className="mt-[5px] grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 min-w-0">
                <RadioChip className="w-full" name="employment" value="employed" checked={state.employment === "employed"} onChange={setEmployment}>
                  Employed
                </RadioChip>
                <RadioChip className="w-full" name="employment" value="self" checked={state.employment === "self"} onChange={setEmployment}>
                  Self-Employed
                </RadioChip>
                <RadioChip className="w-full" name="employment" value="unemployed" checked={state.employment === "unemployed"} onChange={setEmployment}>
                  Unemployed
                </RadioChip>
                <RadioChip className="w-full" name="employment" value="retired" checked={state.employment === "retired"} onChange={setEmployment}>
                  Retired
                </RadioChip>
              </div>
              <ErrText message={touched.employment ? errors.employment : undefined} />
            </div>

            <div>
              <Label>Occupation <span className="text-[#99A1AF]">(Optional)</span></Label>
              <BaseInput
                value={state.occupation}
                onChange={handleChange("occupation")}
                onBlur={onBlur("occupation")}
                invalid={!!(touched.occupation && errors.occupation)}
                placeholder="Enter occupation"
              />
              <ErrText message={touched.occupation ? errors.occupation : undefined} />
            </div>
            <div>
              <Label>Annual Income <span className="text-[#99A1AF]">(Optional)</span></Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-[Segoe_UI_Symbol] text-[14px] text-[#364153]">$</span>
                <BaseInput
                  value={state.income}
                  onChange={handleChange("income")}
                  onBlur={onBlur("income")}
                  invalid={!!(touched.income && errors.income)}
                  placeholder="50,000"
                  className="pl-8"
                />
              </div>
              <ErrText message={touched.income ? errors.income : undefined} />
            </div>
          </div>

          <div className="mt-[13px] w-full">
            <button
              type="button"
              onClick={tryContinue}
              disabled={!canContinue}
              className={cx(
                "flex h-[44px] sm:h-[41px] w-full self-stretch items-center justify-center gap-[1px]",
                "px-4 sm:px-[194px] py-[10px] rounded-[6.75px]",
                "bg-[#3D5FD1] text-white",
                "font-[Segoe_UI_Symbol] text-[14px] sm:text-[14px] leading-[21px] font-normal",
                !canContinue && "opacity-60 cursor-not-allowed"
              )}
            >
              Continue <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onBack}
              className="mx-auto mt-2 flex items-center justify-center gap-0 text-center font-[Segoe_UI_Symbol] text-[11px] sm:text-[12.3px] leading-[16px] sm:leading-[17.5px] font-normal text-[#3D5FD1] hover:underline"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 18"
                className="h-[18px] w-[20px] fill-current"
                aria-hidden="true"
              >
                <path d="M8.97699 8.99955L12.6187 5.54955L12.0582 5.01855L7.85599 8.99955L12.0582 12.9806L12.6187 12.4496L8.97699 8.99955Z" />
              </svg>
              <span>Back</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
