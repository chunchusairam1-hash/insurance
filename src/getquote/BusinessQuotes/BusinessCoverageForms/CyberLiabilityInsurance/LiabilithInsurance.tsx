import React, { memo, useCallback, useMemo, useReducer } from "react";
import { ArrowRight, Info } from "lucide-react";

import DataTechnologyAssessment from "./DataTechnologyAssessment";
import CybersecurityMeasures from "./CybersecurityMeasures";
import CoveragePreferences from "./CoveragePreferences";
import ConsentSubmit from "./SubmitPage";
import HeaderBar from "../../../../components/HeadersBar";
import StepProgressBar from "../../../../components/StepProgressBar";
import StatsSatisfaction from "../../../../components/StatsSatisfaction";
// <- update path if needed

/* ─────────────────────────────────────────────────────────
   Utilities / Types
   ───────────────────────────────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

type FormState = {
    businessName: string;
    contactName: string;
    contactEmail: string;
    contactPhone: string;
    street: string;
    city: string;
    state: string;
    zip: string;
    website: string;
    industry: string;
    entityType: string;
    ein: string;
    yearsInBusiness: string;
    employees: string;
    annualRevenue: string;
};

type Action =
    | { type: "SET"; name: keyof FormState; value: string }
    | { type: "RESET" };

const initialForm: FormState = {
    businessName: "",
    contactName: "",
    contactEmail: "",
    contactPhone: "",
    street: "",
    city: "",
    state: "",
    zip: "",
    website: "",
    industry: "",
    entityType: "",
    ein: "",
    yearsInBusiness: "",
    employees: "",
    annualRevenue: "",
};

function reducer(state: FormState, action: Action): FormState {
    switch (action.type) {
        case "SET":
            return { ...state, [action.name]: action.value };
        case "RESET":
            return initialForm;
        default:
            return state;
    }
}

/* ─────────────────────────────────────────────────────────
   Tokens (Typography, Spacing)
   ───────────────────────────────────────────────────────── */
const titleCls =
    "self-stretch text-center font-['Segoe_UI_Symbol'] text-[24px] leading-[28px] " +
    "sm:text-[31.5px] sm:leading-[35px] font-normal text-[#101828]";
const noteGreenCls =
    "text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#009689]";
const labelCls =
    "block font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#364153] mb-1";
const inputCls =
    "h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white px-3 " +
    "font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] " +
    "placeholder:text-[#717182] outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";
const selectCls =
    "h-[33px] w-full appearance-none rounded-[6.75px] border border-[#E5E7EB] bg-white " +
    "px-[11.5px] pr-[36px] text-left font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#717182] " +
    "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";
const cardCls =
    "mx-auto w-full max-w-[588px] flex flex-col items-start gap-[5px] rounded-[12.75px] bg-white " +
    "p-[28px] pt-[27px] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),_0_8px_10px_-6px_rgba(0,0,0,0.10)]";

/* ─────────────────────────────────────────────────────────
   Satisfaction strip
   ───────────────────────────────────────────────────────── */


/* ─────────────────────────────────────────────────────────
   Screen 0: Business Information
   ───────────────────────────────────────────────────────── */
type ScreenProps = {
    state: FormState;
    set(name: keyof FormState, value: string): void;
    onContinue(): void;
};

const BusinessInformation = memo(function BusinessInformation({ state, set, onContinue }: ScreenProps) {
    const onChange = useCallback(
        (name: keyof FormState) =>
            (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
                set(name, e.target.value),
        [set]
    );

    return (
        <main className="mx-auto w-full max-w-[1080px] px-4 pb-12 pt-3">
            <div className={cardCls}>
                {/* Row 1 */}
                <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <label htmlFor="businessName" className={labelCls}>Business Name</label>
                        <input id="businessName" className={inputCls} value={state.businessName} onChange={onChange("businessName")} />
                    </div>
                    <div>
                        <label htmlFor="contactName" className={labelCls}>Contact Name</label>
                        <input id="contactName" className={inputCls} value={state.contactName} onChange={onChange("contactName")} />
                    </div>

                    {/* Row 2 */}
                    <div className="w-full">
                        <div className="flex items-center gap-[6px]">
                            <label htmlFor="contactEmail" className={labelCls}>Contact Email</label>
                            <span className="relative inline-flex items-center group outline-none" tabIndex={0} aria-label="Sends quotes & documents">
                                <Info className="h-3 w-3 mb-1 text-gray-400" aria-hidden />
                                <span
                                    role="tooltip"
                                    className="pointer-events-none absolute bottom-full right-0 z-20 mb-2 h-[28px] w-44
                                     origin-bottom-right rounded-md bg-gray-900 px-2 py-1 text-[11px] leading-[14px] text-white shadow-lg
                                     opacity-0 scale-95 transition group-hover:opacity-100 group-hover:scale-100
                                     group-focus-visible:opacity-100 group-focus-visible:scale-100
                                     after:absolute after:top-full after:right-2 after:border-[6px] after:border-transparent after:border-t-gray-900"
                                >
                                    Used to send quotes & docs
                                </span>
                            </span>
                        </div>
                        <input id="contactEmail" type="email" className={inputCls} value={state.contactEmail} onChange={onChange("contactEmail")} />
                    </div>

                    <div>
                        <label htmlFor="contactPhone" className={labelCls}>Contact Phone</label>
                        <div className="flex h-[33px] overflow-hidden rounded-[6.75px] border border-[#E5E7EB] bg-white">
                            <span className="flex w-[32px] items-center justify-center border-r border-gray-200 bg-[#F9FAFB] font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#99A1AF]">
                                +1
                            </span>
                            <input
                                id="contactPhone"
                                type="tel"
                                className="h-full flex-1 border-0 bg-transparent px-3 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] outline-none"
                                placeholder="(555) 123-4567"
                                value={state.contactPhone}
                                onChange={onChange("contactPhone")}
                            />
                        </div>
                    </div>
                </div>

                {/* Row 3: Address */}
                <div className="mt-3 grid w-full grid-cols-1 gap-2 sm:grid-cols-4">
                    <label className={cx("col-span-1 sm:col-span-4", labelCls)}>Business Address</label>

                    <div className="col-span-1">
                        <input id="street" className={inputCls} placeholder="Street Address" value={state.street} onChange={onChange("street")} />
                    </div>
                    <div className="col-span-1">
                        <input id="city" className={inputCls} placeholder="City" value={state.city} onChange={onChange("city")} />
                    </div>

                    <div className="relative col-span-1">
                        <select id="state" className={cx(selectCls, "w-full appearance-none pr-8")} value={state.state} onChange={onChange("state")}>
                            <option value="" disabled hidden>
                                Select State
                            </option>
                            {[
                                "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA", "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA",
                                "ME", "MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ", "NM", "NY", "NC", "ND", "OH", "OK",
                                "OR", "PA", "RI", "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY",
                            ].map((st) => (
                                <option key={st} value={st}>
                                    {st}
                                </option>
                            ))}
                        </select>
                        <svg
                            className="pointer-events-none absolute right-[11.5px] top-1/2 h-[14px] w-[14px] -translate-y-1/2 text-[#717182] opacity-50"
                            viewBox="0 0 15 15"
                            fill="none"
                        >
                            <path d="M4 5.75L7.5 9.25L11 5.75" stroke="currentColor" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </div>

                    <div className="col-span-1">
                        <input id="zip" className={inputCls} placeholder="Zip Code" value={state.zip} onChange={onChange("zip")} />
                    </div>
                </div>

                {/* Row 3.5: Website URL (Optional) */}
                <div className="mt-3 w-full">
                    <div className="flex items-center gap-2">
                        <label htmlFor="website" className={labelCls}>Website URL</label>
                        <span className="font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#99A1AF]">(Optional)</span>
                    </div>
                    <input
                        id="website"
                        className={inputCls}
                        placeholder="www.yourwebsiteurl.com"
                        value={state.website}
                        onChange={onChange("website")}
                    />
                </div>

                {/* Row 4: Types */}
                <div className="mt-3 grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <label htmlFor="industry" className={labelCls}>Type of Business/Industry</label>
                        <div className="relative">
                            <select id="industry" className={selectCls} value={state.industry} onChange={onChange("industry")}>
                                <option value="" disabled hidden>
                                    Select Business Type
                                </option>
                                {[
                                    "Retail",
                                    "Restaurant",
                                    "Contractor/Trades",
                                    "Professional Services",
                                    "Tech/Software",
                                    "Manufacturer",
                                    "Other",
                                ].map((t) => (
                                    <option key={t} value={t}>
                                        {t}
                                    </option>
                                ))}
                            </select>
                            <svg
                                className="pointer-events-none absolute right-[11.5px] top-1/2 h-[14px] w-[14px] -translate-y-1/2 text-[#717182] opacity-50"
                                viewBox="0 0 15 15"
                                fill="none"
                            >
                                <path d="M4 5.75L7.5 9.25L11 5.75" stroke="currentColor" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center gap-2">
                            <label htmlFor="entityType" className={labelCls}>Business Entity Type</label>
                            <span className="font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#99A1AF]">(Optional)</span>
                        </div>
                        <div className="relative">
                            <select id="entityType" className={selectCls} value={state.entityType} onChange={onChange("entityType")}>
                                <option value="" disabled hidden>
                                    Select Business Type
                                </option>
                                {["LLC", "S-Corp", "C-Corp", "Sole Proprietor", "Partnership"].map((t) => (
                                    <option key={t} value={t}>
                                        {t}
                                    </option>
                                ))}
                            </select>
                            <svg
                                className="pointer-events-none absolute right-[11.5px] top-1/2 h-[14px] w-[14px] -translate-y-1/2 text-[#717182] opacity-50"
                                viewBox="0 0 15 15"
                                fill="none"
                            >
                                <path d="M4 5.75L7.5 9.25L11 5.75" stroke="currentColor" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </div>
                    </div>
                </div>

                {/* Row 5 */}
                <div className="mt-3 grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <label htmlFor="yearsInBusiness" className={labelCls}>Years in Business</label>
                        <input id="yearsInBusiness" className={inputCls} placeholder="Enter Years" value={state.yearsInBusiness} onChange={onChange("yearsInBusiness")} />
                    </div>
                    <div>
                        <label htmlFor="annualRevenue" className={labelCls}>Annual Revenue</label>
                        <div className="flex h-[33px] overflow-hidden rounded-[6.75px] border border-[#E5E7EB] bg-white">
                            <span className="flex w-[32px] items-center justify-center border-r border-gray-200 bg-[#F9FAFB] font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#99A1AF]">
                                $
                            </span>
                            <input
                                id="annualRevenue"
                                className="h-full flex-1 border-0 bg-transparent px-3 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] outline-none"
                                placeholder="250,000"
                                value={state.annualRevenue}
                                onChange={onChange("annualRevenue")}
                            />
                        </div>
                    </div>
                </div>

                {/* Row 6 */}
                <div className="mt-3 grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <label htmlFor="employees" className={labelCls}>Number of Employees</label>
                        <div className="relative">
                            <select id="employees" className={selectCls} value={state.employees} onChange={onChange("employees")}>
                                <option value="" disabled hidden>
                                    Select Employees
                                </option>
                                {["1-9 Employees", "10-50 Employees", "51-200 Employees", "200+ Employees"].map((b) => (
                                    <option key={b} value={b}>
                                        {b}
                                    </option>
                                ))}
                            </select>
                            <svg
                                className="pointer-events-none absolute right-[11.5px] top-1/2 h-[14px] w-[14px] -translate-y-1/2 text-[#717182] opacity-50"
                                viewBox="0 0 15 15"
                                fill="none"
                            >
                                <path d="M4 5.75L7.5 9.25L11 5.75" stroke="currentColor" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </div>
                    </div>


                </div>

                {/* CTA */}
                <button
                    type="button"
                    onClick={onContinue}
                    className="mt-4 flex h-[41px] w-full items-center justify-center gap-[1px] rounded-[6.75px] bg-[#3D5FD1] px-4 py-[10px] text-white
                     font-['Segoe_UI_Symbol'] text-[14px] leading-[21px] font-[400]
                     transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-blue-100"
                >
                    Get Started <ArrowRight className="ml-2 h-4 w-4" />
                </button>

                <p className={cx("mt-2 w-full flex items-center justify-center gap-1", noteGreenCls)}>
                    <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden>
                        <path
                            d="M10.318 8.594l1.01 5.684c.011.067.001.136-.028.197a.39.39 0 0 1-.134.147.37.37 0 0 1-.194.044.38.38 0 0 1-.185-.074L8.401 12.8a.666.666 0 0 0-.4-.133.666.666 0 0 0-.399.133L5.213 14.59a.38.38 0 0 1-.185.075.37.37 0 0 1-.194-.044.39.39 0 0 1-.134-.147.38.38 0 0 1-.028-.197l1.01-5.684"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                        <path d="M8 9.334a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Only certified expert will assist you
                </p>
            </div>

            {/* Legal */}
            <p className="mx-auto mt-4 max-w-[720px] text-center font-normal font-['Segoe UI Symbol'] text-[12.3px] leading-[17.5px] text-[#009689]">
                By clicking, you agree to our{" "}
                <a href="#" className="text-[#3D5FD1] underline">
                    Privacy Policy
                </a>
                ,{" "}
                <a href="#" className="text-[#3D5FD1] underline">
                    Terms of Use
                </a>{" "}
                &amp;{" "}
                <a href="#" className="text-[#3D5FD1] underline">
                    Disclaimers
                </a>
                .
            </p>
        </main>
    );
});

/* ─────────────────────────────────────────────────────────
   Placeholder screens to complete flow
   ───────────────────────────────────────────────────────── */

/* ─────────────────────────────────────────────────────────
   Main Page Wrapper (Default Export)
   ───────────────────────────────────────────────────────── */
export default function CyberLiabilityIntake() {
    const [step, setStep] = React.useState(0);
    const [state, dispatch] = useReducer(reducer, initialForm);

    const setField = useCallback((name: keyof FormState, value: string) => {
        dispatch({ type: "SET", name, value });
    }, []);

    const titleSpan = useMemo(
        () => (
            <>
                Who needs <span className="text-[#3D5FD1]">Cyber Liability Insurance?</span>
            </>
        ),
        []
    );

    return (
        <>
            <HeaderBar />
            <div className="min-h-[1248px] bg-[#F9FAFB]">
                <StepProgressBar currentStep={step} />

                {step === 0 && (
                    <>
                        <div className="mx-auto mt-3 max-w-[1080px] px-4">
                            <h1 className={titleCls}>{titleSpan}</h1>
                            <p className={cx("mt-1 flex items-center justify-center gap-1", noteGreenCls)}>
                                <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" aria-hidden>
                                    <g clipPath="url(#clip0)">
                                        <path d="M6 3V6L8 7M11 6A5 5 0 1 1 1 6a5 5 0 0 1 10 0Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
                                    </g>
                                    <defs>
                                        <clipPath id="clip0">
                                            <rect width="12" height="12" />
                                        </clipPath>
                                    </defs>
                                </svg>
                                Est. 2 minutes
                            </p>
                        </div>
                        <BusinessInformation state={state} set={setField} onContinue={() => setStep(1)} />
                        <StatsSatisfaction />
                    </>
                )}

                {step === 1 && (
                    <DataTechnologyAssessment onBack={() => setStep(0)} onNext={() => setStep(2)} />


                )}

                {step === 2 && (
                    <CybersecurityMeasures onBack={() => setStep(1)} onNext={() => setStep(3)} />


                )}

                {step === 3 && (
                    <CoveragePreferences onBack={() => setStep(2)} onContinue={() => setStep(4)} />


                )}

                {step === 4 && (
                    <ConsentSubmit
                        formData={{
                            businessInfo: {
                                businessName: state.businessName,
                                establishedYear: state.yearsInBusiness,
                                businessType: state.industry,
                                industry: state.industry,
                                contactName: state.contactName,
                                contactEmail: state.contactEmail,
                                contactPhone: state.contactPhone,
                                federalTaxId: state.ein,
                                numberOfEmployees: state.employees,
                                annualRevenue: state.annualRevenue,
                                streetAddress: state.street,
                                city: state.city,
                                state: state.state,
                                zipCode: state.zip,
                            }
                        }}
                        onBack={() => setStep(3)}
                        onContinue={() => alert("Form submitted successfully!")}
                        onSetStep={setStep}
                    />

                )}
            </div>
        </>
    );
}
