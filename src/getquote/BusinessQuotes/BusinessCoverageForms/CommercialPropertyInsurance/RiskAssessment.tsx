import React, { memo, useCallback, useMemo, useReducer } from "react";
import { ArrowRight } from "lucide-react";

/* ─────────────────────────────
   Tokens (aligned with your other steps)
   ───────────────────────────── */
const pageWrap = "min-h-screen bg-[#F7F9FC] px-4";

const titleCls =
    "self-stretch text-center font-['Segoe_UI_Symbol'] text-[31.5px] leading-[35px] font-[400] text-[#101828]";

const subtitleCls =
    "mt-1 text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-[400] text-[#009689]";

const cardCls =
    "mx-auto mt-6 max-w-[588px] self-stretch flex flex-col items-start gap-[13px] rounded-[12.75px] border border-[#E7E9F2] bg-white px-[28px] pt-[27px] pb-[28px] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]";


const sectionLabel =
    "self-stretch block mb-1.5 text-[14px] leading-[17.5px] text-[#364153] font-['Segoe_UI_Symbol'] whitespace-nowrap";

const optNote =
    "ml-1 text-[14px] leading-[17.5px] text-[#99A1AF] font-['Segoe_UI_Symbol'] whitespace-nowrap";


const inputBase =
    "h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white px-3 text-[13px] leading-[20px] text-[#717182] placeholder:text-[#99A1AF] outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20";

const row2 =
    "grid w-full grid-cols-1 gap-y-3 sm:grid-cols-2 sm:gap-y-3 sm:gap-x-[15px]";

const buttonPrimary =
    "self-stretch flex h-[41px] items-center justify-center gap-[1px] rounded-[6.75px] bg-[#3D5FD1] px-[194px] py-[10px] text-white font-['Segoe_UI_Symbol'] text-[14px] leading-[21px] font-normal transition-colors hover:bg-[#2F4FB6] active:bg-[#2948A8]";
const backButtonCls =
  "mt-2 inline-flex w-full items-center justify-center gap-[1px] text-center whitespace-nowrap font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal text-[#3D5FD1] hover:underline underline-offset-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3D5FD1]/20";


/* ─────────────────────────────
   State
   ───────────────────────────── */
type YesNo = "yes" | "no" | "";

type State = {
    interruption: YesNo;
    features: Record<string, boolean>;
    hydrantFt: string;
    stationMiles: string;
};

type Action =
    | { type: "SET_RADIO"; value: YesNo }
    | { type: "TOGGLE_FEATURE"; key: string }
    | { type: "SET_INPUT"; name: "hydrantFt" | "stationMiles"; value: string };

const reducer = (s: State, a: Action): State => {
    switch (a.type) {
        case "SET_RADIO":
            return { ...s, interruption: a.value };
        case "TOGGLE_FEATURE":
            return { ...s, features: { ...s.features, [a.key]: !s.features[a.key] } };
        case "SET_INPUT":
            return { ...s, [a.name]: a.value };
        default:
            return s;
    }
};

const initialFeatures = [
    "Burglar/Fire Alarm",
    "Sprinkler System",
    "Security Cameras",
    "Security Guards",
    "Fire Extinguishers",
    "Smoke Detectors",
    "Perimeter Fencing",
    "Motion Detectors",
    "Access Control System",
] as const;

/* ─────────────────────────────
   UI Primitives (memoized)
   ───────────────────────────── */
type RadioProps = { label: string; checked: boolean; onChange: () => void };

const Radio = memo(({ label, checked, onChange }: RadioProps) => {
    const base =
        "flex w-[255.5px] h-[33px] items-start justify-between rounded-[6.75px] border bg-[#F9FAFB] " +
        "px-[11px] pt-[6px] pb-[8px] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px]";
    const active = "border-[#8EC5FF] text-[#3D5FD1] bg-white";
    const idle = "border-[#E5E7EB] text-[#717182]";

    return (
        <button
            type="button"
            onClick={onChange}
            aria-pressed={checked}
            className={[base, checked ? active : idle].join(" ")}
        >
            <span>{label}</span>

            {/* radio indicator */}
            <span
                className={[
                    "inline-flex h-[18px] w-[18px] items-center justify-center rounded-full border",
                    checked ? "border-[#3D5FD1]" : "border-[#D1D5DB]",
                ].join(" ")}
                aria-hidden
            >
                <span
                    className={[
                        "h-[10px] w-[10px] rounded-full",
                        checked ? "bg-[#3D5FD1]" : "bg-transparent",
                    ].join(" ")}
                />
            </span>
        </button>
    );
});
Radio.displayName = "Radio";



type ChipProps = {
    label: string;
    checked: boolean;
    onToggle: () => void;
};
const Chip = memo(({ label, checked, onToggle }: ChipProps) => (
    <button
        type="button"
        onClick={onToggle}
        className={
            "flex h-[33px] w-full items-center gap-2 rounded-[6.75px] border px-3 " +
            (checked
                ? "border-[#3D5FD1] bg-white "
                : "border-[#E5E7EB] bg-white hover:bg-[#F7F9FC]")
        }
    >
        <span
            className={
                "grid h-[14px] w-[14px] place-items-center rounded-[3px] border " +
                (checked ? "border-[#3D5FD1] bg-[#3D5FD1]" : "border-[#C7CDD8] bg-white")
            }
            aria-hidden
        >
            <svg
                width="10"
                height="10"
                viewBox="0 0 12 10"
                className={checked ? "block" : "hidden"}
            >
                <path
                    d="M1.5 5.2 4.5 8l6-6"
                    stroke="white"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        </span>
        <span
      className={
        "text-[12.3px] leading-[17.5px] " +
        (checked
          ? "text-[#3D5FD1]"
          : "text-[#364153] group-active:text-[#3D5FD1] group-focus-visible:text-[#3D5FD1]")
      }
    >
      {label}
    </span>
    </button>
));
Chip.displayName = "Chip";

/* ─────────────────────────────
   Component
   ───────────────────────────── */
export type RiskAssessmentProps = {
    className?: string;
    onBack?: () => void;
    onContinue?: (data: State) => void;
};

const RiskAssessment: React.FC<RiskAssessmentProps> = ({
    className,
    onBack,
    onContinue,
}) => {
    const [state, dispatch] = useReducer(reducer, {
        interruption: "",
        features: useMemo(
            () =>
                Object.fromEntries(initialFeatures.map((k) => [k, false])) as Record<
                    string,
                    boolean
                >,
            []
        ),
        hydrantFt: "",
        stationMiles: "",
    });

    const features = useMemo(() => initialFeatures, []);

    const setRadio = useCallback(
        (v: YesNo) => () => dispatch({ type: "SET_RADIO", value: v }),
        []
    );
    const toggle = useCallback(
        (k: string) => () => dispatch({ type: "TOGGLE_FEATURE", key: k }),
        []
    );
    const setInput = useCallback(
        (name: "hydrantFt" | "stationMiles") =>
            (e: React.ChangeEvent<HTMLInputElement>) =>
                dispatch({ type: "SET_INPUT", name, value: e.target.value }),
        []
    );

    const submit = useCallback(() => {
        onContinue?.(state);
    }, [onContinue, state]);

    return (
        <div className={[pageWrap, className].filter(Boolean).join(" ")}>
            <h1 className={titleCls}>Risk Assessment</h1>
            <p className={subtitleCls}>Security features and risk factors</p>

            <section className={cardCls}>
                {/* Business Interruption */}
                <div className="w-full">
                    <label className={sectionLabel}>
                        Business Interruption Coverage Needed?
                        <span className={optNote}> (Optional)</span>
                    </label>
                    <div className="flex flex-wrap items-center gap-4">
                        <Radio
                            label="Yes"
                            checked={state.interruption === "yes"}
                            onChange={setRadio("yes")}
                        />
                        <Radio
                            label="No"
                            checked={state.interruption === "no"}
                            onChange={setRadio("no")}
                        />
                    </div>
                </div>

                {/* Security Features */}
                <div className="w-full">
                    <label className={sectionLabel}>Security Features</label>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        {features.map((f) => (
                            <Chip
                                key={f}
                                label={f}
                                checked={state.features[f]}
                                onToggle={toggle(f)}
                            />
                        ))}
                    </div>
                </div>

                {/* Distances */}
                <div className={row2}>
                    <div>
                        <label className={sectionLabel}>
                            Distance to Nearest Fire Hydrant <span className="text-[#99A1AF]">(ft)</span>
                        </label>
                        <input
                            inputMode="numeric"
                            placeholder="Enter distance in feet"
                            className={inputBase}
                            value={state.hydrantFt}
                            onChange={setInput("hydrantFt")}
                        />
                    </div>
                    <div>
                        <label className={sectionLabel}>
                            Distance to Fire Station <span className="text-[#99A1AF]">(miles)</span>
                        </label>
                        <input
                            inputMode="decimal"
                            placeholder="Enter distance in miles"
                            className={inputBase}
                            value={state.stationMiles}
                            onChange={setInput("stationMiles")}
                        />
                    </div>
                </div>

                {/* Actions */}
                <button type="button" onClick={submit} className={buttonPrimary}>
                    <span className="font-normal">Save &amp; Continue</span>
                    <ArrowRight size={16} className="ml-2 shrink-0" />
                </button>

                <button type="button" onClick={onBack} className={backButtonCls}>
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 18"
                        className="h-[18px] w-[19px] fill-[#3D5FD1]"
                        aria-hidden="true"
                    >
                        <path d="M8.97747 8.99955L12.6191 5.54955L12.0586 5.01855L7.85647 8.99955L12.0586 12.9806L12.6191 12.4496L8.97747 8.99955Z" />
                    </svg>
                    Back
                </button>
            </section>
        </div>
    );
};

export default memo(RiskAssessment);
