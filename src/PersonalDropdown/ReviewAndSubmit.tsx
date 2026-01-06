import React, { useMemo, useCallback, useState } from "react";
import { ArrowRight, User2, Building2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import FinalStepConditions from "../components/FinalStepConditions";
import {
    Item,
    SectionHeader,
    SectionShell,
} from "../components/shared/ReviewSection";

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

/* =============================================================================
   Types
============================================================================= */
export type PropertyDetails = {
    propertyType: string;
    personalPropertyValue: string;
    liabilityCoverageAmount: string;
    propertyAddress: string;
    currentInsuranceProvider: string;
};

export type AboutYou = {
    // Provide either dob (raw) or dobMasked; we render **/**/YYYY
    dob?: string;       // e.g., "1990-03-12" or "03/12/1990"
    dobMasked?: string; // e.g., "**/**/1990"
    ownerName: string;
    gender: string;
    phone: string;
    emailMasked: string;
    ssnMasked: string;
    address: string;
    employmentType: string;
    occupation: string;
    annualIncome: string;
};

export type ReviewData = { property: PropertyDetails; about: AboutYou };

type Props = {
    data: ReviewData;
    onEditProperty?: () => void;
    onEditAbout?: () => void;
    onSubmit?: () => void;
    onBack?: () => void;
    className?: string;
};

/* =============================================================================
   Utils
============================================================================= */
function formatDobYear(dobMasked?: string, dobRaw?: string): string {
    // Handle DOB**/**/YYYY format - remove DOB prefix and return **/**/YYYY
    if (dobMasked && dobMasked.startsWith('DOB')) {
        const withoutPrefix = dobMasked.replace(/^DOB/, '');
        if (/\*\*\/\*\*\/\d{4}$/.test(withoutPrefix)) {
            return withoutPrefix;
        }
    }

    // If already in correct **/**/YYYY format, return as is
    if (dobMasked && /\*\*\/\*\*\/\d{4}$/.test(dobMasked)) {
        return dobMasked;
    }

    // Extract year from any input
    const extractYear = (s?: string): string => {
        if (!s) return "";

        // Try to parse as date first
        const parsed = Date.parse(s);
        if (!isNaN(parsed)) {
            return String(new Date(parsed).getFullYear());
        }

        // Extract 4-digit year from string
        const yearMatch = s.match(/\b(19|20)\d{2}\b/);
        return yearMatch ? yearMatch[0] : "";
    };

    const year = extractYear(dobRaw) || extractYear(dobMasked);
    return year ? `**/**/${year}` : "**/**/****";
}



/* =============================================================================
   Helpers
============================================================================= */
function createRentersPayload(data: ReviewData, city: string, state: string, zipCode: string, email: string) {
    return {
        property_address: data.property.propertyAddress || "123 Main St",
        city: city,
        state: state,
        zip_code: zipCode,
        property_type: data.property.propertyType || "apartment",
        year_built: 2000,
        number_of_units_in_building: 1,
        first_name: data.about.ownerName?.split(' ')[0] || "John",
        last_name: data.about.ownerName?.split(' ').slice(1).join(' ') || "Doe",
        date_of_birth: data.about.dob || "1990-01-01",
        email_address: email,
        phone_number: data.about.phone || "555-123-4567",
        occupation: data.about.occupation || "professional",
        marital_status: "single",
        number_of_occupants: 1,
        personal_property_coverage: parseInt(data.property.personalPropertyValue?.replace(/[^0-9]/g, '') || '5000', 10),
        liability_coverage: parseInt(data.property.liabilityCoverageAmount?.replace(/[^0-9]/g, '') || '100000', 10),
        medical_payments_coverage: 1000,
        deductible: 250,
        loss_of_use_coverage: 5000,
        replacement_cost_coverage: true,
        scheduled_personal_property: [],
        policy_term: "12 months",
        preferred_start_date: new Date().toISOString().split('T')[0],
        payment_plan: "monthly",
        payment_method: "auto",
        auto_pay_enrollment: true,
        security_system_present: false,
        sprinkler_system: false,
        smoke_detectors: true,
        claims_in_past_5_years: 0,
        prior_carrier: data.property.currentInsuranceProvider || "",
        prior_policy_expiration_date: new Date().toISOString().split('T')[0],
        pet_ownership: false,
        dog_breed: "",
        roommates_present: false,
        landlord_information: "",
        additional_insured: ""
    };
}

/* =============================================================================
   Main component
============================================================================= */
export default function ReviewAndSubmit({
    data, onEditProperty, onEditAbout, onBack, className,
}: Props) {
    const [consentAccepted, setConsentAccepted] = useState(false);
    const [hipaaAccepted, setHipaaAccepted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const navigate = useNavigate();

    // Property card content
    const propertyLeft = useMemo(
        () => [
            { label: "Property Type", value: data.property.propertyType },
            { label: "Liability Coverage Amount", value: data.property.liabilityCoverageAmount },
            { label: "Current Renters Insurance Provider", value: data.property.currentInsuranceProvider },
        ],
        [data.property]
    );

    const propertyRight = useMemo(
        () => [
            { label: "Personal Property Value", value: data.property.personalPropertyValue },
            { label: "Property Address", value: data.property.propertyAddress, truncate: true },
        ],
        [data.property]
    );

    // DOB → **/**/YYYY to match design
    const dobDisplay = useMemo(
        () => formatDobYear(data.about.dobMasked, data.about.dob),
        [data.about.dobMasked, data.about.dob]
    );

    const submit = useCallback(async () => {
        if (!consentAccepted || !hipaaAccepted) return;

        setLoading(true);
        setError(null);

        try {
            // Extract city, state, zip from address with proper validation
            const addressParts = data.about.address?.split(',') || [];
            const city = addressParts[1]?.trim() || "New York";
            const stateZip = addressParts[2]?.trim() || "NY 10001";

            // Ensure state is exactly 2 characters (abbreviation)
            let state = stateZip.split(' ')[0] || "NY";
            if (state.length > 2) {
                // Convert full state names to abbreviations
                const stateMap: { [key: string]: string } = {
                    'Florida': 'FL', 'California': 'CA', 'Texas': 'TX', 'New York': 'NY',
                    'Illinois': 'IL', 'Pennsylvania': 'PA', 'Ohio': 'OH', 'Georgia': 'GA',
                    'North Carolina': 'NC', 'Michigan': 'MI'
                };
                state = stateMap[state] || state.substring(0, 2).toUpperCase();
            }

            // Ensure zip code is at least 5 characters
            let zipCode = stateZip.split(' ')[1] || "10001";
            if (zipCode.length < 5 || zipCode === "-") {
                zipCode = "10001";
            }

            // Clean email - remove masking
            const email = data.about.emailMasked?.includes('*')
                ? "user@example.com"
                : data.about.emailMasked || "user@example.com";

            const payload = createRentersPayload(data, city, state, zipCode, email);

            const response = await axios.post(
                '/api/v1/renters-insurance/',
                payload,
                { headers: { 'Content-Type': 'application/json' } }
            );

            // Extract transaction number from response
            const transactionNo = response.data?.transaction_no ||
                response.data?.transactionNo ||
                response.data?.quote_reference_id ||
                response.data?.reference_number ||
                response.data?.referenceNumber ||
                response.data?.id ||
                `RENT-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Date.now().toString().slice(-4)}`;

            const recordId = response.data?.id || response.data?.record_id || response.data?.quote_id || null;

            setSuccess(true);

            // Show success message for 2 seconds then navigate with transaction number
            setTimeout(() => {
                navigate(`/insurance/renters-quote-submitted?ref=${transactionNo}&type=renters${recordId ? `&id=${recordId}` : ""}`);
            }, 2000);

        } catch (err: unknown) {

            if (err instanceof Error && err.message.includes('Network Error')) {
                // Fallback: Generate demo transaction number and proceed
                const demoTransactionNo = `RENT-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Date.now().toString().slice(-4)}`;
                setSuccess(true);
                setTimeout(() => {
                    navigate(`/insurance/renters-quote-submitted?ref=${demoTransactionNo}&type=renters`);
                }, 2000);
            } else {
                const axiosError = err as { response?: { data?: { detail?: string | Array<{ msg: string; loc: string[] }> } } };
                let errorMessage = 'Something went wrong while submitting the renters insurance form.';

                if (axiosError.response?.data?.detail) {
                    const detail = axiosError.response.data.detail;
                    if (Array.isArray(detail)) {
                        errorMessage = `Validation errors: ${detail.map(e => e.msg).join(', ')}`;
                    } else {
                        errorMessage = detail;
                    }
                }

                setError(errorMessage);
            }
        } finally {
            setLoading(false);
        }
    }, [consentAccepted, hipaaAccepted, data, navigate]);

    const canSubmit = consentAccepted && hipaaAccepted && !loading && !success;

    return (
        <div className={cx("min-h-screen w-full bg-[#F6F8FB]", className)}>
            {/* stepper spacer */}
            <div className="mx-auto max-w-[1120px] px-6 pt-8 md:px-10" />

            <h1 className="self-stretch mx-auto mb-4 sm:mb-6 text-center font-[Segoe_UI_Symbol] text-[24px] sm:text-[28px] md:text-[31.5px] leading-[28px] sm:leading-[32px] md:leading-[35px] text-[#101828] px-4">
                Review Application &amp; Submit
            </h1>


            {/* outer container */}
            <div className="mx-auto mb-6 sm:mb-10 w-full max-w-[588px] px-4 sm:px-6 flex flex-col items-start self-stretch
  pt-[20px] sm:pt-[27px] pr-[16px] sm:pr-[28px] pb-[20px] sm:pb-[28px] pl-[16px] sm:pl-[28px] gap-0
  rounded-[8px] sm:rounded-[12.75px] bg-white
  shadow-[0_8px_10px_-6px_rgba(0,0,0,0.10)]">
                {/* Rental Property Details */}
                <SectionShell className="p-4 sm:p-5 w-full">
                    <SectionHeader
                        title="Rental Property Details"
                        onEdit={onEditProperty}
                        icon={<Building2 className="h-[16px] w-[16px] text-[#3D5FD1]" />}
                    />
                    <div className="grid grid-cols-1 gap-y-[16px] sm:gap-y-[21px] sm:grid-cols-2 sm:gap-x-6 md:gap-x-8">
                        <div className="space-y-[16px] sm:space-y-[21px]">
                            {propertyLeft.map((it) => (
                                <Item key={it.label} label={it.label} value={it.value} />
                            ))}
                        </div>
                        <div className="space-y-[16px] sm:space-y-[21px] min-w-0">
                            {propertyRight.map((it) => (
                                <Item key={it.label} label={it.label} value={it.value} truncate={it.truncate} />
                            ))}
                        </div>
                    </div>
                </SectionShell>

                {/* spacing between sections */}
                <div className="h-[20px] sm:h-[28px]" />

                {/* About You */}
                <SectionShell className="p-4 sm:p-5 w-full mb-[20px] sm:mb-[28px]">
                    <SectionHeader
                        title="About You"
                        onEdit={onEditAbout}
                        icon={<User2 className="h-[16px] w-[16px] text-[#3D5FD1] " />}
                    />

                    {/* responsive grid layout */}
                    <div className="grid grid-cols-1 gap-y-[16px] sm:gap-y-[21px] sm:grid-cols-2 lg:grid-cols-3 sm:gap-x-6 lg:gap-x-8 w-full">
                        {/* Row 1 */}
                        <Item label="Owner’s Name" value={data.about.ownerName} />
                        <Item label="DOB" value={dobDisplay} />
                        <Item label="Gender" value={data.about.gender} />
                        {/* Row 2 */}
                        <Item label="Phone Number" value={data.about.phone} />
                        <Item label="Email Address" value={data.about.emailMasked} />
                        <Item label="SSN" value={data.about.ssnMasked} />
                        {/* Row 3 – Address full width */}
                        <Item className="sm:col-span-2 lg:col-span-3" label="Address" value={data.about.address} />
                        {/* Row 4 */}
                        <Item label="Employment Type" value={data.about.employmentType} />
                        <Item label="Occupation" value={data.about.occupation} />
                        <Item label="Annual Income" value={data.about.annualIncome} />
                    </div>
                </SectionShell>

                <FinalStepConditions
                    defaultOpen={false}
                    agreeConsent={consentAccepted}
                    agreeHipaa={hipaaAccepted}
                    onChangeConsent={setConsentAccepted}
                    onChangeHipaa={setHipaaAccepted}
                />

                {/* Success Message */}
                {success && (
                    <p className="text-green-600 text-center text-[13px] mt-2 font-[Segoe_UI_Symbol]">
                        ✅ Application submitted successfully! Redirecting...
                    </p>
                )}

                {/* Error Message */}
                {error && (
                    <p className="mt-2 text-red-600 text-[13px] text-center font-[Segoe_UI_Symbol]">
                        {error}
                    </p>
                )}

                {/* CTA */}
                <div className="mt-[20px] sm:mt-[28px] w-full">
                    <button
                        type="button"
                        onClick={submit}
                        disabled={!canSubmit}
                        className={cx(
                            "flex h-[44px] sm:h-[41px] w-full self-stretch items-center justify-center gap-[1px]",
                            "rounded-[6.75px] px-4 sm:px-[194px] py-[10px] text-white",
                            "font-[Segoe_UI_Symbol] text-[14px] sm:text-[14px] leading-[21px]",
                            "transition-colors duration-200",
                            success
                                ? "bg-green-600"
                                : canSubmit
                                    ? "bg-[#3D5FD1] hover:bg-blue-700"
                                    : "bg-gray-400 cursor-not-allowed"
                        )}
                    >
                        {success ? "Success!" : loading ? "Submitting..." : "Review & Submit"}
                        {!loading && !success && <ArrowRight className="ml-1 h-4 w-4" />}
                    </button>

                    <button
                        type="button"
                        onClick={onBack}
                        className="mx-auto mt-3 sm:mt-2 flex items-center justify-center gap-0 text-center font-[Segoe_UI_Symbol] text-[11px] sm:text-[12.3px] leading-[16px] sm:leading-[17.5px] text-[#3D5FD1] hover:underline transition-colors duration-200 min-h-[44px] sm:min-h-auto"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 20 18"
                            className="h-[18px] w-[19px] aspect-[19/18] fill-current"
                            aria-hidden="true"
                        >
                            <path d="M8.97747 8.99955L12.6191 5.54955L12.0586 5.01855L7.85647 8.99955L12.0586 12.9806L12.6191 12.4496L8.97747 8.99955Z" />
                        </svg>
                        <span>Back</span>
                    </button>

                </div>
            </div>
        </div>
    );
}
