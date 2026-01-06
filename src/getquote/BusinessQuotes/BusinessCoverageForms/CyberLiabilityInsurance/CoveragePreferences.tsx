import { memo, useCallback, useMemo, useReducer } from "react";
import { ArrowRight, Info } from "lucide-react";

/* ─────────────────────────────────────────────────────────
   Utilities
   ───────────────────────────────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

/* ─────────────────────────────────────────────────────────
   Tokens (consistent with previous screens)
   ───────────────────────────────────────────────────────── */
const titleCls =
    "self-stretch text-center font-['Segoe_UI_Symbol'] text-[31.5px] leading-[35px] font-normal text-[#101828]";
const subTitleCls =
    "mt-1 text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal text-[#009689]";
const labelCls =
    "mb-2 block self-stretch font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] font-normal text-[#364153]";

const inputCls =
    "h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white px-3 " +
    "font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] " +
    "placeholder:text-[#717182] outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";
const textAreaCls =
    "min-h-[72px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white px-3 py-2 " +
    "font-['Segoe_UI_Symbol'] text-[14px] leading-[21px] text-[#101828] " +
    "placeholder:text-[#717182] outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";
const cardCls =
    "mx-auto w-full max-w-[588px] self-stretch flex flex-col items-start gap-[13px] rounded-[12.75px] bg-white p-[28px] pt-[27px] " +
    "shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),_0_8px_10px_-6px_rgba(0,0,0,0.10)]";

/* ─────────────────────────────────────────────────────────
   State
   ───────────────────────────────────────────────────────── */
type YesNo = "yes" | "no";

type FormState = {
    priorCoverage: YesNo;
    previousInsurer: string;
    expirationDate: string;
    priorIncidents: YesNo;
    incidentDesc: string;
    startDate: string;
    coverageLimit: string;
    deductible: string;
    complianceReqs: string;
    vendors: string;
    continuityPlan: YesNo;
    specialNotes: string;
};

type Action =
    | { type: "set"; name: keyof FormState; value: FormState[keyof FormState] }
    | { type: "reset" };

const initialState: FormState = {
    priorCoverage: "yes",
    previousInsurer: "",
    expirationDate: "",
    priorIncidents: "yes",
    incidentDesc: "",
    startDate: "",
    coverageLimit: "$2,000,000",
    deductible: "$1,500",
    complianceReqs: "",
    vendors: "",
    continuityPlan: "yes",
    specialNotes: "",
};

function reducer(state: FormState, action: Action): FormState {
    switch (action.type) {
        case "set":
            return { ...state, [action.name]: action.value as unknown };
        case "reset":
            return initialState;
        default:
            return state;
    }
}

/* ─────────────────────────────────────────────────────────
   Primitives (memoized)
   ───────────────────────────────────────────────────────── */
const SegmentedYesNo = memo(function SegmentedYesNo({
    id,
    value,
    onChange,
    name,
    labelId,
}: {
    id?: string;
    value: YesNo;
    onChange: (v: YesNo) => void;
    name: string;
    labelId?: string;
}) {
    const base =
        "inline-flex h-[33px] w-full items-center justify-between rounded-[6.75px] border px-3 cursor-pointer " +
        "font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] transition-colors " +
        "focus-within:ring-2 focus-within:ring-[#3D5FD1]/20";
    const active = "border-[#8EC5FF] bg-white text-[#3D5FD1]";
    const idle = "border-[#E5E7EB] bg-[#F9FAFB] text-[#717182]";

    return (
        <div id={id} className="flex gap-[13px] w-full" role="group" aria-labelledby={labelId}>
            {(["yes", "no"] as const).map((v) => {
                const isActive = value === v;
                return (
                    <label
                        key={v}
                        className={cx(base, isActive ? active : idle)}
                    >
                        <input
                            type="radio"
                            name={name}
                            className="sr-only"
                            checked={isActive}
                            onChange={() => onChange(v)}
                        />
                        <span className="capitalize">{v}</span>
                        <span
                            className={cx(
                                "inline-flex h-[18px] w-[18px] items-center justify-center rounded-full border",
                                isActive ? "border-[#3D5FD1]" : "border-[#D1D5DB]"
                            )}
                        >
                            <span className={cx("h-[10px] w-[10px] rounded-full", isActive ? "bg-[#3D5FD1]" : "bg-transparent")} />
                        </span>
                    </label>
                );
            })}
        </div>
    );
});

const SelectField = memo(function SelectField({
    id,
    label,
    value,
    onChange,
    options,
}: {
    id?: string;
    label: string;
    value: string;
    onChange: (v: string) => void;
    options: string[];
}) {
    return (
        <div className="w-full">
            <label htmlFor={id} className={labelCls}>{label}</label>
            <div className="relative">
                <select
                    id={id}
                    className="h-[33px] w-full appearance-none rounded-[6.75px] border border-[#E5E7EB] bg-white px-[11.5px] pr-[36px] text-left font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#101828] outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100 cursor-pointer"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                >
                    {options.map((opt) => (
                        <option key={opt} value={opt}>
                            {opt}
                        </option>
                    ))}
                </select>
                <svg
                    className="pointer-events-none absolute right-[11.5px] top-1/2 h-[14px] w-[14px] -translate-y-1/2 text-[#717182] opacity-50"
                    viewBox="0 0 15 15"
                    fill="none"
                >
                    <path
                        d="M4 5.75L7.5 9.25L11 5.75"
                        stroke="currentColor"
                        strokeWidth="1.16667"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            </div>
        </div>
    );
});

/* ─────────────────────────────────────────────────────────
   Main Component
   ───────────────────────────────────────────────────────── */
export default function CoveragePreferences({
    onBack,
    onContinue,
    initial,
}: {
    onBack?: () => void;
    onContinue?: (data: FormState) => void;
    initial?: Partial<FormState>;
}) {
    const seeded = useMemo<FormState>(() => ({ ...initialState, ...initial }), [initial]);
    const [state, dispatch] = useReducer(reducer, seeded);

    const setField = useCallback((name: keyof FormState, value: FormState[keyof FormState]) => {
        dispatch({ type: "set", name, value });
    }, []);

    const limitOptions = useMemo(
        () => ["$500,000", "$1,000,000", "$2,000,000", "$3,000,000", "$5,000,000"],
        []
    );
    const deductibleOptions = useMemo(
        () => ["$500", "$1,000", "$1,500", "$2,500", "$5,000"],
        []
    );

    return (
        <div className="min-h-[860px] bg-[#F9FAFB]">
            {/* Title */}
            <div className="mx-auto max-w-[1080px] px-4 ">
                <h1 className={titleCls}>Coverage Preferences</h1>
                <p className={subTitleCls}>Coverage history &amp; Desired coverage</p>
            </div>

            {/* Card */}
            <main className="mx-auto w-full max-w-[1080px] px-4 pb-12 pt-3">
                <div className={cardCls}>
                    {/* Prior coverage (Yes/No) */}
                    <div className="w-full">
                        <div className="flex items-baseline gap-2">
                            <label id="label-priorCoverage" className={cx(labelCls)}>Prior Cyber Insurance Coverage?</label>
                            <span className="font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#99A1AF]">(Optional)</span>
                        </div>
                        <SegmentedYesNo
                            id="priorCoverage"
                            name="Prior Cyber Insurance Coverage"
                            value={state.priorCoverage}
                            onChange={(v) => setField("priorCoverage", v)}
                            labelId="label-priorCoverage"
                        />
                    </div>

                    {/* Previous insurer + expiration date */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 w-full">
                        <div>
                            <label htmlFor="previousInsurer" className={cx(labelCls, "cursor-pointer")}>Previous Insurer</label>
                            <input
                                id="previousInsurer"
                                className={inputCls}
                                placeholder="Enter insurer name"
                                value={state.previousInsurer}
                                onChange={(e) => setField("previousInsurer", e.target.value)}
                            />
                        </div>
                        <div>
                            <label htmlFor="expirationDate" className={cx(labelCls, "cursor-pointer")}>Current Policy Expiration Date</label>
                            <input
                                id="expirationDate"
                                className={inputCls}
                                placeholder="DD/MM/YYYY"
                                value={state.expirationDate}
                                onChange={(e) => setField("expirationDate", e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Prior incidents (Yes/No) */}
                    <div className="w-full">
                        <label id="label-priorIncidents" className={cx(labelCls)}>Any Prior Cyber Incidents or Breaches?</label>
                        <SegmentedYesNo
                            id="priorIncidents"
                            name="Prior Incidents"
                            value={state.priorIncidents}
                            onChange={(v) => setField("priorIncidents", v)}
                            labelId="label-priorIncidents"
                        />
                    </div>

                    {/* Incident description */}
                    <div className="w-full">
                        <label htmlFor="incidentDesc" className={cx(labelCls, "cursor-pointer")}>Description of Past Incidents</label>
                        <textarea
                            id="incidentDesc"
                            className={textAreaCls}
                            placeholder="Describe the cyber incidents (date, type of attack, impact, resolution, etc.)"
                            value={state.incidentDesc}
                            onChange={(e) => setField("incidentDesc", e.target.value)}
                        />
                    </div>

                    {/* Start date */}
                    <div className="w-full">
                        <label htmlFor="startDate" className={cx(labelCls, "cursor-pointer")}>Desired Coverage Start Date</label>
                        <input
                            id="startDate"
                            className={inputCls}
                            placeholder="DD/MM/YYYY"
                            value={state.startDate}
                            onChange={(e) => setField("startDate", e.target.value)}
                        />
                    </div>

                    {/* Limit + Deductible */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 w-full">
                        <SelectField
                            id="coverageLimit"
                            label="Desired Coverage Limit"
                            value={state.coverageLimit}
                            onChange={(v) => setField("coverageLimit", v)}
                            options={limitOptions}
                        />
                        <SelectField
                            id="deductible"
                            label="Desired Deductible"
                            value={state.deductible}
                            onChange={(v) => setField("deductible", v)}
                            options={deductibleOptions}
                        />
                    </div>

                    {/* Compliance requirements (Optional) with tooltip icon */}
                    <div className="w-full">
                        <div className="flex items-baseline gap-[6px]">
                            <label htmlFor="complianceReqs" className={cx(labelCls, "cursor-pointer")}>Regulatory or Compliance Requirements</label>
                            <span className="font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#99A1AF]">(Optional)</span>
                            <span
                                className="relative inline-flex items-center group outline-none"
                                tabIndex={0}
                                aria-label="List any regulatory or compliance requirements"
                            >
                                <Info className="h-3 w-3 text-gray-400" aria-hidden />
                                <span
                                    role="tooltip"
                                    className="pointer-events-none absolute bottom-full left-0 z-20 mb-2 h-[28px] w-72
                             origin-bottom-left rounded-md bg-gray-900 px-2 py-1 text-[11px] leading-[14px] text-white shadow-lg
                             opacity-0 scale-95 transition group-hover:opacity-100 group-hover:scale-100
                             group-focus-visible:opacity-100 group-focus-visible:scale-100
                             after:absolute after:top-full after:left-2 after:border-[6px] after:border-transparent after:border-t-gray-900"
                                >
                                    List any regulatory or compliance needs
                                </span>
                            </span>
                        </div>
                        <textarea
                            id="complianceReqs"
                            className={textAreaCls}
                            placeholder="List any regulatory or compliance requirements (HIPAA, PCI-DSS, GDPR, SOX, etc.)"
                            value={state.complianceReqs}
                            onChange={(e) => setField("complianceReqs", e.target.value)}
                        />
                    </div>

                    {/* Vendors (Optional) */}
                    <div className="w-full">
                        <div className="flex items-baseline gap-2">
                            <label htmlFor="vendors" className={cx(labelCls, "cursor-pointer")}>Third-Party Vendors with Data Access</label>
                            <span className="font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#99A1AF]">(Optional)</span>
                        </div>
                        <textarea
                            id="vendors"
                            className={textAreaCls}
                            placeholder="List third-party vendors, contractors, or partners with data access"
                            value={state.vendors}
                            onChange={(e) => setField("vendors", e.target.value)}
                        />
                    </div>

                    {/* Continuity plan (Yes/No) */}
                    <div className="w-full">
                        <label id="label-continuityPlan" className={cx(labelCls)}>Business Continuity or Incident Response Plan?</label>
                        <SegmentedYesNo
                            id="continuityPlan"
                            name="Continuity Plan"
                            value={state.continuityPlan}
                            onChange={(v) => setField("continuityPlan", v)}
                            labelId="label-continuityPlan"
                        />
                    </div>

                    {/* Special notes (Optional) */}
                    <div className="w-full">
                        <div className="flex items-baseline gap-2">
                            <label htmlFor="specialNotes" className={cx(labelCls, "cursor-pointer")}>Special Requirements or Notes</label>
                            <span className="font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#99A1AF]">(Optional)</span>
                        </div>
                        <textarea
                            id="specialNotes"
                            className={textAreaCls}
                            placeholder="Describe any special requirements, unique risks, or additional coverage needs"
                            value={state.specialNotes}
                            onChange={(e) => setField("specialNotes", e.target.value)}
                        />
                    </div>

                    {/* Actions */}
                    <div className="w-full">
                        <button
                            type="button"
                            onClick={() => onContinue?.(state)}
                            className="flex h-[41px] w-full items-center justify-center gap-[1px] self-stretch
                                 rounded-[6.75px] bg-[#3D5FD1] px-[194px] py-[10px]
                                 font-['Segoe_UI_Symbol'] text-[14px] leading-[21px] font-normal text-white
                                 transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-[#3D5FD1]/20"
                        >
                            Save &amp; Continue <ArrowRight className="ml-2 h-4 w-4" />
                        </button>

                        <button
                            type="button"
                            onClick={onBack}
                            className="mx-auto mt-2 inline-flex w-full items-center justify-center  text-center
                                 font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal text-[#3D5FD1]
                                 underline-offset-2 hover:underline focus:outline-none"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 20 18"
                                className="h-[18px] w-[20px]"
                                aria-hidden="true"
                            >
                                <path d="M8.97699 9.00053L12.6187 5.55053L12.0582 5.01953L7.85599 9.00053L12.0582 12.9815L12.6187 12.4505L8.97699 9.00053Z" fill="currentColor" />
                            </svg>
                            Back
                        </button>
                    </div>
                </div>
            </main>
        </div>
    );
}