import React, { memo, useCallback, useState, useRef } from "react";
import { Briefcase, Ship, ShieldCheck, ArrowRight } from "lucide-react";

import FinalStepConditions from "../../components/FinalStepConditions";


/* ────────────────────────────── tiny util ────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

/* ────────────────────────────── design tokens ────────────────────────────── */
const pageWrap =
  "min-h-screen bg-[#F9FAFB] px-4 sm:px-6 lg:px-8 py-8";

const titleCls =
  "text-center text-[#101828] font-['Segoe_UI_Symbol'] text-[31.5px] leading-[35px] font-[400]";

const subtitleCls =
  "mt-1 text-center text-[#009689] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px]";

const cardShell =
  "mx-auto w-full max-w-[700px] flex flex-col gap-[13px] " +
  "pt-[27px] pr-[28px] pb-[28px] pl-[28px] rounded-[12.75px] bg-white " +
  "shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]";

const sectionShell =
  "w-full rounded-[12px] border border-[#E5E7EB] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.05)]";

const sectionTitle =
  "font-['Segoe_UI_Symbol'] text-[15px] leading-[20px] text-[#101828]";

const editBtnCls =
  "inline-flex items-center gap-1 rounded-[6px] border border-[#E5E7EB] " +
  "px-2 py-[2px] text-[#3D5FD1] text-[12.5px] font-medium " +
  "transition-colors hover:bg-[#EEF2FF]";

const labelText =
  "text-[#717182] font-['Segoe_UI_Symbol'] text-[12px] leading-[17px]";

const valueText =
  "text-[#101828] font-['Segoe_UI_Symbol'] text-[13px] leading-[18px] font-medium";

const primaryButtonCls =
  "flex h-[41px] w-full items-center justify-center gap-[6px] rounded-[6.75px] " +
  "px-6 py-[12px] font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] " +
  "leading-[19px] sm:leading-[21px] font-[400] text-white transition-colors " +
  "focus:outline-none focus:ring-2 focus:ring-[#3D5FD1]/30";

/* ────────────────────────────── small atoms ────────────────────────────── */

type InfoRowProps = { label: string; value: string };
const InfoRow = memo(function InfoRow({ label, value }: InfoRowProps) {
  return (
    <div className="flex flex-col min-w-0">
      <span className={labelText}>{label}</span>
      <span className={valueText}>{value}</span>
    </div>
  );
});

type SectionProps = {
  icon: React.ElementType;
  title: string;
  onEdit?: () => void;
  children: React.ReactNode;
};
const Section = memo(function Section({
  icon: Icon,
  title,
  onEdit,
  children,
}: SectionProps) {
  return (
    <section className={sectionShell}>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-[#3D5FD1]" strokeWidth={2} />
          <h2 className={sectionTitle}>{title}</h2>
        </div>

        {onEdit && (
          <button type="button" onClick={onEdit} className={editBtnCls}>
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M5.83301 2.33464H4.19967C3.54634 2.33464 3.21967 2.33464 2.97001 2.4618C2.7505 2.57365 2.57203 2.75212 2.46017 2.97164C2.33301 3.2213 2.33301 3.54797 2.33301 4.2013V9.8013C2.33301 10.4546 2.33301 10.7813 2.46017 11.031C2.57203 11.2505 2.7505 11.429 2.97001 11.5408C3.21909 11.668 3.54576 11.668 4.19792 11.668H9.80142C10.4536 11.668 10.7797 11.668 11.0288 11.5408C11.2487 11.4288 11.4272 11.2503 11.5392 11.031C11.6663 10.7813 11.6663 10.4552 11.6663 9.80305V8.16797M9.33301 2.91797L5.83301 6.41797V8.16797H7.58301L11.083 4.66797M9.33301 2.91797L11.083 1.16797L12.833 2.91797L11.083 4.66797M9.33301 2.91797L11.083 4.66797L9.33301 2.91797Z" fill="white" />
              <path d="M5.83301 2.33464H4.19967C3.54634 2.33464 3.21967 2.33464 2.97001 2.4618C2.7505 2.57365 2.57203 2.75212 2.46017 2.97164C2.33301 3.2213 2.33301 3.54797 2.33301 4.2013V9.8013C2.33301 10.4546 2.33301 10.7813 2.46017 11.031C2.57203 11.2505 2.7505 11.429 2.97001 11.5408C3.21909 11.668 3.54576 11.668 4.19792 11.668H9.80142C10.4536 11.668 10.7797 11.668 11.0288 11.5408C11.2487 11.4268 11.4272 11.2503 11.5392 11.031C11.6663 10.7813 11.6663 10.4552 11.6663 9.80305V8.16797M9.33301 2.91797L5.83301 6.41797V8.16797H7.58301L11.083 4.66797M9.33301 2.91797L11.083 1.16797L12.833 2.91797L11.083 4.66797M9.33301 2.91797L11.083 4.66797" stroke="#3D5FD1" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Edit
          </button>
        )}
      </div>

      {children}
    </section>
  );
});

/* ────────────────────────────── page component ────────────────────────────── */

type ConfirmAndSubmitProps = {
  onBack?: () => void;
  onSubmit?: (transactionNo?: string, recordId?: string | number | null) => void;

  business?: {
    businessName: string;
    contactName: string;
    contactEmail: string;
    contactMobile: string;
    operationType: string;
    street: string;
    city: string;
    state: string;
    zip: string;
  };
  cargo?: {
    valuePerShipment: string;
    annualCargoValue: string;
    maxSingleShipment: string;
    shipmentsPerYear: string;
    packagingType: string;
    ownsVessel: string;
    shippingMethods: string;
    origin: string;
    destination: string;
    vesselInfo: string;
    goodsDescription: string;
    description?: string; // fallback
  };
  coverage?: {
    policyStartDate: string;
    desiredCoverage: string;
    deductible: string;
    certificateNeeded: string;
    ownVessel?: string;
    claimsHistory?: string;
    pastClaimsHistory?: string;
    additionalParties?: string;
    specialRequirements?: string;
  };

  onEditBusiness?: () => void;
  onEditCargo?: () => void;
  onEditCoverage?: () => void;
};

const ConfirmAndSubmit = memo(function ConfirmAndSubmit({
  onBack,
  onSubmit,
  business = {
    businessName: "Transnational AI",
    contactName: "Vijay Kolla",
    contactEmail: "vijaykolla@gmail.com",
    contactMobile: "(555) 125-6586",
    operationType: "Marine Surveyor",
    street: "123 Main Street",
    city: "Tampa",
    state: "Florida",
    zip: "90001",
  },
  cargo = {
    valuePerShipment: "$15",
    annualCargoValue: "$2,546,566",
    maxSingleShipment: "$212,212",
    shipmentsPerYear: "12",
    packagingType: "Crates",
    ownsVessel: "Yes",
    shippingMethods: "Air Freight, Ocean Vessel, Rail, Truck/Road Transport",
    origin: "USA, South Africa, UAE",
    destination: "Japan, Australia, South Korea",
    vesselInfo: "Lorem Ipsum content",
    goodsDescription: "Electronics, machinery, and industrial equipment",
  },
  coverage = {
    policyStartDate: "2025-12-10",
    desiredCoverage: "Cargo Insurance",
    deductible: "Not specified",
    certificateNeeded: "Yes",
    ownVessel: "Not specified",
    claimsHistory: "None reported",
    pastClaimsHistory: "None reported",
    additionalParties: "None specified",
    specialRequirements: "None specified",
  },
  onEditBusiness,
  onEditCargo,
  onEditCoverage,
}: ConfirmAndSubmitProps) {
  /* Consent state for FinalStepConditions */
  const [agreeConsent, setAgreeConsent] = useState(false);
  const [agreeHipaa, setAgreeHipaa] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const submissionRef = useRef(false);
  const allAccepted = agreeConsent && agreeHipaa;


  const generateTransactionNo = () => {
    const timestamp = Date.now().toString();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `OM${timestamp.slice(-8)}${random}`;
  };

  // Helper function to convert DD/MM/YYYY to YYYY-MM-DD and ensure future date
  const formatDateForAPI = useCallback((dateStr: string): string => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    if (!dateStr) return tomorrowStr;

    let formattedDate = '';

    // Check if already in YYYY-MM-DD format
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      formattedDate = dateStr;
    }
    // Convert DD/MM/YYYY to YYYY-MM-DD
    else if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) {
      const [day, month, year] = dateStr.split('/');
      formattedDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    }
    // Fallback to tomorrow
    else {
      return tomorrowStr;
    }

    // Ensure the date is not in the past (allow today)
    const normalizedToday = new Date();
    normalizedToday.setHours(0, 0, 0, 0);
    const inputDate = new Date(formattedDate);
    inputDate.setHours(0, 0, 0, 0);

    if (inputDate < normalizedToday) {
      return tomorrowStr;
    }

    return formattedDate;
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!allAccepted || isSubmitting || submissionRef.current) return;

    submissionRef.current = true;
    setIsSubmitting(true);

    // Generate transaction number
    const transactionNo = generateTransactionNo();

    try {
      // Prepare API payload matching the Ocean Marine endpoint
      const payload = {
        business_name: business.businessName,
        contact_name: business.contactName,
        email_address: business.contactEmail,
        phone_number: business.contactMobile,
        business_address: `${business.street}, ${business.city}, ${business.state} ${business.zip}`,
        type_of_operation: business.operationType,
        description_of_goods: cargo.goodsDescription || 'Not specified',
        value_per_shipment: parseFloat(cargo.valuePerShipment.replace(/[^\d.]/g, '')) || 0,
        annual_cargo_value: parseFloat(cargo.annualCargoValue.replace(/[^\d.]/g, '')) || 0,
        shipping_methods: cargo.shippingMethods,
        countries_of_origin: cargo.origin,
        countries_of_destination: cargo.destination,
        packaging_type: cargo.packagingType,
        vessel_information: cargo.vesselInfo || 'Not specified',
        own_vessel: cargo.ownsVessel === 'Yes',
        number_of_shipments_per_year: parseInt(cargo.shipmentsPerYear) || 1,
        max_value_single_shipment: parseFloat(cargo.maxSingleShipment.replace(/[^\d.]/g, '')) || 0,
        past_claims_history: coverage.pastClaimsHistory || 'None reported',
        desired_policy_start_date: formatDateForAPI(coverage.policyStartDate),
        desired_coverage_types: coverage.desiredCoverage,
        deductible_preference: parseFloat(coverage.deductible.replace(/[^\d.]/g, '')) || 0,
        certificate_insurance_needed: coverage.certificateNeeded === 'Yes',
        additional_insured_parties: coverage.additionalParties || 'None specified',
        special_coverage_requirements: coverage.specialRequirements || 'None specified'
      };

      const response = await fetch('/api/v1/ocean-marine/quotes', {
        method: 'POST',
        headers: {
          'accept': 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const result = await response.json();
        const apiTransactionNo = result?.transaction_no || result?.transactionNo || result?.quote_reference_id || transactionNo;
        const recordId = result?.id || result?.record_id || null;

        setShowSuccess(true);
        // Pass only transaction number
        onSubmit?.(apiTransactionNo);
      } else {
        await response.text();


        onSubmit?.(transactionNo);
      }
    } catch {


      onSubmit?.(transactionNo);
    } finally {
      setIsSubmitting(false);
      submissionRef.current = false;
    }
  }, [allAccepted, isSubmitting, business, cargo, coverage, onSubmit, formatDateForAPI]);

  return (
    <main className={pageWrap}>
      {/* header */}
      <header className="mb-6 text-center">
        <h1 className={titleCls}>Confirm &amp; Submit</h1>
        <p className={subtitleCls}>Review your details and Submit</p>
      </header>

      {/* card */}
      <div className={cardShell}>
        {/* Business Information */}
        <Section icon={Briefcase} title="Business Information" onEdit={onEditBusiness}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
            <InfoRow label="Business Name" value={business.businessName} />
            <InfoRow label="Contact Name" value={business.contactName} />
            <InfoRow label="Contact Email" value={business.contactEmail} />
            <InfoRow label="Contact Mobile" value={business.contactMobile} />
            <InfoRow label="Type of Operation" value={business.operationType} />
            <InfoRow label="Street Address" value={business.street} />
            <InfoRow label="City" value={business.city} />
            <InfoRow label="State" value={business.state} />
            <InfoRow label="ZIP" value={business.zip} />
          </div>
        </Section>

        {/* Cargo & Shipping Details */}
        <Section icon={Ship} title="Cargo & Shipping Details" onEdit={onEditCargo}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
            <InfoRow label="Value per Shipment" value={cargo.valuePerShipment} />
            <InfoRow label="Annual Cargo Value" value={cargo.annualCargoValue} />
            <InfoRow label="Max Single Shipment" value={cargo.maxSingleShipment} />
            <InfoRow label="Shipments per Year" value={cargo.shipmentsPerYear} />
            <InfoRow label="Packaging Type" value={cargo.packagingType} />
            <InfoRow label="Owns Vessel" value={cargo.ownsVessel} />
            <InfoRow label="Shipping Methods" value={cargo.shippingMethods} />
            <InfoRow label="Countries of Origin" value={cargo.origin} />
            <InfoRow label="Countries of Destination" value={cargo.destination} />
            <InfoRow label="Vessel Information" value={cargo.vesselInfo} />
            <InfoRow label="Description of Goods" value={cargo.goodsDescription || cargo.description || 'Not specified'} />
          </div>
        </Section>

        {/* Coverage & Claims */}
        <Section icon={ShieldCheck} title="Coverage & Claims" onEdit={onEditCoverage}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
            <InfoRow label="Policy Start Date" value={coverage.policyStartDate} />
            <InfoRow label="Desired Coverage Types" value={coverage.desiredCoverage} />
            <InfoRow label="Deductible Preference" value={coverage.deductible} />
            <InfoRow label="Certificate of Insurance Needed" value={coverage.certificateNeeded} />
            <InfoRow label="Own or Operate Vessels" value={coverage.ownVessel || 'Not specified'} />
            <InfoRow label="Claims History" value={coverage.claimsHistory || 'None reported'} />
            <InfoRow label="Past Claims History (5 years)" value={coverage.pastClaimsHistory || 'None reported'} />
            <InfoRow label="Additional Insured Parties" value={coverage.additionalParties || 'None specified'} />
            <InfoRow label="Special Requirements" value={coverage.specialRequirements || 'None specified'} />
          </div>
        </Section>

        {/* Consent block */}
        <FinalStepConditions
          defaultOpen={false}
          agreeConsent={agreeConsent}
          agreeHipaa={agreeHipaa}
          onChangeConsent={setAgreeConsent}
          onChangeHipaa={setAgreeHipaa}
        />

        {/* Actions */}
        <div className="mt-3 w-full">
          {/* Success Message */}
          {showSuccess && (
            <div className="mb-4 flex items-center justify-center gap-2 rounded-lg bg-green-50 border border-green-200 p-3">
              <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <span className="text-green-700 font-medium text-sm">Quote submitted successfully!</span>
            </div>
          )}
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!allAccepted || isSubmitting}
            aria-disabled={!allAccepted || isSubmitting}
            className={cx(
              primaryButtonCls,
              allAccepted && !isSubmitting ? "bg-[#3D5FD1] hover:bg-[#3553B8]" : "bg-[#9CA3AF] cursor-not-allowed"
            )}
          >
            {isSubmitting ? (
              <>
                <svg className="animate-spin h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Submitting...
              </>
            ) : (
              <>
                Consent &amp; Submit <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>

          <div className="mt-3 text-center">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center justify-center text-center
                         font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#3D5FD1]
                         hover:underline focus:outline-none"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 18"
                className="h-[18px] w-[20px]"
                aria-hidden="true"
              >
                <path
                  d="M8.977 9.001 12.619 5.55l-.561-.53L7.856 9l4.202 3.982.56-.531L8.977 9Z"
                  fill="currentColor"
                />
              </svg>
              Back
            </button>
          </div>
        </div>
      </div>
    </main>
  );
});

export default ConfirmAndSubmit;
