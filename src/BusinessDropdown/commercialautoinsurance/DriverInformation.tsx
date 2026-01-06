import React, { memo, useCallback, useMemo, useReducer, useState } from "react";
import { ArrowRight, ChevronDown, Plus, Trash2 } from "lucide-react";
import { formatBirthDate } from "../../components/shared/ReviewUtils";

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
type State = {
    drivers: Driver[];
    under25: "yes" | "no" | "";
};
type Action =
    | { type: "ADD_DRIVER" }
    | { type: "REMOVE_DRIVER"; id: string }
    | { type: "SET_DRIVER"; id: string; name: keyof Driver; value: string }
    | { type: "SET_UNDER25"; value: "yes" | "no" };

/* ----------------------- Initial ----------------------- */
const initial: State = {
    drivers: [
        { id: id(), fullName: "", dob: "", experience: "", licenseNumber: "", licenseState: "" },
    ],
    under25: "",
};

/* ----------------------- Reducer ----------------------- */
function reducer(s: State, a: Action): State {
    switch (a.type) {
        case "ADD_DRIVER":
            return { ...s, drivers: [...s.drivers, { id: id(), fullName: "", dob: "", experience: "", licenseNumber: "", licenseState: "" }] };
        case "REMOVE_DRIVER":
            return { ...s, drivers: s.drivers.filter((d) => d.id !== a.id) };
        case "SET_DRIVER":
            return {
                ...s,
                drivers: s.drivers.map((d) => (d.id === a.id ? { ...d, [a.name]: a.value } : d)),
            };
        case "SET_UNDER25":
            return { ...s, under25: a.value };
        default:
            return s;
    }
}

/* ----------------------- Tokens / Classes ----------------------- */
const inputCls =
    "h-[33px] w-full self-stretch rounded-[6.75px] border border-[#E5E7EB] bg-white px-3 " +
    "font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] " +
    "placeholder:text-[#99A1AF] outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20";

const labelCls =
    "mb-1  block self-stretch font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] font-normal text-[#101828]";

const smallLabel =
    "mb-1 block self-stretch font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] font-normal text-[#364153]";


const selectBase =
    "h-[33px] self-stretch w-full appearance-none rounded-[6.75px] border border-[#E5E7EB] bg-white " +
    "px-[11.5px] pr-8 text-left font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal text-[#717182] " +
    "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20";

/* ----------------------- Formatting Functions ----------------------- */

const formatName = (value: string): string => {
    // Only allow letters, spaces, hyphens, and apostrophes
    return value.replace(/[^a-zA-Z\s\-']/g, '');
};

const formatExperience = (value: string): string => {
    // Only allow digits, max 2 characters
    return value.replace(/\D/g, '').slice(0, 2);
};

const formatLicenseNumber = (value: string): string => {
    // Allow alphanumeric characters, remove spaces and special chars except hyphens
    return value.replace(/[^a-zA-Z0-9\\-]/g, '').toUpperCase();
};

/* ----------------------- Subcomponents ----------------------- */
type TextInputProps = {
    value: string;
    placeholder?: string;
    onChange: (v: string) => void;
    type?: string;
    className?: string;
    inputMode?: "text" | "search" | "email" | "tel" | "url" | "none" | "numeric" | "decimal";
    maxLength?: number;
    fieldType?: 'name' | 'dob' | 'experience' | 'license' | 'default';
};
const TextInput = memo(function TextInput({ value, placeholder, onChange, type = "text", className, inputMode, maxLength, fieldType = 'default' }: TextInputProps) {
    const handle = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        let newValue = e.target.value;

        // Apply formatting based on field type
        switch (fieldType) {
            case 'name':
                newValue = formatName(newValue);
                break;
            case 'dob':
                newValue = formatBirthDate(newValue);
                break;
            case 'experience':
                newValue = formatExperience(newValue);
                break;
            case 'license':
                newValue = formatLicenseNumber(newValue);
                break;
            default:
                break;
        }

        onChange(newValue);
    }, [onChange, fieldType]);

    return <input className={cx(inputCls, className)} value={value} type={type} placeholder={placeholder} inputMode={inputMode} maxLength={maxLength} onChange={handle} />;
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
    onChange: (name: keyof Driver, value: string) => void;
    onRemove: () => void;
    states: Array<{ label: string; value: string }>;
    errors: Record<string, string>;
    getInputClass: (fieldName: string) => string;
    getSelectClass: (fieldName: string) => string;
};
{/* ── Fieldset ─────────────────────────────────────────── */ }
const DriverFieldset = memo(function DriverFieldset({
    index, driver, onChange, onRemove, states, errors, getInputClass, getSelectClass,
}: DriverFSProps) {
    const set = useCallback(
        (k: keyof Driver) => (v: string) => onChange(k, v),
        [onChange]
    );

    return (
        <fieldset className="relative mt-1 bg-white rounded-lg border border-[#E5E7EB] w-full">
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

            <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2 lg:grid-cols-12">
                {/* Full Name (6) */}
                <div className="sm:col-span-1 lg:col-span-6">
                    <label className={smallLabel}>Full Name</label>
                    <TextInput
                        value={driver.fullName}
                        onChange={set('fullName')}
                        placeholder="John Doe"
                        maxLength={50}
                        fieldType="name"
                        className={getInputClass(`${driver.id}_fullName`)}
                    />
                    {errors[`${driver.id}_fullName`] && <p className="mt-1 text-[10px] text-red-500">{errors[`${driver.id}_fullName`]}</p>}
                </div>

                {/* DOB (3) */}
                <div className="sm:col-span-1 lg:col-span-3">
                    <label className={smallLabel}>DOB</label>
                    <TextInput
                        value={driver.dob}
                        onChange={set('dob')}
                        placeholder="25/12/1990"
                        maxLength={10}
                        fieldType="dob"
                        inputMode="numeric"
                        className={getInputClass(`${driver.id}_dob`)}
                    />
                    {errors[`${driver.id}_dob`] && <p className="mt-1 text-[10px] text-red-500">{errors[`${driver.id}_dob`]}</p>}
                </div>

                {/* Experience (3) */}
                <div className="sm:col-span-1 lg:col-span-3">
                    <label className={smallLabel}>Experience (Years)</label>
                    <TextInput
                        value={driver.experience}
                        onChange={set('experience')}
                        placeholder="10"
                        maxLength={2}
                        fieldType="experience"
                        inputMode="numeric"
                        className={getInputClass(`${driver.id}_experience`)}
                    />
                    {errors[`${driver.id}_experience`] && <p className="mt-1 text-[10px] text-red-500">{errors[`${driver.id}_experience`]}</p>}
                </div>

                {/* License Number (6) */}
                <div className="sm:col-span-1 lg:col-span-6">
                    <label className={smallLabel}>License Number</label>
                    <TextInput
                        value={driver.licenseNumber}
                        onChange={set('licenseNumber')}
                        placeholder="D123456789"
                        maxLength={20}
                        fieldType="license"
                        className={getInputClass(`${driver.id}_licenseNumber`)}
                    />
                    {errors[`${driver.id}_licenseNumber`] && <p className="mt-1 text-[10px] text-red-500">{errors[`${driver.id}_licenseNumber`]}</p>}
                </div>

                {/* License State (6) */}
                <div className="sm:col-span-1 lg:col-span-6">
                    <label className={smallLabel}>License State</label>
                    <div className="relative">
                        <select className={getSelectClass(`${driver.id}_licenseState`)} value={driver.licenseState} onChange={(e) => set('licenseState')(e.target.value)}>
                            <option value="" hidden>
                                Select a state
                            </option>
                            {states.map((o) => (
                                <option key={o.value} value={o.value}>
                                    {o.label}
                                </option>
                            ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-[#98A2B3]" />
                    </div>
                    {errors[`${driver.id}_licenseState`] && <p className="mt-1 text-[10px] text-red-500">{errors[`${driver.id}_licenseState`]}</p>}
                </div>
            </div>
        </fieldset>
    );
});


/* ----------------------- Main Component ----------------------- */
type Props = {
    onBack?: () => void;
    onContinue?: (s: State) => void;
};

const DriverInformation = memo(function DriverInformation({ onBack, onContinue }: Props) {
    const [state, dispatch] = useReducer(reducer, initial);
    const [errors, setErrors] = useState<Record<string, string>>({ /* Empty block */ });

    const states = useMemo(
        () =>
            "AL,AK,AZ,AR,CA,CO,CT,DE,FL,GA,HI,ID,IL,IN,IA,KS,KY,LA,ME,MD,MA,MI,MN,MS,MO,MT,NE,NV,NH,NJ,NM,NY,NC,ND,OH,OK,OR,PA,RI,SC,SD,TN,TX,UT,VT,VA,WA,WV,WI,WY"
                .split(",")
                .map((x) => ({ label: x, value: x })),
        []
    );

    const handleDriverChange = useCallback(
        (id: string) => (name: keyof Driver, value: string) => {
            dispatch({ type: "SET_DRIVER", id, name, value });
            const fieldKey = `${id}_${name}`;
            if (errors[fieldKey]) {
                setErrors(prev => ({ ...prev, [fieldKey]: "" }));
            }
        },
        [errors]
    );

    const addDriver = useCallback(() => dispatch({ type: "ADD_DRIVER" }), []);
    const removeDriver = useCallback((idToRemove: string) => dispatch({ type: "REMOVE_DRIVER", id: idToRemove }), []);
    const setUnder25 = useCallback((v: "yes" | "no") => {
        dispatch({ type: "SET_UNDER25", value: v });
        if (errors.under25) {
            setErrors(prev => ({ ...prev, under25: "" }));
        }
    }, [errors]);

    const validateForm = useCallback(() => {
        const newErrors: Record<string, string> = { /* Empty block */ };

        if (!state.under25) {
            newErrors.under25 = "Please select if any drivers are under 25";
        }

        state.drivers.forEach((driver) => {
            // Full name validation
            if (!driver.fullName.trim()) {
                newErrors[`${driver.id}_fullName`] = "Full name is required";
            } else if (driver.fullName.trim().length < 2) {
                newErrors[`${driver.id}_fullName`] = "Full name must be at least 2 characters";
            } else if (!/^[a-zA-Z\s\-']+$/.test(driver.fullName.trim())) {
                newErrors[`${driver.id}_fullName`] = "Full name should only contain letters, spaces, hyphens, and apostrophes";
            }

            // Date of birth validation
            if (!driver.dob.trim()) {
                newErrors[`${driver.id}_dob`] = "Date of birth is required";
            } else if (!/^\d{2}\/\d{2}\/\d{4}$/.test(driver.dob)) {
                newErrors[`${driver.id}_dob`] = "Please enter date in DD/MM/YYYY format";
            } else {
                const [day, month, year] = driver.dob.split('/').map(Number);
                const birthDate = new Date(year, month - 1, day);
                const today = new Date();
                const age = today.getFullYear() - birthDate.getFullYear();
                const monthDiff = today.getMonth() - birthDate.getMonth();

                if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                    // Adjust age if birthday hasn't occurred this year
                }

                if (age < 16 || age > 100) {
                    newErrors[`${driver.id}_dob`] = "Driver must be between 16 and 100 years old";
                } else if (birthDate > today) {
                    newErrors[`${driver.id}_dob`] = "Date of birth cannot be in the future";
                }
            }

            // Experience validation
            if (!driver.experience.trim()) {
                newErrors[`${driver.id}_experience`] = "Experience is required";
            } else {
                const exp = Number(driver.experience);
                if (isNaN(exp) || exp < 0 || exp > 80) {
                    newErrors[`${driver.id}_experience`] = "Please enter valid years of experience (0-80)";
                }
            }

            // License number validation
            if (!driver.licenseNumber.trim()) {
                newErrors[`${driver.id}_licenseNumber`] = "License number is required";
            } else if (driver.licenseNumber.trim().length < 3) {
                newErrors[`${driver.id}_licenseNumber`] = "License number must be at least 3 characters";
            } else if (!/^[A-Z0-9\\-]+$/.test(driver.licenseNumber)) {
                newErrors[`${driver.id}_licenseNumber`] = "License number should only contain letters, numbers, and hyphens";
            }

            // License state validation
            if (!driver.licenseState) {
                newErrors[`${driver.id}_licenseState`] = "License state is required";
            }
        });

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }, [state.under25, state.drivers]);

    const handleContinue = useCallback(() => {
        if (validateForm()) {
            onContinue?.(state);
        }
    }, [onContinue, state, validateForm]);

    const getInputClass = (fieldName: string) => {
        return errors[fieldName] ? inputCls.replace("border-[#E5E7EB]", "border-red-500") : inputCls;
    };

    const getSelectClass = (fieldName: string) => {
        return errors[fieldName] ? selectBase.replace("border-[#E5E7EB]", "border-red-500") : selectBase;
    };

    return (
        <div className="min-h-screen">
            <div className="mx-auto max-w-[688px] px-4 sm:px-6 lg:px-8">
                {/* Title */}
                <h1 className="self-stretch text-center font-['Segoe_UI_Symbol'] text-[24px] leading-[28px] sm:text-[28px] sm:leading-[32px] lg:text-[31.5px] lg:leading-[35px] font-normal text-[#101828]">
                    Driver Information
                </h1>
                <p className="mt-1 text-center font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px] font-normal text-[#009689]">
                    Driver details and experience
                </p>

                {/* Card */}
                <section className="mt-5 w-full max-w-[588px] mx-auto flex flex-col items-start gap-[8px] sm:gap-[10px] self-stretch rounded-[12.75px] bg-white p-4 sm:p-6 lg:p-[28px] pt-4 sm:pt-6 lg:pt-[27px] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]">
                    {/* Header row with add */}
                    {/* ── Header row ───────────────────────────────────────── */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 w-full">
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
                            <span className="hidden sm:inline">Add Driver Info</span>
                            <span className="sm:hidden">Add Driver</span>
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
                            errors={errors}
                            getInputClass={getInputClass}
                            getSelectClass={getSelectClass}
                        />
                    ))}

                    {/* Under 25? */}
                    <div className="mt-4 w-full">
                        <label className={labelCls}>Any Drivers Under Age 25?</label>
                        <div className="grid grid-cols-1 gap-2 sm:gap-3 sm:grid-cols-2 w-full">
                            <SegRadio label="Yes" checked={state.under25 === "yes"} onChange={() => setUnder25("yes")} />
                            <SegRadio label="No" checked={state.under25 === "no"} onChange={() => setUnder25("no")} />
                        </div>
                        {errors.under25 && <p className="mt-1 text-[11px] text-red-500">{errors.under25}</p>}
                    </div>

                    {/* CTA */}
                    <div className="mt-6 w-full">
                        <button
                            type="button"
                            onClick={handleContinue}
                            className="flex h-[41px] w-full items-center justify-center gap-[1px] self-stretch rounded-[6.75px] bg-[#3D5FD1] px-4 sm:px-8 lg:px-[194px] py-[10px] font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] leading-[19px] sm:leading-[21px] font-normal text-white transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-[#3D5FD1]/20"
                        >
                            Save & Continue <ArrowRight className="ml-2 h-3 w-3 sm:h-4 sm:w-4" />
                        </button>

                        <button
                            type="button"
                            onClick={onBack}
                            className="mx-auto mt-2 inline-flex w-full items-center justify-center gap-1 text-center font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px] font-normal text-[#3D5FD1] underline-offset-2 hover:underline focus:outline-none"
                        >
                            <svg viewBox="0 0 20 18" className="h-[16px] w-[18px] sm:h-[18px] sm:w-[20px]" aria-hidden="true">
                                <path d="M8.97699 9.00053L12.6187 5.55053L12.0582 5.01953L7.85599 9.00053L12.0582 12.9815L12.6187 12.4505L8.97699 9.00053Z" fill="currentColor" />
                            </svg>
                            Back
                        </button>
                    </div>
                </section>

                {/* subtle base shadow tint (visual depth, optional) */}
                <div className="mx-auto mt-5 h-6 w-full max-w-[880px] rounded-b-2xl bg-gradient-to-b from-transparent to-black/5 opacity-20 blur-[2px] hidden sm:block" />
            </div>
        </div>
    );
});

export default DriverInformation;
