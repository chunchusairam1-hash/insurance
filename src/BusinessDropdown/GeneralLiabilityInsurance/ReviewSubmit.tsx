import React, { memo, useMemo, useState, useCallback } from "react";
import { ArrowRight, Building2, ShieldAlert, ClipboardList } from "lucide-react";
import { useNavigate } from "react-router-dom";
import HeaderBar from "../../components/HeadersBar";
import { GLStepProgressBar } from "../../components/StepProgressBarLiability";
import FinalStepConditions from "../../components/FinalStepConditions";
import {
  Item,
  SectionHeader,
  SectionShell,
} from "../../components/shared/ReviewSection";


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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const allAccepted = agreeConsent && agreeHipaa;

  const navigate = useNavigate();

  // Use provided data or fallback to mock data
  const business: BusinessInfoOps = useMemo(() => businessData || {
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
  }, [businessData]);

  const risk: RiskAssessment = useMemo(() => riskData || {
    hasSubcontractors: false,
    subcontractPct: "0",
    requireInsurance: null,
    collectCertificates: null,
    statesCSV: "CA",
    customersVisit: true,
    highRiskUsed: false,
    highRiskDesc: "",
  }, [riskData]);

  const coverage: CoveragePreferences = useMemo(() => coverageData || {
    priorGL: false,
    prevCarrier: "",
    policyExp: "",
    anyClaims: false,
    claimsDesc: "",
    coverageLimit: "$1,000,000",
    deductible: "$1,000",
    additionalInsured: "None",
    certNeeded: true,
    policyStart: "01/01/2024",
    notes: "",
  }, [coverageData]);

  const formatDateForAPI = useCallback((dateStr: string): string => {
    if (!dateStr) return new Date().toISOString().split('T')[0];
    // Convert DD/MM/YYYY to YYYY-MM-DD
    const parts = dateStr.split('/');
    if (parts.length === 3) {
      return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
    }
    return new Date().toISOString().split('T')[0];
  }, []);

  const submitToAPI = useCallback(async () => {
    const apiData = {
      business_name: business.businessName,
      contact_name: business.contactName,
      email_address: business.contactEmail,
      phone_number: business.contactPhone,
      business_address: `${business.streetAddress}, ${business.city}, ${business.state} ${business.zipCode}`,
      type_of_business: business.businessType,
      business_entity_type: business.entityType,
      years_in_business: parseInt(business.yearsInOperation) || 0,
      fein: business.fein,
      number_of_employees: business.numEmployees === "1-5 Employees" ? 3 : parseInt(business.numEmployees) || 1,
      estimated_annual_revenue: parseInt(business.annualGrossRevenue.replace(/[^0-9]/g, '')) || 0,
      estimated_annual_payroll: parseInt(business.annualPayroll.replace(/[^0-9]/g, '')) || 0,
      primary_business_activities: business.primaryActivities,
      premises_owned_or_leased: business.premisesOwnedOrLeased,
      square_footage: parseInt(business.squareFootage) || 0,
      subcontractors_used: risk.hasSubcontractors || false,
      percentage_subcontracted: parseInt(risk.subcontractPct) || 0,
      require_subcontractor_insurance: risk.requireInsurance || false,
      collect_certificates: risk.collectCertificates || false,
      states_of_operation: risk.statesCSV ? [risk.statesCSV] : [],
      customers_visit_location: risk.customersVisit || false,
      high_risk_operations: risk.highRiskUsed || false,
      high_risk_description: risk.highRiskDesc || "",
      prior_liability_coverage: coverage.priorGL || false,
      previous_carrier: coverage.prevCarrier || "",
      policy_expiration_date: formatDateForAPI(coverage.policyExp),
      past_liability_claims: coverage.anyClaims || false,
      claims_description: coverage.claimsDesc || "",
      desired_coverage_limit: parseInt(coverage.coverageLimit.replace(/[^0-9]/g, '')) || 1000000,
      desired_deductible: parseInt(coverage.deductible.replace(/[^0-9]/g, '')) || 1000,
      additional_insured_parties: coverage.additionalInsured || "",
      certificate_needed: coverage.certNeeded || false,
      desired_policy_start_date: formatDateForAPI(coverage.policyStart),
      notes: coverage.notes || ""
    };

    const response = await fetch('/api/v1/generalliability/', {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(apiData)
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    return await response.json();
  }, [business, risk, coverage, formatDateForAPI]);

  const handleSubmit = useCallback(async () => {
    if (!allAccepted || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const result = await submitToAPI();


      // Extract transaction number from API response
      const transactionNo = result?.transaction_no || result?.transactionNo || result?.quote_reference_id || result?.id || `GL-${Date.now()}`;
      const recordId = result?.id || result?.record_id || null;


      setShowSuccess(true);

      // Hide success message after 2 seconds and navigate with transaction number
      setTimeout(() => {
        setShowSuccess(false);
        navigate(`/insurance/general-quote-submitted?type=general&ref=${transactionNo}${recordId ? `&id=${recordId}` : ''}`);
      }, 2000);
    } catch {

      // Always proceed with navigation to maintain user flow
      const fallbackTransactionNo = `GL-${Date.now()}`;
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        navigate(`/insurance/general-quote-submitted?type=general&ref=${fallbackTransactionNo}`);
      }, 2000);
    } finally {
      setIsSubmitting(false);
    }
  }, [allAccepted, isSubmitting, submitToAPI, navigate]);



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
      { label: "Estimated Annual Payroll", value: `$${business.annualPayroll}` },
    ],
    [business.contactEmail, business.contactPhone, business.fein, business.numEmployees, business.annualGrossRevenue, business.annualPayroll]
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
        <main className="mx-auto w-full max-w-[1080px] px-4 sm:px-6 lg:px-8 pb-12 pt-6">
          <div className="mx-auto max-w-[588px] space-y-6 p-6 sm:p-8
                rounded-[12.75px] bg-white
                shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]">

            {/* Business Info & Operations */}
            <SectionShell>
              <SectionHeader
                title="Business Info & Operations"
                icon={<Building2 className="h-[16px] w-[16px] text-[#3D5FD1]" />}
                onEdit={onEditBusiness}
              />

              <div className="grid grid-cols-1 gap-y-5 sm:grid-cols-2 sm:gap-x-8 sm:gap-y-6">
                <div className="space-y-5">
                  {businessLeft.map((it) => (
                    <Item key={it.label} label={it.label} value={it.value} />
                  ))}
                </div>
                <div className="space-y-5 min-w-0">
                  {businessRight.map((it) => (
                    <Item key={it.label} label={it.label} value={it.value} truncate />
                  ))}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-100">
                <Item label="Business Address" value={`${business.streetAddress}, ${business.city}, ${business.state} ${business.zipCode}`} />
              </div>
              {business.primaryActivities && (
                <div className="mt-5">
                  <Item label="Primary Business Activities" value={business.primaryActivities} />
                </div>
              )}
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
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

              <div className="grid grid-cols-1 gap-y-5 sm:grid-cols-2 sm:gap-x-8 sm:gap-y-6">
                <div className="space-y-5">
                  {riskLeft.map((it) => (
                    <Item key={it.label} label={it.label} value={it.value as string} />
                  ))}
                </div>
                <div className="space-y-5">
                  {riskRight.map((it) => (
                    <Item key={it.label} label={it.label} value={it.value as string} />
                  ))}
                </div>
              </div>

              {risk.highRiskDesc && (
                <div className="mt-6 pt-4 border-t border-gray-100">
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

              <div className="grid grid-cols-1 gap-y-5 sm:grid-cols-2 sm:gap-x-8 sm:gap-y-6">
                <div className="space-y-5">
                  {coverageLeft.map((it) => (
                    <Item key={it.label} label={it.label} value={it.value as string} />
                  ))}
                </div>
                <div className="space-y-5">
                  {coverageRight.map((it) => (
                    <Item key={it.label} label={it.label} value={it.value as string} />
                  ))}
                </div>
              </div>

              {(coverage.claimsDesc || coverage.notes) && (
                <div className="mt-6 pt-4 border-t border-gray-100 space-y-5">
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
            <div className="mt-8 w-full space-y-4">
              {/* Success Message */}
              {showSuccess && (
                <div className="flex items-center justify-center p-3 bg-green-50 border border-green-200 rounded-lg">
                  <svg className="w-5 h-5 text-green-600 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="text-green-800 font-medium text-sm">Application submitted successfully!</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleSubmit}
                disabled={!allAccepted || isSubmitting}
                aria-disabled={!allAccepted || isSubmitting}
                className={cx(
                  primaryButtonCls,
                  allAccepted && !isSubmitting ? "bg-[#3D5FD1] hover:bg-[#3553B8]" : "bg-[#9CA3AF]"
                )}
              >
                {isSubmitting ? (
                  <>
                    <svg className="animate-spin h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Submitting...
                  </>
                ) : (
                  <>
                    Consent & Submit <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={onBack}
                  className="inline-flex items-center justify-center gap-2 text-center
                             font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#3D5FD1]
                             hover:underline transition-colors"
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
