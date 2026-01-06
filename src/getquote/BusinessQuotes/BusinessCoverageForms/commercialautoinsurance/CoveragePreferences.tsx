import { ArrowRight } from "lucide-react";
import React, { memo, useCallback, useMemo, useReducer } from "react";

// -----------------------------------------------------------------------------
// Utilities
const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

// -----------------------------------------------------------------------------
// Shared UI (matching Insurance screens)
const FieldLabel = memo(function FieldLabel({ label, hint, htmlFor, id }: { label: string; hint?: string; htmlFor?: string; id?: string }) {
    return (
        <div className="mb-2 flex items-baseline gap-2 self-stretch">
            <label id={id} htmlFor={htmlFor} className="self-stretch text-[14px] leading-[17.5px] font-normal [font-family:var(--font-family-Font-1,_'Segoe_UI_Symbol')] text-[var(--InsuranceBorder-Oxford-Blue,_var(--color-azure-27,_#364153))]">
                {label}
            </label>
            {hint ? (
                <span className="self-stretch text-[14px] leading-[17.5px] font-normal [font-family:var(--font-family-Font-1,_'Segoe_UI_Symbol')] text-[var(--InsuranceBorder-Gray-Chateau,_var(--color-azure-64,_#99A1AF))]">
                    {hint}
                </span>
            ) : null}
        </div>
    );
});


const TextInput = memo(function TextInput({
    id,
    value,
    onChange,
    placeholder,
    type = "text",
    inputMode,
    // optional: set to 168.5 if you need space for a suffix icon
    rightPad,
}: {
    id?: string;
    value: string;
    onChange: (v: string) => void;
    placeholder?: string;
    type?: string;
    inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
    rightPad?: number;
}) {
    return (
        <input
            id={id}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            type={type}
            inputMode={inputMode as never}
            style={rightPad ? { paddingRight: rightPad } : undefined}
            className={[
                "block w-full min-w-0 h-[33px]",
                "pt-[7px] pb-[8px] pl-[10px]", // right padding handled by style when needed
                "rounded-[6.75px] border border-[var(--color-grey-91,_#E5E7EB)]",
                "bg-[var(--color-white-solid,_#FFF)]",
                "text-[var(--InsuranceBorder-Storm-Gray,_var(--color-grey-48,_#717182))]",
                "[font-family:var(--font-family-Font-1,_'Segoe_UI_Symbol')]",
                "text-[12.3px] leading-[17.5px] font-normal",
                "whitespace-nowrap", // inputs are single-line anyway; harmless
            ].join(" ")}
        />
    );
});


const TextArea = memo(function TextArea({
    id,
    value,
    onChange,
    placeholder,
}: { id?: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
    return (
        <textarea
            id={id}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            rows={1}
            wrap="off"
            className={[
                "flex h-[55px] w-full items-center self-stretch",
                "pt-[6px] pr-[131px] pb-[31px] pl-[10px]",
                "rounded-[6.75px] border border-[var(--color-grey-91,_#E5E7EB)]",
                "bg-[var(--color-white-solid,_#FFF)]",
                "text-[var(--InsuranceBorder-Storm-Gray,_var(--color-grey-48,_#717182))]",
                "[font-family:var(--font-family-Font-1,_'Segoe_UI_Symbol')]",
                "text-[12.3px] leading-[17.5px] font-normal",
                // one-line, no scrollbar
                "whitespace-nowrap overflow-hidden resize-none",
            ].join(" ")}
        />
    );
});


const Select = memo(function Select({
    id,
    value,
    onChange,
    options,
    placeholder,
}: { id?: string; value: string; onChange: (v: string) => void; options: string[]; placeholder?: string }) {
    return (
        <div className="relative w-full">
            <select
                id={id}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className={[
                    // converted exact styles
                    "flex h-[33px] w-full items-center justify-between self-stretch",
                    "px-[11.5px] py-[8px] appearance-none",
                    "rounded-[6.75px] border border-[var(--color-grey-91,_#E5E7EB)]",
                    "bg-[var(--color-white-solid,_#FFF)]",
                    "text-[var(--InsuranceBorder-Storm-Gray,_var(--color-grey-48,_#717182))] text-left",
                    "[font-family:var(--font-family-Font-1,_'Segoe_UI_Symbol')]",
                    "text-[12.3px] leading-[17.5px] font-normal",
                ].join(" ")}
            >
                {placeholder && (
                    <option value="" disabled>
                        {placeholder}
                    </option>
                )}
                {options.map((opt) => (
                    <option key={opt} value={opt}>
                        {opt}
                    </option>
                ))}
            </select>

            {/* caret */}
            <div className="pointer-events-none absolute right-[11.5px] top-1/2 -translate-y-1/2">
                <svg width="14" height="14" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M6 8l4 4 4-4" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </div>
        </div>
    );
});


// Segmented Yes/No with the exact SegRadio styling used earlier
const SegmentedYesNo = memo(function SegmentedYesNo({ value, onChange, name, labelId }: { value: "yes" | "no" | null; onChange: (v: "yes" | "no") => void; name: string; labelId?: string }) {
    const base =
        "flex h-[33px] w-full items-start justify-between rounded-[6.75px] border bg-[#F9FAFB] px-[11px] pt-[6px] pb-[8px] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] transition focus-within:ring-2 focus-within:ring-[#3D5FD1]/20 cursor-pointer";
    const active = "border-[#8EC5FF] text-[#3D5FD1] bg-white";
    const idle = "border-[#E5E7EB] text-[#717182]";

    return (
        <div className="grid grid-cols-2 gap-[13px]" role="group" aria-labelledby={labelId}>
            {["yes", "no"].map((v) => (
                <label
                    key={v}
                    className={cx(base, value === v ? active : idle)}
                >
                    <input
                        type="radio"
                        name={name}
                        className="sr-only"
                        checked={value === v}
                        onChange={() => onChange(v as "yes" | "no")}
                    />
                    <span className="select-none capitalize">{v}</span>
                    <span className={cx("inline-flex h-[18px] w-[18px] items-center justify-center rounded-full border", value === v ? "border-[#3D5FD1]" : "border-[#D1D5DB]")}
                    >
                        <span className={cx("h-[10px] w-[10px] rounded-full", value === v ? "bg-[#3D5FD1]" : "bg-transparent")} />
                    </span>
                </label>
            ))}
        </div>
    );
});

const Checkbox = memo(function Checkbox({
    id,
    label,
    checked,
    onChange,
}: { id?: string; label: string; checked: boolean; onChange: () => void }) {
    return (
        <label
            htmlFor={id}
            className={[
                "flex w-full md:w-[174px] h-[33px] items-center rounded-[6.75px] border bg-white px-3 gap-2 cursor-pointer",
                checked
                    ? "border-[#3D5FD1] text-[#3D5FD1]"
                    : "border-[#E5E7EB] hover:border-[#3D5FD1] [color:var(--InsuranceBorder-River-Bed,#4A5565)]",
                "focus-within:ring-2 focus-within:ring-blue-300",
            ].join(" ")}
        >
            <input
                id={id}
                type="checkbox"
                className="sr-only"
                checked={checked}
                onChange={onChange}
            />
            <span
                className={[
                    "inline-flex items-center justify-center w-[16px] h-[16px] sm:w-[14px] sm:h-[14px] rounded-[2px] border",
                    checked ? "border-[#3D5FD1] bg-[#3D5FD1]" : "border-gray-300 bg-white",
                ].join(" ")}
                aria-hidden="true"
            >
                <svg
                    viewBox="0 0 16 16"
                    className={["w-[18px] h-[18px]", checked ? "opacity-100" : "opacity-0"].join(" ")}
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <path
                        d="M3.5 8.5l2.5 2.5 6-6"
                        stroke="white"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            </span>
            <span className="text-[12.3px] leading-[17.5px] font-['Segoe_UI_Symbol'] not-italic font-[400]">
                {label}
            </span>
        </label>
    );
});


// -----------------------------------------------------------------------------
// State

type YesNo = "yes" | "no";

type CoverageKey =
    | "liability"
    | "medicalPayments"
    | "pip"
    | "motorTruckCargo"
    | "garagemansLiability"
    | "physicalDamage"
    | "uninsuredMotorist"
    | "cargoCoverage"
    | "garageKeepersLiability";

interface FormState {
    coverageTypes: Record<CoverageKey, boolean>;
    coverageLimit: string;
    compDeductible: string;
    collDeductible: string;
    hiredNonOwned: YesNo | null;
    specialEquipment: YesNo | null;
    equipmentDescription: string;
    policyStartDate: string;
    brokerName: string;
    notes: string;
}

const initialState: FormState = {
    coverageTypes: {
        liability: false,
        medicalPayments: false,
        pip: false,
        motorTruckCargo: false,
        garagemansLiability: false,
        physicalDamage: false,
        uninsuredMotorist: false,
        cargoCoverage: false,
        garageKeepersLiability: false,
    },
    coverageLimit: "",
    compDeductible: "",
    collDeductible: "",
    hiredNonOwned: null,
    specialEquipment: null,
    equipmentDescription: "",
    policyStartDate: "",
    brokerName: "",
    notes: "",
};

type Action =
    | { type: "toggle-type"; key: CoverageKey }
    | { type: "set"; key: keyof FormState; value: unknown };

function reducer(state: FormState, action: Action): FormState {
    switch (action.type) {
        case "toggle-type":
            return {
                ...state,
                coverageTypes: { ...state.coverageTypes, [action.key]: !state.coverageTypes[action.key] },
            };
        case "set":
            return { ...state, [action.key]: action.value } as FormState;
        default:
            return state;
    }
}

// -----------------------------------------------------------------------------
// Component
type Props = {
    onBack?: () => void;
    onContinue?: () => void;
};

export default function CoveragePreferences({ onBack, onContinue }: Props) {
    const [state, dispatch] = useReducer(reducer, initialState);

    // Stable handlers to minimize renders
    const setField = useCallback((key: keyof FormState) => (v: unknown) => dispatch({ type: "set", key, value: v }), []);

    const toggleHandlers = useMemo(() => {
        const keys: CoverageKey[] = [
            "liability",
            "medicalPayments",
            "pip",
            "motorTruckCargo",
            "garagemansLiability",
            "physicalDamage",
            "uninsuredMotorist",
            "cargoCoverage",
            "garageKeepersLiability",
        ];
        const map: Record<CoverageKey, () => void> = { /* Empty block */ } as Record<CoverageKey, () => void>;
        keys.forEach((k) => (map[k] = () => dispatch({ type: "toggle-type", key: k })));
        return map;
    }, []);

    const coverageTypeList: Array<{ key: CoverageKey; label: string }> = useMemo(
        () => [
            { key: "liability", label: "Liability Coverage" },
            { key: "medicalPayments", label: "Medical Payments" },
            { key: "pip", label: "PIP" },
            { key: "motorTruckCargo", label: "Motor Truck Cargo" },
            { key: "garagemansLiability", label: "Garageman's Liability" },
            { key: "physicalDamage", label: "Physical Damage" },
            { key: "uninsuredMotorist", label: "Uninsured Motorist" },
            { key: "cargoCoverage", label: "Cargo Coverage" },
            { key: "garageKeepersLiability", label: "Garage Keepers Liability" },
        ],
        []
    );

    const limitOptions = useMemo(
        () => [
            "$300,000 Combined Single Limit",
            "$500,000 Combined Single Limit",
            "$1,000,000 Combined Single Limit",
            "$2,000,000 Combined Single Limit",
        ],
        []
    );

    const deductibleOptions = useMemo(() => ["$250", "$500", "$1,000", "$2,500", "$5,000"], []);

    const submit = useCallback((e: React.FormEvent) => {
        e.preventDefault();

        onContinue?.();
    }, [onContinue]);

    return (
        <main className="min-h-screen w-full">
            <div className="mx-auto w-full max-w-[588px] px-4">
                <h1 className="self-stretch text-center font-['Segoe_UI_Symbol'] text-[31.5px] leading-[35px] font-normal text-[#101828]">
                    Coverage Preferences
                </h1>
                <p className="mt-1 text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal text-[#009689]">
                    Desired coverage and final details
                </p>

                <form
                    onSubmit={submit}
                    className="mt-5 w-[588px] flex flex-col items-start gap-[10px] self-stretch rounded-[12.75px] bg-white p-[28px] pt-[27px] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]"
                >
                    <div className="w-full">
                        <FieldLabel label="Select Desired Coverage Types" />
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-y-3 gap-x-4">
                            {coverageTypeList.map(({ key, label }) => (
                                <Checkbox id={`coverage-${key}`} key={key} label={label} checked={state.coverageTypes[key]} onChange={toggleHandlers[key]} />
                            ))}
                        </div>
                    </div>

                    <div className="w-full">
                        <FieldLabel htmlFor="coverageLimit" label="Desired Coverage Limits" />
                        <Select
                            id="coverageLimit"
                            value={state.coverageLimit}
                            onChange={setField("coverageLimit")}
                            options={limitOptions}
                            placeholder="$1,000,000 Combined Single Limit"
                        />
                    </div>

                    <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <FieldLabel htmlFor="compDeductible" label="Comprehensive Deductible" hint="(Optional)" />
                            <Select
                                id="compDeductible"
                                value={state.compDeductible}
                                onChange={setField("compDeductible")}
                                options={deductibleOptions}
                                placeholder="Select Deductible Amount"
                            />
                        </div>
                        <div>
                            <FieldLabel htmlFor="collDeductible" label="Collision Deductible" hint="(Optional)" />
                            <Select
                                id="collDeductible"
                                value={state.collDeductible}
                                onChange={setField("collDeductible")}
                                options={deductibleOptions}
                                placeholder="Select Deductible Amount"
                            />
                        </div>
                    </div>

                    <div className="w-full">
                        <FieldLabel id="label-hired-non-owned" label="Hired/Non-Owned Auto Coverage Needed?" hint="(Optional)" />
                        <SegmentedYesNo labelId="label-hired-non-owned" value={state.hiredNonOwned} onChange={(v) => dispatch({ type: "set", key: "hiredNonOwned", value: v })} name="hiredNonOwned" />
                    </div>

                    <div className="w-full">
                        <FieldLabel id="label-special-equipment" label="Any Special Equipment on Vehicles?" hint="(Optional)" />
                        <SegmentedYesNo labelId="label-special-equipment" value={state.specialEquipment} onChange={(v) => dispatch({ type: "set", key: "specialEquipment", value: v })} name="specialEquipment" />
                    </div>

                    <div className="w-full">
                        <FieldLabel htmlFor="equipmentDescription" label="Description of Equipment" hint="(if any)" />
                        <TextArea
                            id="equipmentDescription"
                            value={state.equipmentDescription}
                            onChange={setField("equipmentDescription")}
                            placeholder="Describe special equipment (cranes, lifts, tools, etc.) and estimated value"
                        />
                    </div>

                    <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <FieldLabel htmlFor="startDate" label="Desired Policy Start Date" />
                            <TextInput
                                id="startDate"
                                value={state.policyStartDate}
                                onChange={setField("policyStartDate")}
                                placeholder="DD/MM/YYYY"
                                inputMode="numeric"
                            />
                        </div>
                        <div>
                            <FieldLabel htmlFor="brokerName" label="Broker/Agent Name" hint="(if any)" />
                            <TextInput id="brokerName" value={state.brokerName} onChange={setField("brokerName")} placeholder="Enter current carrier" />
                        </div>
                    </div>

                    <div className="w-full">
                        <FieldLabel htmlFor="notes" label="Notes or Special Coverage Requests" hint="(Optional)" />
                        <TextArea
                            id="notes"
                            value={state.notes}
                            onChange={setField("notes")}
                            placeholder="Any special coverage needs, unique circumstances, or additional information"
                        />
                    </div>

                    <div className="mt-6 w-full">
                        <button
                            type="button"
                            onClick={submit}
                            className="flex h-[41px] w-full items-center justify-center gap-[1px] self-stretch rounded-[6.75px] bg-[#3D5FD1] px-[194px] py-[10px] font-['Segoe_UI_Symbol'] text-[14px] leading-[21px] font-normal text-white transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-[#3D5FD1]/20 sm:px-[194px]"
                        >
                            Save &amp; Continue <ArrowRight className="ml-2 h-[16px] w-[16px]" />
                        </button>

                        <button
                            type="button"
                            onClick={onBack}
                            className="mx-auto mt-2 inline-flex w-full items-center justify-center  text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal text-[#3D5FD1] underline-offset-2 hover:underline focus:outline-none"
                        >
                            <svg viewBox="0 0 20 18" className="h-[18px] w-[20px]" aria-hidden="true">
                                <path d="M8.97699 9.00053L12.6187 5.55053L12.0582 5.01953L7.85599 9.00053L12.0582 12.9815L12.6187 12.4505L8.97699 9.00053Z" fill="currentColor" />
                            </svg>
                            Back
                        </button>
                    </div>
                </form>
            </div>
        </main>
    );
}
