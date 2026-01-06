import React, { memo, useCallback, useMemo, useReducer } from "react";
import { ChevronDown, Plus, Trash2, Users } from "lucide-react";
import HeaderBar from "../../../../components/HeadersBar";
import StepBar from "../../../../components/StepBar";

/* ----------------------- Utils ----------------------- */
const cx = (...c: Array<string | false | undefined>) => c.filter(Boolean).join(" ");
const id = () =>
    (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : Math.random().toString(36).slice(2, 10));

/* ----------------------- Types ----------------------- */
type Driver = {
    id: string;
    fullName: string;
    dob: string;
    experience: string;
    licenseNumber: string;
    licenseState: string;
};
type ValidationErrors = {
    drivers?: { [id: string]: { fullName?: string; dob?: string; experience?: string; licenseNumber?: string; licenseState?: string } };
    under25?: string;
};

type State = {
    drivers: Driver[];
    under25: "yes" | "no" | "";
    errors: ValidationErrors;
};
type Action =
    | { type: "ADD_DRIVER" }
    | { type: "REMOVE_DRIVER"; id: string }
    | { type: "SET_DRIVER"; id: string; name: keyof Omit<Driver, 'id'>; value: string }
    | { type: "SET_UNDER25"; value: "yes" | "no" }
    | { type: "SET_ERRORS"; errors: ValidationErrors }
    | { type: "CLEAR_ERROR"; field: keyof ValidationErrors }
    | { type: "CLEAR_DRIVER_ERROR"; id: string; field: keyof Omit<Driver, 'id'> };

/* ----------------------- Initial ----------------------- */
const initial: State = {
    drivers: [
        { id: id(), fullName: "", dob: "", experience: "", licenseNumber: "", licenseState: "" },
    ],
    under25: "",
    errors: { /* Empty block */ },
};

/* ----------------------- Reducer ----------------------- */
function reducer(s: State, a: Action): State {
    switch (a.type) {
        case "ADD_DRIVER":
            return { ...s, drivers: [...s.drivers, { id: id(), fullName: "", dob: "", experience: "", licenseNumber: "", licenseState: "" }] };
        case "REMOVE_DRIVER": {
            const newErrors = { ...s.errors };
            if (newErrors.drivers?.[a.id]) {
                delete newErrors.drivers[a.id];
            }
            return { ...s, drivers: s.drivers.filter((d) => d.id !== a.id), errors: newErrors };
        }
        case "SET_DRIVER": {
            const newErrors = { ...s.errors };
            if (newErrors.drivers?.[a.id]?.[a.name]) {
                delete newErrors.drivers[a.id][a.name];
            }
            return {
                ...s,
                drivers: s.drivers.map((d) => (d.id === a.id ? { ...d, [a.name]: a.value } : d)),
                errors: newErrors,
            };
        }
        case "SET_UNDER25": {
            const newErrors = { ...s.errors };
            delete newErrors.under25;
            return { ...s, under25: a.value, errors: newErrors };
        }
        case "SET_ERRORS":
            return { ...s, errors: a.errors };
        case "CLEAR_ERROR": {
            const newErrors = { ...s.errors };
            delete newErrors[a.field];
            return { ...s, errors: newErrors };
        }
        case "CLEAR_DRIVER_ERROR": {
            const newErrors = { ...s.errors };
            if (newErrors.drivers?.[a.id]?.[a.field]) {
                delete newErrors.drivers[a.id][a.field];
            }
            return { ...s, errors: newErrors };
        }
        default:
            return s;
    }
}

/* ----------------------- Tokens / Classes ----------------------- */
const validateForm = (state: State): ValidationErrors => {
    const errors: ValidationErrors = { /* Empty block */ };

    if (!state.under25) {
        errors.under25 = "Please select whether any drivers are under 25";
    }

    const driverErrors: { [id: string]: { fullName?: string; dob?: string; experience?: string; licenseNumber?: string; licenseState?: string } } = { /* Empty block */ };

    state.drivers.forEach((driver) => {
        const dErrors: { fullName?: string; dob?: string; experience?: string; licenseNumber?: string; licenseState?: string } = { /* Empty block */ };

        if (!driver.fullName.trim()) {
            dErrors.fullName = "Full name is required";
        }

        if (!driver.dob.trim()) {
            dErrors.dob = "Date of birth is required";
        } else {
            const datePattern = /^\d{2}\/\d{2}\/\d{4}$/;
            if (!datePattern.test(driver.dob)) {
                dErrors.dob = "Please enter date in DD/MM/YYYY format";
            } else {
                const [day, month, year] = driver.dob.split('/').map(Number);
                const date = new Date(year, month - 1, day);
                const today = new Date();
                const age = today.getFullYear() - year;

                if (date.getDate() !== day || date.getMonth() !== month - 1 || date.getFullYear() !== year) {
                    dErrors.dob = "Please enter a valid date";
                } else if (day < 1 || day > 31 || month < 1 || month > 12 || year < 1900) {
                    dErrors.dob = "Please enter a valid date";
                } else if (date > today) {
                    dErrors.dob = "Date of birth cannot be in the future";
                } else if (age < 16) {
                    dErrors.dob = "Driver must be at least 16 years old";
                }
            }
        }

        if (!driver.experience.trim()) {
            dErrors.experience = "Experience is required";
        } else if (!/^\d+$/.test(driver.experience) || parseInt(driver.experience) < 0) {
            dErrors.experience = "Please enter valid years of experience (0 or more)";
        } else if (parseInt(driver.experience) > 70) {
            dErrors.experience = "Experience cannot exceed 70 years";
        }

        if (!driver.licenseNumber.trim()) {
            dErrors.licenseNumber = "License number is required";
        } else if (driver.licenseNumber.length < 5) {
            dErrors.licenseNumber = "License number must be at least 5 characters";
        }

        if (!driver.licenseState.trim()) {
            dErrors.licenseState = "License state is required";
        }

        if (Object.keys(dErrors).length > 0) {
            driverErrors[driver.id] = dErrors;
        }
    });

    if (Object.keys(driverErrors).length > 0) {
        errors.drivers = driverErrors;
    }

    return errors;
};

const formatDate = (value: string): string => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 2) return numbers;
    if (numbers.length <= 4) return `${numbers.slice(0, 2)}/${numbers.slice(2)}`;
    return `${numbers.slice(0, 2)}/${numbers.slice(2, 4)}/${numbers.slice(4, 8)}`;
};

const ErrorMessage = memo(function ErrorMessage({ message }: { message: string }) {
    return (
        <div className="mt-1 text-xs text-red-600 font-medium">
            {message}
        </div>
    );
});

const inputCls =
    "h-[33px] w-full self-stretch rounded-[6.75px] border border-[#E5E7EB] bg-white px-3 " +
    "font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] " +
    "placeholder:text-[#99A1AF] outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20";

const labelCls =
    "mb-1 block self-stretch font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] font-normal text-[#101828]";

const smallLabel =
    "mb-1 block self-stretch font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] font-normal text-[#364153]";


const selectBase =
    "h-[33px] self-stretch w-full appearance-none rounded-[6.75px] border border-[#E5E7EB] bg-white " +
    "px-[11.5px] pr-8 text-left font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal text-[#717182] " +
    "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20";

/* ----------------------- Subcomponents ----------------------- */
type TextInputProps = {
    value: string;
    placeholder?: string;
    onChange: (v: string) => void;
    type?: string;
    className?: string;
    inputMode?: "text" | "search" | "email" | "tel" | "url" | "none" | "numeric" | "decimal";
    invalid?: boolean;
    maxLength?: number;
    autoFormat?: boolean;
};
const TextInput = memo(function TextInput({ value, placeholder, onChange, type = "text", className, inputMode, invalid, maxLength, autoFormat }: TextInputProps) {
    const handle = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = autoFormat ? formatDate(e.target.value) : e.target.value;
        onChange(newValue);
    }, [onChange, autoFormat]);
    return <input className={cx(inputCls, invalid && "border-red-500 ring-1 ring-red-200", className)} value={value} type={type} placeholder={placeholder} inputMode={inputMode} onChange={handle} maxLength={maxLength} />;
});

type SelectProps = {
    value: string;
    onChange: (v: string) => void;
    options: Array<{ label: string; value: string }>;
    invalid?: boolean;
};
const Select = memo(function Select({ value, onChange, options, invalid }: SelectProps) {
    const handle = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => onChange(e.target.value), [onChange]);
    return (
        <div className="relative">
            <select className={cx(selectBase, invalid && "border-red-500 ring-1 ring-red-200")} value={value} onChange={handle}>
                <option value="" hidden>
                    Select a state
                </option>
                {options.map((o) => (
                    <option key={o.value} value={o.value}>
                        {o.label}
                    </option>
                ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-[#98A2B3]" />
        </div>
    );
});

type SegRadioProps = {
    label: string;
    checked: boolean;
    onChange: () => void;
};
const SegRadio = memo(function SegRadio({ label, checked, onChange }: SegRadioProps) {
    const base =
        "flex h-[33px] w-full items-start justify-between rounded-[6.75px] border bg-[#F9FAFB] " +
        "px-[11px] pt-[6px] pb-[8px] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] " +
        "transition focus:outline-none focus:ring-2 focus:ring-[#3D5FD1]/20";
    const active = "border-[#8EC5FF] text-[#3D5FD1] bg-white";
    const idle = "border-[#E5E7EB] text-[#717182]";
    return (
        <button type="button" aria-pressed={checked} onClick={onChange} className={cx(base, checked ? active : idle)}>
            <span>{label}</span>
            <span className={cx("inline-flex h-[18px] w-[18px] items-center justify-center rounded-full border", checked ? "border-[#3D5FD1]" : "border-[#D1D5DB]")}>
                <span className={cx("h-[10px] w-[10px] rounded-full", checked ? "bg-[#3D5FD1]" : "bg-transparent")} />
            </span>
        </button>
    );
});

/* ----------------------- Driver Fieldset ----------------------- */
type DriverFSProps = {
    index: number;
    driver: Driver;
    onChange: (name: keyof Omit<Driver, 'id'>, value: string) => void;
    onRemove: () => void;
    states: Array<{ label: string; value: string }>;
    errors?: { fullName?: string; dob?: string; experience?: string; licenseNumber?: string; licenseState?: string };
};
{/* ── Fieldset ─────────────────────────────────────────── */ }
const DriverFieldset = memo(function DriverFieldset({
    index, driver, onChange, onRemove, states, errors,
}: DriverFSProps) {
    const set = useCallback(
        (k: keyof Omit<Driver, 'id'>) => (v: string) => onChange(k, v),
        [onChange]
    );

    return (
        <fieldset className="relative mt-1  bg-white rounded-lg border border-[#E5E7EB] w-full">
            <legend className="ml-3 px-1 font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal text-[#717182]">
                Driver {index + 1} Info
            </legend>


            {/* top-right delete (no pill) */}
            <button
                type="button"
                onClick={onRemove}
                className="absolute right-2 top-2 rounded-md p-1 text-[#E46666]
                   transition hover:bg-rose-50 hover:text-[#D44848]
                   focus:outline-none focus:ring-2 focus:ring-rose-100 mt-[-18px] ml-8 mr-[-8px]"
                title="Remove driver"
            >
                <Trash2 className="h-[16px] w-[16px]" />
            </button>

            <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-12">
                {/* Full Name (6) */}
                <div className="sm:col-span-6">
                    <label className={smallLabel}>Full Name</label>
                    <TextInput value={driver.fullName} onChange={set('fullName')} invalid={!!errors?.fullName} placeholder="Enter full name" />
                    {errors?.fullName && <ErrorMessage message={errors.fullName} />}
                </div>

                {/* DOB (3) */}
                <div className="sm:col-span-3">
                    <label className={smallLabel}>DOB</label>
                    <TextInput value={driver.dob} onChange={set('dob')} placeholder="DD/MM/YYYY" invalid={!!errors?.dob} autoFormat maxLength={10} />
                    {errors?.dob && <ErrorMessage message={errors.dob} />}
                </div>

                {/* Experience (3) */}
                <div className="sm:col-span-3">
                    <label className={smallLabel}>Experience (Years)</label>
                    <TextInput value={driver.experience} onChange={set('experience')} placeholder="10" inputMode="numeric" invalid={!!errors?.experience} maxLength={2} />
                    {errors?.experience && <ErrorMessage message={errors.experience} />}
                </div>

                {/* License Number (6) */}
                <div className="sm:col-span-6">
                    <label className={smallLabel}>License Number</label>
                    <TextInput value={driver.licenseNumber} onChange={set('licenseNumber')} placeholder="License #" invalid={!!errors?.licenseNumber} />
                    {errors?.licenseNumber && <ErrorMessage message={errors.licenseNumber} />}
                </div>

                {/* License State (6) */}
                <div className="sm:col-span-6">
                    <label className={smallLabel}>License State</label>
                    <Select value={driver.licenseState} onChange={set('licenseState')} options={states} invalid={!!errors?.licenseState} />
                    {errors?.licenseState && <ErrorMessage message={errors.licenseState} />}
                </div>
            </div>
        </fieldset>
    );
});


/* ----------------------- Main Component ----------------------- */
// Coverage mapping utility

export type DriverInformationProps = {
    className?: string;
    selectedCoverages?: string[];
    currentCoverageIndex?: number;
    onBack?: () => void;
    onNext?: (data: State) => void;
};

const DriverInformation: React.FC<DriverInformationProps> = ({
    className,

    onBack,
    onNext,
}) => {
    const [state, dispatch] = useReducer(reducer, initial);

    const states = useMemo(
        () =>
            "AL,AK,AZ,AR,CA,CO,CT,DE,FL,GA,HI,ID,IL,IN,IA,KS,KY,LA,ME,MD,MA,MI,MN,MS,MO,MT,NE,NV,NH,NJ,NM,NY,NC,ND,OH,OK,OR,PA,RI,SC,SD,TN,TX,UT,VT,VA,WA,WV,WI,WY"
                .split(",")
                .map((x) => ({ label: x, value: x })),
        []
    );

    const handleDriverChange = useCallback(
        (id: string) => (name: keyof Omit<Driver, 'id'>, value: string) =>
            dispatch({ type: "SET_DRIVER", id, name, value }),
        []
    );

    // MAIN steps with current coverage inserted
    const ALL_STEPS = useMemo(
        () => [
            "Business Info",
            "Insurance History",
            "Select Coverages",
            "Commercial Auto Insurance",
            "Risk & Asset Details",
            "Coverage Preferences",
            "Additional Info",
            "Review & Submit",
        ],
        []
    );

    const submit = useCallback(
        (e: React.FormEvent) => {
            e.preventDefault();
            const errors = validateForm(state);

            if (Object.keys(errors).length > 0) {
                dispatch({ type: "SET_ERRORS", errors });
                return;
            }

            onNext?.(state);
        },
        [onNext, state]
    );

    const addDriver = useCallback(() => dispatch({ type: "ADD_DRIVER" }), []);
    const removeDriver = useCallback((idToRemove: string) => dispatch({ type: "REMOVE_DRIVER", id: idToRemove }), []);
    const setUnder25 = useCallback((v: "yes" | "no") => dispatch({ type: "SET_UNDER25", value: v }), []);

    return (
        <>
            <HeaderBar />
            <section className={cx("w-full bg-[#F6F8FB] min-h-screen", className)}>
                <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 pb-16 pt-10">
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr] xl:grid-cols-[300px_1fr]">
                        {/* Left rail: SUBSTEPS MODE */}
                        <div className="lg:sticky lg:top-10 lg:h-fit">
                            <StepBar
                                steps={ALL_STEPS}
                                active={3} // "Commercial Auto Insurance" step
                                progressLabel="Application 40% completed"
                            />
                        </div>

                        {/* Right */}
                        <div className="w-full">
                            <h1
                                className="mb-6 text-center text-2xl sm:text-3xl lg:text-[31.5px] leading-tight lg:leading-[35px] font-normal text-[#101828]"
                            >
                                Commercial Auto Insurance
                            </h1>

                            {/* Card */}
                            <form
                                onSubmit={submit}
                                className="mx-auto w-full max-w-[588px] border border-[#E6EAF2] bg-white p-4 sm:p-6 lg:p-[28px] flex flex-col items-start gap-[10px] rounded-[12.75px] shadow-[0_8px_10px_-6px_rgba(0,0,0,0.10)]"
                            >
                                <div className="mb-4 w-full flex items-center gap-2 border-b border-dashed border-[#EEF1F6] pb-1">
                                    <Users className="h-4 w-4 text-[#3D5FD1]" />
                                    <span className=" [color:var(--InsuranceBorder-Cod-Gray,var(--color-grey-4,#0A0A0A))] [font-family:var(--font-family-Font-1,_'Segoe_UI_Symbol')] text-[14px] leading-[21px] [font-weight:var(--font-weight-400,400)] not-italic">
                                        Driver Information
                                    </span>
                                </div>

                                {/* Header row with add */}
                                {/* ── Header row ───────────────────────────────────────── */}
                                <div className="grid w-full grid-cols-[1fr_auto] items-center">
                                    <p className={labelCls}>Driver Information</p>

                                    <button
                                        type="button"
                                        onClick={addDriver}
                                        className="inline-flex items-center gap-2 rounded-[6.75px] border border-[#DDE3F1] bg-white px-3 py-[6px]
               font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#3D5FD1]
               shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition hover:bg-[#F7F9FF]
               focus:outline-none focus:ring-2 focus:ring-blue-100"
                                    >
                                        <Plus className="h-3.5 w-3.5" />
                                        Add Driver Info
                                    </button>
                                </div>



                                {/* Fieldsets */}
                                {state.drivers.map((d, i) => (
                                    <DriverFieldset
                                        key={d.id}
                                        index={i}
                                        driver={d}
                                        onChange={handleDriverChange(d.id)}
                                        onRemove={() => removeDriver(d.id)}
                                        states={states}
                                        errors={state.errors.drivers?.[d.id]}
                                    />
                                ))}

                                {/* Under 25? */}
                                <div className="mt-4 w-full">
                                    <label className={labelCls}>Any Drivers Under Age 25?</label>
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 w-full">
                                        <SegRadio label="Yes" checked={state.under25 === "yes"} onChange={() => setUnder25("yes")} />
                                        <SegRadio label="No" checked={state.under25 === "no"} onChange={() => setUnder25("no")} />
                                    </div>
                                    {state.errors.under25 && <ErrorMessage message={state.errors.under25} />}
                                </div>

                                {/* CTA */}
                                <button
                                    type="submit"
                                    className="w-full mb-2 flex h-[41px] items-center justify-center gap-2 rounded-[6.75px] py-[10px] px-4 bg-[#3D5FD1] text-white text-[14px] leading-[21px] font-normal hover:bg-[#3453bf] active:bg-[#2d49ab] transition-colors"
                                >
                                    Save &amp; Continue
                                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
                                        <path d="M13 5l7 7-7 7M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </button>

                                <button
                                    type="button"
                                    onClick={onBack}
                                    className="mx-auto block text-center
             [font-family:var(--font-family-Font-1,_'Segoe_UI_Symbol')]
             text-[12.3px] leading-[17.5px] [font-weight:var(--font-weight-400,400)]
             [color:var(--InsuranceBorder-Blue-Ribbon,var(--color-azure-54,#3D5FD1))] hover:underline"
                                >
                                    <span className="inline-flex items-center gap-1">
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            viewBox="0 0 20 18"
                                            className="w-[19px] h-[18px] aspect-[19/18] fill-current"
                                            aria-hidden
                                        >
                                            <path
                                                d="M8.97747 9.00053L12.6191 5.55053L12.0586 5.01953L7.85647 9.00053L12.0586 12.9815L12.6191 12.4505L8.97747 9.00053Z"
                                                fill="currentColor"
                                            />
                                        </svg>
                                        Back
                                    </span>
                                </button>

                            </form>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
};

export default memo(DriverInformation);
