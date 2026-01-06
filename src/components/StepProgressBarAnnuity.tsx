import React, { memo } from "react";

/* 14x14 check */
const SolidCheck: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 14 15" fill="none" className={"w-[14px] h-[14px] shrink-0 " + (props.className ?? "")} xmlns="http://www.w3.org/2000/svg">
    <path d="M12.7172 6.3332C12.9836 7.64063 12.7937 8.99987 12.1793 10.1843C11.5648 11.3686 10.5629 12.3066 9.34057 12.8416C8.11826 13.3767 6.74947 13.4766 5.46244 13.1246C4.17542 12.7726 3.04796 11.99 2.2681 10.9074C1.48823 9.82471 1.10309 8.50743 1.17691 7.17518C1.25072 5.84293 1.77903 4.57626 2.67373 3.58639C3.56843 2.59652 4.77544 1.94329 6.09347 1.73564C7.41151 1.52798 8.76089 1.77846 9.9166 2.44529" stroke="white" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M5.25 6.91683L7 8.66683L12.8333 2.8335" stroke="white" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const cx = (...cls: (string | false | null | undefined)[]) => cls.filter(Boolean).join(" ");

export type Step = { label: string; icon: React.ElementType; };

type Props = { steps: Step[]; current: number; className?: string; onStepClick?: (stepIndex: number) => void; };

const StepProgressBarAnnuity = memo(function StepProgressBarAnnuity({ steps, current, className, onStepClick }: Props) {
  const cols = steps.length * 2 - 1;
  return (
    <div className={cx("w-full py-4 sm:py-6", className)}>
      <div className="mx-auto w-full max-w-[1666px] px-4 sm:px-6 lg:px-8">
        {/* Desktop */}
        <div className="hidden lg:block">
          <div className="grid gap-y-2" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridTemplateRows: "auto auto", alignItems: "center" }}>
            {steps.map((s, i) => {
              const isActive = i === current;
              const isCompleted = i < current;
              const Icon = s.icon;
              const nodeCol = i * 2 + 1;
              const connectorCol = nodeCol + 1;
              const showConnector = i < steps.length - 1;

              return (
                <React.Fragment key={s.label}>
                  {/* node */}
                  <div style={{ gridColumn: nodeCol, gridRow: 1 }} className="relative flex items-center justify-center">
                    <button
                      onClick={() => onStepClick?.(i)}
                      disabled={!onStepClick || i > current}
                      className={cx("relative z-[1] h-9 w-9 rounded-full flex items-center justify-center transition-colors",
                        isCompleted ? "bg-gray-500 text-white" : isActive ? "bg-blue-100 text-[#3D5FD1]" : "bg-gray-100 text-teal-600",
                        onStepClick && i <= current ? "cursor-pointer hover:opacity-80" : "cursor-default")}>
                      {isCompleted ? <SolidCheck className="text-white" /> : <Icon className="w-[18px] h-[18px]" />}
                    </button>
                  </div>
                  {/* connector */}
                  {showConnector && (
                    <div style={{ gridColumn: connectorCol, gridRow: 1 }} className="h-[2px] -mx-[18px] self-center">
                      <div className={cx("h-full w-full", i < current ? "bg-blue-500" : "bg-gray-300")} />
                    </div>
                  )}
                  {/* label */}
                  <div style={{ gridColumn: nodeCol, gridRow: 2 }} className="flex items-start  justify-center  ">
                    <span
                      className={cx(
                        "mt-2 text-[12px] sm:text-xs text-center break-words line-clamp-2 ",
                        isActive
                          ? "text-[#3D5FD1] font-medium "
                          : isCompleted
                            ? "text-gray-500"
                            : "text-gray-600"
                      )}
                    >
                      {s.label}
                    </span>




                  </div>
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Tablet */}
        <div className="hidden items-center justify-center space-x-4 pb-6 md:flex lg:hidden">
          {steps.map((s, i) => {
            const isActive = i === current;
            const isCompleted = i < current;
            const Icon = s.icon;
            return (
              <React.Fragment key={s.label}>
                <div className="flex flex-col items-center text-center">
                  <button
                    onClick={() => onStepClick?.(i)}
                    disabled={!onStepClick || i > current}
                    className={cx("mb-2 flex h-10 w-10 items-center justify-center rounded-full border-2",
                      isCompleted ? "bg-indigo-600 border-indigo-600 text-white" : isActive ? "bg-blue-50 border-blue-500 text-blue-600" : "bg-gray-100 border-gray-300 text-gray-500",
                      onStepClick && i <= current ? "cursor-pointer hover:opacity-80" : "cursor-default")}>
                    {isCompleted ? <SolidCheck className="text-white" /> : <Icon className="w-4 h-4" />}
                  </button>
                  <span className={cx("max-w-[80px] text-[10px] sm:text-xs font-medium leading-tight",
                    isActive ? "text-[#3D5FD1]" : isCompleted ? "text-gray-600" : "text-gray-500")}>
                    {s.label}
                  </span>
                </div>
                {i < steps.length - 1 && (
                  <div className="mx-2 h-[2px] max-w-[60px] flex-1">
                    <div className={cx("h-full w-full", i < current ? "bg-indigo-600" : "bg-gray-300")} />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Mobile */}
        <div className="block md:hidden">
          <div className="relative">
            {steps.map((s, i) => {
              const isActive = i === current;
              const isCompleted = i < current;
              const Icon = s.icon;
              return (
                <div key={s.label} className="relative flex items-start pb-6 last:pb-0">
                  {i < steps.length - 1 && (
                    <div className="absolute left-4 top-8 bottom-0 w-[2px] bg-gray-200">
                      {i < current && <div className="h-full w-full bg-indigo-600" />}
                    </div>
                  )}
                  <button
                    onClick={() => onStepClick?.(i)}
                    disabled={!onStepClick || i > current}
                    className={cx("relative z-10 mr-4 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2",
                      isCompleted ? "bg-indigo-600 border-indigo-600 text-white" : isActive ? "bg-blue-50 border-blue-500 text-blue-600" : "bg-white border-gray-300 text-gray-400",
                      onStepClick && i <= current ? "cursor-pointer hover:opacity-80" : "cursor-default")}>
                    {isCompleted ? <SolidCheck className="text-white" /> : <Icon className="w-[14px] h-[14px]" />}
                  </button>
                  <div className="pt-1">
                    <span className={cx("text-[13px] sm:text-sm font-medium", isActive ? "text-[#3D5FD1]" : isCompleted ? "text-gray-700" : "text-gray-500")}>
                      {s.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
});

export default StepProgressBarAnnuity;
