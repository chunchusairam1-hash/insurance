import { ArrowRight } from "lucide-react";
import React, { useId, useState } from "react";

/**
 * Claims & Insurance History
 * - React + TypeScript + Tailwind CSS
 * - Single-file, drop-in component
 * - Pixel-conscious spacing, rounded corners, soft shadow
 * - Accessible radio groups (Yes/No)
 */

type YesNo = "yes" | "no";

interface ClaimsInsuranceFormValues {
    mvrViolations: YesNo | null;
    violationDescription: string;
    accidentsClaims: YesNo | null;
    accidentsDescription: string;
    hasCurrentAutoInsurance: YesNo | null;
    currentCarrier: string;
    policyExpiry: string; // DD/MM/YYYY
}

interface FormErrors {
    mvrViolations?: string;
    violationDescription?: string;
    accidentsClaims?: string;
    accidentsDescription?: string;
    hasCurrentAutoInsurance?: string;
    policyExpiry?: string;
}

// ---- Small UI primitives ----------------------------------------------------
const FieldLabel: React.FC<{ label: string; hint?: string; htmlFor?: string; id?: string }> = ({ label, hint, htmlFor, id }) => (
    <div className="mb-2 flex items-baseline gap-2 font-[var(--font-family-Font-1,_'Segoe_UI_Symbol')]">
        <label id={id} htmlFor={htmlFor} className="self-stretch text-[14px] leading-[17.5px] font-normal text-[var(--InsuranceBorder-Oxford-Blue,_var(--color-azure-27,_#364153))]">
            {label}
        </label>
        {hint ? (
            <span className="text-[14px] leading-[17.5px] font-normal text-[var(--InsuranceBorder-Gray-Chateau,_var(--color-azure-64,_#99A1AF))]">
                {hint}
            </span>
        ) : null}
    </div>

);

const SectionCard: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div className="space-y-4">{children}</div>
);

const TextArea: React.FC<{
    id?: string;
    value: string;
    onChange: (v: string) => void;
    placeholder?: string;
    className?: string;
    hasError?: boolean;
}> = ({ id, value, onChange, placeholder, className = "", hasError }) => (
    <textarea
        id={id}
        rows={1}
        wrap="off"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={[
            "flex h-[55px] w-full items-center self-stretch",
            "pt-[6px] pr-[238px] pb-[31px] pl-[10px] sm:pr-[238px]",
            "rounded-[6.75px] border bg-[var(--color-white-solid,_#FFF)]",
            hasError ? "border-red-500" : "border-[var(--color-grey-91,_#E5E7EB)]",
            "font-[var(--font-family-Font-1,_'Segoe_UI_Symbol')] text-[12.3px] leading-[17.5px] ",
            "text-[var(--InsuranceBorder-Storm-Gray,_var(--color-grey-48,_#717182))]",
            "overflow-hidden whitespace-nowrap resize-none",
            className,
        ].join(" ")}
    />
);


const TextInput: React.FC<{
    id?: string;
    value: string;
    onChange: (v: string) => void;
    placeholder?: string;
    className?: string;
    inputMode?: "text" | "search" | "email" | "tel" | "url" | "none" | "numeric" | "decimal";
    hasError?: boolean;
}> = ({ id, value, onChange, placeholder, className = "", inputMode, hasError }) => (
    <input
        id={id}
        value={value}
        placeholder={placeholder}
        inputMode={inputMode}
        onChange={(e) => onChange(e.target.value)}
        className={[
            "flex h-[33px] w-full items-center self-stretch",
            "pt-[7px] pr-[137.5px] pb-[8px] pl-[10px] sm:pr-[137.5px]",
            "rounded-[6.75px] border",
            hasError ? "border-red-500" : "border-[var(--color-grey-91,_#E5E7EB)]",
            "bg-[var(--color-white-solid,_#FFF)]",
            "text-[var(--InsuranceBorder-Storm-Gray,_var(--color-grey-48,_#717182))]",
            "[font-family:var(--font-family-Font-1,_'Segoe_UI_Symbol')]",
            "text-[12.3px] leading-[17.5px] font-normal",
            className,
        ].join(" ")}
    />
);


const SegmentedYesNo: React.FC<{
    value: YesNo | null;
    onChange: (v: YesNo) => void;
    name: string;
    idPrefix?: string;
    hasError?: boolean;
}> = ({ value, onChange, name, idPrefix, hasError }) => {
    const groupId = useId();
    const yesId = `${idPrefix || groupId}-yes`;
    const noId = `${idPrefix || groupId}-no`;

    // Match SegRadio styles exactly
    const base =
        "flex h-[33px] w-full items-start justify-between rounded-[6.75px] border bg-[#F9FAFB] px-[11px] pt-[6px] pb-[8px] " +
        "font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] transition focus:outline-none focus:ring-2 focus:ring-[#3D5FD1]/20 " +
        "focus-within:outline-none focus-within:ring-2 focus-within:ring-[#3D5FD1]/20";
    const active = "border-[#8EC5FF] text-[#3D5FD1] bg-white";
    const idle = "border-[#E5E7EB] text-[#717182]";

    return (
        <div className={`grid grid-cols-2 gap-[6px] ${hasError ? 'ring-1 ring-red-500 rounded-[6.75px]' : ''}`} role="radiogroup" aria-label={name}>
            {/* Yes */}
            <label
                htmlFor={yesId}
                className={`${base} ${value === "yes" ? active : idle} cursor-pointer select-none`}
            >
                <input
                    id={yesId}
                    type="radio"
                    name={name}
                    className="sr-only"
                    checked={value === "yes"}
                    onChange={() => onChange("yes")}
                />
                <span>Yes</span>
                <span
                    className={`inline-flex h-[18px] w-[18px] items-center justify-center rounded-full border ${value === "yes" ? "border-[#3D5FD1]" : "border-[#D1D5DB]"
                        }`}
                >
                    <span
                        className={`h-[10px] w-[10px] rounded-full ${value === "yes" ? "bg-[#3D5FD1]" : "bg-transparent"
                            }`}
                    />
                </span>
            </label>

            {/* No */}
            <label
                htmlFor={noId}
                className={`${base} ${value === "no" ? active : idle} cursor-pointer select-none`}
            >
                <input
                    id={noId}
                    type="radio"
                    name={name}
                    className="sr-only"
                    checked={value === "no"}
                    onChange={() => onChange("no")}
                />
                <span>No</span>
                <span
                    className={`inline-flex h-[18px] w-[18px] items-center justify-center rounded-full border ${value === "no" ? "border-[#3D5FD1]" : "border-[#D1D5DB]"
                        }`}
                >
                    <span
                        className={`h-[10px] w-[10px] rounded-full ${value === "no" ? "bg-[#3D5FD1]" : "bg-transparent"
                            }`}
                    />
                </span>
            </label>
        </div>
    );
};


// ---- Page component ---------------------------------------------------------
type Props = {
    onBack?: () => void;
    onContinue?: (data: ClaimsInsuranceFormValues) => void;
};

export default function ClaimsInsuranceHistory({ onBack, onContinue }: Props) {
    const [values, setValues] = useState<ClaimsInsuranceFormValues>({
        mvrViolations: null,
        violationDescription: "",
        accidentsClaims: null,
        accidentsDescription: "",
        hasCurrentAutoInsurance: null,
        currentCarrier: "",
        policyExpiry: "",
    });

    const [errors, setErrors] = useState<FormErrors>({ /* Empty block */ });

    function update<K extends keyof ClaimsInsuranceFormValues>(
        key: K,
        val: ClaimsInsuranceFormValues[K]
    ) {
        setValues((prev) => ({ ...prev, [key]: val }));
        if (key in errors && errors[key as keyof FormErrors]) {
            setErrors((prev) => ({ ...prev, [key]: undefined }));
        }
    }

    function validateForm(): boolean {
        const newErrors: FormErrors = { /* Empty block */ };

        if (!values.mvrViolations) {
            newErrors.mvrViolations = "Please select yes or no for MVR violations";
        }

        if (values.mvrViolations === "yes" && !values.violationDescription.trim()) {
            newErrors.violationDescription = "Please describe the violations";
        }

        if (!values.accidentsClaims) {
            newErrors.accidentsClaims = "Please select yes or no for accidents/claims";
        }

        if (values.accidentsClaims === "yes" && !values.accidentsDescription.trim()) {
            newErrors.accidentsDescription = "Please describe the accidents/claims";
        }

        if (!values.hasCurrentAutoInsurance) {
            newErrors.hasCurrentAutoInsurance = "Please select yes or no for current insurance";
        }

        if (values.policyExpiry && !/^\d{2}\/\d{2}\/\d{4}$/.test(values.policyExpiry)) {
            newErrors.policyExpiry = "Please enter date in DD/MM/YYYY format";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (validateForm()) {

            onContinue?.(values);
        }
    }

    function handleContinue() {
        if (validateForm()) {
            onContinue?.(values);
        }
    }

    return (
        <div className="min-h-screen w-full ">
            <div className="mx-auto w-full max-w-[588px] px-4">
                <h1 className="self-stretch text-center font-['Segoe_UI_Symbol'] text-[24px] sm:text-[31.5px] leading-[28px] sm:leading-[35px] font-normal text-[#101828]">
                    Claims & Insurance History
                </h1>
                <p className="mt-1 text-center font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[16px] sm:leading-[17.5px] font-normal text-[#009689]">
                    Past claims and current coverage information
                </p>

                <form
                    onSubmit={handleSubmit}
                    className="mt-5 w-full max-w-[588px] sm:w-[588px] flex flex-col items-start gap-[10px] self-stretch rounded-[12.75px] bg-white p-[16px] sm:p-[28px] pt-[20px] sm:pt-[27px] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]"
                >
                    <div className="">
                        {/* MVR Violations */}
                        <SectionCard>
                            <FieldLabel id="label-mvr-violations" label="MVR Violations (past 3 years)?" />
                            <SegmentedYesNo
                                name="mvr-violations"
                                value={values.mvrViolations}
                                onChange={(v) => update("mvrViolations", v)}
                                hasError={!!errors.mvrViolations}
                                idPrefix="mvr"
                            />
                            {errors.mvrViolations && (
                                <p className="text-red-500 text-[11px] sm:text-[12px] mt-1">{errors.mvrViolations}</p>
                            )}
                            <div>
                                <FieldLabel htmlFor="violationDescription" label="Description of Violations" hint="(if any)" />
                                <TextArea
                                    id="violationDescription"
                                    placeholder="Describe the violations (type, date, driver name, etc.)"
                                    value={values.violationDescription}
                                    onChange={(v) => update("violationDescription", v)}
                                    hasError={!!errors.violationDescription}
                                />
                                {errors.violationDescription && (
                                    <p className="text-red-500 text-[11px] sm:text-[12px] mt-1">{errors.violationDescription}</p>
                                )}
                            </div>
                        </SectionCard>

                        {/* Accidents / Claims */}
                        <SectionCard>
                            <FieldLabel id="label-accidents-claims" label="Any Accidents or Claims in Past 5 Years?" />
                            <SegmentedYesNo
                                name="accidents-claims"
                                value={values.accidentsClaims}
                                onChange={(v) => update("accidentsClaims", v)}
                                hasError={!!errors.accidentsClaims}
                                idPrefix="claims"
                            />
                            {errors.accidentsClaims && (
                                <p className="text-red-500 text-[11px] sm:text-[12px] mt-1">{errors.accidentsClaims}</p>
                            )}
                            <div>
                                <FieldLabel htmlFor="accidentsDescription" label="Description of Accidents/Claims" />
                                <TextArea
                                    id="accidentsDescription"
                                    placeholder="Describe the accidents/claims (date, circumstances, amount paid, etc.)"
                                    value={values.accidentsDescription}
                                    onChange={(v) => update("accidentsDescription", v)}
                                    hasError={!!errors.accidentsDescription}
                                />
                                {errors.accidentsDescription && (
                                    <p className="text-red-500 text-[11px] sm:text-[12px] mt-1">{errors.accidentsDescription}</p>
                                )}
                            </div>
                        </SectionCard>

                        {/* Current Insurance */}
                        <SectionCard>
                            <FieldLabel id="label-has-insurance" label="Do You Currently Have Auto Insurance?" />
                            <SegmentedYesNo
                                name="has-insurance"
                                value={values.hasCurrentAutoInsurance}
                                onChange={(v) => update("hasCurrentAutoInsurance", v)}
                                hasError={!!errors.hasCurrentAutoInsurance}
                                idPrefix="curr-ins"
                            />
                            {errors.hasCurrentAutoInsurance && (
                                <p className="text-red-500 text-[11px] sm:text-[12px] mt-1">{errors.hasCurrentAutoInsurance}</p>
                            )}

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <FieldLabel htmlFor="currentCarrier" label="Current Carrier" hint="(Optional)" />
                                    <TextInput
                                        id="currentCarrier"
                                        placeholder="Enter current carrier"
                                        value={values.currentCarrier}
                                        onChange={(v) => update("currentCarrier", v)}
                                    />
                                </div>
                                <div>
                                    <FieldLabel
                                        htmlFor="policyExpiry"
                                        label="Current Policy Expiration Date"
                                        hint="(Optional)"
                                    />
                                    <TextInput
                                        id="policyExpiry"
                                        placeholder="DD/MM/YYYY"
                                        value={values.policyExpiry}
                                        onChange={(v) => update("policyExpiry", v)}
                                        inputMode="numeric"
                                        hasError={!!errors.policyExpiry}
                                    />
                                    {errors.policyExpiry && (
                                        <p className="text-red-500 text-[11px] sm:text-[12px] mt-1">{errors.policyExpiry}</p>
                                    )}
                                </div>
                            </div>
                        </SectionCard>
                    </div>

                    {/* Actions */}
                    <div className="mt-6 w-full">
                        <button
                            type="button"
                            onClick={handleContinue}
                            className="flex h-[41px] w-full items-center justify-center gap-[1px] self-stretch rounded-[6.75px] bg-[#3D5FD1] px-[16px] sm:px-[194px] py-[10px] font-['Segoe_UI_Symbol'] text-[12px] sm:text-[14px] leading-[18px] sm:leading-[21px] font-normal text-white transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-[#3D5FD1]/20"
                        >
                            <span className="hidden sm:inline">Save & Continue</span>
                            <span className="sm:hidden">Continue</span>
                            <ArrowRight className="ml-2 h-[16px] w-[16px]" />
                        </button>

                        <button
                            type="button"
                            onClick={onBack}
                            className="mx-auto mt-2 inline-flex w-full items-center justify-center text-center font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[16px] sm:leading-[17.5px] font-normal text-[#3D5FD1] underline-offset-2 hover:underline focus:outline-none"
                        >
                            <svg viewBox="0 0 20 18" className="h-[16px] sm:h-[18px] w-[18px] sm:w-[20px]" aria-hidden="true">
                                <path d="M8.97699 9.00053L12.6187 5.55053L12.0582 5.01953L7.85599 9.00053L12.0582 12.9815L12.6187 12.4505L8.97699 9.00053Z" fill="currentColor" />
                            </svg>
                            Back
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
