import { ArrowRight } from "lucide-react";
import React, { memo, useCallback, useMemo, useState } from "react";

/* types */
export type AnnuityOption = { id: string; title: string; note: string };
type Props = {
  value?: string;
  onChange?: (id: string) => void;
  onContinue?: (id: string) => void;
  onBack?: () => void;
  options?: AnnuityOption[];
  className?: string;
};

/* helpers */
const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

/* radio row */
const RadioRow = memo(function RadioRow({
  option,
  checked,
  onSelect,
}: {
  option: AnnuityOption;
  checked: boolean;
  onSelect: (id: string) => void;
}) {
  const handle = useCallback(() => onSelect(option.id), [onSelect, option.id]);

  return (
    <label
      className={cx(
        "flex w-full max-w-[532px] items-center gap-2 sm:gap-[10px] px-3 sm:px-[18px] py-2 sm:py-[8px]",
        "rounded-[8px] sm:rounded-[10px] border border-[#E5E7EB] bg-white",
        "cursor-pointer transition-shadow hover:shadow-[0_3px_10px_rgba(16,24,40,0.08)]",
        checked && "ring-2 ring-[#3D5FD1] ring-offset-0 border-white"
      )}
    >
      {/* hidden real radio for a11y */}
      <input type="radio" className="sr-only" checked={checked} onChange={handle} aria-checked={checked} />

      {/* custom radio */}
      <button
        type="button"
        aria-hidden
        onClick={handle}
        className={cx(
          "grid h-4 w-4 sm:h-5 sm:w-5 shrink-0 place-items-center rounded-full border",
          checked ? "border-[#3D5FD1]" : "border-[#CBD2E0]"
        )}
      >
        <span className={cx("h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full", checked ? "bg-[#3D5FD1]" : "bg-transparent")} />
      </button>

      {/* text block */}
      <div className="min-w-0">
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
    </label>
  );
});

/* page section */
const AnnuityType: React.FC<Props> = ({
  value,
  onChange,
  onContinue,
  onBack,
  options,
  className,
}) => {
  const defaultOptions = useMemo<AnnuityOption[]>(
    () => [
      {
        id: "deferred",
        title: "Deferred Annuity",
        note: "Earns interest now; payout starts at a later date.",
      },
      {
        id: "immediate",
        title: "Immediate Annuity",
        note: "Provides payouts right after you make an initial investment.",
      },
      {
        id: "fixed",
        title: "Fixed Annuity",
        note: "Offers a guaranteed interest rate over a set period.",
      },
      {
        id: "variable",
        title: "Variable Annuity",
        note: "Returns vary based on the performance of underlying investments.",
      },
      {
        id: "indexed",
        title: "Indexed Annuity",
        note: "Returns linked to the performance of a specific market index.",
      },
    ],
    []
  );

  const data = options ?? defaultOptions;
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
      setError("Please select an annuity type.");
      return;
    }
    onContinue?.(current);
  }, [onContinue, current]);

  return (
    <div className={cx("w-full", className)}>
      <div className="mx-auto w-full max-w-[588px] px-3 sm:px-4 md:px-6">
        <div className="mt-4 sm:mt-6" />

        <section
          className={cx(
            "rounded-[12px] sm:rounded-[16px] w-full bg-white",
            "border border-[#EEF1F6]",
            "shadow-[0_28px_50px_-12px_rgba(16,24,40,0.18)]",
            "p-4 sm:p-5 md:p-6 lg:p-7"
          )}
        >
          <div className="text-[#364153] font-['Segoe_UI_Symbol'] text-[12px] sm:text-[14px] leading-[16px] sm:leading-[17.5px] font-[400] self-stretch">
            Select Annuity Type
          </div>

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
            <p className="mt-2 text-[10px] sm:text-[12.3px] leading-[14px] sm:leading-[17.5px] text-[#D92D20] px-1">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={go}
            className={cx(
              "mt-4 sm:mt-5 inline-flex h-[38px] sm:h-[42px] w-full self-stretch items-center justify-center gap-2",
              "rounded-[6px] sm:rounded-[6.75px] bg-[#3D5FD1] text-white",
              "font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] leading-[18px] sm:leading-[21px] font-[400]",
              "transition-colors hover:bg-[#2D4CD0] focus:outline-none focus:ring-2 focus:ring-blue-100 disabled:opacity-50"
            )}
          >
            Continue
            <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </button>

          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="
    mx-auto w-full mt-2 sm:mt-3 inline-flex items-center justify-center 
    text-center underline decoration-solid
    font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[16px] sm:leading-[17.5px] font-[400]
    text-[#717182] hover:text-[#3D5FD1]
  "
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
    </div>
  );
};

export default memo(AnnuityType);
