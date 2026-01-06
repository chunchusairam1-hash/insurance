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
import FinalStepConditions from "../../../../components/FinalStepConditions";
import {
  SectionShell,
  SectionHeader,
  Item,
} from "../../../../components/shared/ReviewSection";



/* ────────────────────────────── tiny util ────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/* ────────────────────────────── types (aligned to earlier Umbrella steps) ────────────────────────────── */
// From BusinessUmbrellaStart (business & financial)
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
  annualPayroll: string; // optional in UI
  totalAssets: string;   // optional in UI
};

// From Coverage & Risk Assessment (umbrella)
export type UmbrellaCoverageRiskForm = {
  existingPolicies: string;     // textarea
  totalLimits: string;          // currency
  desiredLimit: string;         // select
  highRiskOps: "Yes" | "No";
  highRiskDetails: string;      // textarea
  locations: string;            // textarea
  vehiclesOwned: string;        // input (e.g., 3)
  thirdPartyContracts: "Yes" | "No";
};

// From Claims & Legal History
export type UmbrellaClaimsHistoryForm = {
  priorUmbrella: "Yes" | "No";
  pastClaims5yr: "Yes" | "No";
  claimsDescription: string;
  lawsuitsPending: "Yes" | "No";
};

// From Policy Details screen (already used elsewhere)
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
const titleCls =
  "text-center text-[#101828] font-['Segoe_UI_Symbol'] text-[31.5px] leading-[35px]";
const subtitleCls =
  "mt-1 text-center text-[#009689] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px]";

const cardShell =
  "mx-auto w-full max-w-[588px] flex flex-col gap-4 rounded-[12.75px] bg-white p-4 sm:p-[22px] " +
  "shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]";

const primaryBtn =
  "flex w-full items-center justify-center gap-[6px] rounded-[6.75px] px-6 py-[12px] font-['Segoe_UI_Symbol'] text-[13.5px] leading-[20px] text-white transition-colors";
const backBtn =
  "mt-3 inline-flex w-full items-center justify-center gap-2 text-[#3D5FD1] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] hover:underline";

/* ===================== Small primitives ===================== */
// Replaced with shared components


/* ────────────────────────────── main ────────────────────────────── */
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
  const [agreeHipaa, setAgreeHipaa] = useState(false); // reused generic second toggle
  const allAccepted = agreeConsent && agreeHipaa;

  const submit = useCallback(() => {
    onSubmit?.();
    const transactionNo = `BU-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Date.now().toString().slice(-4)}`;
    navigate(`/insurance/business-umbrella-quote-submitted?type=business-umbrella&ref=${transactionNo}`);
  }, [onSubmit, navigate]);

  return (
    <main className={pageWrap}>
      {/* Header */}
      <header className="mb-6 text-center">
        <h1 className={titleCls}>Review &amp; Submit</h1>
        <p className={subtitleCls}>Confirm details for your Business Umbrella quote</p>
      </header>

      <div className={cardShell}>
        {/* Business & Financial Info */}
        <SectionShell>
          <SectionHeader
            icon={<Briefcase className="h-[14px] w-[14px] text-[#3D5FD1]" />}
            title="Business & Financial Info"
            onEdit={onEditBusiness}
          />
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
            <Item label="State / ZIP" value={`${business?.state || "—"} ${business?.zip || ""}`} />
          </div>
        </SectionShell>

        {/* Coverage & Risk Assessment */}
        <SectionShell>
          <SectionHeader
            icon={<Scale className="h-[14px] w-[14px] text-[#3D5FD1]" />}
            title="Coverage & Risk Assessment"
            onEdit={onEditCoverageRisk}
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-3">
            <Item label="Total Liability Limits (Existing)" value={coverageRisk?.totalLimits && `$${coverageRisk.totalLimits}`} />
            <Item label="Desired Umbrella Limit" value={coverageRisk?.desiredLimit} />
            <Item label="High-Risk Operations" value={coverageRisk?.highRiskOps} />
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
            <Item label="Vehicles Owned by Business" value={coverageRisk?.vehiclesOwned} />
            <Item label="3rd-Party Contracts Requiring Umbrella" value={coverageRisk?.thirdPartyContracts} />
          </div>
        </SectionShell>

        {/* Claims & Legal History */}
        <SectionShell>
          <SectionHeader
            icon={<ClipboardList className="h-[14px] w-[14px] text-[#3D5FD1]" />}
            title="Claims & Legal History"
            onEdit={onEditClaims}
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-3">
            <Item label="Prior Umbrella Coverage" value={claims?.priorUmbrella} />
            <Item label="Liability Claims in Last 5 Years" value={claims?.pastClaims5yr} />
            <Item label="Lawsuits / Legal Actions Pending" value={claims?.lawsuitsPending} />
          </div>

          <div className="mt-3">
            <Item label="Description of Past Claims" value={claims?.claimsDescription} />
          </div>
        </SectionShell>

        {/* Policy Details */}
        <SectionShell>
          <SectionHeader
            icon={<Umbrella className="h-[14px] w-[14px] text-[#3D5FD1]" />}
            title="Policy Details"
            onEdit={onEditPolicy}
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-3">
            <Item label="Desired Policy Start Date" value={policy?.startDate} />
            <Item label="Broker/Agent Name" value={policy?.brokerName} />
            <div className="hidden sm:block" />
          </div>

          <div className="mt-3">
            <Item label="Additional Insured Parties" value={policy?.additionalInsured} />
          </div>

          <div className="mt-3">
            <Item label="Special Coverage Needs / Notes" value={policy?.specialNotes} />
          </div>
        </SectionShell>

        {/* Final consent conditions (controls button) */}
        <FinalStepConditions
          defaultOpen={false}
          agreeConsent={agreeConsent}
          agreeHipaa={agreeHipaa}
          onChangeConsent={setAgreeConsent}
          onChangeHipaa={setAgreeHipaa}
        />

        {/* Actions */}
        <div className="mt-2 w-full">
          <button
            type="button"
            onClick={submit}
            disabled={!allAccepted}
            aria-disabled={!allAccepted}
            className={cx(
              primaryBtn,
              allAccepted
                ? "bg-[#3D5FD1] hover:bg-[#3553B8] focus:outline-none focus:ring-2 focus:ring-blue-100"
                : "bg-[#9CA3AF] cursor-not-allowed opacity-90"
            )}
          >
            Consent &amp; Submit <ArrowRight className="h-4 w-4" />
          </button>

          <button type="button" onClick={onBack} className={backBtn}>
            <svg viewBox="0 0 20 18" className="h-[18px] w-[20px]" aria-hidden>
              <path
                d="M8.977 9.001 12.619 5.55l-.561-.53L7.856 9l4.202 3.982.56-.531L8.977 9Z"
                fill="currentColor"
              />
            </svg>
            Back
          </button>
        </div>
      </div>

      {/* tiny "secured" footer hint */}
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
