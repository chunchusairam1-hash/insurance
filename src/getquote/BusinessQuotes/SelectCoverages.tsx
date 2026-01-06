import React, { memo, useCallback, useMemo, useReducer } from "react";
import {
  Building2, Car, Home, Laptop2, ShieldCheck, HeartHandshake,
  Users, Ship, UserRoundCheck, Umbrella, Wrench
} from "lucide-react";

import HeaderBar from "../../components/HeadersBar";
import StepBar from "../../components/StepBar";

/* =========================
   Types & Data
   ========================= */
type Coverage = { id: string; title: string; icon: React.ReactElement; span2?: boolean };

const COVERAGES: Coverage[] = [
  { id: "bop", title: "Business Owners Policy (BOP)", icon: <Building2 className="w-[30px] h-[30px]" /> },
  { id: "auto", title: "Commercial Auto Insurance", icon: <Car className="w-[30px] h-[30px]" /> },
  { id: "property", title: "Commercial Property Insurance", icon: <Home className="w-[30px] h-[30px]" /> },
  { id: "cyber", title: "Cyber Liability Insurance", icon: <Laptop2 className="w-[30px] h-[30px]" /> },
  { id: "gl", title: "General Liability Insurance", icon: <ShieldCheck className="w-[30px] h-[30px]" /> },
  { id: "groupHealth", title: "Group Health Insurance", icon: <HeartHandshake className="w-[30px] h-[30px]" /> },
  { id: "groupLife", title: "Group Life Insurance", icon: <Users className="w-[30px] h-[30px]" /> },
  { id: "ocean", title: "Ocean Marine Insurance", icon: <Ship className="w-[30px] h-[30px]" /> },
  { id: "eando", title: "Professional Liability (E&O)", icon: <UserRoundCheck className="w-[30px] h-[30px]" /> },
  { id: "umbrella", title: "Umbrella Insurance", icon: <Umbrella className="w-[30px] h-[30px]" /> },
  { id: "workers", title: "Worker's Compensation Insurance", icon: <Wrench className="w-[30px] h-[30px]" />, span2: true },
];

/* =========================
   Reducer & Helpers
   ========================= */
type State = { 
  selected: Set<string>;
  error?: string;
};
type Action = 
  | { type: "toggle"; id: string } 
  | { type: "reset" }
  | { type: "set_error"; error?: string };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "toggle": {
      const next = new Set(state.selected);
      if (next.has(action.id)) next.delete(action.id);
      else next.add(action.id);
      return { 
        selected: new Set(next),
        error: next.size === 0 ? "Please select at least one coverage type" : undefined
      };
    }
    case "reset":
      return { selected: new Set(), error: "Please select at least one coverage type" };
    case "set_error":
      return { ...state, error: action.error };
    default:
      return state;
  }
}

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

/* =========================
   Subcomponents
   ========================= */
const SectionTitle = memo(function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#364153] whitespace-nowrap">
      {children}
    </h2>
  );
});

const Chip = memo(function Chip({ label }: { label: string }) {
  return (
    <span className="flex items-center justify-center gap-[10px] pt-[4px] pr-[8px] pb-[6px] pl-[8px] rounded-[6.75px] border border-[#E5E7EB] bg-white text-[#4A5565] font-[Segoe_UI_Symbol] text-[10.5px] leading-[14px] whitespace-nowrap">
      {label}
    </span>
  );
});

const ErrorMessage = memo<{ error?: string }>(function ErrorMessage({ error }) {
  if (!error) return null;
  return (
    <div className="mt-1 text-[11px] leading-[14px] text-red-500 font-[Segoe_UI_Symbol]">
      {error}
    </div>
  );
});

type CardProps = { cov: Coverage; checked: boolean; onToggle: (id: string) => void };

const CoverageCard = memo<CardProps>(function CoverageCard({ cov, checked, onToggle }) {
  return (
    <button
      type="button"
      onClick={() => onToggle(cov.id)}
      aria-pressed={checked}
      className={cx(
        "relative w-full rounded-[12px] border border-[#E6EAF2] bg-white px-4 sm:px-6 lg:px-[30px] py-3 sm:py-4 lg:py-[15px] transition-colors",
        "hover:bg-[#FAFAFE]",
        checked && "ring-1 ring-[#3D5FD1]/40"
      )}
    >
      <span className="absolute right-3 sm:right-4 lg:right-5 top-2 sm:top-3 grid h-3 w-3 sm:h-4 sm:w-4 place-items-center rounded-full border border-[#E6EAF2]">
        <span className={cx("h-1.5 w-1.5 sm:h-2.5 sm:w-2.5 rounded-full", checked ? "bg-[#3D5FD1]" : "bg-transparent")} />
      </span>

      <span className="flex flex-col items-center justify-center gap-2 sm:gap-3 lg:gap-[10px]">
        <span className="text-[#6B7280]">{cov.icon}</span>
        <span className="text-center text-[#4A5565] font-[Segoe_UI_Symbol] text-xs sm:text-sm lg:text-[14px] leading-4 sm:leading-5 lg:leading-[21px]">
          {cov.title}
        </span>
      </span>
    </button>
  );
});

/* =========================
   Main Component
   ========================= */
export type SelectCoveragesProps = {
  defaultSelectedIds?: string[];
  onBack?: () => void;
  onNext?: (ids: string[]) => void;
  className?: string;
};

const SelectCoverages: React.FC<SelectCoveragesProps> = ({
  defaultSelectedIds = ["bop", "property"],
  onBack,
  onNext,
  className,
}) => {
  const [state, dispatch] = useReducer(reducer, { 
    selected: new Set(defaultSelectedIds),
    error: defaultSelectedIds.length === 0 ? "Please select at least one coverage type" : undefined
  });

  const handleToggle = useCallback((id: string) => {
    dispatch({ type: "toggle", id });
  }, []);

  const selectedTitles = useMemo(
    () => COVERAGES.filter((c) => state.selected.has(c.id)).map((c) => c.title),
    [state.selected]
  );

  const grid = useMemo(
    () =>
      COVERAGES.map((cov) => (
        <div key={cov.id} className={cx(cov.span2 && "sm:col-span-2")}>
          <CoverageCard cov={cov} checked={state.selected.has(cov.id)} onToggle={handleToggle} />
        </div>
      )),
    [handleToggle, state.selected]
  );

  const submit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      
      if (state.selected.size === 0) {
        dispatch({ type: "set_error", error: "Please select at least one coverage type" });
        return;
      }
      
      const orderedIds = COVERAGES.filter((c) => state.selected.has(c.id)).map((c) => c.id);
      onNext?.(orderedIds);
    },
    [onNext, state.selected]
  );

  return (
    <>
      <HeaderBar />
      <section className={cx("w-full bg-[#F6F8FB] min-h-screen", className)}>
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 pb-16 pt-10">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr] xl:grid-cols-[300px_1fr]">
            {/* Left Rail */}
            <div className="lg:sticky lg:top-10 lg:h-fit">
              <StepBar
                steps={[
                  "Business Info",
                  "Insurance History",
                  "Select Coverages",
                  "Risk & Asset Details",
                  "Coverage Preferences",
                  "Additional Info",
                  "Review & Submit",
                ]}
                active={2}
                progressLabel="Application 25% completed"
                selectedTags={selectedTitles}
                insertAfter={2}
                renderSelectedAs="substeps"
              />
            </div>

            {/* Right Panel */}
            <div className="w-full">
              <h1 className="mb-6 text-center text-[#101828] font-[Segoe_UI_Symbol] text-2xl sm:text-3xl lg:text-[31.5px] leading-tight font-normal">
                Select Coverages
              </h1>

              <form
                onSubmit={submit}
                className="mx-auto w-full max-w-[588px] border border-[#E6EAF2] flex flex-col items-start gap-4 rounded-[12.75px] bg-white p-4 sm:p-6 shadow-[0_8px_10px_-6px_rgba(0,0,0,0.10)]"
              >
                <div className="flex flex-col sm:flex-row w-full items-start sm:items-center gap-3">
                  <SectionTitle>Choose Insurance Types</SectionTitle>
                  <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
                    {selectedTitles.map((t) => (
                      <Chip key={t} label={t} />
                    ))}
                  </div>
                </div>

                <div className="w-full">
                  <div className="grid grid-cols-1 gap-3 sm:gap-4 sm:grid-cols-2">{grid}</div>
                  <ErrorMessage error={state.error} />
                </div>

                <button
                  type="submit"
                  disabled={state.selected.size === 0}
                  className={cx(
                    "mt-2 flex h-[41px] w-full items-center justify-center rounded-[6.75px] px-4 py-[10px] gap-2 text-[14px] transition-colors",
                    state.selected.size === 0
                      ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                      : "bg-[#3D5FD1] text-white hover:bg-[#3453bf] active:bg-[#2d49ab]"
                  )}
                >
                  Save &amp; Continue
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <path d="M13 5l7 7-7 7M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={onBack}
                  className="mx-auto block text-[13px] text-[#3D5FD1] hover:underline"
                >
                  <span className="inline-flex items-center gap-1">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 18" fill="none" className="w-[19px] h-[18px]">
                      <path d="M8.977 9L12.619 5.55l-.561-.53L7.856 9l4.202 3.981.561-.531L8.977 9z" fill="currentColor" />
                    </svg>
                    Back
                  </span>
                </button>

                {/* 🔍 Debug (optional) */}
                {/* <p className="text-xs text-gray-500 mt-2">Selected IDs: {[...state.selected].join(", ")}</p> */}
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default memo(SelectCoverages);