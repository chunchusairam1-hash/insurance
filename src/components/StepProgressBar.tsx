// StepProgressBar.tsx
import React, { memo } from "react";
import { GenericStepProgressBar } from "./GenericStepProgressBar";
import {
  Car,
  UserRound,
  Umbrella,
  ClipboardCheck,
  HeartPulse,
  CircleDollarSign,
  Layers3,
  ClipboardList,
  Home,
  AlertTriangle,
  DollarSign,
  Building2,
  Info,
  ShieldCheck,
  CarFront,
  Users,
  FileClock,
} from "lucide-react";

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

/* =========================
   Custom inline SVG icons
   (use currentColor)
   ========================= */

type SVGProps = React.SVGProps<SVGSVGElement>;

// 1) Farm & Applicant Info (sprout / leaf)
const SproutIcon: React.FC<SVGProps> = ({ className }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none">
    <path
      d="M12 21v-6"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <path
      d="M12 15c-1.6-3.5-5-5.5-9-5.5C3.2 12.3 5.7 15 9 15c1.1 0 2.1-.2 3-.6Z"
      fill="currentColor"
    />
    <path
      d="M12 15c.9.4 1.9.6 3 .6 3.3 0 5.8-2.7 6-5.5-4 0-7.4 2-9 5.5Z"
      fill="currentColor"
    />
  </svg>
);

// 2) Crops & Livestock (tree)
const TreeIcon: React.FC<SVGProps> = ({ className }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none">
    <path
      d="M12 21v-6m-4 0h8"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M7 11a5 5 0 0 1 10 0c0 2.2-1.8 4-4 4H11c-2.2 0-4-1.8-4-4Z"
      fill="currentColor"
    />
  </svg>
);

// 3) Assets & History (barn + silo)
const BarnSiloIcon: React.FC<SVGProps> = ({ className }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none">
    {/* Barn */}
    <path
      d="M4 20v-7l8-5 8 5v7H4Z"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path
      d="M9 20v-4a3 3 0 0 1 6 0v4H9Z"
      fill="currentColor"
    />
    {/* Silo */}
    <path
      d="M18 10V7a3 3 0 0 1 3-3h0v10"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// 4) Your Quote (clipboard + check)
const ClipboardIcon: React.FC<SVGProps> = ({ className }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none">
    <rect
      x="6"
      y="4"
      width="12"
      height="16"
      rx="2"
      stroke="currentColor"
      strokeWidth="1.8"
    />
    <path
      d="M9 4.5h6a1.5 1.5 0 0 0-1.5-1.5h-3A1.5 1.5 0 0 0 9 4.5Z"
      fill="currentColor"
    />
    <path
      d="M9 12l2 2 4-4"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/* =========================
   Interfaces & Types
   ========================= */

export type Step = {
  label: string;
  Icon: React.ElementType;
};

export interface StepCompact {
  label: string;
  Icon: React.ElementType;
}

export interface StepProgressBarProps {
  /** 0-indexed */
  currentStep: number;
  steps?: StepCompact[];
}

/* =========================
   Crop StepProgressBar
   ========================= */

const defaultSteps: Step[] = [
  { label: "Farm & Applicant Info", Icon: SproutIcon },
  { label: "Crops & Livestock", Icon: TreeIcon },
  { label: "Assets & History", Icon: BarnSiloIcon },
  { label: "Your Quote", Icon: ClipboardIcon },
];

type Props = {
  current: number;
  steps?: Step[];
  className?: string;
};

export const CropStepProgressBar: React.FC<Props> = memo(({ current, steps = defaultSteps, className = "" }) => {
  const genericSteps = steps.map(s => ({
    label: s.label,
    icon: <s.Icon className="w-full h-full" />
  }));

  return (
    <GenericStepProgressBar
      steps={genericSteps}
      currentStep={current}
      className={className}
    />
  );
});

/* =========================
   Original StepProgressBar
   ========================= */

const StepProgressBar: React.FC<StepProgressBarProps> = ({ currentStep, steps = [] }) => {
  const clamped = Math.max(0, Math.min(currentStep, steps.length - 1));

  // Transform compact steps to generic steps
  const genericSteps = steps.map(step => ({
    label: step.label,
    icon: <step.Icon className="w-full h-full" />
  }));

  return <GenericStepProgressBar steps={genericSteps} currentStep={clamped} />;
};

export default StepProgressBar;

/* =========================
   Umbrella StepProgressBar
   ========================= */

const umbrellaSteps = [
  { label: 'Personal Details', Icon: UserRound },
  { label: 'Property & Assets', Icon: Home },
  { label: 'Risk Factors', Icon: AlertTriangle },
  { label: 'Financial Overview', Icon: DollarSign },
  { label: 'Review & Submit', Icon: ClipboardCheck },
];



interface UmbrellaStepProgressBarProps {
  step: number;
}

export const UmbrellaStepProgressBar: React.FC<UmbrellaStepProgressBarProps> = ({ step }) => {
  const genericSteps = umbrellaSteps.map(s => ({
    label: s.label,
    icon: <s.Icon className="w-full h-full" />
  }));

  return <GenericStepProgressBar steps={genericSteps} currentStep={step} />;
};

/* =========================
   Health StepProgressBar
   ========================= */

export const HealthStepProgressBar = memo(({ currentStep = 0 }: { currentStep?: number }) => {
  const steps = [
    { label: "Who Needs Coverage", Icon: UserRound },
    { label: "Health & Lifestyle", Icon: HeartPulse },
    { label: "Household & Income", Icon: CircleDollarSign },
    { label: "Coverage Preferences", Icon: Layers3 },
    { label: "Consent & Submit", Icon: ClipboardList },
  ] as const;

  const genericSteps = steps.map(s => ({
    label: s.label,
    icon: <s.Icon className="w-full h-full" />
  }));

  return <GenericStepProgressBar steps={genericSteps} currentStep={currentStep} />;
});

/* =========================
   Compact StepProgressBar
   ========================= */

export const StepProgressBarCompact = memo(({ current = 0 }: { current?: number }) => {
  const steps = [
    { label: "Vehicle", Icon: Car },
    { label: "About You", Icon: UserRound },
    { label: "Coverage", Icon: Umbrella },
    { label: "Review & Submit", Icon: ClipboardCheck },
  ] as const;
  function SegLabel({ label, active }: { label: string; active: boolean }) {
    return (
      <span
        className={`mt-2 text-[10px] sm:text-[12px] text-center whitespace-nowrap transition-colors ${active ? "text-[#3D5FD1]" : "text-[#6B7280]"
          }`}
      >
        {label}
      </span>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8">
      {/* Desktop (lg+) */}
      {/* Desktop (lg+) */}
      <div className="hidden lg:block">
        <div className="w-full max-w-[850px] mx-auto px-2">
          <ol className="flex items-start justify-between">
            {steps.map(({ label, Icon }, idx) => {
              const active = idx === current;
              const done = idx < current;

              return (
                <li key={label} className="flex-1 flex items-center relative">
                  <div className="flex flex-col items-center w-full">
                    <div
                      className={[
                        "flex h-8 w-8 items-center justify-center rounded-full border relative z-10",
                        active
                          ? "bg-indigo-100 border-[#3D5FD1]"
                          : done
                            ? "bg-gray-500 border-gray-500"
                            : "bg-gray-200 border-gray-200",
                      ].join(" ")}
                    >
                      {done ? (
                        <SolidCheck className="text-white" />
                      ) : (
                        <Icon className={active ? "text-[#3D5FD1]" : "text-teal-600"} size={18} />
                      )}
                    </div>

                    {/* label turns blue when active */}
                    <SegLabel label={label} active={active} />
                  </div>

                  {idx !== steps.length - 1 && (
                    <div className="absolute top-4 left-1/2 w-[210px] h-[3px] -translate-y-1/2">
                      <div className={`h-[3px] rounded-full ml-4 mr-4 ${done ? "bg-[#3D5FD1]" : "bg-gray-200"}`} />
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {/* Tablet (md-lg) */}
      <div className="hidden md:flex lg:hidden items-center justify-center space-x-4 pb-4">
        {steps.map(({ label, Icon }, idx) => {
          const active = idx === current;
          const done = idx < current;
          return (
            <React.Fragment key={label}>
              <div className="flex flex-col items-center text-center">
                <div
                  className={[
                    "w-8 h-8 rounded-full flex items-center justify-center border-2 mb-2",
                    done
                      ? "bg-gray-500 border-gray-500 text-white"
                      : active
                        ? "bg-indigo-100 border-indigo-500 text-indigo-600"
                        : "bg-gray-200 border-gray-200 text-teal-600",
                  ].join(" ")}
                >
                  {done ? <SolidCheck /> : <Icon size={16} />}
                </div>
                <span className={["text-[10px] sm:text-xs font-medium max-w-[60px] sm:max-w-[80px] leading-tight text-center", active ? "text-[#3D5FD1]" : done ? "text-gray-600" : "text-gray-500"].join(" ")}>{label}</span>
              </div>
              {idx < steps.length - 1 && (
                <div className="flex-1 h-[2px] mx-2 max-w-[40px]">
                  <div className={["h-full w-full", idx < current ? "bg-indigo-600" : "bg-gray-300"].join(" ")} />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Mobile (sm-) */}
      <div className="block md:hidden">
        <div className="relative max-w-[300px] mx-auto">
          {steps.map(({ label, Icon }, idx) => {
            const active = idx === current;
            const done = idx < current;
            return (
              <div key={label} className="relative flex items-start pb-6 last:pb-0">
                {idx < steps.length - 1 && <div className="absolute left-4 top-8 bottom-0 w-[2px] bg-gray-200" />}
                <div
                  className={[
                    "relative z-10 w-8 h-8 rounded-full flex items-center justify-center border-2 mr-4 shrink-0",
                    done
                      ? "bg-gray-500 border-gray-500 text-white"
                      : active
                        ? "bg-indigo-100 border-indigo-500 text-indigo-600"
                        : "bg-white border-gray-300 text-gray-400",
                  ].join(" ")}
                >
                  {done ? <SolidCheck /> : <Icon size={16} />}
                </div>
                <div className="pt-1">
                  <span className={["text-[13px] sm:text-sm font-medium", active ? "text-[#3D5FD1]" : done ? "text-gray-700" : "text-gray-500"].join(" ")}>{label}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
});

/* =========================
   BOP StepProgressBar
   ========================= */

const cx = (...cls: (string | false | null | undefined)[]) =>
  cls.filter(Boolean).join(" ");

export const BopStepProgressBar = memo(({ step }: { step: number }) => {
  const steps = [
    { label: "Business Information", icon: <Building2 className="h-5 w-5" /> },
    { label: "Property Details", icon: <Home className="h-5 w-5" /> },
    { label: "Coverage Options", icon: <Umbrella className="h-5 w-5" /> },
    { label: "Additional Information", icon: <Info className="h-5 w-5" /> },
    { label: "Consent & Submit", icon: <ShieldCheck className="h-5 w-5" /> },
  ];

  return (
    <div className="w-full py-4 sm:py-6">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Desktop */}
        <div className="hidden lg:block">
          <div className="relative flex items-center">
            {steps.map((s, i) => {
              const isActive = i === step;
              const isCompleted = i < step;
              const isFirst = i === 0;
              const isLast = i === steps.length - 1;
              const EDGE = 18 + 1;

              return (
                <div key={s.label} className="relative flex flex-1 flex-col items-center text-center">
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

                  {!isFirst && i <= step && (
                    <div
                      className="absolute left-0 top-1/2 h-[2px] -translate-y-1/2 rounded bg-blue-500"
                      style={{ right: `calc(50% + ${EDGE}px)` }}
                    />
                  )}
                  {!isLast && i < step && (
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
                    {isCompleted ? <SolidCheck className="text-white" /> : s.icon}
                  </div>

                  <span
                    className={cx(
                      "mt-2 whitespace-nowrap text-xs",
                      isActive ? "text-[#3D5FD1] font-medium" : isCompleted ? "text-gray-500" : "text-gray-600"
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
            const isActive = i === step;
            const isCompleted = i < step;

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
                    {isCompleted ? <SolidCheck className="text-white" /> : s.icon}
                  </div>
                  <span
                    className={cx(
                      "max-w-[80px] text-xs font-medium leading-tight",
                      isActive ? "text-[#3D5FD1]" : isCompleted ? "text-gray-600" : "text-gray-500"
                    )}
                  >
                    {s.label}
                  </span>
                </div>
                {i < steps.length - 1 && (
                  <div className="mx-2 h-[2px] max-w-[60px] flex-1">
                    <div className={cx("h-full w-full", i < step ? "bg-indigo-600" : "bg-gray-300")} />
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
              const isActive = i === step;
              const isCompleted = i < step;

              return (
                <div key={i} className="relative flex items-start pb-8 last:pb-0">
                  {i < steps.length - 1 && (
                    <div className="absolute left-4 top-8 bottom-0 w-[2px] bg-gray-200">
                      {i < step && <div className="h-full w-full bg-indigo-600" />}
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
                    {isCompleted ? <SolidCheck className="text-white" /> : s.icon}
                  </div>

                  <div className="pt-1">
                    <span
                      className={cx(
                        "text-sm font-medium",
                        isActive ? "text-[#3D5FD1]" : isCompleted ? "text-gray-700" : "text-gray-500"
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

/* =========================
   Commercial Property StepProgressBar
   ========================= */

export const CommercialPropertyStepProgressBar = memo(({ step }: { step: number }) => {
  const steps = [
    { label: "Business Information", icon: <Building2 className="h-5 w-5" /> },
    { label: "Property Details", icon: <Home className="h-5 w-5" /> },
    { label: "Risk Assessments", icon: <Umbrella className="h-5 w-5" /> },
    { label: "Coverage Options", icon: <ShieldCheck className="h-5 w-5" /> },
    { label: "Review & Submit", icon: <ClipboardCheck className="h-5 w-5" /> },
  ];

  return (
    <div className="w-full py-4 sm:py-6">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Desktop */}
        <div className="hidden lg:block">
          <div className="relative flex items-center">
            {steps.map((s, i) => {
              const isActive = i === step;
              const isCompleted = i < step;
              const isFirst = i === 0;
              const isLast = i === steps.length - 1;
              const EDGE = 18 + 1;

              return (
                <div key={s.label} className="relative flex flex-1 flex-col items-center text-center">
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

                  {!isFirst && i <= step && (
                    <div
                      className="absolute left-0 top-1/2 h-[2px] -translate-y-1/2 rounded bg-blue-500"
                      style={{ right: `calc(50% + ${EDGE}px)` }}
                    />
                  )}
                  {!isLast && i < step && (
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
                    {isCompleted ? <SolidCheck className="text-white" /> : s.icon}
                  </div>

                  <span
                    className={cx(
                      "mt-2 whitespace-nowrap text-xs",
                      isActive ? "text-[#3D5FD1] font-medium" : isCompleted ? "text-gray-500" : "text-gray-600"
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
            const isActive = i === step;
            const isCompleted = i < step;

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
                    {isCompleted ? <SolidCheck className="text-white" /> : s.icon}
                  </div>
                  <span
                    className={cx(
                      "max-w-[80px] text-xs font-medium leading-tight",
                      isActive ? "text-[#3D5FD1]" : isCompleted ? "text-gray-600" : "text-gray-500"
                    )}
                  >
                    {s.label}
                  </span>
                </div>
                {i < steps.length - 1 && (
                  <div className="mx-2 h-[2px] max-w-[60px] flex-1">
                    <div className={cx("h-full w-full", i < step ? "bg-indigo-600" : "bg-gray-300")} />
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
              const isActive = i === step;
              const isCompleted = i < step;

              return (
                <div key={i} className="relative flex items-start pb-8 last:pb-0">
                  {i < steps.length - 1 && (
                    <div className="absolute left-4 top-8 bottom-0 w-[2px] bg-gray-200">
                      {i < step && <div className="h-full w-full bg-indigo-600" />}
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
                    {isCompleted ? <SolidCheck className="text-white" /> : s.icon}
                  </div>

                  <div className="pt-1">
                    <span
                      className={cx(
                        "text-sm font-medium",
                        isActive ? "text-[#3D5FD1]" : isCompleted ? "text-gray-700" : "text-gray-500"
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

/* =========================
   Commercial Auto StepProgressBar
   ========================= */

export const CommercialAutoStepProgressBar = memo(function Bar({ step }: { step: number }) {
  const steps = [
    { label: "Business Information", Icon: ClipboardList },
    { label: "Vehicle Information", Icon: CarFront },
    { label: "Driver Information", Icon: Users },
    { label: "Claims & Insurance History", Icon: FileClock },
    { label: "Coverage Preferences", Icon: Umbrella },
    { label: "Consent & Submit", Icon: ClipboardCheck },
  ];

  return (
    <div className="w-full bg-[#F9FAFB] py-4 sm:py-6">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Desktop (lg+) */}
        <div className="hidden lg:block">
          <div className="relative flex items-center">
            {steps.map(({ label, Icon }, i) => {
              const active = i === step;
              const completed = i < step;
              const isFirst = i === 0;
              const isLast = i === steps.length - 1;
              const EDGE = 18 + 1;

              return (

                <div key={label} className="relative flex flex-1 flex-col items-center text-center">
                  {!isFirst && (
                    <div
                      className="absolute left-0 top-1/2 h-[2px] -translate-y-1/2 rounded bg-[#E6EAF2]"
                      style={{ right: `calc(50% + ${EDGE}px)` }}
                    />
                  )}
                  {!isLast && (
                    <div
                      className="absolute right-0 top-1/2 h-[2px] -translate-y-1/2 rounded bg-[#E6EAF2]"
                      style={{ left: `calc(50% + ${EDGE}px)` }}
                    />
                  )}

                  {!isFirst && i <= step && (
                    <div
                      className="absolute left-0 top-1/2 h-[2px] -translate-y-1/2 rounded bg-[#3D5FD1]"
                      style={{ right: `calc(50% + ${EDGE}px)` }}
                    />
                  )}
                  {!isLast && i < step && (
                    <div
                      className="absolute right-0 top-1/2 h-[2px] -translate-y-1/2 rounded bg-[#3D5FD1]"
                      style={{ left: `calc(50% + ${EDGE}px)` }}
                    />
                  )}

                  <div
                    className={[
                      "relative z-[1] mt-4 flex h-9 w-9 items-center justify-center rounded-full border transition-colors",
                      completed ? "border-gray-500 bg-gray-500" : active ? "border-[#C9D6FF] bg-[#EEF3FF]" : "border-[#E6EAF2] bg-[#EFF2F6]",
                    ].join(" ")}
                  >
                    {completed ? (
                      <SolidCheck className="text-white" />
                    ) : (
                      <Icon
                        className={["h-[18px] w-[18px]", active ? "text-[#0AA6A5]" : "text-[#0AA6A5]/80"].join(" ")}
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <span
                    className={[
                      "mt-2 font-['Segoe_UI_Symbol'] text-[10px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px] whitespace-nowrap",
                      active ? "text-[#3D5FD1] font-medium" : completed ? "text-gray-500" : "text-[#717182]",
                    ].join(" ")}
                  >
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Tablet (md-lg) */}
        <div className="hidden md:flex lg:hidden items-center justify-center space-x-2 pb-4 overflow-x-auto">
          {steps.map(({ label, Icon }, i) => {
            const active = i === step;
            const completed = i < step;
            return (
              <React.Fragment key={i}>
                <div className="flex flex-col items-center text-center min-w-0">
                  <div
                    className={[
                      "w-8 h-8 rounded-full flex items-center justify-center border-2 mb-2",
                      completed
                        ? "bg-gray-500 border-gray-500 text-white"
                        : active
                          ? "bg-[#EEF3FF] border-[#C9D6FF] text-[#0AA6A5]"
                          : "bg-[#EFF2F6] border-[#E6EAF2] text-[#0AA6A5]/80",
                    ].join(" ")}
                  >
                    {completed ? <SolidCheck /> : <Icon className="w-4 h-4" />}
                  </div>
                  <span className={["text-[10px] font-medium max-w-[70px] leading-tight text-center", active ? "text-[#3D5FD1]" : completed ? "text-gray-600" : "text-[#717182]"].join(" ")}>{label}</span>
                </div>
                {i < steps.length - 1 && (
                  <div className="flex-1 h-[2px] mx-1 max-w-[30px]">
                    <div className={["h-full w-full", i < step ? "bg-[#3D5FD1]" : "bg-[#E6EAF2]"].join(" ")} />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Mobile (sm-) */}
        <div className="block md:hidden">
          <div className="relative max-w-[300px] mx-auto">
            {steps.map(({ label, Icon }, i) => {
              const active = i === step;
              const completed = i < step;
              return (
                <div key={i} className="relative flex items-start pb-6 last:pb-0">
                  {i < steps.length - 1 && (
                    <div className="absolute left-4 top-8 bottom-0 w-[2px] bg-[#E6EAF2]">
                      {i < step && <div className="w-full h-full bg-[#3D5FD1]" />}
                    </div>
                  )}
                  <div
                    className={[
                      "relative z-10 w-8 h-8 rounded-full flex items-center justify-center border-2 mr-4 shrink-0",
                      completed
                        ? "bg-gray-500 border-gray-500 text-white"
                        : active
                          ? "bg-[#EEF3FF] border-[#C9D6FF] text-[#0AA6A5]"
                          : "bg-white border-[#E6EAF2] text-[#0AA6A5]/80",
                    ].join(" ")}
                  >
                    {completed ? <SolidCheck /> : <Icon className="w-4 h-4" />}
                  </div>
                  <div className="pt-1">
                    <span className={["text-sm font-medium", active ? "text-[#3D5FD1]" : completed ? "text-gray-700" : "text-[#717182]"].join(" ")}>{label}</span>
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