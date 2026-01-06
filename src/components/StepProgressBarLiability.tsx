import React, { memo } from "react";
import { GenericStepProgressBar } from "./GenericStepProgressBar";
import {
  FileText,
  Database,
  ShieldCheck,
  SlidersHorizontal,
  ClipboardCheck,
  Umbrella,
  Ship,
  UsersRound,
  Stethoscope,
  UserRound,
  ClipboardList,
} from "lucide-react";

export type Step = 0 | 1 | 2 | 3;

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

/** Professional Liability specific icons */
const Briefcase = memo(() => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#3D5FD1"
    strokeWidth="2"
    aria-hidden
  >
    <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
    <rect x="3" y="7" width="18" height="13" rx="2" />
    <path d="M3 12h18" />
  </svg>
));
const Shield = memo(() => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#14B8A6"
    strokeWidth="2"
    aria-hidden
  >
    <path d="M12 3l7 4v5a9 9 0 0 1-7 8 9 9 0 0 1-7-8V7l7-4z" />
    <path d="M9 12l2 2 4-4" />
  </svg>
));
const Scales = memo(() => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#0EA5E9"
    strokeWidth="2"
    aria-hidden
  >
    <path d="M12 3v4m7 0H5" />
    <path d="M6 7l-4 7h8l-4-7zm12 0l-4 7h8l-4-7zM12 14v7" />
  </svg>
));
const ClipboardCheckPL = memo(() => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#10B981"
    strokeWidth="2"
    aria-hidden
  >
    <rect x="7" y="3" width="10" height="4" rx="1" />
    <path d="M7 7h10v14H7z" />
    <path d="M10 13l2 2 4-4" />
  </svg>
));

const cx = (...cls: (string | false | null | undefined)[]) =>
  cls.filter(Boolean).join(" ");

// General Liability Step Progress Bar
export const GLStepProgressBar = memo(function GLStepProgressBar({ step, className }: { step: number; className?: string }) {
  const steps = [
    { label: "Business Info & Operations", icon: <FileText className="h-5 w-5" /> },
    { label: "Risk Assessment & History", icon: <ShieldCheck className="h-5 w-5" /> },
    { label: "Coverage Requirements", icon: <Umbrella className="h-5 w-5" /> },
    { label: "Consent & Submit", icon: <ClipboardCheck className="h-5 w-5" /> },
  ];

  const genericSteps = steps.map(s => ({
    label: s.label,
    icon: s.icon
  }));

  return <GenericStepProgressBar steps={genericSteps} currentStep={step} className={className} />;
});

// Health Step Progress Bar
export const HealthStepProgressBar = memo(function HealthStepProgressBar({ step, className }: { step: number; className?: string }) {
  const steps = [
    { label: "Company Information", icon: <FileText className="h-5 w-5" /> },
    { label: "Employee & Coverage", icon: <UsersRound className="h-5 w-5" /> },
    { label: "Current Benefits", icon: <Stethoscope className="h-5 w-5" /> },
    { label: "Consent & Submit", icon: <ClipboardCheck className="h-5 w-5" /> },
  ];

  const genericSteps = steps.map(s => ({
    label: s.label,
    icon: s.icon
  }));

  return <GenericStepProgressBar steps={genericSteps} currentStep={step} className={className} />;
});

// Marine Step Progress Bar
export const MarineStepProgressBar = memo(function MarineStepProgressBar({ step, className }: { step: number; className?: string }) {
  const steps = [
    { label: "Business Information", icon: <FileText className="h-5 w-5" /> },
    { label: "Cargo & Shipping", icon: <Ship className="h-5 w-5" /> },
    { label: "Coverage & Claims", icon: <Umbrella className="h-5 w-5" /> },
    { label: "Consent & Submit", icon: <ClipboardCheck className="h-5 w-5" /> },
  ];

  const genericSteps = steps.map(s => ({
    label: s.label,
    icon: s.icon
  }));

  return <GenericStepProgressBar steps={genericSteps} currentStep={step} className={className} />;
});

// Life Step Progress Bar
export const StepProgressBarLife = memo(function StepProgressBarLife({ step, className }: { step: number; className?: string }) {
  const steps = [
    { label: "Company Information", icon: <FileText className="h-5 w-5" /> },
    { label: "Employee & Coverage", icon: <UserRound className="h-5 w-5" /> },
    { label: "Current Benefits", icon: <Umbrella className="h-5 w-5" /> },
    { label: "Consent & Submit", icon: <ClipboardCheck className="h-5 w-5" /> },
  ];

  const genericSteps = steps.map(s => ({
    label: s.label,
    icon: s.icon
  }));

  return <GenericStepProgressBar steps={genericSteps} currentStep={step} className={className} />;
});

// Professional Liability Step Progress Bar
export const ProfessionalLiabilityStepBar = memo(function ProfessionalLiabilityStepBar({
  step,
  className,
}: {
  step: number;
  className?: string;
}) {
  const steps = [
    { label: "Business / Practice Info", icon: <Briefcase /> },
    { label: "Coverage Requirements", icon: <Shield /> },
    { label: "Risk Profile", icon: <Scales /> },
    { label: "Consent & Submit", icon: <ClipboardCheckPL /> },
  ];

  return <GenericStepProgressBar steps={steps} currentStep={step} className={className} />;
});

// Business Umbrella Step Progress Bar
export const UmbrellaStepBar = memo(function UmbrellaStepBar({ step, className }: { step: number; className?: string }) {
  const steps = [
    { label: "Business & Financial Info", icon: <ClipboardList className="h-5 w-5" /> },
    { label: "Coverage & Risk Assessment", icon: <Database className="h-5 w-5" /> },
    { label: "Claims & Legal History", icon: <UserRound className="h-5 w-5" /> },
    { label: "Policy Details", icon: <Umbrella className="h-5 w-5" /> },
    { label: "Consent & Submit", icon: <ClipboardCheck className="h-5 w-5" /> },
  ];

  return (
    <div className={cx("w-full py-4 sm:py-6", className)}>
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

// Workers Compensation Step Progress Bar
export const WorkersStepBar = memo(function WorkersStepBar({ step, className }: { step: number; className?: string }) {
  const steps = [
    { label: "Business & Financial Info", icon: <ClipboardList className="h-5 w-5" /> },
    { label: "Employee Classifications", icon: <UsersRound className="h-5 w-5" /> },
    { label: "Coverage & Risk Assessment", icon: <Umbrella className="h-5 w-5" /> },
    { label: "Consent & Submit", icon: <ClipboardCheck className="h-5 w-5" /> },
  ];

  return (
    <div className={cx("w-full py-4 sm:py-6", className)}>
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

// Cyber Liability Step Progress Bar (Default Export)
export default memo(function StepProgressBar({ step }: { step: number }) {
  const steps = [
    { label: "Business Information", icon: <FileText className="h-5 w-5" /> },
    { label: "Data & Technology", icon: <Database className="h-5 w-5" /> },
    { label: "Cybersecurity Measures", icon: <ShieldCheck className="h-5 w-5" /> },
    { label: "Coverage Preferences", icon: <SlidersHorizontal className="h-5 w-5" /> },
    { label: "Consent & Submit", icon: <ClipboardCheck className="h-5 w-5" /> },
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