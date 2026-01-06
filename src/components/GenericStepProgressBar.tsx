import React, { memo } from "react";

export interface Step {
    label: string;
    icon: React.ReactNode;
}

export interface GenericStepProgressBarProps {
    steps: Step[];
    currentStep: number;
    className?: string;
}

/** 14x14 check SVG as a React component */
const SolidCheck: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg
        viewBox="0 0 14 15"
        fill="none"
        className={"w-[14px] h-[14px] shrink-0 " + (props.className ?? "")}
        xmlns="http://www.w3.org/2000/svg"
    >
        <path
            d="M12.7172 6.3332C12.9836 7.64063 12.7937 8.99987 12.1793 10.1843C11.5648 11.3686 10.5629 12.3066 9.34057 12.8416C8.11826 13.3767 6.74947 13.4766 5.46244 13.1246C4.17542 12.7726 3.04796 11.99 2.2681 10.9074C1.48823 9.82471 1.10309 8.50743 1.17691 7.17518C1.25072 5.84293 1.77903 4.57626 2.67373 3.58639C3.56843 2.59652 4.77544 1.94329 6.09347 1.73564C7.41151 1.52798 8.76089 1.77846 9.9166 2.44529"
            stroke="white"
            strokeWidth="1.16667"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
        <path
            d="M5.25 6.91683L7 8.66683L12.8333 2.8335"
            stroke="white"
            strokeWidth="1.16667"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
);

const cx = (...cls: (string | false | null | undefined)[]) =>
    cls.filter(Boolean).join(" ");

export const GenericStepProgressBar = memo(function GenericStepProgressBar({
    steps,
    currentStep,
    className,
}: GenericStepProgressBarProps) {
    return (
        <div className={cx("w-full py-4 sm:py-6", className)}>
            <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
                {/* Desktop */}
                <div className="hidden lg:block">
                    <div className="relative flex items-center">
                        {steps.map((s, i) => {
                            const isActive = i === currentStep;
                            const isCompleted = i < currentStep;
                            const isFirst = i === 0;
                            const isLast = i === steps.length - 1;
                            const EDGE = 18 + 1; // 18 is half of 36 (w-9) + 1px gap

                            return (
                                <div
                                    key={s.label}
                                    className="relative flex flex-1 flex-col items-center text-center"
                                >
                                    {!isFirst && (
                                        <div
                                            className="absolute left-0 top-1/2 h-[2px] -translate-y-1/2 rounded bg-gray-300"
                                            style={{ right: `calc(50% + ${EDGE}px)` }}
                                        />
                                    )}
                                    {!isLast && (
                                        <div
                                            className="absolute right-0 top-1/2 h-[2px] -translate-y-1/2 rounded bg-gray-300"
                                            style={{ left: `calc(50% + ${EDGE}px)` }}
                                        />
                                    )}

                                    {!isFirst && i <= currentStep && (
                                        <div
                                            className="absolute left-0 top-1/2 h-[2px] -translate-y-1/2 rounded bg-blue-500"
                                            style={{ right: `calc(50% + ${EDGE}px)` }}
                                        />
                                    )}
                                    {!isLast && i < currentStep && (
                                        <div
                                            className="absolute right-0 top-1/2 h-[2px] -translate-y-1/2 rounded bg-blue-500"
                                            style={{ left: `calc(50% + ${EDGE}px)` }}
                                        />
                                    )}

                                    <div
                                        className={cx(
                                            "relative z-[1] mt-4 flex h-9 w-9 items-center justify-center rounded-full transition-colors",
                                            isCompleted
                                                ? "bg-gray-500 text-white"
                                                : isActive
                                                    ? "bg-blue-100 text-[#3D5FD1]"
                                                    : "bg-gray-100 text-teal-600"
                                        )}
                                    >
                                        {isCompleted ? (
                                            <SolidCheck className="text-white" />
                                        ) : (
                                            <div className="w-[18px] h-[18px] flex items-center justify-center">
                                                {s.icon}
                                            </div>

                                        )}
                                    </div>

                                    <span
                                        className={cx(
                                            "mt-2 whitespace-nowrap text-xs",
                                            isActive
                                                ? "text-[#3D5FD1] font-medium"
                                                : isCompleted
                                                    ? "text-gray-500"
                                                    : "text-gray-600"
                                        )}
                                    >
                                        {s.label}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Tablet */}
                <div className="hidden items-center justify-center space-x-4 pb-8 md:flex lg:hidden">
                    {steps.map((s, i) => {
                        const isActive = i === currentStep;
                        const isCompleted = i < currentStep;

                        return (
                            <React.Fragment key={i}>
                                <div className="flex flex-col items-center text-center">
                                    <div
                                        className={cx(
                                            "mb-2 flex h-10 w-10 items-center justify-center rounded-full border-2",
                                            isCompleted
                                                ? "bg-indigo-600 border-indigo-600 text-white"
                                                : isActive
                                                    ? "bg-blue-50 border-blue-500 text-blue-600"
                                                    : "bg-gray-100 border-gray-300 text-gray-500"
                                        )}
                                    >
                                        {isCompleted ? (
                                            <SolidCheck className="text-white" />
                                        ) : (
                                            <div className="w-4 h-4 flex items-center justify-center">
                                                {s.icon}
                                            </div>
                                        )}
                                    </div>
                                    <span
                                        className={cx(
                                            "max-w-[80px] text-xs font-medium leading-tight",
                                            isActive
                                                ? "text-[#3D5FD1]"
                                                : isCompleted
                                                    ? "text-gray-600"
                                                    : "text-gray-500"
                                        )}
                                    >
                                        {s.label}
                                    </span>
                                </div>
                                {i < steps.length - 1 && (
                                    <div className="mx-2 h-[2px] max-w-[60px] flex-1">
                                        <div
                                            className={cx(
                                                "h-full w-full",
                                                i < currentStep ? "bg-indigo-600" : "bg-gray-300"
                                            )}
                                        />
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
                            const isActive = i === currentStep;
                            const isCompleted = i < currentStep;

                            return (
                                <div
                                    key={i}
                                    className="relative flex items-start pb-8 last:pb-0"
                                >
                                    {i < steps.length - 1 && (
                                        <div className="absolute left-4 top-8 bottom-0 w-[2px] bg-gray-200">
                                            {i < currentStep && (
                                                <div className="h-full w-full bg-indigo-600" />
                                            )}
                                        </div>
                                    )}

                                    <div
                                        className={cx(
                                            "relative z-10 mr-4 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2",
                                            isCompleted
                                                ? "bg-indigo-600 border-indigo-600 text-white"
                                                : isActive
                                                    ? "bg-blue-50 border-blue-500 text-blue-600"
                                                    : "bg-white border-gray-300 text-gray-400"
                                        )}
                                    >
                                        {isCompleted ? (
                                            <SolidCheck className="text-white" />
                                        ) : (
                                            <div className="w-[14px] h-[14px] flex items-center justify-center">
                                                {s.icon}
                                            </div>
                                        )}
                                    </div>

                                    <div className="pt-1">
                                        <span
                                            className={cx(
                                                "text-sm font-medium",
                                                isActive
                                                    ? "text-[#3D5FD1]"
                                                    : isCompleted
                                                        ? "text-gray-700"
                                                        : "text-gray-500"
                                            )}
                                        >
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
