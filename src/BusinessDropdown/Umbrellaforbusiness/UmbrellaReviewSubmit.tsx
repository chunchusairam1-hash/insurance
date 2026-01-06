// UmbrellaReviewSubmit.tsx
import React, { memo, useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Briefcase,
  Scale,
  ClipboardList,
  Umbrella,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

import FinalStepConditions from "../../components/FinalStepConditions";
import { API_BASE_URL } from "../../config/api";

/* ────────────────────────────── tiny util ────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/* ────────────────────────────── types ────────────────────────────── */
export type UmbrellaBusinessInfo = {
  businessName: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  businessType: string;
  entityType: string;
  employees: string;
  yearsInOperation: string;
  annualRevenue: string;
  annualPayroll: string;
  totalAssets: string;
};

export type UmbrellaCoverageRiskForm = {
  existingPolicies: string;
  totalLimits: string;
  desiredLimit: string;
  highRiskOps: "Yes" | "No";
  highRiskDetails: string;
  locations: string;
  vehiclesOwned: string;
  thirdPartyContracts: "Yes" | "No";
};

export type UmbrellaClaimsHistoryForm = {
  priorUmbrella: "Yes" | "No";
  pastClaims5yr: "Yes" | "No";
  claimsDescription: string;
  lawsuitsPending: "Yes" | "No";
};

export type PolicyDetailsForm = {
  startDate: string;
  brokerName: string;
  additionalInsured: string;
  specialNotes: string;
};

type Props = {
  business?: UmbrellaBusinessInfo;
  coverageRisk?: UmbrellaCoverageRiskForm;
  claims?: UmbrellaClaimsHistoryForm;
  policy?: PolicyDetailsForm;
  onBack?: () => void;
  onSubmit?: () => void;
  onEditBusiness?: () => void;
  onEditCoverageRisk?: () => void;
  onEditClaims?: () => void;
  onEditPolicy?: () => void;
};

/* ────────────────────────────── tokens ────────────────────────────── */
const pageWrap = "min-h-screen bg-[#F9FAFB] px-4 sm:px-6 lg:px-8 py-8";
const titleCls = "text-center text-[#101828] font-['Segoe_UI_Symbol'] text-[31.5px] leading-[35px]";
const subtitleCls = "mt-1 text-center text-[#009689] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px]";
const cardShell = "mx-auto w-full max-w-[588px] flex flex-col gap-4 rounded-[12.75px] bg-white p-4 sm:p-[22px] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]";
const primaryBtn = "flex w-full items-center justify-center gap-[6px] rounded-[6.75px] px-6 py-[12px] font-['Segoe_UI_Symbol'] text-[13.5px] leading-[20px] text-white transition-colors";
const backBtn = "mt-3 inline-flex w-full items-center justify-center gap-2 text-[#3D5FD1] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] hover:underline";

const Item = memo(({ label, value }: { label: string; value?: React.ReactNode }) => (
  <div>
    <dt className="text-[11px] font-medium text-[#717182] uppercase tracking-wider">{label}</dt>
    <dd className="mt-0.5 text-[14px] text-[#101828] font-['Segoe_UI_Symbol'] leading-[1.4] break-words">
      {value || '—'}
    </dd>
  </div>
));

const SectionShell = memo(({ children }: { children: React.ReactNode }) => (
  <div className="border-b border-gray-100 last:border-0 pb-4 last:pb-0">{children}</div>
));

const SectionHeader = memo(({ icon, title, onEdit }: { icon: React.ReactNode; title: string; onEdit?: () => void }) => (
  <div className="mb-3 flex items-center justify-between">
    <div className="flex items-center gap-2">
      {icon}
      <h3 className="font-semibold text-[15px] text-[#101828]">{title}</h3>
    </div>
    {onEdit && (
      <button onClick={onEdit} className="text-[#3D5FD1] text-[12.3px] font-medium hover:underline">
        Edit
      </button>
    )}
  </div>
));

const UmbrellaReviewSubmit = memo(function UmbrellaReviewSubmit({
  onBack,
  onSubmit,
  onEditBusiness,
  onEditCoverageRisk,
  onEditClaims,
  onEditPolicy,
  business,
  coverageRisk,
  claims,
  policy,
}: Props) {
  const navigate = useNavigate();
  const [agreeConsent, setAgreeConsent] = useState(false);
  const [agreeHipaa, setAgreeHipaa] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const allAccepted = agreeConsent && agreeHipaa;

  const submitToAPI = useCallback(async () => {
    if (!business || !coverageRisk || !claims || !policy) return;

    setIsSubmitting(true);
    try {
      const payload = {
        business_name: business.businessName,
        contact_name: business.contactName,
        email_address: business.contactEmail,
        phone_number: business.contactPhone,
        business_address: `${business.street}, ${business.city}, ${business.state} ${business.zip}`,
        type_of_business: business.businessType,
        business_entity_type: business.entityType || '',
        number_of_employees: parseInt(business.employees.replace(/\D/g, '')) || 1,
        years_in_operation: parseInt(business.yearsInOperation) || 0,
        annual_revenue: parseInt(business.annualRevenue.replace(/[^\d]/g, '')) || 0,
        annual_payroll: parseInt(business.annualPayroll.replace(/[^\d]/g, '')) || 0,
        total_assets: parseInt(business.totalAssets.replace(/[^\d]/g, '')) || 0,
        existing_liability_policies: [coverageRisk.existingPolicies],
        total_liability_limits: parseInt(coverageRisk.totalLimits.replace(/[^\d]/g, '')) || 0,
        desired_umbrella_coverage: parseInt(coverageRisk.desiredLimit.replace(/[^\d]/g, '')) || 0,
        high_risk_operations: coverageRisk.highRiskOps === 'Yes',
        high_risk_details: coverageRisk.highRiskDetails || '',
        prior_umbrella_coverage: claims.priorUmbrella === 'Yes',
        past_liability_claims: claims.pastClaims5yr === 'Yes',
        past_claims_description: claims.claimsDescription || '',
        pending_lawsuits: claims.lawsuitsPending === 'Yes',
        locations_of_operations: [coverageRisk.locations],
        vehicles_owned: parseInt(coverageRisk.vehiclesOwned) || 0,
        third_party_contracts: coverageRisk.thirdPartyContracts === 'Yes',
        desired_policy_start_date: policy.startDate,
        broker_agent_name: policy.brokerName || '',
        additional_insured_parties: policy.additionalInsured || '',
        special_coverage_needs: policy.specialNotes || ''
      };

      const response = await fetch(`${API_BASE_URL}/v1/businessumbrella/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'accept': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }

      const result = await response.json();
      const transactionNo = result.transaction_no || result.reference_number || result.quote_reference_id || result.transaction_id || 'BU-DEFAULT';
      const recordId = result.id || result.record_id || result.quote_id || null;

      onSubmit?.();
      navigate(`/insurance/business-umbrella-quote-submitted?type=business-umbrella&ref=${transactionNo}${recordId ? `&id=${recordId}` : ''}`);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Submission failed:', error);
      alert('Failed to submit application. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }, [business, coverageRisk, claims, policy, onSubmit, navigate]);

  return (
    <main className={pageWrap}>
      <header className="mb-6 text-center">
        <h1 className={titleCls}>Review &amp; Submit</h1>
        <p className={subtitleCls}>Confirm details for your Business Umbrella quote</p>
      </header>

      <div className={cardShell}>
        <SectionShell>
          <SectionHeader icon={<Briefcase className="h-[14px] w-[14px] text-[#3D5FD1]" />} title="Business & Financial Info" onEdit={onEditBusiness} />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-3">
            <Item label="Business Name" value={business?.businessName} />
            <Item label="Industry" value={business?.businessType} />
            <Item label="Entity Type" value={business?.entityType} />

            <Item label="Contact Name" value={business?.contactName} />
            <Item label="Contact Email" value={business?.contactEmail} />
            <Item label="Contact Phone" value={business?.contactPhone} />

            <Item label="Years in Operation" value={business?.yearsInOperation} />
            <Item label="# of Employees" value={business?.employees} />
            <Item label="Annual Revenue" value={business?.annualRevenue && `$${business.annualRevenue}`} />

            <Item label="Annual Payroll" value={business?.annualPayroll && `$${business.annualPayroll}`} />
            <Item label="Total Assets" value={business?.totalAssets && `$${business.totalAssets}`} />
            <div className="hidden sm:block" />

            <Item label="Street Address" value={business?.street} />
            <Item label="City" value={business?.city} />
            <Item label="State / ZIP" value={business?.state && business?.zip ? `${business.state} ${business.zip}` : undefined} />
          </div>
        </SectionShell>

        <SectionShell>
          <SectionHeader icon={<Scale className="h-[14px] w-[14px] text-[#3D5FD1]" />} title="Coverage & Risk Assessment" onEdit={onEditCoverageRisk} />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-3">
            <Item label="Total Liability Limits" value={coverageRisk?.totalLimits && `$${coverageRisk.totalLimits}`} />
            <Item label="Desired Limit" value={coverageRisk?.desiredLimit} />
            <Item label="High-Risk Ops" value={coverageRisk?.highRiskOps} />
          </div>
          <div className="mt-3">
            <Item label="Existing Liability Policies" value={coverageRisk?.existingPolicies} />
          </div>
          <div className="mt-3">
            <Item label="Details of High-Risk Activities" value={coverageRisk?.highRiskDetails} />
          </div>
          <div className="mt-3">
            <Item label="Locations of Operations" value={coverageRisk?.locations} />
          </div>
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Item label="Vehicles Owned" value={coverageRisk?.vehiclesOwned} />
            <Item label="3rd-Party Contracts" value={coverageRisk?.thirdPartyContracts} />
          </div>
        </SectionShell>

        <SectionShell>
          <SectionHeader icon={<ClipboardList className="h-[14px] w-[14px] text-[#3D5FD1]" />} title="Claims & Legal History" onEdit={onEditClaims} />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-3">
            <Item label="Prior Umbrella" value={claims?.priorUmbrella} />
            <Item label="Past Claims" value={claims?.pastClaims5yr} />
            <Item label="Pending Lawsuits" value={claims?.lawsuitsPending} />
          </div>
          <div className="mt-3">
            <Item label="Description of Past Claims" value={claims?.claimsDescription} />
          </div>
        </SectionShell>

        <SectionShell>
          <SectionHeader icon={<Umbrella className="h-[14px] w-[14px] text-[#3D5FD1]" />} title="Policy Details" onEdit={onEditPolicy} />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-3">
            <Item label="Start Date" value={policy?.startDate} />
            <Item label="Broker Name" value={policy?.brokerName} />
          </div>
          <div className="mt-3">
            <Item label="Additional Insured" value={policy?.additionalInsured} />
          </div>
          <div className="mt-3">
            <Item label="Special Notes" value={policy?.specialNotes} />
          </div>
        </SectionShell>

        <FinalStepConditions
          defaultOpen={false}
          agreeConsent={agreeConsent}
          agreeHipaa={agreeHipaa}
          onChangeConsent={setAgreeConsent}
          onChangeHipaa={setAgreeHipaa}
        />

        <div className="mt-2 w-full">
          <button
            type="button"
            onClick={submitToAPI}
            disabled={!allAccepted || isSubmitting}
            className={cx(
              primaryBtn,
              allAccepted && !isSubmitting ? "bg-[#3D5FD1] hover:bg-[#3553B8]" : "bg-[#9CA3AF] cursor-not-allowed"
            )}
          >
            {isSubmitting ? "Submitting..." : "Consent & Submit"} <ArrowRight className="h-4 w-4" />
          </button>

          <button type="button" onClick={onBack} disabled={isSubmitting} className={backBtn}>
            Back
          </button>
        </div>
      </div>

      <div className="mx-auto mt-4 flex max-w-[700px] items-center justify-center gap-2 text-[#717182]">
        <ShieldCheck className="h-4 w-4" />
        <span className="font-['Segoe_UI_Symbol'] text-[12px] leading-[16px]">
          Your data is encrypted and securely transmitted.
        </span>
      </div>
    </main>
  );
});

export default UmbrellaReviewSubmit;
