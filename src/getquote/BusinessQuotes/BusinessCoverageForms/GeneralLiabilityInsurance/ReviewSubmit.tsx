import React, { memo, useMemo, useState, useCallback } from "react";
import { ArrowRight, Building2, ShieldAlert, ClipboardList } from "lucide-react";
import { useNavigate } from "react-router-dom";
import HeaderBar from "../../../../components/HeadersBar";
import { GLStepProgressBar } from "../../../../components/StepProgressBarLiability";
import FinalStepConditions from "../../../../components/FinalStepConditions";
import {
  SectionShell,
  SectionHeader,
  Item,
} from "../../../../components/shared/ReviewSection";



/* ─────────────────────────────────────────────────────────
   Tiny util
────────────────────────────────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

/* ─────────────────────────────────────────────────────────
   Tokens
────────────────────────────────────────────────────────── */
const primaryButtonCls =
  "flex h-[41px] w-full items-center justify-center gap-[6px] rounded-[6.75px] \
   px-4 sm:px-6 lg:px-8 py-[10px] font-['Segoe_UI_Symbol'] text-[14px] leading-[21px] text-white \
   transition-colors focus:outline-none focus:ring-2 focus:ring-[#3D5FD1]/20 \
   disabled:opacity-60 disabled:cursor-not-allowed";

/* ─────────────────────────────────────────────────────────
   Types
────────────────────────────────────────────────────────── */
export type BusinessInfoOps = {
  businessName: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  streetAddress: string;
  city: string;
  state: string;
  zipCode: string;
  businessType: string;
  entityType: string;
  yearsInOperation: string;
  fein: string;
  numEmployees: string;
  annualGrossRevenue: string;
  annualPayroll: string;
  primaryActivities: string;
  premisesOwnedOrLeased: string;
  squareFootage: string;
};

export type RiskAssessment = {
  hasSubcontractors: boolean | null;
  subcontractPct: string;
  requireInsurance: boolean | null;
  collectCertificates: boolean | null;
  statesCSV: string;
  customersVisit: boolean | null;
  highRiskUsed: boolean | null;
  highRiskDesc: string;
};

export type CoveragePreferences = {
  priorGL?: boolean | null;
  prevCarrier: string;
  policyExp: string;
  anyClaims?: boolean | null;
  claimsDesc: string;
  coverageLimit: string;
  deductible: string;
  additionalInsured: string;
  certNeeded?: boolean | null;
  policyStart: string;
  notes: string;
};

type ReviewSubmitProps = {
  onBack: () => void;
  onContinue: () => void;
  businessData?: BusinessInfoOps;
  riskData?: RiskAssessment;
  coverageData?: CoveragePreferences;
  onEditBusiness?: () => void;
  onEditRisk?: () => void;
  onEditCoverage?: () => void;
};

/* ===================== Small primitives ===================== */
// Replaced with shared components


/* ─────────────────────────────────────────────────────────
   Helpers
────────────────────────────────────────────────────────── */
const yesNo = (b: boolean | null | undefined) => (b === true ? "Yes" : b === false ? "No" : "—");

/* ─────────────────────────────────────────────────────────
   Main Component
────────────────────────────────────────────────────────── */
const ReviewSubmit = memo(function ReviewSubmit({
  onBack,

  businessData,
  riskData,
  coverageData,
  onEditBusiness,
  onEditRisk,
  onEditCoverage,
}: ReviewSubmitProps) {
  /* consent block */
  const [agreeConsent, setAgreeConsent] = useState(false);
  const [agreeHipaa, setAgreeHipaa] = useState(false);
  const allAccepted = agreeConsent && agreeHipaa;

  const navigate = useNavigate();

  const handleSubmit = useCallback(() => {
    if (!allAccepted) return;
    const transactionNo = "GL-" + Math.random().toString(36).substring(2, 9).toUpperCase();
    navigate(`/insurance/general-quote-submitted?type=general&ref=${transactionNo}`);
  }, [allAccepted, navigate]);

  // Use provided data or fallback to mock data
  const business: BusinessInfoOps = businessData || {
    businessName: "Sample Business LLC",
    contactName: "John Doe",
    contactEmail: "john@business.com",
    contactPhone: "(555) 123-4567",
    streetAddress: "123 Main St",
    city: "Anytown",
    state: "CA",
    zipCode: "12345",
    businessType: "Professional Services",
    entityType: "LLC",
    yearsInOperation: "5",
    fein: "12-3456789",
    numEmployees: "1-5 Employees",
    annualGrossRevenue: "250000",
    annualPayroll: "150000",
    primaryActivities: "Consulting and professional services",
    premisesOwnedOrLeased: "Leased",
    squareFootage: "1000",
  };

  const risk: RiskAssessment = riskData || {
    hasSubcontractors: false,
    subcontractPct: "0",
    requireInsurance: null,
    collectCertificates: null,
    statesCSV: "CA",
    customersVisit: true,
    highRiskUsed: false,
    highRiskDesc: "",
  };

  const coverage: CoveragePreferences = coverageData || {
    priorGL: false,
    prevCarrier: "",
    policyExp: "",
    anyClaims: false,
    claimsDesc: "",
    coverageLimit: "$1,000,000",
    deductible: "$1,000",
    additionalInsured: "None",
    certNeeded: true,
    policyStart: "",
    notes: "",
  };

  /* Precomputed item arrays */
  const businessLeft = useMemo(
    () => [
      { label: "Business Name", value: business.businessName },
      { label: "Contact Name", value: business.contactName },
      { label: "Business Type", value: business.businessType },
      { label: "Entity Type", value: business.entityType || "—" },
      { label: "Years in Operation", value: business.yearsInOperation },
    ],
    [business.businessName, business.contactName, business.businessType, business.entityType, business.yearsInOperation]
  );

  const businessRight = useMemo(
    () => [
      { label: "Contact Email", value: business.contactEmail },
      { label: "Contact Phone", value: business.contactPhone },
      { label: "FEIN", value: business.fein },
      { label: "Number of Employees", value: business.numEmployees },
      { label: "Annual Gross Revenue", value: `$${business.annualGrossRevenue}` },
    ],
    [business.contactEmail, business.contactPhone, business.fein, business.numEmployees, business.annualGrossRevenue]
  );

  const riskLeft = useMemo(
    () => [
      { label: "Any Subcontractors / ICs", value: yesNo(risk.hasSubcontractors) },
      { label: "% Work Subcontracted", value: risk.subcontractPct ? `${risk.subcontractPct}%` : "—" },
      { label: "Require Them to Carry Insurance", value: yesNo(risk.requireInsurance) },
      { label: "Collect Certificates from Them", value: yesNo(risk.collectCertificates) },
    ],
    [risk.hasSubcontractors, risk.subcontractPct, risk.requireInsurance, risk.collectCertificates]
  );

  const riskRight = useMemo(
    () => [
      { label: "Customers Visit Business Location", value: yesNo(risk.customersVisit) },
      { label: "Any High-Risk Ops/Equipment Used", value: yesNo(risk.highRiskUsed) },
      { label: "States of Operation", value: risk.statesCSV || "—" },
    ],
    [risk.customersVisit, risk.highRiskUsed, risk.statesCSV]
  );

  const coverageLeft = useMemo(
    () => [
      { label: "Prior General Liability Coverage", value: yesNo(coverage.priorGL) },
      { label: "Previous Carrier", value: coverage.prevCarrier || "—" },
      { label: "Any Liability Claims (Last 5 Years)", value: yesNo(coverage.anyClaims) },
      { label: "Desired Coverage Limit", value: coverage.coverageLimit || "—" },
      { label: "Additional Insured Parties", value: coverage.additionalInsured || "—" },
    ],
    [coverage.priorGL, coverage.prevCarrier, coverage.anyClaims, coverage.coverageLimit, coverage.additionalInsured]
  );

  const coverageRight = useMemo(
    () => [
      { label: "Policy Expiration Date", value: coverage.policyExp || "—" },
      { label: "Desired Deductible", value: coverage.deductible || "—" },
      { label: "Certificate of Insurance Needed", value: yesNo(coverage.certNeeded) },
      { label: "Desired Policy Start Date", value: coverage.policyStart || "—" },
    ],
    [coverage.policyExp, coverage.deductible, coverage.certNeeded, coverage.policyStart]
  );

  const subtitle = useMemo(
    () => (
      <p className="mt-1 text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#009689]">
        Review your information and submit your application
      </p>
    ),
    []
  );

  return (
    <>
      <HeaderBar />

      <div className="min-h-[1248px] bg-[#F9FAFB]">
        <GLStepProgressBar step={3} />

        {/* Title */}
        <div className="mx-auto max-w-[1080px] px-4 sm:px-6 lg:px-8">
          <h1 className="text-center font-['Segoe UI Symbol'] text-[20px] leading-[24px] sm:text-[24px] sm:leading-[28px] lg:text-[31.5px] lg:leading-[35px] font-normal text-[#101828]">
            Review & <span className="text-[#3D5FD1]">Submit</span>
          </h1>
          {subtitle}
        </div>

        {/* Content */}
        <main className="mx-auto w-full max-w-[1080px] px-4 sm:px-6 lg:px-8 pb-8 sm:pb-12 pt-3">
          <div className="mx-auto max-w-[588px] space-y-[20px] sm:space-y-[28px] p-4 sm:p-[28px] sm:pt-[27px]
                rounded-[12.75px] bg-white
                shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]">

            {/* Business Info & Operations */}
            <SectionShell>
              <SectionHeader
                title="Business Info & Operations"
                icon={<Building2 className="h-[16px] w-[16px] text-[#3D5FD1]" />}
                onEdit={onEditBusiness}
              />

              <div className="grid grid-cols-1 gap-y-[16px] sm:gap-y-[21px] sm:grid-cols-2 sm:gap-x-6 md:gap-x-8">
                <div className="space-y-[16px] sm:space-y-[21px]">
                  {businessLeft.map((it) => (
                    <Item key={it.label} label={it.label} value={it.value} />
                  ))}
                </div>
                <div className="space-y-[16px] sm:space-y-[21px] min-w-0">
                  {businessRight.map((it) => (
                    <Item key={it.label} label={it.label} value={it.value} truncate />
                  ))}
                </div>
              </div>

              <div className="mt-[16px] sm:mt-[21px]">
                <Item label="Business Address" value={`${business.streetAddress}, ${business.city}, ${business.state} ${business.zipCode}`} />
              </div>
              {business.primaryActivities && (
                <div className="mt-[16px] sm:mt-[21px]">
                  <Item label="Primary Business Activities" value={business.primaryActivities} />
                </div>
              )}
              <div className="mt-[16px] sm:mt-[21px] grid grid-cols-1 sm:grid-cols-2 gap-x-6 md:gap-x-8">
                <Item label="Premises" value={business.premisesOwnedOrLeased} />
                {business.squareFootage && (
                  <Item label="Square Footage" value={`${business.squareFootage} sq ft`} />
                )}
              </div>
            </SectionShell>

            {/* Risk Assessment & History */}
            <SectionShell>
              <SectionHeader
                title="Risk Assessment & History"
                icon={<ShieldAlert className="h-[16px] w-[16px] text-[#3D5FD1]" />}
                onEdit={onEditRisk}
              />

              <div className="grid grid-cols-1 gap-y-[16px] sm:gap-y-[21px] sm:grid-cols-2 sm:gap-x-6 md:gap-x-8">
                <div className="space-y-[16px] sm:space-y-[21px]">
                  {riskLeft.map((it) => (
                    <Item key={it.label} label={it.label} value={it.value as string} />
                  ))}
                </div>
                <div className="space-y-[16px] sm:space-y-[21px]">
                  {riskRight.map((it) => (
                    <Item key={it.label} label={it.label} value={it.value as string} />
                  ))}
                </div>
              </div>

              {risk.highRiskDesc && (
                <div className="mt-[16px] sm:mt-[21px]">
                  <Item label="High-Risk Operations Description" value={risk.highRiskDesc} />
                </div>
              )}
            </SectionShell>

            {/* Coverage Preferences */}
            <SectionShell>
              <SectionHeader
                title="Coverage Preferences"
                icon={<ClipboardList className="h-[16px] w-[16px] text-[#3D5FD1]" />}
                onEdit={onEditCoverage}
              />

              <div className="grid grid-cols-1 gap-y-[16px] sm:gap-y-[21px] sm:grid-cols-2 sm:gap-x-6 md:gap-x-8">
                <div className="space-y-[16px] sm:space-y-[21px]">
                  {coverageLeft.map((it) => (
                    <Item key={it.label} label={it.label} value={it.value as string} />
                  ))}
                </div>
                <div className="space-y-[16px] sm:space-y-[21px]">
                  {coverageRight.map((it) => (
                    <Item key={it.label} label={it.label} value={it.value as string} />
                  ))}
                </div>
              </div>

              {(coverage.claimsDesc || coverage.notes) && (
                <div className="mt-[16px] sm:mt-[21px] space-y-[16px] sm:space-y-[21px]">
                  {coverage.claimsDesc && <Item label="Description of Claims" value={coverage.claimsDesc} />}
                  {coverage.notes && <Item label="Notes / Special Requests" value={coverage.notes} />}
                </div>
              )}
            </SectionShell>

            {/* Consent block */}
            <FinalStepConditions
              defaultOpen={false}
              agreeConsent={agreeConsent}
              agreeHipaa={agreeHipaa}
              onChangeConsent={setAgreeConsent}
              onChangeHipaa={setAgreeHipaa}
            />

            {/* Actions */}
            <div className="mt-6 w-full">
              <button
                type="button"
                onClick={handleSubmit}
                disabled={!allAccepted}
                aria-disabled={!allAccepted}
                className={cx(
                  primaryButtonCls,
                  allAccepted ? "bg-[#3D5FD1] hover:bg-[#3553B8]" : "bg-[#9CA3AF]"
                )}
              >
                Consent & Submit <ArrowRight className="h-4 w-4" />
              </button>

              <div className="mt-3 text-center">
                <button
                  type="button"
                  onClick={onBack}
                  className="inline-flex items-center justify-center text-center
                             font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#3D5FD1]
                             hover:underline"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 18" className="h-[18px] w-[20px]" aria-hidden="true">
                    <path d="M8.977 9.001 12.619 5.55l-.561-.53L7.856 9l4.202 3.982.56-.531L8.977 9Z" fill="currentColor" />
                  </svg>
                  Back
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  );
});

export default ReviewSubmit;
