// RiskFactorsStep.tsx
import React, { memo, useCallback, useId, useMemo, useState } from "react";
import { AlertTriangle, Car, PawPrint, ShieldCheck, ArrowRight } from "lucide-react";

/** Classnames helper */
function cx(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

/* ---------------------------- Types ---------------------------- */

export type RiskAnswer = "yes" | "no" | "unset";

export interface RiskFactorsValue {
  teenDrivers: RiskAnswer;
  highRiskPets: RiskAnswer;
  liabilityClaims: RiskAnswer;
}

interface RiskFactorsStepProps {
  value?: Partial<RiskFactorsValue>;
  onChange?: (next: RiskFactorsValue) => void;
  onContinue?: (data: {
    teenDrivers?: "yes" | "no" | "unset";
    highRiskPets?: "yes" | "no" | "unset";
    liabilityClaims?: "yes" | "no" | "unset";
  }) => void;
  onBack?: () => void;
}

/* ----------------------- UI Primitives ------------------------ */

/** Small radio dot — empty circle when unselected; blue filled dot when selected */
const RadioDot = memo(function RadioDot({ selected }: { selected: boolean }) {
  return (
    <span
      className={cx(
        "mr-3 grid h-5 w-5 place-items-center rounded-full border bg-white",
        selected ? "border-blue-500" : "border-slate-300"
      )}
    >
      {selected && <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />}
    </span>
  );
});

interface OptionCardProps {
  id: string;
  name: string;
  label: string;
  hint?: string;
  selected: boolean;
  onSelect: () => void;
}

/** Option card — strict to your spec: no glow/ring/hover shadow */
const OptionCard = memo<OptionCardProps>(function OptionCard({ id, name, label, hint, selected, onSelect }) {
  return (
    <label
      className={cx(
        "group flex w-full items-start gap-[5px] rounded-[10px] border bg-white px-[10px] py-[8px] text-left cursor-pointer",
        "flex-1 shrink-0 basis-0",
        selected ? "border-blue-500" : "border-[#E5E7EB]"
      )}
    >
      <input
        type="radio"
        id={id}
        name={name}
        className="sr-only"
        checked={selected}
        onChange={onSelect}
      />
      <RadioDot selected={selected} />

      <div className="-mt-[1px]">
        <div
          className={cx(
            "font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-[400]",
            selected ? "text-[#3D5FD1]" : "text-[#0A0A0A]"
          )}
        >
          {label}
        </div>

        {hint && (
          <div
            className={cx(
              "font-['Segoe_UI_Symbol'] text-[11.723px] leading-[17.5px] font-[400]",
              selected ? "text-[#3D5FD1]" : "text-[#717182]"
            )}
          >
            {hint}
          </div>
        )}
      </div>
    </label>
  );
});

interface RadioRowProps {
  title: string;
  optional?: boolean;
  yesHint?: string;
  noHint?: string;
  value: RiskAnswer;
  onChange: (v: RiskAnswer) => void;
  /** NEW: validation message (shown in small red text below options) */
  error?: string;
}

const RadioRow = memo<RadioRowProps>(function RadioRow({
  title,
  optional,
  yesHint,
  noHint,
  value,
  onChange,
  error,
}) {
  const id = useId();
  const handleYes = useCallback(() => onChange("yes"), [onChange]);
  const handleNo = useCallback(() => onChange("no"), [onChange]);

  return (
    <div className="space-y-2">
      <div className="self-stretch px-1 font-['Segoe_UI_Symbol'] text-[14px] font-[400] leading-[17.5px] text-[#364153]">
        {title}
        {optional && (
          <span className="ml-2 font-['Segoe_UI_Symbol'] text-[14px] font-[400] leading-[17.5px] text-[#99A1AF]">
            (Optional)
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="group">
        <OptionCard
          id={`${id}-yes`}
          name={id}
          label="Yes"
          hint={yesHint}
          selected={value === "yes"}
          onSelect={handleYes}
        />

        <OptionCard
          id={`${id}-no`}
          name={id}
          label="No"
          hint={noHint}
          selected={value === "no"}
          onSelect={handleNo}
        />
      </div>

      {/* NEW: error display */}
      {error ? (
        <p className="px-1 font-['Segoe_UI_Symbol'] text-[11.5px] leading-[16px] text-[#D92D20]">{error}</p>
      ) : null}
    </div>
  );
});

/* -------------------------- SummaryRow ------------------------- */
const SummaryRow = memo(function SummaryRow({
  icon,
  label,
  verdict,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  verdict: string;
  color: "red" | "green";
}) {
  const StyledIcon = useMemo(() => {
    if (React.isValidElement(icon)) {
      return React.cloneElement(icon as React.ReactElement<{ className?: string }>, {
        className: cx(
          "h-[14px] w-[14px] aspect-square shrink-0",
          "stroke-[#3D5FD1] [stroke-width:1px]",
          (icon as React.ReactElement<{ className?: string }>).props?.className
        ),
      });
    }
    return icon;
  }, [icon]);

  return (
    <div className="ml-4 sm:ml-6 flex items-center gap-2">
      <span className="inline-flex">{StyledIcon}</span>
      <div className="font-['Segoe_UI_Symbol'] text-[11.723px] leading-[17.5px] font-[400] text-[#101828]">
        <span className="text-center">{label}: </span>
        <span className={color === "red" ? "text-[#EC003F]" : "text-emerald-600"}>{verdict}</span>
      </div>
    </div>
  );
});

/* ----------------------- Main Component ----------------------- */

type Field = keyof RiskFactorsValue;
type Errors = Partial<Record<Field, string>>;
const REQUIRED_MSG = "Please select Yes or No.";

function validateAll(v: RiskFactorsValue): Errors {
  return {
    teenDrivers: v.teenDrivers === "unset" ? REQUIRED_MSG : "",
    highRiskPets: v.highRiskPets === "unset" ? REQUIRED_MSG : "",
    liabilityClaims: v.liabilityClaims === "unset" ? REQUIRED_MSG : "",
  };
}

export default function RiskFactorsStep({
  value,
  onChange,
  onContinue,
  onBack,
}: RiskFactorsStepProps) {
  const [local, setLocal] = useState<RiskFactorsValue>({
    teenDrivers: value?.teenDrivers ?? "unset",
    highRiskPets: value?.highRiskPets ?? "unset",
    liabilityClaims: value?.liabilityClaims ?? "unset",
  });

  // NEW: validation state
  const [errors, setErrors] = useState<Errors>({ /* Empty block */ });
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({ /* Empty block */ });
  const [attempted, setAttempted] = useState(false);

  const markTouched = (f: Field) =>
    setTouched((t) => (t[f] ? t : { ...t, [f]: true }));

  const setField = useCallback(
    (field: Field, val: RiskAnswer) => {
      setLocal((prev) => {
        const next = { ...prev, [field]: val };
        onChange?.(next);
        return next;
      });
      markTouched(field);
      setErrors((prev) => ({
        ...prev,
        [field]: val === "unset" ? REQUIRED_MSG : "",
      }));
    },
    [onChange]
  );

  const profileVerdicts = useMemo(() => {
    return {
      teen: local.teenDrivers === "yes" ? ("Higher Risk" as const) : ("Lower Risk" as const),
      pets: local.highRiskPets === "yes" ? ("Higher Risk" as const) : ("Lower Risk" as const),
      claims: local.liabilityClaims === "yes" ? ("Higher Risk" as const) : ("Lower Risk" as const),
    };
  }, [local]);

  // NEW: guarded continue
  const handleContinue = () => {
    setAttempted(true);
    const allErrs = validateAll(local);
    setErrors(allErrs);
    const hasErrors = Object.values(allErrs).some((m) => m);
    if (!hasErrors) {
      onContinue?.(local);
    }
  };

  return (
    <div className="w-full min-h-screen bg-slate-50 px-4 sm:px-5">
      <div className="mx-auto max-w-[1290px] pt-2">
        <h1 className="mb-3 self-stretch text-center font-['Segoe_UI_Symbol'] text-[24px] sm:text-[31.5px] font-[400] leading-[28px] sm:leading-[35px] text-[#101828]">
          Risk Factors
        </h1>

        <div className="grid gap-6 sm:gap-8 md:grid-cols-[360px_minmax(0,1fr)]">
          {/* Left: Risk Profile Card */}
          <aside className="flex h-auto sm:h-[150px] w-full sm:w-[330px] flex-col items-start gap-[10px] self-stretch rounded-[12px] bg-white p-4 sm:p-5 shadow-[0_1px_0_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.08)]">
            <div className="mb-2 flex items-center gap-2">
              <AlertTriangle className="h-[18px] w-[18px] sm:h-[20px] sm:w-[20px] shrink-0 stroke-[#3D5FD1] [stroke-width:1px] text-[#101828]" />
              <span className="font-['Segoe_UI_Symbol'] text-[15px] sm:text-[17.227px] leading-[20px] sm:leading-[24.5px] font-[400] text-[#101828]">
                Your Risk Profile
              </span>
            </div>

            <div className="space-y-2">
              <SummaryRow
                icon={<Car />}
                label="Teen Drivers"
                verdict={profileVerdicts.teen}
                color={profileVerdicts.teen === "Higher Risk" ? "red" : "green"}
              />
              <SummaryRow
                icon={<PawPrint />}
                label="Pets"
                verdict={profileVerdicts.pets}
                color={profileVerdicts.pets === "Higher Risk" ? "red" : "green"}
              />
              <SummaryRow
                icon={<ShieldCheck />}
                label="Claims History"
                verdict={profileVerdicts.claims}
                color={profileVerdicts.claims === "Higher Risk" ? "red" : "green"}
              />
            </div>
          </aside>

          {/* Right: Form Card */}
          <section className="ml-0 md:ml-[-40px] w-full md:w-[588px] rounded-[12.75px] bg-white p-4 sm:p-6 md:pt-[15px] md:pr-[28px] md:pb-[18px] md:pl-[28px] shadow-[0_8px_10px_-6px_rgba(0,0,0,0.10)]">
            <div className="space-y-5">
              <RadioRow
                title="Are there any teen drivers in your home?"
                optional
                yesHint="Teen drivers (under 20)"
                noHint="No teen drivers"
                value={local.teenDrivers}
                onChange={(v) => setField("teenDrivers", v)}
                error={(touched.teenDrivers || attempted) ? errors.teenDrivers : ""}
              />

              <RadioRow
                title="Any pets that could be considered high risk?"
                optional
                yesHint="Certain dog breeds, exotic animals"
                noHint="No high-risk pets"
                value={local.highRiskPets}
                onChange={(v) => setField("highRiskPets", v)}
                error={(touched.highRiskPets || attempted) ? errors.highRiskPets : ""}
              />

              <RadioRow
                title="Have you had any liability claims in the last 5 years?"
                optional
                yesHint="Previous liability claims"
                noHint="Clean claims history"
                value={local.liabilityClaims}
                onChange={(v) => setField("liabilityClaims", v)}
                error={(touched.liabilityClaims || attempted) ? errors.liabilityClaims : ""}
              />

              {/* CTA */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleContinue}
                  className="mt-[2px] inline-flex h-[44px] w-full items-center justify-center rounded-lg bg-[#3D5FD1] px-4 text-[15px] font-medium text-white transition-colors hover:bg-[#3553B7] focus:outline-none"
                >
                  Save & Continue <ArrowRight className="ml-2 h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={onBack}
                  className="mt-3 block w-full text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-[400] text-[#3D5FD1] hover:underline"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 18"
                    className="inline aspect-[19/18] h-[18px] w-[19px] align-middle"
                    fill="none"
                  >
                    <path
                      d="M8.97699 9.00053L12.6187 5.55053L12.0582 5.01953L7.85599 9.00053L12.0582 12.9815L12.6187 12.4505L8.97699 9.00053Z"
                      fill="#3D5FD1"
                    />
                  </svg>
                  <span className="align-middle"> Back</span>
                </button>
              </div>
            </div>
          </section>
        </div>

        <div className="mt-6" />
      </div>
    </div>
  );
}
