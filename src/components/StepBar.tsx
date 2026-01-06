import React, { memo, useMemo } from "react";

export type StepBarProps = {
  steps: string[];
  /** 0-based index of the current MAIN step (e.g., 2 = "Select Coverages") */
  active?: number;
  /** Optional label override; % still derived from main steps only */
  progressLabel?: string;
  className?: string;

  /** Selected coverage labels to render under "Select Coverages" */
  selectedTags?: string[];
  /** Insert chips/substeps after this main step index (2 => after “Select Coverages”) */
  insertAfter?: number;

  /** "chips" on the select page, "substeps" on coverage pages. Defaults to "chips". */
  renderSelectedAs?: "chips" | "substeps";
  /** When substeps are used, which selected coverage is active? (0=BOP, 1=Auto, …) */
  activeSubIndex?: number;
};

const cx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

type StepStatus = "done" | "active" | "todo";

const Step = ({ status, label }: { status: StepStatus; label: string }) => (
  <div className="flex w-full max-w-[219px] min-w-0 items-center gap-2 sm:gap-3">
    <span
      className={cx(
        "grid h-6 w-6 sm:h-7 sm:w-7 shrink-0 place-items-center rounded-full border",
        status === "active"
          ? "bg-[#3D5FD1] border-[#3D5FD1]"
          : "bg-[#A1AEBE] border-[#EEF1F6]"
      )}
    >
      {status === "done" ? (
        <svg
          viewBox="0 0 15 14"
          fill="none"
          aria-hidden
          className="h-3 w-3 sm:h-[14px] sm:w-[15px] shrink-0 opacity-100 stroke-white [stroke-width:1.1667]"
        >
          <path
            d="M13.2172 5.83272C13.4836 7.14014 13.2937 8.49938 12.6793 9.68376C12.0648 10.8681 11.0629 11.8061 9.84057 12.3412C8.61826 12.8762 7.24947 12.9761 5.96244 12.6241C4.67542 12.2721 3.54796 11.4895 2.7681 10.4069C1.98823 9.32423 1.60309 8.00694 1.67691 6.67469C1.75072 5.34245 2.27903 4.07577 3.17373 3.0859C4.06843 2.09603 5.27544 1.4428 6.59347 1.23515C7.91151 1.02749 9.26089 1.27797 10.4166 1.9448"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M5.75 6.41732L7.5 8.16732L13.3333 2.33398"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        <span
          className={cx(
            "h-2 w-2 sm:h-3 sm:w-3 rounded-full",
            status === "active" ? "bg-white" : "bg-white/70"
          )}
        />
      )}
    </span>

    <span
      className={cx(
        "block grow basis-0 max-w-full truncate text-xs sm:text-[14px] leading-5 sm:leading-[28px] font-[Segoe_UI_Symbol] font-normal",
        status === "active"
          ? "text-[#3D5FD1]"
          : status === "done"
            ? "text-[#10B981]"
            : "text-[#A0A8B8]"
      )}
      title={label}
    >
      {label}
    </span>

  </div>
);

const Dots = memo(function Dots({ done = false }: { done?: boolean }) {
  const color = done ? "#3D5FD1" : "#A1AEBE";
  return (
    <div className="ml-[5px] my-1 mt-1 flex h-6 w-[15px] flex-col items-center gap-1">
      <span className="h-1 w-1 rounded-full" style={{ backgroundColor: color }} />
      <span className="h-1 w-1 rounded-full" style={{ backgroundColor: color }} />
      <span className="h-1 w-1 rounded-full" style={{ backgroundColor: color }} />
    </div>
  );
});

/** stacked chip (used only when renderSelectedAs="chips") */
const StepChip = memo(function StepChip({ label }: { label: string }) {
  return (
    <span className="block w-full max-w-[185px] rounded-[8px] border border-[#E6EAF2] bg-white px-2 sm:px-3 py-1 sm:py-[6px] text-center text-[#4A5565] font-[Segoe_UI_Symbol] text-xs sm:text-[12.5px] leading-4 sm:leading-[19px] shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      {label}
    </span>
  );
});

const StepBar: React.FC<StepBarProps> = ({
  steps,
  active = 0,
  progressLabel,
  className,
  selectedTags,
  insertAfter,
  renderSelectedAs = "chips",
  activeSubIndex,
}) => {
  // % complete is based on MAIN steps only (matches your spec)
  const lastIndex = Math.max(steps.length - 1, 1);
  const clampedActive = Math.min(Math.max(active, 0), lastIndex);
  const percent = Math.round((clampedActive / lastIndex) * 100);

  // AUTO-UPGRADE: if a substep index is provided, force substeps mode
  const mode: "chips" | "substeps" =
    typeof activeSubIndex === "number" ? "substeps" : renderSelectedAs;

  // Build combined list when in substeps mode
  const combined = useMemo(() => {
    const after = typeof insertAfter === "number" ? insertAfter : -1;
    const before = steps.slice(0, after + 1).map((label) => ({ kind: "main" as const, label }));
    const middle =
      mode === "substeps" && (selectedTags?.length ?? 0) > 0
        ? selectedTags!.map((label) => ({ kind: "sub" as const, label }))
        : [];
    const afterList = steps.slice(after + 1).map((label) => ({ kind: "main" as const, label }));
    return [...before, ...middle, ...afterList];
  }, [steps, insertAfter, selectedTags, mode]);

  // Determine which combined index should be active
  const activeIndex = useMemo(() => {
    if (mode !== "substeps" || !selectedTags?.length) return clampedActive;
    const after = typeof insertAfter === "number" ? insertAfter : -1;
    const subIdx = Math.max(0, Math.min(activeSubIndex ?? 0, selectedTags.length - 1));
    return after + 1 + subIdx;
  }, [mode, selectedTags, insertAfter, clampedActive, activeSubIndex]);

  const items = useMemo(() => {
    const bits: React.ReactNode[] = [];
    const after = typeof insertAfter === "number" ? insertAfter : -1;

    combined.forEach((node, i) => {
      const status: StepStatus = i === activeIndex ? "active" : i < activeIndex ? "done" : "todo";

      bits.push(<Step key={`node-${i}-${node.label}`} label={node.label} status={status} />);

      // Chips block (selection page)
      if (mode === "chips" && i === after && (selectedTags?.length ?? 0) > 0) {
        bits.push(
          <div
            key="chips"
            className="ml-6 sm:ml-[34px] mt-2 mb-3 flex w-full max-w-[185px] flex-col gap-2 sm:gap-[8px]"
          >
            {selectedTags!.map((t) => (
              <StepChip key={t} label={t} />
            ))}
          </div>
        );
      }

      if (i < combined.length - 1) {
        bits.push(<Dots key={`dots-${i}`} done={i < activeIndex} />);
      }
    });

    return bits;
  }, [combined, activeIndex, mode, selectedTags, insertAfter]);

  return (
    <aside className={cx("w-full lg:w-[219px] mt-8 sm:mt-12 lg:mt-20", className)}>
      <div className="mb-4 sm:mb-6">
        <div className="text-[#101828] font-[Segoe_UI_Symbol] text-xs sm:text-[11.723px] leading-4 sm:leading-[17.5px] font-normal">
          {progressLabel ?? `Application ${percent}% completed`}
        </div>
        <div className="relative mt-2 sm:mt-3 h-1 w-full max-w-[218px] overflow-hidden rounded-[24px] bg-[#F3F3F5]">
          <span
            className="absolute left-0 top-0 h-full bg-[#3D5FD1] transition-[width] duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      <div className="space-y-1 sm:space-y-0">{items}</div>
    </aside>
  );
};

export default memo(StepBar);
