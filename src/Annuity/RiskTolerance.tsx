import React, { memo, useCallback, useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";

/* ───────────────── helpers + tokens ───────────────── */
const cx = (...c: Array<string | false | null | undefined>) =>
    c.filter(Boolean).join(" ");

const titleCls =
    "text-center font-['Segoe_UI_Symbol'] text-[24px] sm:text-[28px] md:text-[31.5px] leading-[28px] sm:leading-[32px] md:leading-[35px] font-[400] text-[#101828] px-2 sm:px-0";

const cardCls =
    "mx-auto w-full max-w-[588px] rounded-[12px] sm:rounded-[18px] bg-white " +
    "shadow-[0_28px_50px_-12px_rgba(16,24,40,0.18)] " +
    "border border-[#EEF1F6] p-4 sm:p-5 md:p-6 lg:p-7";

const sectionLabelCls =
    "text-[#364153] font-['Segoe_UI_Symbol'] text-[12px] sm:text-[13.5px] md:text-[14px] leading-[16px] sm:leading-[17.5px] self-stretch";

/* ───────────────── types ───────────────── */
export type RiskOption = {
    id: "conservative" | "moderate" | "aggressive";
    title: string; 
    note: string;
};

type Props = {
    value?: RiskOption["id"];
    onChange?: (id: RiskOption["id"]) => void;
    onContinue?: (id: RiskOption["id"]) => void;
    onBack?: () => void;
    className?: string;
};

/* ───────────────── radio row (memoized) ───────────────── */
const RadioRow = memo(function RadioRow({
    option,
    checked,
    onSelect,
}: {
    option: RiskOption;
    checked: boolean;
    onSelect: (id: RiskOption["id"]) => void;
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
const RiskTolerance: React.FC<Props> = ({
    value,
    onChange,
    onContinue,
    onBack,
    className,
}) => {
    const options = useMemo<RiskOption[]>(
        () => [
            {
                id: "conservative",
                title: "Conservative",
                note: "Minimal risk, steady but lower returns",
            },
            {
                id: "moderate",
                title: "Moderate",
                note: "Balanced growth and income with moderate risk",
            },
            {
                id: "aggressive",
                title: "Aggressive",
                note: "Higher risk, potential for greater returns",
            },
        ],
        []
    );

    const [inner, setInner] = useState<RiskOption["id"] | null>(value ?? null);
    const [error, setError] = useState<string>("");

    const current = value ?? inner;

    const select = useCallback(
        (id: RiskOption["id"]) => {
            setInner(id);
            setError("");
            onChange?.(id);
        },
        [onChange]
    );

    const go = useCallback(() => {
        if (!current) {
            setError("Please select your risk tolerance before continuing.");
            return;
        }
        onContinue?.(current);
    }, [onContinue, current]);

    return (
        <div className={cx("w-full px-2 sm:px-3 md:px-6 lg:px-8", className)}>
            {/* Title */}
            <h1 className={cx(titleCls, "mt-1 mb-3 sm:mb-4")}>Risk Tolerance</h1>

            {/* Card */}
            <section className={cardCls}>
                <div className={sectionLabelCls}>Risk Tolerance</div>

                <div className="mt-2 sm:mt-3 space-y-2 sm:space-y-3">
                    {options.map((opt) => (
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
                        className="mx-auto w-full mt-2 sm:mt-3 inline-flex items-center justify-center 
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
            </section>
        </div>
    );
};

export default memo(RiskTolerance);
