import { memo, useCallback, useMemo, useReducer, useState } from "react";
import { ArrowRight, Info } from "lucide-react";
import {
    validateDateFormat,
    validateCarrierName,
    validateDescription,
    validateRequired
} from "../../components/shared/ValidationUtils";

/* ─────────────────────────────────────────────────────────
   Utilities
   ───────────────────────────────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

/* ─────────────────────────────────────────────────────────
   Tokens (consistent with previous screens)
   ───────────────────────────────────────────────────────── */
const titleCls =
    "self-stretch text-center font-['Segoe_UI_Symbol'] text-[31.5px] sm:text-[28px] md:text-[31.5px] leading-[35px] font-normal text-[#101828]";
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
    "mx-auto w-full max-w-[588px] self-stretch flex flex-col items-start gap-[13px] rounded-[12.75px] bg-white p-[16px] sm:p-[28px] pt-[20px] sm:pt-[27px] " +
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

type ValidationErrors = {
    startDate?: string;
    expirationDate?: string;
    previousInsurer?: string;
    incidentDesc?: string;
    coverageLimit?: string;
    deductible?: string;
    complianceReqs?: string;
    vendors?: string;
    specialNotes?: string;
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
    value,
    onChange,
    name,
    labelId,
}: {
    value: YesNo;
    onChange: (v: YesNo) => void;
    name: string;
    labelId?: string;
}) {
    const base =
        "inline-flex h-[33px] w-full items-center justify-between rounded-[6.75px] border px-3 cursor-pointer " +
        "font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] transition-colors " +
        "focus:outline-none focus:ring-2 focus:ring-[#3D5FD1]/20";
    const active = "border-[#8EC5FF] bg-white text-[#3D5FD1]";
    const idle = "border-[#E5E7EB] bg-[#F9FAFB] text-[#717182]";

    return (
        <div className="flex gap-[8px] sm:gap-[13px] w-full" role="radiogroup" aria-labelledby={labelId}>
            {(["yes", "no"] as const).map((v) => {
                const isActive = value === v;
                return (
                    <button
                        key={v}
                        type="button"
                        role="radio"
                        aria-checked={isActive}
                        name={name}
                        onClick={() => onChange(v)}
                        className={cx(base, isActive ? active : idle)}
                    >
                        <span className="capitalize">{v}</span>
                        <span
                            className={cx(
                                "inline-flex h-[18px] w-[18px] items-center justify-center rounded-full border",
                                isActive ? "border-[#3D5FD1]" : "border-[#D1D5DB]"
                            )}
                        >
                            <span className={cx("h-[10px] w-[10px] rounded-full", isActive ? "bg-[#3D5FD1]" : "bg-transparent")} />
                        </span>
                    </button>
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
    error,
    required,
}: {
    id?: string;
    label: string;
    value: string;
    onChange: (v: string) => void;
    options: string[];
    error?: string;
    required?: boolean;
}) {
    return (
        <div className="w-full">
            <label htmlFor={id} className={labelCls}>{label}{required && " *"}</label>
            <div className="relative">
                <select
                    id={id}
                    className={cx(
                        "h-[33px] w-full appearance-none rounded-[6.75px] border bg-white px-[11.5px] pr-[36px] text-left font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#101828] outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100",
                        error ? "border-red-500" : "border-[#E5E7EB]"
                    )}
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
            {error && (
                <p className="mt-1 text-[12px] text-red-500">{error}</p>
            )}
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
    const [errors, setErrors] = useState<ValidationErrors>({ /* Empty block */ });

    // Format date input (DD/MM/YYYY)
    const formatDate = useCallback((value: string): string => {
        const cleaned = value.replace(/[^0-9]/g, '');
        if (cleaned.length <= 2) return cleaned;
        if (cleaned.length <= 4) return `${cleaned.slice(0, 2)}/${cleaned.slice(2)}`;
        return `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}/${cleaned.slice(4, 8)}`;
    }, []);

    const setField = useCallback((name: keyof FormState, value: FormState[keyof FormState]) => {
        let processedValue = value;

        // Apply date formatting for date fields
        if ((name === 'startDate' || name === 'expirationDate') && typeof value === 'string') {
            processedValue = formatDate(value);
        }

        dispatch({ type: "set", name, value: processedValue });

        // Clear errors when user starts typing
        if (errors[name as keyof ValidationErrors]) {
            setErrors(prev => ({ ...prev, [name]: undefined }));
        }

        // Clear conditional field errors and values
        if (name === 'priorCoverage' && value === 'no') {
            dispatch({ type: "set", name: 'previousInsurer', value: '' });
            dispatch({ type: "set", name: 'expirationDate', value: '' });
            setErrors(prev => ({ ...prev, previousInsurer: undefined, expirationDate: undefined }));
        }

        if (name === 'priorIncidents' && value === 'no') {
            dispatch({ type: "set", name: 'incidentDesc', value: '' });
            setErrors(prev => ({ ...prev, incidentDesc: undefined }));
        }
    }, [errors, formatDate]);

    const validateForm = useCallback((): boolean => {
        const newErrors: ValidationErrors = { /* Empty block */ };

        // Validate start date (required)
        if (!state.startDate.trim()) {
            newErrors.startDate = "Coverage start date is required";
        } else {
            const startResult = validateDateFormat(state.startDate, { allowPast: false });
            if (!startResult.isValid) {
                newErrors.startDate = startResult.error === "Date cannot be in the past"
                    ? "Start date cannot be in the past"
                    : "Please enter a valid date in DD/MM/YYYY format";
            }
        }

        // Validate prior coverage fields
        if (state.priorCoverage === "yes") {
            const insurerError = validateCarrierName(state.previousInsurer, true);
            if (insurerError) {
                if (insurerError === "Carrier name is required") {
                    newErrors.previousInsurer = "Previous insurer name is required";
                } else if (insurerError.includes("at least 2 characters")) {
                    newErrors.previousInsurer = "Insurer name must be at least 2 characters";
                } else {
                    newErrors.previousInsurer = insurerError;
                }
            }

            if (state.expirationDate) {
                const expiryResult = validateDateFormat(state.expirationDate, { allowFuture: true });
                if (!expiryResult.isValid) {
                    newErrors.expirationDate = "Please enter a valid expiration date in DD/MM/YYYY format";
                }
            }
        }

        // Validate prior incidents description
        if (state.priorIncidents === "yes") {
            const descError = validateDescription(state.incidentDesc, "Incident description", {
                required: true,
                minLength: 20,
                maxLength: 1000
            });
            if (descError) {
                if (descError === "Incident description is required") {
                    newErrors.incidentDesc = "Please describe the prior incidents";
                } else if (descError.includes("at least 20 characters")) {
                    newErrors.incidentDesc = "Incident description must be a minimum 20 characters";
                } else if (descError.includes("cannot exceed")) {
                    newErrors.incidentDesc = "Incident description cannot exceed maximum 1000 characters";
                } else {
                    newErrors.incidentDesc = descError;
                }
            }
        }

        // Validate coverage limit and deductible
        const limitError = validateRequired(state.coverageLimit, "Coverage limit");
        if (limitError) newErrors.coverageLimit = limitError;

        const deductibleError = validateRequired(state.deductible, "Deductible");
        if (deductibleError) newErrors.deductible = deductibleError;

        // Validate optional fields if provided
        const complianceError = validateDescription(state.complianceReqs, "Compliance requirements", { maxLength: 500 });
        if (complianceError) {
            newErrors.complianceReqs = complianceError.includes("cannot exceed")
                ? "Compliance requirements description is too long (maximum 500 characters)"
                : complianceError;
        }

        const vendorsError = validateDescription(state.vendors, "Vendors description", { maxLength: 500 });
        if (vendorsError) {
            newErrors.vendors = vendorsError.includes("cannot exceed")
                ? "Vendors description is too long (maximum 500 characters)"
                : vendorsError;
        }

        const notesError = validateDescription(state.specialNotes, "Special notes", { maxLength: 500 });
        if (notesError) {
            newErrors.specialNotes = notesError.includes("cannot exceed")
                ? "Special notes is too long (maximum 500 characters)"
                : notesError;
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }, [state]);

    const handleContinue = useCallback(() => {
        if (validateForm()) {
            onContinue?.(state);
        }
    }, [validateForm, onContinue, state]);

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
                            <label id="priorCoverage-label" className={labelCls}>Prior Cyber Insurance Coverage?</label>
                            <span className="font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#99A1AF]">(Optional)</span>
                        </div>
                        <SegmentedYesNo
                            name="Prior Cyber Insurance Coverage"
                            value={state.priorCoverage}
                            onChange={(v) => {
                                setField("priorCoverage", v);
                                // Clear related fields when switching to "no"
                                if (v === "no") {
                                    setField("previousInsurer", "");
                                    setField("expirationDate", "");
                                }
                            }}
                            labelId="priorCoverage-label"
                        />
                    </div>

                    {/* Previous insurer + expiration date */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 w-full">
                        <div>
                            <label htmlFor="previousInsurer" className={labelCls}>Previous Insurer{state.priorCoverage === "yes" && " *"}</label>
                            <input
                                id="previousInsurer"
                                className={cx(
                                    inputCls,
                                    errors.previousInsurer ? "border-red-500" : ""
                                )}
                                placeholder="Enter insurer name"
                                value={state.previousInsurer}
                                disabled={state.priorCoverage === "no"}
                                onChange={(e) => setField("previousInsurer", e.target.value)}
                            />
                            {errors.previousInsurer && (
                                <p className="mt-1 text-[12px] text-red-500">{errors.previousInsurer}</p>
                            )}
                        </div>
                        <div>
                            <label htmlFor="expirationDate" className={labelCls}>Current Policy Expiration Date</label>
                            <input
                                id="expirationDate"
                                className={cx(
                                    inputCls,
                                    errors.expirationDate ? "border-red-500" : ""
                                )}
                                placeholder="DD/MM/YYYY"
                                value={state.expirationDate}
                                disabled={state.priorCoverage === "no"}
                                onChange={(e) => setField("expirationDate", e.target.value)}
                            />
                            {errors.expirationDate && (
                                <p className="mt-1 text-[12px] text-red-500">{errors.expirationDate}</p>
                            )}
                        </div>
                    </div>

                    {/* Prior incidents (Yes/No) */}
                    <div className="w-full">
                        <label id="priorIncidents-label" className={labelCls}>Any Prior Cyber Incidents or Breaches?</label>
                        <SegmentedYesNo
                            name="Prior Incidents"
                            value={state.priorIncidents}
                            onChange={(v) => {
                                setField("priorIncidents", v);
                                // Clear incident description when switching to "no"
                                if (v === "no") {
                                    setField("incidentDesc", "");
                                }
                            }}
                            labelId="priorIncidents-label"
                        />
                    </div>

                    {/* Incident description */}
                    <div className="w-full">
                        <label htmlFor="incidentDesc" className={labelCls}>Description of Past Incidents{state.priorIncidents === "yes" && " *"}</label>
                        <textarea
                            id="incidentDesc"
                            className={cx(
                                textAreaCls,
                                errors.incidentDesc ? "border-red-500" : ""
                            )}
                            placeholder="Describe the cyber incidents (date, type of attack, impact, resolution, etc.)"
                            value={state.incidentDesc}
                            maxLength={1000}
                            disabled={state.priorIncidents === "no"}
                            onChange={(e) => setField("incidentDesc", e.target.value)}
                        />
                        <div className="flex justify-between items-center mt-1">
                            {errors.incidentDesc && <p className="text-red-500 text-xs">{errors.incidentDesc}</p>}
                            {state.priorIncidents === "yes" && (
                                <p className="text-gray-400 text-xs ml-auto">{state.incidentDesc.length}/1000</p>
                            )}
                        </div>
                    </div>

                    {/* Start date */}
                    <div className="w-full">
                        <label htmlFor="startDate" className={labelCls}>Desired Coverage Start Date *</label>
                        <input
                            id="startDate"
                            className={cx(
                                inputCls,
                                errors.startDate ? "border-red-500" : ""
                            )}
                            placeholder="DD/MM/YYYY"
                            value={state.startDate}
                            onChange={(e) => setField("startDate", e.target.value)}
                        />
                        {errors.startDate && (
                            <p className="mt-1 text-[12px] text-red-500">{errors.startDate}</p>
                        )}
                    </div>

                    {/* Limit + Deductible */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 w-full">
                        <SelectField
                            id="coverageLimit"
                            label="Desired Coverage Limit"
                            value={state.coverageLimit}
                            onChange={(v) => setField("coverageLimit", v)}
                            options={limitOptions}
                            error={errors.coverageLimit}
                            required
                        />
                        <SelectField
                            id="deductible"
                            label="Desired Deductible"
                            value={state.deductible}
                            onChange={(v) => setField("deductible", v)}
                            options={deductibleOptions}
                            error={errors.deductible}
                            required
                        />
                    </div>

                    {/* Compliance requirements (Optional) with tooltip icon */}
                    <div className="w-full">
                        <div className="flex items-baseline gap-[6px]">
                            <label htmlFor="complianceReqs" className={labelCls}>Regulatory or Compliance Requirements</label>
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
                            className={cx(
                                textAreaCls,
                                errors.complianceReqs ? "border-red-500" : ""
                            )}
                            placeholder="List any regulatory or compliance requirements (HIPAA, PCI-DSS, GDPR, SOX, etc.)"
                            value={state.complianceReqs}
                            maxLength={500}
                            onChange={(e) => setField("complianceReqs", e.target.value)}
                        />
                        <div className="flex justify-between items-center mt-1">
                            {errors.complianceReqs && <p className="text-red-500 text-xs">{errors.complianceReqs}</p>}
                            <p className="text-gray-400 text-xs ml-auto">{state.complianceReqs.length}/500</p>
                        </div>
                    </div>

                    {/* Vendors (Optional) */}
                    <div className="w-full">
                        <div className="flex items-baseline gap-2">
                            <label htmlFor="vendors" className={labelCls}>Third-Party Vendors with Data Access</label>
                            <span className="font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#99A1AF]">(Optional)</span>
                        </div>
                        <textarea
                            id="vendors"
                            className={cx(
                                textAreaCls,
                                errors.vendors ? "border-red-500" : ""
                            )}
                            placeholder="List third-party vendors, contractors, or partners with data access"
                            value={state.vendors}
                            maxLength={500}
                            onChange={(e) => setField("vendors", e.target.value)}
                        />
                        <div className="flex justify-between items-center mt-1">
                            {errors.vendors && <p className="text-red-500 text-xs">{errors.vendors}</p>}
                            <p className="text-gray-400 text-xs ml-auto">{state.vendors.length}/500</p>
                        </div>
                    </div>

                    {/* Continuity plan (Yes/No) */}
                    <div className="w-full">
                        <label id="continuityPlan-label" className={labelCls}>Business Continuity or Incident Response Plan?</label>
                        <SegmentedYesNo
                            name="Continuity Plan"
                            value={state.continuityPlan}
                            onChange={(v) => setField("continuityPlan", v)}
                            labelId="continuityPlan-label"
                        />
                    </div>

                    {/* Special notes (Optional) */}
                    <div className="w-full">
                        <div className="flex items-baseline gap-2">
                            <label htmlFor="specialNotes" className={labelCls}>Special Requirements or Notes</label>
                            <span className="font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#99A1AF]">(Optional)</span>
                        </div>
                        <textarea
                            id="specialNotes"
                            className={cx(
                                textAreaCls,
                                errors.specialNotes ? "border-red-500" : ""
                            )}
                            placeholder="Describe any special requirements, unique risks, or additional coverage needs"
                            value={state.specialNotes}
                            maxLength={500}
                            onChange={(e) => setField("specialNotes", e.target.value)}
                        />
                        <div className="flex justify-between items-center mt-1">
                            {errors.specialNotes && <p className="text-red-500 text-xs">{errors.specialNotes}</p>}
                            <p className="text-gray-400 text-xs ml-auto">{state.specialNotes.length}/500</p>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="w-full">
                        <button
                            type="button"
                            onClick={handleContinue}
                            className="flex h-[41px] w-full items-center justify-center gap-[1px] self-stretch
                                 rounded-[6.75px] bg-[#3D5FD1] px-4 sm:px-[194px] py-[10px]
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