import React, { memo, useCallback, useReducer, useState } from "react";
import { Info, ArrowRight } from "lucide-react";

/* ----------------------- helpers + tokens ----------------------- */
const cx = (...c: Array<string | false | null | undefined>) =>
    c.filter(Boolean).join(" ");

const cardCls =
    "mx-auto w-full max-w-[588px] rounded-[12px] sm:rounded-[18px] bg-white shadow-[0_28px_50px_-12px_rgba(16,24,40,0.18)] border border-[#EEF1F6] p-4 sm:p-5 md:p-6 lg:p-7";

const labelCls =
    "mb-[4px] sm:mb-[6px] block self-stretch font-['Segoe_UI_Symbol'] text-[12px] sm:text-[14px] leading-[16px] sm:leading-[17.5px] font-normal text-[#364153]";

const inputBase =
    "h-[30px] sm:h-[33px] w-full rounded-[6px] sm:rounded-[6.75px] border border-[#E5E7EB] bg-white " +
    "px-2 sm:px-[11.5px] font-['Segoe_UI_Symbol'] text-[12px] sm:text-[14px] leading-[16px] sm:leading-[17.5px] " +
    "text-[#717182] placeholder:text-[#B4BDCA] outline-none " +
    "focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

/* --------------------------- state --------------------------- */
type State = {
    amount: string;
    startDate: string;
    age: string;
    duration: "single" | "recurring";
    frequency: "monthly" | "quarterly" | "yearly" | "";
};
type Action =
    | { type: "SET"; name: keyof State; value: string }
    | { type: "SET_DURATION"; value: State["duration"] }
    | { type: "SET_FREQ"; value: State["frequency"] };

const initial: State = {
    amount: "",
    startDate: "",
    age: "",
    duration: "recurring",
    frequency: "monthly",
};

function reducer(s: State, a: Action): State {
    switch (a.type) {
        case "SET":
            return { ...s, [a.name]: a.value } as State;
        case "SET_DURATION":
            return {
                ...s,
                duration: a.value,
                frequency: a.value === "single" ? "" : s.frequency || "monthly",
            };
        case "SET_FREQ":
            return { ...s, frequency: a.value };
        default:
            return s;
    }
}

/* ---------------------- memoized primitives ---------------------- */
const TextField = memo(function TextField({
    label,
    placeholder,
    value,
    onChange,
    type = "text",
    rightHelpIcon = false,
    error,
}: {
    label: React.ReactNode;
    placeholder?: string;
    value: string;
    onChange: (v: string) => void;
    type?: string;
    rightHelpIcon?: boolean;
    error?: string;
}) {
    const change = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value),
        [onChange]
    );
    return (
        <div className="relative mb-2 sm:mb-1">
            <label className={labelCls}>{label}</label>
            <input
                type={type}
                className={cx(
                    inputBase,
                    error && "border-red-500 focus:border-red-500 focus:ring-red-200"
                )}
                placeholder={placeholder}
                value={value}
                onChange={change}
            />
            {rightHelpIcon && (
                <Info className="pointer-events-none absolute right-2 sm:right-3 top-[36px] sm:top-[40px] h-[14px] w-[14px] sm:h-[16px] sm:w-[16px] text-[#B4BDCA]" />
            )}
            {error && (
                <p className="mt-1 text-[10px] sm:text-xs text-red-500 font-['Segoe_UI_Symbol'] px-1">
                    {error}
                </p>
            )}
        </div>
    );
});

/** ====================== PillRadio ====================== */
const pillBase =
    "flex h-[44px] sm:h-[50px] w-full flex-1 basis-0 items-center justify-between rounded-[6px] sm:rounded-[8px] border px-3 sm:px-[16px] py-2 sm:py-[10px] transition-all " +
    "font-['Segoe_UI_Symbol'] text-[11px] sm:text-[13px] leading-[15px] sm:leading-[17px] text-[#364153] bg-white";
const pillOn =
    "border-[#3D5FD1] ring-1 ring-[#3D5FD1] bg-[#F9FBFF] shadow-[0_0_0_2px_rgba(61,95,209,0.15)]";
const pillOff =
    "border-[#E5E7EB] hover:border-[#BFD0FF] text-[#717182] bg-[#F9FAFB]";

const PillRadio = memo(function PillRadio({
    title,
    hint,
    checked,
    onClick,
}: {
    title: string;
    hint?: string;
    checked: boolean;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={cx(pillBase, checked ? pillOn : pillOff)}
        >
            <div className="flex flex-col items-start justify-center">
                <span
                    className={cx(
                        "text-[11px] sm:text-[13px] font-[500]",
                        checked ? "text-[#3D5FD1]" : "text-[#364153]"
                    )}
                >
                    {title}
                </span>
                {hint && (
                    <span className="text-[9px] sm:text-[11px] text-[#99A1AF] mt-[1px] sm:mt-[2px]">{hint}</span>
                )}
            </div>

            <span
                className={cx(
                    "grid h-4 w-4 sm:h-[18px] sm:w-[18px] place-items-center rounded-full border",
                    checked ? "border-[#3D5FD1]" : "border-[#CBD2E0]"
                )}
            >
                <span
                    className={cx(
                        "h-2 w-2 sm:h-[9px] sm:w-[9px] rounded-full",
                        checked ? "bg-[#3D5FD1]" : "bg-transparent"
                    )}
                />
            </span>
        </button>
    );
});

/** ====================== ChipRadio ====================== */
const ChipRadio = memo(function ChipRadio({
    label,
    checked,
    onClick,
}: {
    label: string;
    checked: boolean;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={cx(
                "flex h-[34px] sm:h-[38px] w-full items-center justify-between rounded-[8px] sm:rounded-[10px] border px-2 sm:px-3",
                checked
                    ? "border-[#3D5FD1] bg-white ring-1 ring-[#3D5FD1]"
                    : "border-[#E6E8F0] bg-[#F9FAFB]",
                "text-[#364153] font-['Segoe_UI_Symbol'] text-[11px] sm:text-[13px] leading-[16px] sm:leading-[18px]"
            )}
        >
            <span>{label}</span>
            <span
                className={cx(
                    "grid h-[14px] w-[14px] sm:h-[16px] sm:w-[16px] place-items-center rounded-full border",
                    checked ? "border-[#3D5FD1]" : "border-[#CBD2E0]"
                )}
            >
                <span
                    className={cx(
                        "h-2 w-2 sm:h-[9px] sm:w-[9px] rounded-full",
                        checked ? "bg-[#3D5FD1]" : "bg-transparent"
                    )}
                />
            </span>
        </button>
    );
});

/* -------------------------- main component -------------------------- */
type Props = {
    onBack?: () => void;
    onContinue?: (data: State) => void;
};

const FinancialDetails = memo(function FinancialDetails({
    onBack,
    onContinue,
}: Props) {
    const [state, dispatch] = useReducer(reducer, initial);
    const [errors, setErrors] = useState<Partial<Record<keyof State, string>>>({ /* Empty block */ });

    // Format functions
    const formatAmount = useCallback((value: string) => {
        const digits = value.replace(/[^\d]/g, '');
        if (!digits) return '';
        const num = parseInt(digits);
        return num.toLocaleString('en-US');
    }, []);

    const formatDate = useCallback((value: string) => {
        const digits = value.replace(/\D/g, '').slice(0, 8);
        if (digits.length >= 5) return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
        if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
        return digits;
    }, []);

    const set = useCallback(
        (name: keyof State) => (v: string) => {
            let formattedValue = v;

            if (name === 'amount') {
                formattedValue = formatAmount(v);
            } else if (name === 'startDate') {
                formattedValue = formatDate(v);
            } else if (name === 'age') {
                formattedValue = v.replace(/\D/g, '').slice(0, 3);
            }

            dispatch({ type: "SET", name, value: formattedValue });

            // Clear error when user starts typing
            if (errors[name]) {
                setErrors(prev => ({ ...prev, [name]: '' }));
            }
        },
        [formatAmount, formatDate, errors]
    );

    const setDuration = useCallback(
        (v: State["duration"]) => dispatch({ type: "SET_DURATION", value: v }),
        []
    );
    const setFreq = useCallback(
        (v: State["frequency"]) => dispatch({ type: "SET_FREQ", value: v }),
        []
    );

    const validate = useCallback(() => {
        const newErrors: Partial<Record<keyof State, string>> = { /* Empty block */ };
        const dateRegex = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/;

        // Amount validation
        if (!state.amount.trim()) {
            newErrors.amount = "Investment amount is required";
        } else {
            const numericAmount = parseInt(state.amount.replace(/[^\d]/g, ''));
            if (isNaN(numericAmount) || numericAmount <= 0) {
                newErrors.amount = "Please enter a valid amount";
            } else if (numericAmount < 1000) {
                newErrors.amount = "Minimum investment amount is $1,000";
            } else if (numericAmount > 10000000) {
                newErrors.amount = "Maximum investment amount is $10,000,000";
            }
        }

        // Start date validation
        if (!state.startDate.trim()) {
            newErrors.startDate = "Income start date is required";
        } else if (!dateRegex.test(state.startDate)) {
            newErrors.startDate = "Invalid date format (DD/MM/YYYY)";
        } else {
            const [day, month, year] = state.startDate.split('/').map(Number);
            const startDate = new Date(year, month - 1, day);
            const today = new Date();
            const minDate = new Date();
            minDate.setFullYear(today.getFullYear() - 1);
            const maxDate = new Date();
            maxDate.setFullYear(today.getFullYear() + 50);

            if (startDate < minDate) {
                newErrors.startDate = "Start date cannot be more than 1 year in the past";
            } else if (startDate > maxDate) {
                newErrors.startDate = "Start date cannot be more than 50 years in the future";
            }
        }

        // Age validation
        if (!state.age.trim()) {
            newErrors.age = "Age is required";
        } else {
            const age = parseInt(state.age);
            if (isNaN(age) || age <= 0) {
                newErrors.age = "Please enter a valid age";
            } else if (age < 18) {
                newErrors.age = "Must be at least 18 years old";
            } else if (age > 100) {
                newErrors.age = "Please enter a valid age (maximum 100)";
            }
        }

        // Frequency validation for recurring payments
        if (state.duration === "recurring" && !state.frequency) {
            newErrors.frequency = "Please select a payment frequency";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }, [state]);

    const go = useCallback(() => {
        if (validate()) onContinue?.(state);
    }, [onContinue, state, validate]);

    return (
        <section className="mt-1 px-3 sm:px-4 md:px-6">
            <h1 className="mb-3 sm:mb-4 text-center font-['Segoe_UI_Symbol'] text-[24px] sm:text-[28px] md:text-[31.5px] leading-[28px] sm:leading-[32px] md:leading-[35px] font-[400] text-[#101828] px-2 sm:px-0">
                Financial Details
            </h1>

            <div className={cardCls}>
                <div className="space-y-2 sm:space-y-3">
                    <TextField
                        label="Desired Investment Amount"
                        placeholder="Enter amount (e.g., 100000)"
                        value={state.amount}
                        onChange={set("amount")}
                        error={errors.amount}
                    />
                    <TextField
                        label="Income Start Date"
                        placeholder="DD/MM/YYYY"
                        value={state.startDate}
                        onChange={set("startDate")}
                        error={errors.startDate}
                    />
                    <TextField
                        label="Age"
                        placeholder="Enter your age"
                        value={state.age}
                        onChange={set("age")}
                        error={errors.age}
                    />
                </div>

                {/* Investment Duration */}
                <div className="mt-2 sm:mt-3">
                    <div className={labelCls}>Investment Duration</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                        <PillRadio
                            title="Single Premium"
                            hint="(One-time investment)"
                            checked={state.duration === "single"}
                            onClick={() => setDuration("single")}
                        />
                        <PillRadio
                            title="Recurring Payments"
                            hint="(Frequency appears)"
                            checked={state.duration === "recurring"}
                            onClick={() => setDuration("recurring")}
                        />
                    </div>
                </div>

                {/* Payment Frequency */}
                {state.duration === "recurring" && (
                    <div className="mt-2 sm:mt-3">
                        <div className={labelCls}>Payment Frequency</div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
                            <ChipRadio
                                label="Monthly"
                                checked={state.frequency === "monthly"}
                                onClick={() => setFreq("monthly")}
                            />
                            <ChipRadio
                                label="Quarterly"
                                checked={state.frequency === "quarterly"}
                                onClick={() => setFreq("quarterly")}
                            />
                            <ChipRadio
                                label="Yearly"
                                checked={state.frequency === "yearly"}
                                onClick={() => setFreq("yearly")}
                            />
                        </div>
                        {errors.frequency && (
                            <p className="mt-1 text-[10px] sm:text-xs text-red-500 font-['Segoe_UI_Symbol'] px-1">
                                {errors.frequency}
                            </p>
                        )}
                    </div>
                )}

                {/* Continue */}
                <button
                    type="button"
                    onClick={go}
                    className={cx(
                        "mt-4 sm:mt-5 inline-flex h-[42px] sm:h-[46px] w-full items-center justify-center gap-2",
                        "rounded-[8px] sm:rounded-[10px] bg-[#3D5FD1] text-white",
                        "font-['Segoe_UI_Symbol'] text-[14px] sm:text-[15px] leading-[18px] sm:leading-[20px]",
                        "transition-colors hover:bg-[#2D4CD0] disabled:opacity-50"
                    )}
                >
                    Continue <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </button>

                {onBack && (
                    <button
                        type="button"
                        onClick={onBack}
                        className="
                            mx-auto w-full mt-2 sm:mt-3 inline-flex items-center justify-center 
                            text-center underline decoration-solid
                            font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[16px] sm:leading-[17.5px] font-[400]
                            text-[#717182] hover:text-[#3D5FD1]"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 20 18"
                            className="w-[16px] h-[15px] sm:w-[19px] sm:h-[18px] fill-current"
                            aria-hidden="true"
                        >
                            <path d="M8.97747 8.99955L12.6191 5.54955L12.0586 5.01855L7.85647 8.99955L12.0586 12.9806L12.6191 12.4496L8.97747 8.99955Z" />
                        </svg>
                        Back
                    </button>
                )}
            </div>
        </section>
    );
});

export default FinancialDetails;
