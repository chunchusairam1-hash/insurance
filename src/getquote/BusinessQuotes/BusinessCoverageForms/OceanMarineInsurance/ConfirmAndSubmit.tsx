import React, { memo, useCallback, useState } from "react";
import { Briefcase, Ship, ShieldCheck, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import FinalStepConditions from "../../../../components/FinalStepConditions";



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
              <path d="M5.83301 2.33464H4.19967C3.54634 2.33464 3.21967 2.33464 2.97001 2.4618C2.7505 2.57365 2.57203 2.75212 2.46017 2.97164C2.33301 3.2213 2.33301 3.54797 2.33301 4.2013V9.8013C2.33301 10.4546 2.33301 10.7813 2.46017 11.031C2.57203 11.2505 2.7505 11.429 2.97001 11.5408C3.21909 11.668 3.54576 11.668 4.19792 11.668H9.80142C10.4536 11.668 10.7797 11.668 11.0288 11.5408C11.2487 11.4288 11.4272 11.2503 11.5392 11.031C11.6663 10.7813 11.6663 10.4552 11.6663 9.80305V8.16797M9.33301 2.91797L5.83301 6.41797V8.16797H7.58301L11.083 4.66797M9.33301 2.91797L11.083 1.16797L12.833 2.91797L11.083 4.66797M9.33301 2.91797L11.083 4.66797" stroke="#3D5FD1" strokeLinecap="round" strokeLinejoin="round" />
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
  onSubmit?: () => void;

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
  };
  coverage?: {
    policyStartDate: string;
    desiredCoverage: string;
    deductible: string;
    certificateNeeded: string;
    ownVessel?: string;
    claimsHistory?: string;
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
  },
  coverage = {
    policyStartDate: "2025-12-10",
    desiredCoverage: "Cargo Insurance",
    deductible: "Not specified",
    certificateNeeded: "Yes",
    ownVessel: "Not specified",
    claimsHistory: "None reported",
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
  const allAccepted = agreeConsent && agreeHipaa;

  const navigate = useNavigate();

  const handleSubmit = useCallback(() => {
    if (!allAccepted) return;
    onSubmit?.();
    navigate("/insurance/marine-quote-submitted?type=marine");
  }, [allAccepted, onSubmit, navigate]);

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
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!allAccepted}
            aria-disabled={!allAccepted}
            className={cx(
              primaryButtonCls,
              allAccepted ? "bg-[#3D5FD1] hover:bg-[#3553B8]" : "bg-[#9CA3AF] cursor-not-allowed"
            )}
          >
            Consent &amp; Submit <ArrowRight className="h-4 w-4" />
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
