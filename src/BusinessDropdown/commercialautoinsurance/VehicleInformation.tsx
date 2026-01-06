import React, { memo, useCallback, useMemo, useReducer, useState } from "react";
import { formatYear, formatVIN } from "../../components/shared/ReviewUtils";
import {
    Info,
    Plus,
    Trash2,
    ChevronDown,
    ArrowRight,
} from "lucide-react";

/* ─────────────────────────────
   Utilities
   ───────────────────────────── */
const cx = (...cls: Array<string | false | null | undefined>) =>
    cls.filter(Boolean).join(" ");

type Option = { label: string; value: string };

/* ─────────────────────────────
   Types / State
   ───────────────────────────── */
type Vehicle = {
    id: string;
    make: string;
    model: string;
    year: string;
    vin: string;
};

type State = {
    vehicles: Vehicle[];
    numberOfVehicles: string;
    vehicleUseType: string;
    radius: string;
    crossState: "yes" | "no";
    garagingZips: string;
};

type Action =
    | { type: "SET"; name: keyof State; value: string | State[keyof State] }
    | { type: "ADD_VEHICLE" }
    | { type: "REMOVE_VEHICLE"; id: string }
    | { type: "SET_VEHICLE"; id: string; name: keyof Vehicle; value: string };

const initial: State = {
    vehicles: [
        { id: cryptoRandomId(), make: "", model: "", year: "", vin: "" },
    ],
    numberOfVehicles: "",
    vehicleUseType: "transportation",
    radius: "regional",
    crossState: "yes",
    garagingZips: "",
};

function reducer(s: State, a: Action): State {
    switch (a.type) {
        case "SET":
            return { ...s, [a.name]: a.value as never };
        case "ADD_VEHICLE":
            return {
                ...s,
                vehicles: [
                    ...s.vehicles,
                    { id: cryptoRandomId(), make: "", model: "", year: "", vin: "" },
                ],
            };
        case "REMOVE_VEHICLE":
            return { ...s, vehicles: s.vehicles.filter((v) => v.id !== a.id) };
        case "SET_VEHICLE":
            return {
                ...s,
                vehicles: s.vehicles.map((v) =>
                    v.id === a.id ? { ...v, [a.name]: a.value } : v
                ),
            };
        default:
            return s;
    }
}

function cryptoRandomId() {
    // small unique id for DOM keys
    if (typeof crypto !== "undefined" && "randomUUID" in crypto)
        return crypto.randomUUID();
    return Math.random().toString(36).slice(2, 10);
}

/* ─────────────────────────────
   UI Primitives (exact sizes/colors from your design system)
   ───────────────────────────── */
const inputCls =
    "h-[33px] self-stretch w-full rounded-[6.75px] border border-[#E5E7EB] bg-white px-3 " +
    "font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] " +
    "placeholder:text-[#99A1AF] outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20";

const smallLabel =
    "font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#364153]";

const labelCls =
    "mb-1 block self-stretch font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] font-normal text-[#364153]";


const selectBase =
    "h-[33px] self-stretch w-full appearance-none rounded-[6.75px] border border-[#E5E7EB] " +
    "bg-white px-[11.5px] pr-8 font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] " +
    "font-normal text-[#717182] text-left outline-none " + // use text-left to match the UI; swap to text-center if you truly want centered text
    "focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20";


/* ─────────────────────────────
   Component
   ───────────────────────────── */
type Props = {
    onBack?: () => void;
    onContinue?: (state: State) => void;
};

const VehicleInformation = memo(function VehicleInformation({
    onBack,
    onContinue,
}: Props) {
    const [state, dispatch] = useReducer(reducer, initial);
    const [errors, setErrors] = useState<Record<string, string>>({ /* Empty block */ });

    const vehicleUseOptions: Option[] = useMemo(
        () => [
            { value: "transportation", label: "Transportation/Passenger" },
            { value: "delivery", label: "Delivery" },
            { value: "service", label: "Service/Trades" },
            { value: "sales", label: "Sales" },
            { value: "other", label: "Other" },
        ],
        []
    );

    const radiusOptions: Option[] = useMemo(
        () => [
            { value: "local", label: "Local (0-50 miles)" },
            { value: "regional", label: "Regional (51-200 miles)" },
            { value: "long", label: "Long Haul (200+ miles)" },
        ],
        []
    );


    const set = useCallback(
        (name: keyof State) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
            let value = e.target.value;

            // Apply formatting based on field type
            if (name === 'numberOfVehicles') {
                value = value.replace(/\D/g, ''); // Only allow digits
            } else if (name === 'garagingZips') {
                // Allow digits, commas, and spaces
                value = value.replace(/[^0-9,\s]/g, '');
            }

            dispatch({ type: "SET", name, value });
            if (errors[name]) {
                setErrors(prev => ({ ...prev, [name]: "" }));
            }
        },
        [errors]
    );

    const setSelect = useCallback(
        (name: keyof State) => (e: React.ChangeEvent<HTMLSelectElement>) =>
            dispatch({ type: "SET", name, value: e.target.value }),
        []
    );

    const setVehicle = useCallback(
        (id: string, name: keyof Vehicle) =>
            (e: React.ChangeEvent<HTMLInputElement>) => {
                let value = e.target.value;

                // Apply formatting based on field type
                if (name === 'year') {
                    value = formatYear(value);
                } else if (name === 'vin') {
                    value = formatVIN(value);
                } else if (name === 'make' || name === 'model') {
                    // Only allow letters, numbers, spaces, and common punctuation
                    value = value.replace(/[^a-zA-Z0-9\s\-\\.]/g, '');
                }

                dispatch({ type: "SET_VEHICLE", id, name, value });
                const fieldKey = `${id}_${name}`;
                if (errors[fieldKey]) {
                    setErrors(prev => ({ ...prev, [fieldKey]: "" }));
                }
            },
        [errors]
    );

    const validateForm = useCallback(() => {
        const newErrors: Record<string, string> = { /* Empty block */ };

        // Number of vehicles validation
        if (!state.numberOfVehicles.trim()) {
            newErrors.numberOfVehicles = "Number of vehicles is required";
        } else {
            const numVehicles = Number(state.numberOfVehicles);
            if (isNaN(numVehicles) || numVehicles < 1 || numVehicles > 100) {
                newErrors.numberOfVehicles = "Please enter a valid number of vehicles (1-100)";
            }
        }

        // Garaging ZIP codes validation
        if (!state.garagingZips.trim()) {
            newErrors.garagingZips = "Garaging ZIP codes are required";
        } else {
            const zipCodes = state.garagingZips.split(',').map(zip => zip.trim()).filter(Boolean);
            const invalidZips = zipCodes.filter(zip => !/^\d{5}(-\d{4})?$/.test(zip));
            if (invalidZips.length > 0) {
                newErrors.garagingZips = "Please enter valid ZIP codes (12345 or 12345-6789)";
            }
        }

        // Vehicle validations
        state.vehicles.forEach((vehicle) => {
            if (!vehicle.make.trim()) {
                newErrors[`${vehicle.id}_make`] = "Make is required";
            } else if (vehicle.make.trim().length < 2) {
                newErrors[`${vehicle.id}_make`] = "Make must be at least 2 characters";
            }

            if (!vehicle.model.trim()) {
                newErrors[`${vehicle.id}_model`] = "Model is required";
            } else if (vehicle.model.trim().length < 2) {
                newErrors[`${vehicle.id}_model`] = "Model must be at least 2 characters";
            }

            if (!vehicle.year.trim()) {
                newErrors[`${vehicle.id}_year`] = "Year is required";
            } else {
                const year = Number(vehicle.year);
                const currentYear = new Date().getFullYear();
                if (isNaN(year) || year < 1900 || year > currentYear + 1) {
                    newErrors[`${vehicle.id}_year`] = `Please enter a valid year (1900-${currentYear + 1})`;
                }
            }

            if (!vehicle.vin.trim()) {
                newErrors[`${vehicle.id}_vin`] = "VIN is required";
            } else if (vehicle.vin.length !== 17) {
                newErrors[`${vehicle.id}_vin`] = "VIN must be exactly 17 characters";
            } else if (!/^[A-HJ-NPR-Z0-9]{17}$/i.test(vehicle.vin)) {
                newErrors[`${vehicle.id}_vin`] = "Please enter a valid VIN (no I, O, or Q)";
            }
        });

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }, [state.numberOfVehicles, state.garagingZips, state.vehicles]);

    const handleContinue = useCallback(() => {
        if (validateForm()) {
            onContinue?.(state);
        }
    }, [onContinue, state, validateForm]);

    const getInputClass = (fieldName: string) => {
        return errors[fieldName] ? inputCls.replace("border-[#E5E7EB]", "border-red-500") : inputCls;
    };

    return (
        <div className="min-h-screen ">
            <div className="mx-auto max-w-[688px] px-4 sm:px-6 lg:px-8">
                {/* Title + subtitle */}
                <h1 className="self-stretch text-center font-['Segoe_UI_Symbol'] text-[24px] leading-[28px] sm:text-[28px] sm:leading-[32px] lg:text-[31.5px] lg:leading-[35px] font-normal text-[#101828]">
                    Vehicle Information
                </h1>

                <p className="mt-1 text-center font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px] font-normal text-[#009689]">
                    Fleet details and operational information
                </p>


                {/* Card */}
                <section className="mt-5 w-full max-w-[688px] mx-auto flex flex-col items-start gap-[8px] sm:gap-[10px] self-stretch rounded-[12.75px] bg-white p-4 sm:p-6 lg:p-[28px] pt-4 sm:pt-6 lg:pt-[27px] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]">


                    <div className="">
                        {/* Row: Number of Vehicles / Vehicle Use Type */}
                        <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2">
                            <div>
                                <div className="flex items-center gap-1">
                                    <label className={labelCls}>Number of Vehicles</label>
                                    <InfoTip />
                                </div>
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    className={getInputClass("numberOfVehicles")}
                                    placeholder="Enter number"
                                    maxLength={3}
                                    value={state.numberOfVehicles}
                                    onChange={set("numberOfVehicles")}
                                />
                                {errors.numberOfVehicles && <p className="mt-1 text-[11px] text-red-500">{errors.numberOfVehicles}</p>}
                            </div>

                            <div>
                                <div className="flex items-center gap-1">
                                    <label className={labelCls}>Vehicle Use Type</label>
                                    <InfoTip />
                                </div>

                                <div className="relative">
                                    <select
                                        className={selectBase}
                                        value={state.vehicleUseType}
                                        onChange={setSelect("vehicleUseType")}
                                    >
                                        {vehicleUseOptions.map((o) => (
                                            <option key={o.value} value={o.value}>
                                                {o.label}
                                            </option>
                                        ))}
                                    </select>

                                    <ChevronDown
                                        className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-[#98A2B3]"
                                    />
                                </div>
                            </div>

                        </div>

                        {/* Vehicle Information group */}
                        <div className="mt-5">
                            {/* Header row: title left, add button right */}
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                                <p className={labelCls}>Vehicle Information</p>

                                <button
                                    type="button"
                                    onClick={() => dispatch({ type: "ADD_VEHICLE" })}
                                    className="inline-flex items-center justify-center gap-2 rounded-[6.75px] border border-[#DDE3F1] bg-white px-3 py-[6px]
                 font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#3D5FD1]
                 shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition hover:bg-[#F7F9FF]
                 focus:outline-none focus:ring-2 focus:ring-blue-100"
                                >
                                    <Plus className="h-3.5 w-3.5" />
                                    <span className="hidden sm:inline">Add Vehicle Info</span>
                                    <span className="sm:hidden">Add Vehicle</span>
                                </button>
                            </div>

                            {state.vehicles.map((v, idx) => (
                                <fieldset
                                    key={v.id}
                                    className="relative mt-1  bg-white rounded-lg border border-[#E5E7EB]"
                                >
                                    <legend className="ml-3 px-1 font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal text-[#98A2B3]">
                                        Vehicle {idx + 1} Info
                                    </legend>

                                    {/* Top-right delete icon (no pill) */}
                                    <button
                                        type="button"
                                        aria-label="Remove vehicle"
                                        onClick={() => dispatch({ type: "REMOVE_VEHICLE", id: v.id })}
                                        className="absolute right-2 top-2 rounded-md p-1 text-[#E46666] transition
                   hover:bg-rose-50 hover:text-[#D44848] focus:outline-none focus:ring-2 focus:ring-rose-100 mt-[-15px]"
                                        disabled={state.vehicles.length === 1}
                                        title={
                                            state.vehicles.length === 1
                                                ? 'At least one vehicle is required'
                                                : 'Remove'
                                        }
                                    >
                                        <Trash2 className="h-[16px] w-[16px]" />
                                    </button>

                                    <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2 lg:grid-cols-12 w-full">
                                        {/* Make */}
                                        <div className="sm:col-span-1 lg:col-span-3">
                                            <label className={smallLabel}>Make</label>
                                            <input
                                                type="text"
                                                className={getInputClass(`${v.id}_make`)}
                                                placeholder="Toyota"
                                                maxLength={50}
                                                value={v.make}
                                                onChange={setVehicle(v.id, 'make')}
                                            />
                                            {errors[`${v.id}_make`] && <p className="mt-1 text-[10px] text-red-500">{errors[`${v.id}_make`]}</p>}
                                        </div>

                                        {/* Model */}
                                        <div className="sm:col-span-1 lg:col-span-3 w-full">
                                            <label className={smallLabel}>Model</label>
                                            <input
                                                type="text"
                                                className={getInputClass(`${v.id}_model`)}
                                                placeholder="Camry"
                                                maxLength={50}
                                                value={v.model}
                                                onChange={setVehicle(v.id, 'model')}
                                            />
                                            {errors[`${v.id}_model`] && <p className="mt-1 text-[10px] text-red-500">{errors[`${v.id}_model`]}</p>}
                                        </div>

                                        {/* Year */}
                                        <div className="sm:col-span-1 lg:col-span-2 w-full">
                                            <label className={smallLabel}>Year</label>
                                            <input
                                                type="text"
                                                className={getInputClass(`${v.id}_year`)}
                                                inputMode="numeric"
                                                placeholder="2023"
                                                maxLength={4}
                                                value={v.year}
                                                onChange={setVehicle(v.id, 'year')}
                                            />
                                            {errors[`${v.id}_year`] && <p className="mt-1 text-[10px] text-red-500">{errors[`${v.id}_year`]}</p>}
                                        </div>

                                        {/* VIN */}
                                        <div className="sm:col-span-1 lg:col-span-4 w-full">
                                            <label className={smallLabel}>VIN</label>
                                            <input
                                                type="text"
                                                className={getInputClass(`${v.id}_vin`)}
                                                placeholder="1FTPW14V08FB12345"
                                                maxLength={17}
                                                value={v.vin}
                                                onChange={setVehicle(v.id, 'vin')}
                                            />
                                            {errors[`${v.id}_vin`] && <p className="mt-1 text-[10px] text-red-500">{errors[`${v.id}_vin`]}</p>}
                                        </div>
                                    </div>
                                </fieldset>
                            ))}
                        </div>


                        {/* Radius / Cross state */}
                        <div className="mt-5 grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2">
                            <div>
                                <label className={labelCls}>Radius of Operation</label>
                                <div className="relative">
                                    <select
                                        className={selectBase}
                                        value={state.radius}
                                        onChange={setSelect("radius")}
                                    >
                                        {radiusOptions.map((o) => (
                                            <option key={o.value} value={o.value}>
                                                {o.label}
                                            </option>
                                        ))}
                                    </select>
                                    <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-[#98A2B3]" />
                                </div>
                            </div>

                            <div>
                                <label className={labelCls}>Do Vehicles Cross State Lines?</label>
                                <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                                    <RadioPill
                                        label="Yes"
                                        checked={state.crossState === "yes"}
                                        onChange={() => dispatch({ type: "SET", name: "crossState", value: "yes" })}
                                    />
                                    <RadioPill
                                        label="No"
                                        checked={state.crossState === "no"}
                                        onChange={() => dispatch({ type: "SET", name: "crossState", value: "no" })}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Garaging ZIP Codes */}
                        <div className="mt-5">
                            <div className="flex items-center gap-1">
                                <label className={labelCls}>Garaging ZIP Codes</label>
                                <InfoTip />
                            </div>

                            <textarea
                                rows={1}
                                onKeyDown={(e) => {
                                    // prevent new lines
                                    if (e.key === "Enter") e.preventDefault();
                                }}
                                className={cx(
                                    // size, border, bg
                                    "h-[60px] w-full self-stretch rounded-[6.75px] border bg-white",
                                    errors.garagingZips ? "border-red-500" : "border-[#E5E7EB]",
                                    // remove scrollbars + keep to one line
                                    "resize-none overflow-hidden whitespace-nowrap truncate",
                                    // padding: 6px 171px 36px 10px
                                    "pt-[6px] pr-[10px] sm:pr-[171px] pb-[36px] pl-[10px]",
                                    // typography
                                    "font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#717182] placeholder:text-[#99A1AF]",
                                    // focus
                                    "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20"
                                )}
                                placeholder="12345, 67890, 54321"
                                value={state.garagingZips}
                                onChange={set("garagingZips")}
                            />
                            {errors.garagingZips && <p className="mt-1 text-[11px] text-red-500">{errors.garagingZips}</p>}
                        </div>


                        {/* CTA */}
                        <div className="mt-3">
                            <button
                                type="button"
                                onClick={handleContinue}
                                className="flex h-[41px] w-full items-center justify-center gap-[1px] self-stretch
             rounded-[6.75px] bg-[#3D5FD1] px-4 sm:px-8 lg:px-[194px] py-[10px]
             font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] leading-[19px] sm:leading-[21px] font-normal text-white
             transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-[#3D5FD1]/20 whitespace-nowrap"
                            >
                                <span className="">Save &amp; Continue</span>
                                <ArrowRight className="ml-2 h-3 w-3 sm:h-4 sm:w-4 shrink-0" />
                            </button>



                            <button
                                type="button"
                                onClick={onBack}
                                className="mx-auto mt-2 inline-flex w-full items-center justify-center gap-1 text-center
             font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px] font-normal text-[#3D5FD1]
             underline-offset-2 hover:underline focus:outline-none"
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 20 18"
                                    className="h-[16px] w-[18px] sm:h-[18px] sm:w-[20px]"
                                    aria-hidden="true"
                                >
                                    <path d="M8.97699 9.00053L12.6187 5.55053L12.0582 5.01953L7.85599 9.00053L12.0582 12.9815L12.6187 12.4505L8.97699 9.00053Z" fill="currentColor" />
                                </svg>
                                Back
                            </button>

                        </div>
                    </div>
                </section>

                {/* subtle foot shadow */}
                <div className="mx-auto mt-5 h-6 w-full max-w-[880px] rounded-b-2xl bg-gradient-to-b from-transparent to-black/5 blur-[2px] opacity-20 hidden sm:block" />
            </div>
        </div>
    );
});

/* ─────────────────────────────
   Small subcomponents
   ───────────────────────────── */
function InfoTip() {
    return (
        <span className="group relative inline-flex items-center mb-1">
            <Info className="h-[14px] w-[14px] text-[#98A2B3]" aria-hidden="true" />
            <span
                role="tooltip"
                className={cx(
                    "pointer-events-none absolute -top-2 left-4 z-20 w-[220px] -translate-y-full rounded-md bg-[#111827] px-2 py-1",
                    "text-[11px] leading-[14px] text-white opacity-0 shadow-lg transition",
                    "group-hover:opacity-100 group-focus-within:opacity-100"
                )}
            >
                Helpful details about this field.
                <span className="absolute -bottom-[6px] left-2 h-0 w-0 border-l-[6px] border-r-[6px] border-t-[6px] border-l-transparent border-r-transparent border-t-[#111827]" />
            </span>
        </span>
    );
}

type RadioPillProps = {
    label: string;
    checked: boolean;
    onChange: () => void;
};

function RadioPill({ label, checked, onChange }: RadioPillProps) {
    const base =
        "flex w-full sm:w-[255.5px] h-[33px] items-center justify-between rounded-[6.75px] border " +
        "bg-[#F9FAFB] px-[11px] py-[6px] font-['Segoe_UI_Symbol'] " +
        "text-[12.3px] leading-[17.5px] transition focus:outline-none focus:ring-2 focus:ring-[#3D5FD1]/20";
    const active = "border-[#8EC5FF] text-[#3D5FD1] bg-white";
    const idle = "border-[#E5E7EB] text-[#717182]";

    return (
        <button
            type="button"
            onClick={onChange}
            aria-pressed={checked}
            className={cx(base, checked ? active : idle)}
        >
            <span>{label}</span>

            {/* radio indicator (18px outer, 10px inner) */}
            <span
                className={cx(
                    "inline-flex h-[18px] w-[18px] items-center justify-center rounded-full border",
                    checked ? "border-[#3D5FD1]" : "border-[#D1D5DB]"
                )}
                aria-hidden
            >
                <span
                    className={cx(
                        "h-[10px] w-[10px] rounded-full",
                        checked ? "bg-[#3D5FD1]" : "bg-transparent"
                    )}
                />
            </span>
        </button>
    );
}

export default VehicleInformation;
