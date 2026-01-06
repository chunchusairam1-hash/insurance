// CoverageGoals.tsx
import React, { memo, useCallback, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Clock, ShieldCheck, Layers, TrendingUp, BarChart3 } from "lucide-react";
import InsuranceForm from "./InsuranceForm";

/* ───────────────────────── tokens (matched to your other screens) ───────────────────────── */
const pageWrap = "bg-[#F9FAFB] min-h-screen";
const container = "mx-auto w-full max-w-[1080px] px-4 sm:px-6 lg:px-8";
const title =
  " sm:pt-1 text-center font-['Segoe_UI_Symbol'] text-[24px] sm:text-[31.5px] leading-[28px] sm:leading-[35px] text-[#101828] self-stretch font-normal";

const subtitle =
  "mt-1 sm:mt-2 text-center font-['Segoe_UI_Symbol'] text-[12px] sm:text-[13.891px] leading-[18px] sm:leading-[21px] text-[#4A5565] font-normal px-4 sm:px-0";


const cardShell =
  "mx-auto mt-4 sm:mt-6 w-full max-w-[700px] flex flex-col items-start gap-[11px] self-stretch rounded-[12.75px] bg-white p-4 sm:p-[27px] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),_0_8px_10px_-6px_rgba(0,0,0,0.10)]";

const sectionLabel =
  "block text-left self-stretch font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] font-normal text-[#364153]";

/* ───────────────────────── types ───────────────────────── */
type InsuranceType = {
  title: string;
  description: string;
  Icon: React.ElementType;
};

const insuranceOptions: InsuranceType[] = [
  {
    title: "Term Insurance",
    description: "Pure life insurance for a specific time period",
    Icon: Clock,
  },
  {
    title: "Whole Life Insurance",
    description: "Permanent coverage with guaranteed cash value growth",
    Icon: ShieldCheck,
  },
  {
    title: "Universal Life",
    description: "Adjustable premiums and death benefits with cash value",
    Icon: Layers,
  },
  {
    title: "Indexed Universal",
    description: "Growth linked to market index with downside protection",
    Icon: TrendingUp,
  },
  {
    title: "Variable Universal",
    description: "Direct investment control with highest growth potential",
    Icon: BarChart3,
  },
];

/* ───────────────────────── helpers ───────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

const OptionCard = memo(function OptionCard({
  opt,
  active,
  onSelect,
}: {
  opt: InsuranceType;
  active: boolean;
  onSelect: (t: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(opt.title)}
      aria-pressed={active}
      className={cx(
        // container
        "flex py-3 sm:py-[15px] px-2 sm:px-[10px] flex-col justify-center items-center gap-2 sm:gap-[10px] flex-[1_0_0] rounded-[18px] border border-[#E5E7EB] w-full min-h-[120px] sm:min-h-[140px]",
        "transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/30",
        active
          ? "border-[#3D5FD1] bg-[#F7FAFF]"
          : "border-[#E5E7EB] bg-white hover:border-[#C9D4FF] hover:bg-[#F9FBFF]"
      )}
    >
      {/* icon */}
      <div className="mb-2 sm:mb-3 grid h-[24px] w-[24px] sm:h-[30px] sm:w-[30px] place-items-center rounded-full border border-[#E0E7FF] text-[#3D5FD1]">
        <opt.Icon className="h-[14px] w-[14px] sm:h-[18px] sm:w-[18px]" strokeWidth={2} />
      </div>


      {/* title */}
      <div className="text-center">
        <h4
          className="
    self-stretch text-center
    font-['Segoe_UI_Symbol'] text-[12px] sm:text-[14px] leading-[18px] sm:leading-[21px]
    text-[#4A5565]
    transition-colors
    hover:text-[#3D5FD1] group-hover:text-[#3D5FD1]
  "
        >
          {opt.title}
        </h4>

        <p className="w-full max-w-[148px] text-center font-['Segoe_UI_Symbol'] text-[9px] sm:text-[10.336px] leading-[12px] sm:leading-[14px] text-[#717182] px-1">
          {opt.description}
        </p>

      </div>
    </button>
  );
});

/* ───────────────────────── component ───────────────────────── */
type CoverageGoalsProps = { 
  onNext?: (data?: { 
    insuranceType: string;
    amount?: string;
    payFreq?: string;
    termLength?: string;
    purpose?: string;
  }) => void; 
};

const CoverageGoals: React.FC<CoverageGoalsProps> = ({ onNext }) => {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const onSelect = useCallback((title: string) => {
    setSelected(title);
    setShowForm(true);
  }, []);

  const onContinue = useCallback(
    (data: unknown) => {
      // keep your side-effects here if needed
      
      const formData = data as {
        amount?: string;
        payFreq?: string;
        termLength?: string;
        purpose?: string;
      };
      
      const combinedData = {
        insuranceType: selected || '',
        ...formData
      };
      
      if (onNext) onNext(combinedData);
      else navigate("/life/health-lifestyle");
    },
    [navigate, onNext, selected]
  );

  const onBack = useCallback(() => {
    setShowForm(false);
    setSelected(null);
  }, []);

  const gridCols = useMemo(
    () =>
      // 2 columns at ≥640px; auto-flow creates the lone last card on its own row like the screenshot
      "grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 w-full",
    []
  );

  // Inline-form view (no modal requested for this screen)
  if (showForm && selected) {
    return (
      <div className={pageWrap}>
        <div className={container}>
          <div className="pt-4 pb-6" />
          <InsuranceForm
            insuranceType={selected}
            onBack={onBack}
            onContinue={onContinue}
          />
        </div>
      </div>
    );
  }

  // Options grid (matches screenshot)
  return (
    <div className={pageWrap}>
      <div className={container}>
        {/* Title */}
        <h1 className={title}>Coverage goals</h1>
        <p className={subtitle}>
          Help us understand your coverage needs and financial protection goals.
        </p>

        {/* Card container */}
        <div className={cardShell}>
          <label className={sectionLabel}>Choose Insurance Types</label>

          <div className={gridCols}>
            {insuranceOptions.map((opt) => (
              <OptionCard
                key={opt.title}
                opt={opt}
                active={selected === opt.title}
                onSelect={onSelect}
              />
            ))}
          </div>

          {/* Back link */}
          <div className="mt-1 sm:mt-1 text-center w-full">
            <button
              type="button"
              onClick={() => window.history.back()}
              className="inline-flex items-center justify-center  font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[16px] sm:leading-[17.5px] text-[#3D5FD1] hover:underline"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 18"
                className="w-[16px] h-[15px] sm:w-[19px] sm:h-[18px] aspect-[19/18]"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M8.97747 8.99998L12.6191 5.54998L12.0586 5.01898L7.85647 8.99998L12.0586 12.981L12.6191 12.45L8.97747 8.99998Z"
                  fill="#3D5FD1"
                />
              </svg>
              <span> Back</span>
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default CoverageGoals;
