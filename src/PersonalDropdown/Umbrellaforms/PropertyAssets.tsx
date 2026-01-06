import React, { memo, useCallback, useReducer, useState } from "react";
import { Home, Car, Info, ArrowRight } from "lucide-react";

/* ─────────────────────────────
   Utilities
   ───────────────────────────── */
const cx = (...cls: (string | false | null | undefined)[]) =>
    cls.filter(Boolean).join(" ");

/* ─────────────────────────────
   Types / State
   ───────────────────────────── */
type State = {
    // Real estate
    homeStatus: "own" | "rent" | "";
    homeProvider: string;
    rentalOwns: "yes" | "no" | "";
    // Vehicles
    vehiclesCount: string; // ← mandatory
    autoProvider: string;
    recVehicles: "yes" | "no" | "";
};

type Action = { type: "SET"; name: keyof State; value: State[keyof State] };

const initial: State = {
    homeStatus: "",
    homeProvider: "",
    rentalOwns: "",
    vehiclesCount: "",
    autoProvider: "",
    recVehicles: "",
};

function reducer(s: State, a: Action): State {
    if (a.type === "SET") return { ...s, [a.name]: a.value };
    return s;
}

/* ─────────────────────────────
   Small UI (memoized)
   ───────────────────────────── */

/** Label (Segoe 14 / 17.5) */
const Label = memo(({ children, id, htmlFor }: { children: React.ReactNode; id?: string; htmlFor?: string }) => (
    <label id={id} htmlFor={htmlFor} className="self-stretch block font-['Segoe_UI_Symbol'] font-normal text-[14px] leading-[17.5px] text-[#364153]">
        {children}
    </label>
));

/** 33px input (exact tokens) */
const Input = memo(
    ({
        value,
        onChange,
        placeholder,
        type = "text",
    }: {
        value: string;
        onChange: (val: string) => void;
        placeholder?: string;
        type?: string;
    }) => (
        <input
            type={type}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="self-stretch h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white px-3
                 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828]
                 outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100"
        />
    )
);


/** 33px select with custom chevron (exact tokens) */
const Select = memo(
    ({
        value,
        onChange,
        children,
        placeholder,
    }: {
        value: string;
        onChange: (val: string) => void;
        children: React.ReactNode;
        placeholder?: string;
    }) => (
        <div className="relative self-stretch mt-2">
            <select
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="h-[33px]  w-full appearance-none rounded-[6.75px] border border-[#E5E7EB] bg-white
                   px-[11.5px] pr-[36px] text-left
                   font-['Segoe_UI_Symbol'] font-normal text-[12.3px] leading-[17.5px] text-[#717182]
                   outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100"
            >
                {placeholder && (
                    <option value="" disabled hidden>
                        {placeholder}
                    </option>
                )}
                {children}
            </select>

            {/* 14x14 chevron, 50% opacity, #717182 */}
            <svg
                className="pointer-events-none absolute right-[11.5px] top-1/2 -translate-y-1/2 w-[14px] h-[14px] opacity-50 text-[#717182] "
                viewBox="0 0 15 15"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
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
    )
);


/** Radio pill (33px, soft bg, right ring) */
const RadioPill = memo(
    ({
        selected,
        onChange,
        label,
        caption,
    }: {
        selected: boolean;
        onChange: () => void;
        label: string;
        caption?: string;
    }) => (
        <label
            role="radio"
            aria-checked={selected}
            className={cx(
                // box + layout per spec
                "self-stretch flex items-start gap-[8px] px-[10px] py-[8px] rounded-[10px] border bg-white cursor-pointer select-none",
                "border-[#E5E7EB]",
                // selected emphasis
                selected && "border-[#3D5FD1] shadow-[0_0_0_3px_rgba(61,95,209,0.08)]"
            )}
        >
            {/* real input */}
            <input
                type="radio"
                className="peer sr-only"
                checked={selected}
                onChange={onChange}
            />

            {/* indicator (perfectly centered blue dot when selected) */}
            <span
                className={cx(
                    "mt-[2px] grid h-[18px] w-[18px] place-items-center rounded-full border-2 transition-colors",
                    selected ? "border-[#3D5FD1]" : "border-[#B7BCCB]",
                    "peer-checked:border-[#3D5FD1]"
                )}
            >
                <span
                    className={cx(
                        "h-[8px] w-[8px] rounded-full transition-colors",
                        selected ? "bg-[#3D5FD1]" : "bg-transparent",
                        "peer-checked:bg-[#3D5FD1]"
                    )}
                />
            </span>

            {/* text block */}
            <span className="flex min-w-0 flex-col">
                <span className="font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#0A0A0A]">
                    {label}
                </span>
                {caption && (
                    <span className="font-['Segoe_UI_Symbol'] text-[11.723px] leading-[17.5px] text-[#717182]">
                        {caption}
                    </span>
                )}
            </span>
        </label>
    )
);

/** Section header with icon + subtle divider */
const Section = memo(({ icon, title, className }: { icon: React.ReactNode; title: string; className?: string }) => (
    <div className={cx("w-full", className)}>
        <div className="mb-1 flex items-center gap-1">
            <span className="w-4 h-4 aspect-square shrink-0">{icon}</span>
            <div className="font-['Segoe_UI_Symbol'] font-normal text-[14px] leading-[21px] text-[#364153]">
                {title}
            </div>
        </div>

        {/* dotted line */}
        <div className="w-full border-t border-dotted border-[#E5E7EB]/80" />
    </div>
));


/* ─────────────────────────────
   Page Component
   ───────────────────────────── */
type Errors = Partial<Record<"vehiclesCount", string>>;

const PropertyAssets: React.FC<{
    onBack?: () => void;
    onContinue?: (data: {
        homeStatus?: "own" | "rent" | "";
        homeProvider?: string;
        rentalOwns?: "yes" | "no" | "";
        vehiclesCount?: string;
        autoProvider?: string;
        recVehicles?: "yes" | "no" | "";
    }) => void
}> = ({ onBack, onContinue }) => {
    const [state, dispatch] = useReducer(reducer, initial);

    // Validation only for mandatory fields (vehiclesCount)
    const [errors, setErrors] = useState<Errors>({ /* Empty block */ });
    const [attempted, setAttempted] = useState(false);

    const set = useCallback(
        (name: keyof State) => (value: State[keyof State]) => {
            dispatch({ type: "SET", name, value });

            // live-validate ONLY mandatory field(s)
            if (name === "vehiclesCount") {
                setErrors((prev) => ({
                    ...prev,
                    vehiclesCount: value ? "" : "Please select the number of vehicles.",
                }));
            }
        },
        []
    );

    const handleContinue = () => {
        setAttempted(true);
        const e: Errors = { /* Empty block */ };
        if (!state.vehiclesCount) e.vehiclesCount = "Please select the number of vehicles.";
        setErrors(e);
        if (!Object.values(e).some(Boolean)) {
            onContinue?.(state);
        }
    };

    return (
        <div className="min-h-screen bg-[#F7F9FB] px-4 py-8">
            <main className="mx-auto max-w-[588px] w-full">
                {/* Title */}
                <h1 className="mb-6 text-center font-['Segoe_UI_Symbol'] font-normal text-[24px] sm:text-[31.5px] leading-[28px] sm:leading-[35px] text-[#101828]">
                    Property &amp; Assets
                </h1>

                {/* Card container (exact padding/radius/shadow) */}
                <div className="rounded-[12.75px] w-full max-w-[588px] bg-white p-4 sm:pt-[27px] sm:pr-[28px] sm:pb-[28px] sm:pl-[28px] shadow-[0_8px_10px_-6px_rgba(0,0,0,0.10)]">
                    {/* Real Estate */}
                    <Section
                        icon={<Home className="h-4 w-4 text-[#3D5FD1]" />}
                        title="Real Estate"
                        className="mb-4"
                    />

                    {/* Q1: own or rent (Optional — no validation) */}
                    <div className="mb-[13px]">
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                            <Label id="home-status-label">Do you own or rent your home</Label>
                            <span className="font-['Segoe_UI_Symbol'] font-normal text-[12px] sm:text-[14px] leading-[17.5px] text-[#99A1AF]">
                                (Optional)
                            </span>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="group" aria-labelledby="home-status-label">
                            <RadioPill
                                selected={state.homeStatus === "own"}
                                onChange={() => set("homeStatus")("own")}
                                label="I own my home"
                                caption="Higher liability exposure"
                            />
                            <RadioPill
                                selected={state.homeStatus === "rent"}
                                onChange={() => set("homeStatus")("rent")}
                                label="I rent"
                                caption="Lower property liability"
                            />
                        </div>
                    </div>

                    {/* Homeowner provider (Optional — no validation) */}
                    <div className="mb-[13px]">
                        <div className="mb-2 flex flex-wrap items-center gap-1">
                            <Label>Homeowner / Renters Insurance Provider</Label>
                            <span className="font-['Segoe_UI_Symbol'] font-normal text-[12px] sm:text-[14px] leading-[17.5px] text-[#99A1AF]">
                                (Optional)
                            </span>
                            <Info className="h-[14px] w-[14px] text-[#B7BCCB]" />
                        </div>
                        <Input
                            value={state.homeProvider}
                            onChange={set("homeProvider")}
                            placeholder="Provider name"
                        />
                    </div>

                    {/* Q2: rental/investment property (Optional — no validation) */}
                    <div className="mb-[28px]">
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                            <Label id="rental-owns-label">Do you own rental/investment property?</Label>
                            <span className="font-['Segoe_UI_Symbol'] font-normal text-[12px] sm:text-[14px] leading-[17.5px] text-[#99A1AF]">
                                (Optional)
                            </span>
                        </div>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="group" aria-labelledby="rental-owns-label">
                            <RadioPill
                                selected={state.rentalOwns === "yes"}
                                onChange={() => set("rentalOwns")("yes")}
                                label="Yes"
                                caption="Additional liability risk"
                            />
                            <RadioPill
                                selected={state.rentalOwns === "no"}
                                onChange={() => set("rentalOwns")("no")}
                                label="No"
                                caption="No rental properties"
                            />
                        </div>
                    </div>

                    {/* Vehicles & Recreation */}
                    <Section
                        icon={<Car className="h-4 w-4 text-[#3D5FD1]" />}
                        title="Vehicles & Recreation"
                        className="mb-4"
                    />

                    {/* Vehicle count + provider */}
                    <div className="mb-[13px] grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Left: Number of Vehicles (Mandatory — validated) */}
                        <div className="min-w-0">
                            <Label>Number of Vehicles Owned</Label>
                            <Select
                                value={state.vehiclesCount}
                                onChange={set("vehiclesCount")}
                                placeholder="2 Vehicles"
                            >
                                <option value="1">1 Vehicle</option>
                                <option value="2">2 Vehicles</option>
                                <option value="3">3 Vehicles</option>
                                <option value="4">4+ Vehicles</option>
                            </Select>
                            {attempted && errors.vehiclesCount ? (
                                <p className="mt-2 px-1 font-['Segoe_UI_Symbol'] text-[11.5px] leading-[16px] text-[#D92D20]">
                                    {errors.vehiclesCount}
                                </p>
                            ) : null}
                        </div>

                        {/* Right: Auto Provider (Optional — no validation) */}
                        <div className="min-w-0">
                            <div className="mb-2 flex flex-wrap items-center gap-[5px]">
                                <Label>Auto Insurance Provider</Label>
                                <span className="font-['Segoe_UI_Symbol'] font-normal text-[12px] sm:text-[14px] leading-[17.5px] text-[#99A1AF]">
                                    (Optional)
                                </span>
                            </div>
                            <Input
                                value={state.autoProvider}
                                onChange={set("autoProvider")}
                                placeholder="GEICO, Progressive, etc."
                            />
                        </div>
                    </div>

                    {/* Rec vehicles (Optional — no validation) */}
                    <div className="mb-[13px]">
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                            <Label id="rec-vehicles-label">Do you own a boat, ATV, or RV?</Label>
                            <span className="font-['Segoe_UI_Symbol'] font-normal text-[12px] sm:text-[14px] leading-[17.5px] text-[#99A1AF]">
                                (Optional)
                            </span>
                        </div>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="group" aria-labelledby="rec-vehicles-label">
                            <RadioPill
                                selected={state.recVehicles === "yes"}
                                onChange={() => set("recVehicles")("yes")}
                                label="Yes"
                                caption="Additional recreation vehicles"
                            />
                            <RadioPill
                                selected={state.recVehicles === "no"}
                                onChange={() => set("recVehicles")("no")}
                                label="No"
                                caption="Standard vehicles only"
                            />
                        </div>
                    </div>

                    {/* Actions */}
                    <button
                        type="button"
                        onClick={handleContinue}
                        className="mt-[13px] inline-flex h-[41px] w-full items-center justify-center rounded-[6.75px] bg-[#3D5FD1] px-4 py-[10px] font-[400] text-[14px] leading-[21px] font-[Segoe_UI_Symbol] text-white transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-blue-100 gap-2"
                    >
                        Save &amp; Continue <ArrowRight className="h-4 w-4" />
                    </button>

                    <button
                        type="button"
                        onClick={onBack}
                        className="mx-auto mt-3 flex items-center justify-center gap-1 text-center font-[Segoe_UI_Symbol] text-[11px] sm:text-[12.3px] leading-[16px] sm:leading-[17.5px] font-normal text-[#3D5FD1] hover:underline"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 20 18"
                            className="h-[16px] w-[17px] fill-current"
                            aria-hidden="true"
                        >
                            <path d="M8.97699 8.99955L12.6187 5.54955L12.0582 5.01855L7.85599 8.99955L12.0582 12.9806L12.6187 12.4496L8.97699 8.99955Z" />
                        </svg>
                        <span>Back</span>
                    </button>
                </div>
            </main>
        </div>
    );
};

export default memo(PropertyAssets);
