import  { memo, useCallback, useMemo, useReducer } from "react";
import { ArrowRight } from "lucide-react";

/* ───────────────── helpers + tokens ──────────────── */
const cx = (...c: Array<string | false | null | undefined>) =>
    c.filter(Boolean).join(" ");

const pageTitle =
    "mb-5 text-center font-['Segoe_UI_Symbol'] text-[31.5px] leading-[35px] font-[400] text-[#101828]";

const cardCls =
    "mx-auto w-full max-w-[588px] rounded-[18px] bg-white shadow-[0_28px_50px_-12px_rgba(16,24,40,0.18)] border border-[#EEF1F6] p-5 sm:p-6 md:p-7";

const labelCls =
    "text-[#364153] font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] font-[400] self-stretch mb-2";

/* ───────────────── state ──────────────── */
type Frequency = "monthly" | "quarterly" | "yearly";
type Payout = "life_only" | "life_period" | "joint_survivor" | "lump_sum"; 

type State = { freq: Frequency; payout: Payout | ""; payoutAmount: string };
type Action =
    | { type: "SET_FREQ"; value: Frequency }
    | { type: "SET_PAYOUT"; value: Payout }
    | { type: "SET_AMOUNT"; value: string };

const initial: State = { freq: "monthly", payout: "", payoutAmount: "" };

function reducer(s: State, a: Action): State {
    switch (a.type) {
        case "SET_FREQ":
            return { ...s, freq: a.value };
        case "SET_PAYOUT":
            return { ...s, payout: a.value };
        case "SET_AMOUNT":
            return { ...s, payoutAmount: a.value };
        default:
            return s;
    }
}

/* ───────────────── ChipRadio ──────────────── */
const ChipRadio = memo(function ChipRadio({
    label,
    checked,
    onClick,
}: {
    label: string;
    checked: boolean;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={cx(
                "flex h-[33px] w-full items-center justify-between",
                "rounded-[6.75px] border px-3 py-2",
                "font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px]",
                "transition-colors",
                checked
                    ? "border-[#3D5FD1] bg-white text-[#3D5FD1] ring-1 ring-[#3D5FD1]"
                    : "border-[#F3F3F5] bg-[#F9FAFB] text-[#717182]"
            )}
        >
            <span>{label}</span>
            <span
                className={cx(
                    "grid h-[16px] w-[16px] place-items-center rounded-full border",
                    checked ? "border-[#3D5FD1]" : "border-[#CBD2E0]"
                )}
            >
                <span
                    className={cx(
                        "h-[9px] w-[9px] rounded-full",
                        checked ? "bg-[#3D5FD1]" : "bg-transparent"
                    )}
                />
            </span>
        </button>
    );
});

/* ───────────────── RadioRow ──────────────── */
const RadioRow = memo(function RadioRow({
    title,
    note,
    checked,
    onSelect,
}: {
    title: string;
    note: string;
    checked: boolean;
    onSelect: () => void;
}) {
    return (
        <label
            className={cx(
                "flex w-full max-w-[532px] items-center gap-[10px] px-[18px] py-[8px]",
                "rounded-[10px] border border-[#E5E7EB] bg-white cursor-pointer transition-shadow",
                checked && "ring-2 ring-[#3D5FD1] ring-offset-0 border-white"
            )}
        >
            <input
                type="radio"
                className="sr-only"
                checked={checked}
                onChange={onSelect}
                aria-checked={checked}
            />

            <button
                type="button"
                aria-hidden
                onClick={onSelect}
                className={cx(
                    "grid h-5 w-5 shrink-0 place-items-center rounded-full border",
                    checked ? "border-[#3D5FD1]" : "border-[#CBD2E0]"
                )}
            >
                <span
                    className={cx(
                        "h-2.5 w-2.5 rounded-full",
                        checked ? "bg-[#3D5FD1]" : "bg-transparent"
                    )}
                />
            </button>

            {/* text stack */}
            <div className="min-w-0">
                <div
                    className={cx(
                        "font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] transition-colors duration-200",
                        checked ? "text-[#3D5FD1]" : "text-[#0A0A0A]"
                    )}
                >
                    {title}
                </div>
                <div className="mt-[2px] font-['Segoe_UI_Symbol'] text-[11.723px] leading-[17.5px] text-[#717182]">
                    {note}
                </div>
            </div>
        </label>
    );
});

/* ───────────────── main component ──────────────── */
type PayoutData = {
    payoutAmount: string;
    payoutOption: string;
    payoutNote: string;
};

type Props = {
    onBack?: () => void;
    onContinue?: (data: PayoutData) => void;
};

const AnnuityPayoutPreferences = memo(function AnnuityPayoutPreferences({
    onBack,
    onContinue,
}: Props) {
    const [state, dispatch] = useReducer(reducer, initial);

    const setFreq = useCallback(
        (f: Frequency) => dispatch({ type: "SET_FREQ", value: f }),
        []
    );
    const setPayout = useCallback(
        (p: Payout) => dispatch({ type: "SET_PAYOUT", value: p }),
        []
    );

    const payoutOptions = useMemo(
        () => [
            {
                id: "life_only" as Payout,
                title: "Life Only",
                note: "Provides income for your lifetime.",
            },
            {
                id: "life_period" as Payout,
                title: "Life with Period Certain",
                note: "Pays for life or a set period (e.g., 10 years).",
            },
            {
                id: "joint_survivor" as Payout,
                title: "Joint and Survivor",
                note: "Provides income as long as either you or your spouse lives.",
            },
            {
                id: "lump_sum" as Payout,
                title: "Lump Sum",
                note: "Receive a one-time, larger payment.",
            },
        ],
        []
    );

    const go = useCallback(() => {
        if (!state.payout) return;
        const selectedOption = payoutOptions.find(opt => opt.id === state.payout);
        onContinue?.({
            payoutAmount: state.payoutAmount || "$150,000 - $200,000",
            payoutOption: selectedOption?.title || "",
            payoutNote: selectedOption?.note || ""
        });
    }, [onContinue, state, payoutOptions]);

    return (
        <section className="px-4 sm:px-6">
            <h1 className={pageTitle}>Annuity Payout Preferences</h1>

            <div className={cardCls}>
                {/* Frequency chips */}
                <div>
                    <div className={labelCls}>Payment Frequency</div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <ChipRadio
                            label="Monthly"
                            checked={state.freq === "monthly"}
                            onClick={() => setFreq("monthly")}
                        />
                        <ChipRadio
                            label="Quarterly"
                            checked={state.freq === "quarterly"}
                            onClick={() => setFreq("quarterly")}
                        />
                        <ChipRadio
                            label="Yearly"
                            checked={state.freq === "yearly"}
                            onClick={() => setFreq("yearly")}
                        />
                    </div>
                </div>

                {/* Payout rows */}
                <div className="mt-5">
                    <div className={labelCls}>Payout Option</div>
                    <div className="space-y-3">
                        {payoutOptions.map((opt) => (
                            <RadioRow
                                key={opt.id}
                                title={opt.title}
                                note={opt.note}
                                checked={state.payout === opt.id}
                                onSelect={() => setPayout(opt.id)}
                            />
                        ))}
                    </div>
                </div>

                {/* Continue */}
                <button
                    type="button"
                    onClick={go}
                    disabled={!state.payout}
                    className={cx(
                        "mt-5 inline-flex h-[46px] w-full items-center justify-center gap-2",
                        "rounded-[10px] bg-[#3D5FD1] text-white",
                        "font-['Segoe_UI_Symbol'] text-[15px] leading-[20px]",
                        "transition-colors hover:bg-[#2D4CD0] disabled:opacity-50"
                    )}
                >
                    Continue <ArrowRight className="h-4 w-4" />
                </button>

                {/* Back */}
                {onBack && (
                    <button
                        type="button"
                        onClick={onBack}
                        className="
    mx-auto w-full mt-3 inline-flex items-center justify-center 
    text-center underline decoration-solid
    font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-[400]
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
            </div>
        </section>
    );
});

export default AnnuityPayoutPreferences;
