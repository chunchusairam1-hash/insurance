// FinancialOverview.tsx
import React, { memo, useCallback, useMemo, useReducer, useState } from "react";
import { ArrowRight } from "lucide-react";

/* ─────────────────────────────
   Utilities
   ───────────────────────────── */
const cx = (...cls: (string | false | null | undefined)[]) =>
    cls.filter(Boolean).join(" ");

// Formatting functions
const formatCurrency = (v: string) => {
  const digits = v.replace(/[^0-9]/g, '');
  if (!digits) return '';
  return Number(digits).toLocaleString('en-US');
};

type Nullable<T> = T | "";

/* ─────────────────────────────
   Types / State
   ───────────────────────────── */
type State = {
    annualIncome: Nullable<string>;
    netWorth: Nullable<string>;
    umbrellaAmount: Nullable<string>;
};
type Action = { type: "SET"; name: keyof State; value: string };

const initial: State = { annualIncome: "", netWorth: "", umbrellaAmount: "" };

function reducer(s: State, a: Action): State {
    if (a.type === "SET") return { ...s, [a.name]: a.value };
    return s;
}

/* ─────────────────────────────
   Validation helpers (net worth only is required)
   ───────────────────────────── */
type Errors = Partial<Record<keyof State, string>>;
type Touched = Partial<Record<keyof State, boolean>>;

function parseMoney(v: string): number | null {
    if (!v) return null;
    const cleaned = v.replace(/[\s,$]/g, "");
    if (cleaned === "") return null;
    const num = Number(cleaned);
    if (Number.isNaN(num)) return null;
    return num;
}

function validateField(name: keyof State, value: string): string {
  switch (name) {
    case 'annualIncome': {
      if (!value.trim()) return '';
      const num = parseMoney(value);
      if (num === null) return 'Enter a valid income amount.';
      if (num < 0) return 'Income cannot be negative.';
      if (num > 50000000) return 'Income amount seems too high.';
      return '';
    }
    case 'netWorth': {
      if (!value.trim()) return 'Net worth is required.';
      const num = parseMoney(value);
      if (num === null) return 'Enter a valid amount (numbers only).';
      if (num < -10000000) return 'Net worth seems too low.';
      if (num > 1000000000) return 'Net worth amount seems too high.';
      return '';
    }
    case 'umbrellaAmount':
      return '';
    default:
      return '';
  }
}

/* ─────────────────────────────
   UI Primitives
   ───────────────────────────── */
const Card = memo(function Card({
    className,
    children,
}: React.PropsWithChildren<{ className?: string }>) {
    return (
        <div
            className={cx(
                "  flex p-5 flex-col items-start gap-[10px] self-stretch rounded-[12px] bg-white h-[253px]",
                className
            )}
        >
            {children}
        </div>
    );
});
const Cardform = memo(function Card({
    className,
    children,
}: React.PropsWithChildren<{ className?: string }>) {
    return (
        <div
            className={cx(
                "  self-stretch flex flex-col items-start gap-[1px] rounded-[12.75px] bg-white pt-[15px] pr-[28px] pb-[18px] pl-[28px] shadow-[0_8px_10px_-6px_rgba(0,0,0,0.10)]",
                className
            )}
        >
            {children}
        </div>
    );
});

const Label = memo(function Label({
    children,
    hint,
    htmlFor,
}: React.PropsWithChildren<{ hint?: string; htmlFor?: string }>) {
    return (
        <div className="mb-1.5 self-stretch">
            <label htmlFor={htmlFor} className="font-['Segoe_UI_Symbol'] text-[14px] font-[400] leading-[17.5px] text-[#364153]">
                {children}
            </label>
            {hint && (
                <span className="ml-2 font-['Segoe_UI_Symbol'] text-[12px] sm:text-[14px] font-[400] leading-[17.5px] text-[#99A1AF]">
                    (Optional)
                </span>
            )}
        </div>
    );
});

const InputCurrency = memo(function InputCurrency({
    value,
    onChange,
    onBlur,
    placeholder,
    id,
    invalid,
}: {
    value: string;
    onChange: (v: string) => void;
    onBlur?: () => void;
    placeholder?: string;
    id?: string;
    invalid?: boolean;
}) {
    const handle = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value),
        [onChange]
    );

    return (
        <div className="relative self-stretch">
            {/* $ cell */}
            <div className="pointer-events-none absolute left-[1px] top-[1px] grid h-[31px] w-[29px] place-items-center rounded-l-[6.75px] border-r border-[#E5E7EB] bg-[#F9FAFB] font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#99A1AF]">
                $
            </div>

            {/* input */}
            <input
                id={id}
                value={value}
                onChange={handle}
                onBlur={onBlur}
                placeholder={placeholder}
                className={cx(
                    "h-[33px] w-full shrink-0 rounded-[6.75px] border bg-white pl-[38px] pr-3",
                    "font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#717182]",
                    "placeholder:text-[#99A1AF] outline-none focus:border-[#3D5FD1]",
                    invalid ? "border-[#D92D20]" : "border-[#E5E7EB]"
                )}
            />
        </div>
    );
});

const Select = memo(function Select({
    value,
    onChange,
    options,
    placeholder,
    id,
}: {
    value: string;
    onChange: (v: string) => void;
    options: string[];
    placeholder?: string;
    id?: string;
}) {
    const handle = useCallback(
        (e: React.ChangeEvent<HTMLSelectElement>) => onChange(e.target.value),
        [onChange]
    );
    return (
        <div className="relative self-stretch shrink-0">
            <select
                id={id}
                value={value}
                onChange={handle}
                className={cx(
                    "h-[33px] w-full appearance-none rounded-[6.75px] border",
                    "border-[#E5E7EB] bg-white pl-[11.5px] pr-[28px]",
                    "text-left font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-[400] text-[#717182]",
                    "outline-none focus:border-[#3D5FD1]"
                )}
            >
                {placeholder && (
                    <option value="" disabled>
                        {placeholder}
                    </option>
                )}
                {options.map((o) => (
                    <option key={o} value={o}>
                        {o}
                    </option>
                ))}
            </select>

            {/* caret 14×14 */}
            <svg
                className="pointer-events-none absolute right-[11.5px] top-1/2 h-[14px] w-[14px] -translate-y-1/2 opacity-60"
                viewBox="0 0 20 20"
                fill="none"
            >
                <path d="M5 7l5 6 5-6" stroke="#667085" strokeWidth="1.5" />
            </svg>
        </div>

    );
});

/* ─────────────────────────────
   Main Component
   ───────────────────────────── */
export default function FinancialOverview({
    defaultValues,
    onBack,
    onContinue,
}: {
    defaultValues?: Partial<State>;
    onBack?: () => void;
    onContinue?: (data: State) => void;
}) {
    const [state, dispatch] = useReducer(reducer, { ...initial, ...defaultValues });

    const [errors, setErrors] = useState<Errors>({ /* Empty block */ });
    const [touched, setTouched] = useState<Touched>({ /* Empty block */ });
    const [, setAttempted] = useState(false);

    const set = (name: keyof State) => (v: string) => {
        let value = v;
        
        // Apply formatting for currency fields
        if (name === 'annualIncome' || name === 'netWorth') {
            value = formatCurrency(v);
        }
        
        dispatch({ type: "SET", name, value });
        
        // Mark as touched and validate
        if (!touched[name]) {
            setTouched(prev => ({ ...prev, [name]: true }));
        }
        
        const errorMsg = validateField(name, value);
        setErrors(prev => ({ ...prev, [name]: errorMsg }));
    };
    
    const handleBlur = (name: keyof State) => () => {
        setTouched(prev => ({ ...prev, [name]: true }));
        const errorMsg = validateField(name, state[name]);
        setErrors(prev => ({ ...prev, [name]: errorMsg }));
    };

    const umbrellaOptions = useMemo(
        () => [
            "$1 Million",
            "$2 Million",
            "$3 Million",
            "$4 Million",
            "$5 Million",
            "$10 Million",
        ],
        []
    );

    const handleSubmit = useCallback(() => {
        setAttempted(true);
        
        // Validate all fields
        const nextErrors: Errors = { /* Empty block */ };
        const allTouched: Touched = { /* Empty block */ };
        
        (Object.keys(state) as (keyof State)[]).forEach(key => {
            allTouched[key] = true;
            const errorMsg = validateField(key, state[key]);
            if (errorMsg) nextErrors[key] = errorMsg;
        });
        
        setTouched(allTouched);
        setErrors(nextErrors);

        const hasErrors = Object.values(nextErrors).some(Boolean);
        if (!hasErrors) onContinue?.(state);
    }, [onContinue, state]);

    return (
        <div className="min-h-screen w-full px-4 sm:px-6">
            <h1 className="mb-5 self-stretch text-center font-['Segoe_UI_Symbol'] text-[24px] sm:text-[31.5px] font-[400] leading-[28px] sm:leading-[35px] text-[#101828]">
                Financial Overview
            </h1>

            <div className="mx-auto grid max-w-[1390px] grid-cols-1 gap-4 sm:gap-6 md:grid-cols-[360px_minmax(0,1fr)]">
                {/* Left help card */}
                <Card className="w-full max-w-none md:w-auto h-auto md:h-[253px] p-4 sm:p-5">
                    <div className="mb-2 flex items-center gap-2">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 20 21"
                            className="h-[18px] w-[18px] sm:h-[20px] sm:w-[20px] aspect-square shrink-0"
                            fill="none"
                        >
                            <path
                                d="M10 3.41732C12.5467 3.41732 14.5833 5.39815 14.5833 7.80899C14.5833 9.28315 14.2 10.0498 13.7142 10.7398C13.6014 10.897 13.4806 11.059 13.3517 11.2257C12.9167 11.7948 12.4175 12.4498 12.0567 13.409C11.9728 13.6331 11.8637 13.8469 11.7317 14.0465L11.6917 14.1032C11.5767 14.2659 11.4506 14.4109 11.3133 14.5382C10.9417 14.879 10.4883 15.084 10 15.084C9.32917 15.084 8.73 14.7032 8.30833 14.1032L8.26917 14.0465C8.13681 13.847 8.0275 13.6331 7.94333 13.409C7.5825 12.4498 7.08333 11.7948 6.64833 11.2257C6.51944 11.059 6.39861 10.897 6.28583 10.7398C5.80083 10.0498 5.41667 9.28315 5.41667 7.80815C5.41667 5.39815 7.45333 3.41732 10 3.41732ZM12.4367 14.4873C12.6 14.2398 12.7342 13.974 12.8367 13.7015C13.15 12.8682 13.5533 12.339 13.975 11.7865C14.1133 11.6032 14.255 11.419 14.395 11.2198C14.9658 10.409 15.4167 9.47815 15.4167 7.80815C15.4167 4.90898 12.9758 2.58398 10 2.58398C7.02417 2.58398 4.58333 4.90815 4.58333 7.80899C4.58333 9.47732 5.03417 10.409 5.605 11.219C5.745 11.419 5.88667 11.604 6.02583 11.7857C6.44667 12.339 6.85083 12.869 7.16333 13.7023C7.26583 13.974 7.4 14.2398 7.56333 14.4873L7.7525 16.384C7.80832 16.9412 8.06916 17.4577 8.48439 17.8334C8.89961 18.2091 9.43961 18.4172 9.99958 18.4172C10.5596 18.4172 11.0996 18.2091 11.5148 17.8334C11.93 17.4577 12.1908 16.9412 12.2467 16.384L12.4367 14.4873ZM11.5033 15.4482L11.4167 16.3007C11.3805 16.6514 11.2156 16.9764 10.9538 17.2126C10.6919 17.4489 10.3518 17.5796 9.99917 17.5796C9.64651 17.5796 9.30638 17.4489 9.04456 17.2126C8.78273 16.9764 8.6178 16.6514 8.58167 16.3007L8.49583 15.4482C8.93852 15.7525 9.4628 15.916 10 15.9173C10.5369 15.9158 11.0609 15.7523 11.5033 15.4482ZM2.18 3.15065C2.25074 3.06581 2.35228 3.01253 2.46229 3.00253C2.5723 2.99253 2.68178 3.02662 2.76667 3.09732L4.01667 4.13898C4.06019 4.17352 4.09637 4.21641 4.12307 4.26513C4.14977 4.31385 4.16646 4.36742 4.17215 4.42269C4.17785 4.47795 4.17243 4.5338 4.15622 4.58694C4.14002 4.64008 4.11334 4.68945 4.07777 4.73213C4.04221 4.77481 3.99846 4.80995 3.94911 4.83547C3.89977 4.861 3.84581 4.8764 3.79042 4.88076C3.73504 4.88513 3.67933 4.87838 3.6266 4.8609C3.57386 4.84342 3.52515 4.81557 3.48333 4.77898L2.23333 3.73732C2.14849 3.66658 2.09521 3.56504 2.08521 3.45503C2.07521 3.34501 2.10931 3.23553 2.18 3.15065ZM17.82 3.15065C17.8907 3.23553 17.9248 3.34501 17.9148 3.45503C17.9048 3.56504 17.8515 3.66658 17.7667 3.73732L16.5167 4.77898C16.4315 4.84659 16.3232 4.8782 16.215 4.86706C16.1068 4.85591 16.0072 4.80289 15.9376 4.71933C15.868 4.63576 15.8338 4.52828 15.8423 4.41984C15.8509 4.3114 15.9015 4.21061 15.9833 4.13898L17.2333 3.09732C17.3182 3.02662 17.4277 2.99253 17.5377 3.00253C17.6477 3.01253 17.7493 3.06581 17.82 3.15065ZM1.25 7.37565C1.25 7.26514 1.2939 7.15916 1.37204 7.08102C1.45018 7.00288 1.55616 6.95898 1.66667 6.95898H3.33333C3.44384 6.95898 3.54982 7.00288 3.62796 7.08102C3.7061 7.15916 3.75 7.26514 3.75 7.37565C3.75 7.48616 3.7061 7.59214 3.62796 7.67028C3.54982 7.74842 3.44384 7.79232 3.33333 7.79232H1.66667C1.55616 7.79232 1.45018 7.74842 1.37204 7.67028C1.2939 7.59214 1.25 7.48616 1.25 7.37565ZM16.25 7.37565C16.25 7.26514 16.2939 7.15916 16.372 7.08102C16.4502 7.00288 16.5562 6.95898 16.6667 6.95898H18.3333C18.4438 6.95898 18.5498 7.00288 18.628 7.08102C18.7061 7.15916 18.75 7.26514 18.75 7.37565C18.75 7.48616 18.7061 7.59214 18.628 7.67028C18.5498 7.74842 18.4438 7.79232 18.3333 7.79232H16.6667C16.5562 7.79232 16.4502 7.74842 16.372 7.67028C16.2939 7.59214 16.25 7.48616 16.25 7.37565ZM4.1225 10.5223C4.172 10.6211 4.18024 10.7355 4.14539 10.8404C4.11054 10.9452 4.03546 11.032 3.93667 11.0815L2.68667 11.7065C2.6377 11.7315 2.58426 11.7466 2.52944 11.7508C2.47461 11.7551 2.41949 11.7485 2.36724 11.7313C2.31499 11.7142 2.26665 11.6869 2.22501 11.651C2.18336 11.6151 2.14924 11.5713 2.1246 11.5221C2.09997 11.4729 2.08531 11.4194 2.08147 11.3645C2.07762 11.3097 2.08468 11.2546 2.10222 11.2025C2.11977 11.1504 2.14746 11.1023 2.18369 11.0609C2.21992 11.0195 2.26398 10.9857 2.31333 10.9615L3.56333 10.3365C3.66213 10.287 3.77654 10.2787 3.8814 10.3136C3.98627 10.3484 4.07299 10.4235 4.1225 10.5223ZM15.8775 10.5223C15.927 10.4237 16.0136 10.3488 16.1183 10.314C16.2229 10.2792 16.3371 10.2872 16.4358 10.3365L17.6858 10.9615C17.7365 10.9849 17.7819 11.0182 17.8195 11.0595C17.857 11.1008 17.8858 11.1492 17.9043 11.2019C17.9228 11.2545 17.9305 11.3104 17.9269 11.3661C17.9234 11.4218 17.9087 11.4762 17.8838 11.5261C17.8588 11.576 17.8241 11.6204 17.7817 11.6566C17.7392 11.6929 17.6899 11.7202 17.6367 11.737C17.5835 11.7538 17.5275 11.7598 17.4719 11.7546C17.4164 11.7493 17.3624 11.733 17.3133 11.7065L16.0633 11.0815C15.9648 11.032 15.8898 10.9454 15.855 10.8407C15.8202 10.7361 15.8283 10.6219 15.8775 10.5232"
                                fill="#3D5FD1"
                            />
                        </svg>

                        <span className="font-['Segoe_UI_Symbol'] text-[15px] sm:text-[17.227px] font-[400] leading-[20px] sm:leading-[24.5px] text-[#101828]">
                            Net Worth Calculation Help
                        </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-3 sm:gap-1 text-[13px] leading-6 text-[#101828] ml-0 sm:ml-[30px] md:ml-[30px]">
                        <div className="w-full md:w-[249px]">
                            <div className="mb-1 font-['Segoe_UI_Symbol'] text-[11.723px] leading-[17.5px] font-[400] text-[#00A63E]">
                                Assets (+)
                            </div>
                            <ul className="list-disc pl-5 font-['Segoe_UI_Symbol'] text-[11.723px] leading-[17.5px] font-[400] text-[#101828]">
                                <li>Home equity</li>
                                <li>Investment & Savings accounts</li>
                                <li>Retirement accounts (401k, IRA)</li>
                                <li>Vehicles & Other valuable property</li>
                            </ul>
                        </div>

                        <div className="w-full md:w-[249px]">
                            <div className="mb-1 font-['Segoe_UI_Symbol'] text-[11.723px] leading-[17.5px] font-[400] text-[#EC003F]">
                                Debts (-)
                            </div>
                            <ul className="list-disc pl-5 font-['Segoe_UI_Symbol'] text-[11.723px] leading-[17.5px] font-[400] text-[#101828]">
                                <li>Mortgage balance</li>
                                <li>Credit card debt</li>
                                <li>Student, Auto and Other loans</li>
                            </ul>
                        </div>
                    </div>
                </Card>

                {/* Right form card */}
                <Cardform className="w-full max-w-none md:w-[600px] p-4 sm:p-5 md:pt-[15px] md:pr-[28px] md:pb-[18px] md:pl-[28px]">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end w-full">
                        <div>
                            <Label htmlFor="annualIncome" hint="(Optional)">Annual Household Income</Label>
                            <InputCurrency
                                value={state.annualIncome}
                                onChange={set("annualIncome")}
                                onBlur={handleBlur("annualIncome")}
                                placeholder="72,000"
                                id="annualIncome"
                                invalid={!!(touched.annualIncome && errors.annualIncome)}
                            />
                            {touched.annualIncome && errors.annualIncome && (
                                <p className="mt-1 px-1 font-['Segoe_UI_Symbol'] text-[11.5px] leading-[16px] text-[#D92D20]">
                                    {errors.annualIncome}
                                </p>
                            )}
                        </div>

                        <div>
                            <Label htmlFor="netWorth">
                                <span className="whitespace-nowrap">
                                    Total Net Worth (Assets - Debts)
                                    <span className="ml-1 font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12px] font-[400] leading-[17.5px] text-[#99A1AF]">
                                        (Include all)
                                    </span>
                                </span>
                            </Label>
                            <InputCurrency
                                value={state.netWorth}
                                onChange={set("netWorth")}
                                onBlur={handleBlur("netWorth")}
                                placeholder="250,000"
                                id="netWorth"
                                invalid={!!(touched.netWorth && errors.netWorth)}
                            />
                            {touched.netWorth && errors.netWorth && (
                                <p className="mt-1 px-1 font-['Segoe_UI_Symbol'] text-[11.5px] leading-[16px] text-[#D92D20]">
                                    {errors.netWorth}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="mt-4 w-full">
                        <Label htmlFor="umbrella" hint="(Optional)">Desired Umbrella Coverage Amount</Label>
                        <Select
                            value={state.umbrellaAmount}
                            onChange={set("umbrellaAmount")}
                            options={umbrellaOptions}
                            placeholder="Select coverage amount"
                            id="umbrella"
                        />
                    </div>

                    <div className="mt-5 w-full">
                        <button
                            type="button"
                            onClick={handleSubmit}
                            className="inline-flex w-full items-center justify-center h-[41px] px-4 py-[10px] gap-2 rounded-[6.75px] bg-[#3D5FD1] text-white font-['Segoe_UI_Symbol'] text-[14px] leading-[21px] font-normal transition-colors hover:bg-[#3553B7] focus:outline-none"
                        >
                            Save & Continue <ArrowRight className="h-4 w-4" />
                        </button>

                        <button
                            type="button"
                            onClick={onBack}
                            className="mt-3 inline-flex w-full items-center justify-center gap-1 text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal text-[#3D5FD1] hover:underline focus:outline-none"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 20 18"
                                className="h-[16px] w-[17px]"
                                aria-hidden="true"
                            >
                                <path d="M8.97747 9.00053L12.6191 5.55053L12.0586 5.01953L7.85647 9.00053L12.0586 12.9815L12.6191 12.4505L8.97747 9.00053Z" fill="#3D5FD1" />
                            </svg>
                            Back
                        </button>
                    </div>
                </Cardform>
            </div>

            <div className="pb-10" />
        </div>
    );
}