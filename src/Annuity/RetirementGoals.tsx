import { ArrowRight } from "lucide-react";
import React, { memo, useCallback, useMemo, useState } from "react";

/* ───────────────── helpers & tokens ───────────────── */
const cx = (...c: Array<string | false | null | undefined>) =>
    c.filter(Boolean).join(" ");

const pagePad = "px-3 sm:px-4 md:px-6";
const titleCls =
    "text-center font-['Segoe_UI_Symbol'] text-[24px] sm:text-[28px] md:text-[31.5px] leading-[28px] sm:leading-[32px] md:leading-[35px] font-[400] text-[#101828] px-2 sm:px-0";

const cardCls =
    "mx-auto w-full max-w-[588px] rounded-[12px] sm:rounded-[18px] bg-white shadow-[0_28px_50px_-12px_rgba(16,24,40,0.18)] " +
    "border border-[#EEF1F6] p-4 sm:p-5 md:p-6 lg:p-7";

const sectionLabelCls =
    "text-[#364153] font-['Segoe_UI_Symbol'] text-[12px] sm:text-[13.5px] md:text-[14px] leading-[16px] sm:leading-[17.5px] self-stretch";

/* ───────────────── types ───────────────── */
export type Goal = { id: string; title: string; note: string };

type Props = {
    value?: string;
    onChange?: (id: string) => void;
    onContinue?: (id: string) => void;
    onBack?: () => void;
    options?: Goal[];
    className?: string;
};

/* ───────────────── radio row (memo) ───────────────── */
const RadioRow = memo(function RadioRow({
    option,
    checked,
    onSelect,
}: {
    option: Goal;
    checked: boolean;
    onSelect: (id: string) => void;
}) {
    const handle = useCallback(() => onSelect(option.id), [onSelect, option.id]);

    return (
        <label
            className={cx(
                "flex w-full items-center gap-[8px] sm:gap-[10px] rounded-[8px] sm:rounded-[10px] border border-[#E5E7EB] bg-white px-3 sm:px-[14px] md:px-[18px] py-2 sm:py-[8px]",
                "cursor-pointer transition-shadow hover:shadow-[0_3px_10px_rgba(16,24,40,0.08)]",
                checked && "ring-2 ring-[#3D5FD1] ring-offset-0 border-white"
            )}
        >
            <div className="flex items-start gap-2 sm:gap-3 w-full">
                <input
                    type="radio"
                    className="sr-only"
                    checked={checked}
                    onChange={handle}
                    aria-checked={checked}
                />

                <button
                    type="button"
                    aria-hidden
                    onClick={handle}
                    className={cx(
                        "mt-[1px] sm:mt-[2px] grid h-4 w-4 sm:h-5 sm:w-5 shrink-0 place-items-center rounded-full border",
                        checked ? "border-[#3D5FD1]" : "border-[#CBD2E0]"
                    )}
                >
                    <span
                        className={cx(
                            "h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full",
                            checked ? "bg-[#3D5FD1]" : "bg-transparent"
                        )}
                    />
                </button>

                <div className="min-w-0 flex-1">
                    <div
                        className={cx(
                            "font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[16px] sm:leading-[17.5px]",
                            checked ? "text-[#3D5FD1]" : "text-[#0A0A0A]"
                        )}
                    >
                        {option.title}
                    </div>

                    <div className="mt-[1px] sm:mt-[2px] font-['Segoe_UI_Symbol'] text-[10px] sm:text-[11.723px] leading-[14px] sm:leading-[17.5px] text-[#717182]">
                        {option.note}
                    </div>
                </div>
            </div>
        </label>
    );
});

/* ───────────────── main component ───────────────── */
const RetirementGoals: React.FC<Props> = ({
    value,
    onChange,
    onContinue,
    onBack,
    options,
    className,
}) => {
    const defaultOptions = useMemo<Goal[]>(
        () => [
            { id: "income_protection", title: "Income Protection", note: "Secure regular income in retirement" },
            { id: "wealth_accumulation", title: "Wealth Accumulation", note: "Secure regular income in retirement" },
            { id: "legacy_planning", title: "Legacy Planning", note: "Secure regular income in retirement" },
            { id: "inflation_protection", title: "Inflation Protection", note: "Protect against rising living costs" },
            { id: "other", title: "Other", note: "Other secure income" },
        ],
        []
    );

    const data = options ?? defaultOptions;

    // Internal state
    const [inner, setInner] = useState<string>(value ?? "");
    const [error, setError] = useState<string>("");

    const current = value ?? inner;

    const select = useCallback(
        (id: string) => {
            setInner(id);
            setError("");
            onChange?.(id);
        },
        [onChange]
    );

    const go = useCallback(() => {
        if (!current) {
            setError("Please select your primary retirement goal before continuing.");
            return;
        }
        onContinue?.(current);
    }, [onContinue, current]);

    return (
        <section className={cx("w-full", className, pagePad)}>
            {/* Title */}
            <h1 className={cx(titleCls, "mb-3 sm:mb-4")}>Retirement &amp; Financial Goals</h1>

            {/* Card */}
            <div className={cardCls}>
                <div className={sectionLabelCls}>Primary Goals for this Annuity</div>

                <div className="mt-2 sm:mt-3 space-y-2 sm:space-y-3">
                    {data.map((opt) => (
                        <RadioRow
                            key={opt.id}
                            option={opt}
                            checked={current === opt.id}
                            onSelect={select}
                        />
                    ))}
                </div>

                {error && (
                    <p className="mt-2 text-[10px] sm:text-xs md:text-sm text-red-500 font-['Segoe_UI_Symbol'] px-1">
                        {error}
                    </p>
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

                {/* Back */}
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
};

export default memo(RetirementGoals);
