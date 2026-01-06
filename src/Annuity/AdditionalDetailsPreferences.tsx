import { ArrowRight } from "lucide-react";
import React, { memo, useCallback, useMemo, useReducer } from "react";

/* --------------------------- small utilities --------------------------- */
const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

/* ------------------------------ tokens -------------------------------- */
const pageTitle =
    "mb-5 text-center font-['Segoe_UI_Symbol'] text-[31.5px] leading-[35px] font-[400] text-[#101828]";

const cardCls =
    "mx-auto w-full max-w-[588px] rounded-[18px] bg-white border border-[#EEF1F6] " +
    "shadow-[0_28px_50px_-12px_rgba(16,24,40,0.18)] p-4 sm:p-5 md:p-6";

const sectionTitleCls =
    "mb-2 text-[#364153] font-['Segoe_UI_Symbol'] text-[14px] leading-[21px] font-normal";

const noteInputCls =
    "w-full resize-none rounded-[10px] border border-[#E6E8F0] bg-white px-3 py-2 " +
    "font-['Segoe_UI_Symbol'] text-[13px] leading-[18px] text-[#101828] placeholder:text-[#B4BDCA] " +
    "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

/* --------------------------- state & reducer --------------------------- */
type Method = "phone" | "email" | "both";
type Time = "morning" | "afternoon" | "evening" | "anytime";

type State = { method: Method; time: Time; notes: string };
type Action =
    | { type: "SET_METHOD"; value: Method }
    | { type: "SET_TIME"; value: Time }
    | { type: "SET_NOTES"; value: string };

const initial: State = { method: "phone", time: "morning", notes: "" };

function reducer(s: State, a: Action): State {
    switch (a.type) {
        case "SET_METHOD":
            return a.value === s.method ? s : { ...s, method: a.value };
        case "SET_TIME":
            return a.value === s.time ? s : { ...s, time: a.value };
        case "SET_NOTES":
            return a.value === s.notes ? s : { ...s, notes: a.value };
        default:
            return s;
    }
}

/* --------------------------- primitive controls ------------------------ */
type ChipProps = { label: string; name: string; checked: boolean; onClick: () => void };

const ChipRadio = memo(function ChipRadio({ label, checked, onClick }: Omit<ChipProps, 'name'>) {
    return (
        <button
            type="button"
            role="radio"
            aria-checked={checked}
            onClick={onClick}
            className={cx(
                "flex h-[36px] w-full items-center justify-between rounded-[10px] border px-3 cursor-pointer",
                checked
                    ? "border-[#3D5FD1] bg-white text-[#3D5FD1] ring-1 ring-[#3D5FD1]"
                    : "border-[#E6E8F0] bg-[#F9FAFB] text-[#364153] hover:border-[#BFD0FF]",
                "font-['Segoe_UI_Symbol'] text-[13px] leading-[18px] transition-colors outline-none focus-within:ring-2 focus-within:ring-blue-100"
            )}
        >
            <span className="truncate">{label}</span>
            <span
                aria-hidden
                className={cx(
                    "grid h-[16px] w-[16px] place-items-center rounded-full border",
                    checked ? "border-[#3D5FD1]" : "border-[#CBD2E0]"
                )}
            >
                <span className={cx("h-[9px] w-[9px] rounded-full", checked ? "bg-[#3D5FD1]" : "bg-transparent")} />
            </span>
        </button>
    );
});

/* SegmentedGroup with configurable column count */
type GroupOption<T extends string> = { id: T; label: string };
type GroupProps<T extends string> = {
    label: string;
    value: T;
    options: ReadonlyArray<GroupOption<T>>;
    onChange: (v: T) => void;
    smCols: 2 | 3 | 4; // responsive columns at sm+ (your ask: 3 for first, 4 for second)
};

const SegmentedGroup = memo(function SegmentedGroup<T extends string>({
    label,
    value,
    options,
    onChange,
    smCols,
}: GroupProps<T>) {
    const gridCols = smCols === 4 ? "sm:grid-cols-4" : smCols === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2";
    const onClick = useCallback((id: T) => () => onChange(id), [onChange]);
    return (
        <fieldset className="mb-4">
            <legend className={sectionTitleCls}>{label}</legend>
            <div className={cx("grid grid-cols-1 gap-3", gridCols)}>
                {options.map((opt) => (
                    <ChipRadio key={opt.id} label={opt.label} checked={value === opt.id} onClick={onClick(opt.id)} />
                ))}
            </div>
        </fieldset>
    );
}) as <T extends string>(p: GroupProps<T>) => React.ReactElement;

/* ------------------------------- main --------------------------------- */
type Props = { onBack?: () => void; onContinue?: (data: State) => void };

const AdditionalDetailsPreferences = memo(function AdditionalDetailsPreferences({ onBack, onContinue }: Props) {
    const [state, dispatch] = useReducer(reducer, initial);

    const methodOptions = useMemo<ReadonlyArray<GroupOption<Method>>>(
        () => [
            { id: "phone", label: "Phone" },
            { id: "email", label: "Email" },
            { id: "both", label: "Both" },
        ],
        []
    );

    const timeOptions = useMemo<ReadonlyArray<GroupOption<Time>>>(
        () => [
            { id: "morning", label: "Morning" },
            { id: "afternoon", label: "Afternoon" },
            { id: "evening", label: "Evening" },
            { id: "anytime", label: "Anytime" },
        ],
        []
    );

    const setMethod = useCallback((m: Method) => dispatch({ type: "SET_METHOD", value: m }), []);
    const setTime = useCallback((t: Time) => dispatch({ type: "SET_TIME", value: t }), []);
    const setNotes = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
        dispatch({ type: "SET_NOTES", value: e.target.value });
    }, []);
    const go = useCallback(() => onContinue?.(state), [onContinue, state]);

    return (
        <section className="px-4 sm:px-6">
            <h1 className={pageTitle}>Additional Details &amp; Preferences</h1>

            <div className={cardCls}>
                {/* 3 columns at sm+ */}
                <SegmentedGroup<Method>
                    label="Preferred Contact Method"
                    value={state.method}
                    options={methodOptions}
                    onChange={setMethod}
                    smCols={3}
                />

                {/* 4 columns at sm+ */}
                <SegmentedGroup<Time>
                    label="Preferred Contact Time"
                    value={state.time}
                    options={timeOptions}
                    onChange={setTime}
                    smCols={4}
                />

                <div className="mt-1">
                    <label htmlFor="additional-notes" className={sectionTitleCls}>
                        Additional Notes <span className="text-[#99A1AF]">(Optional)</span>
                    </label>
                    <textarea
                        id="additional-notes"
                        rows={3}
                        className={noteInputCls}
                        placeholder="Any notes"
                        value={state.notes}
                        onChange={setNotes}
                    />
                </div>

                <button
                    type="button"
                    onClick={go}
                    className={cx(
                        "mt-5 inline-flex h-[46px] w-full items-center justify-center gap-2",
                        "rounded-[10px] bg-[#3D5FD1] text-white",
                        "font-['Segoe_UI_Symbol'] text-[15px] leading-[20px]",
                        "transition-colors hover:bg-[#2D4CD0] disabled:opacity-50"
                    )}
                >
                    Continue <ArrowRight className="h-4 w-4" />
                </button>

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

export default AdditionalDetailsPreferences;
