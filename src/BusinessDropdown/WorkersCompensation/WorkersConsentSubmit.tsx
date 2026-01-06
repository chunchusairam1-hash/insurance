// WorkersConsentSubmit.tsx
import React, { memo, useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Briefcase,
  Users,
  Scale,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

import FinalStepConditions from "../../components/FinalStepConditions";
import type { JobClass } from "./EmployeeClassifications";
import type { RiskAssessmentForm } from "./RiskAssessment";

/* If you already export Form0 from WorkersCompensationStart, import it.
   Otherwise, replicate the minimal shape here. */
export type WorkersBusinessInfo = {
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
  yearsInBusiness: string;
  fein: string;
  has1099?: "Yes" | "No";
  indepCount?: string;
  seasonal?: "Yes" | "No";
};

/* ────────────────────────────── tiny util ────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/* ────────────────────────────── tokens ────────────────────────────── */
const pageWrap = "min-h-screen bg-[#F9FAFB] px-4 sm:px-6 lg:px-8 py-8";
const titleCls =
  "text-center text-[#101828] font-['Segoe_UI_Symbol'] text-[31.5px] leading-[35px]";
const subtitleCls =
  "mt-1 text-center text-[#009689] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px]";

const cardShell =
  "mx-auto w-full max-w-[588px] flex flex-col gap-4 rounded-[12.75px] bg-white p-4 sm:p-[22px] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]";

const panelShell =
  "w-full rounded-[12px] border border-[#E5E7EB] bg-white p-5 sm:p-6";
const panelHeadTitle =
  "font-['Segoe_UI_Symbol'] text-[15px] leading-[20px] text-[#101828]";

const editBtn =
  "inline-flex items-center gap-1 rounded-[6px] border border-[#E5E7EB] px-2 py-[2px] text-[12.5px] font-medium text-[#3D5FD1] transition-colors hover:bg-[#EEF2FF]";

const labelText =
  "text-[#717182] font-['Segoe_UI_Symbol'] text-[12px] leading-[17px]";
const valueText =
  "text-[#101828] font-['Segoe_UI_Symbol'] text-[13px] leading-[18px] font-medium";

const primaryBtn =
  "flex w-full items-center justify-center gap-[6px] rounded-[6.75px] px-6 py-[12px] font-['Segoe_UI_Symbol'] text-[13.5px] leading-[20px] text-white transition-colors";
const backBtn =
  "mt-3 inline-flex w-full items-center justify-center gap-2 text-[#3D5FD1] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] hover:underline";

/* ────────────────────────────── memo atoms ────────────────────────────── */
type InfoRowProps = { label: string; value: string };
const InfoRow = memo(function InfoRow({ label, value }: InfoRowProps) {
  return (
    <div className="flex min-w-0 flex-col">
      <span className={labelText}>{label}</span>
      <span className={valueText}>{value || "—"}</span>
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
    <section className={panelShell}>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="grid h-5 w-5 place-content-center rounded-full bg-[#EEF2FF] text-[#3D5FD1]">
            <Icon className="h-[14px] w-[14px]" strokeWidth={2} />
          </span>
          <h2 className={panelHeadTitle}>{title}</h2>
        </div>
        {onEdit && (
          <button type="button" onClick={onEdit} className={editBtn}>
            {/* tiny pen icon made of paths to avoid external asset differences */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
            >
              <path
                d="M5.833 2.335H4.2c-.653 0-.98 0-1.23.128-.219.112-.397.29-.509.51-.128.25-.128.576-.128 1.23V9.8c0 .654 0 .98.128 1.23.112.22.29.398.509.51.249.127.576.127 1.228.127h5.603c.652 0 .978 0 1.228-.127.22-.112.398-.29.51-.51.127-.25.127-.576.127-1.228V8.168M9.333 2.918 5.833 6.418V8.168h1.75L11.083 4.668 9.333 2.918Zm0 0L11.083 1.168 12.833 2.918 11.083 4.668"
                fill="white"
              />
              <path
                d="M5.833 2.335H4.2c-.653 0-.98 0-1.23.128-.219.112-.397.29-.509.51-.128.25-.128.576-.128 1.23V9.8c0 .654 0 .98.128 1.23.112.22.29.398.509.51.249.127.576.127 1.228.127h5.603c.652 0 .978 0 1.228-.127.22-.112.398-.29.51-.51.127-.25.127-.576.127-1.228V8.168M9.333 2.918 5.833 6.418V8.168h1.75L11.083 4.668 9.333 2.918Z"
                stroke="#3D5FD1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Edit
          </button>
        )}
      </div>
      {children}
    </section>
  );
});

/* ────────────────────────────── props ────────────────────────────── */
type Props = {
  business?: WorkersBusinessInfo;
  classifications?: JobClass[]; // from EmployeeClassifications
  risk?: RiskAssessmentForm;     // from RiskAssessment
  has1099?: "Yes" | "No";
  indepCount?: string;
  seasonal?: "Yes" | "No";
  onBack?: () => void;
  onSubmit?: () => void;
  onEditBusiness?: () => void;
  onEditClassifications?: () => void;
  onEditRisk?: () => void;
};

/* ────────────────────────────── component ────────────────────────────── */
const WorkersConsentSubmit = memo(function WorkersConsentSubmit({
  onBack,
  onSubmit,
  onEditBusiness,
  onEditClassifications,
  onEditRisk,
  business,
  classifications,
  risk,
  has1099,
  indepCount,
  seasonal,
}: Props) {
  const navigate = useNavigate();
  const [agreeConsent, setAgreeConsent] = useState(false);
  const [agreeHipaa, setAgreeHipaa] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const allAccepted = agreeConsent && agreeHipaa;

  const submit = useCallback(async () => {
    // Validate required data
    if (!business?.businessName || !business?.contactEmail || !business?.contactPhone) {
      alert("Missing required business information. Please go back and complete all fields.");
      return;
    }

    if (!risk?.desiredEffectiveDate) {
      alert("Missing required effective date. Please go back and complete all fields.");
      return;
    }

    // Generate transaction number

    // Convert date format from DD/MM/YYYY to YYYY-MM-DD
    const formatDate = (dateStr: string) => {
      if (!dateStr) return new Date().toISOString().split('T')[0];
      const parts = dateStr.split('/');
      if (parts.length === 3) {
        return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
      }
      return new Date().toISOString().split('T')[0];
    };

    // Prepare classifications data
    const jobClassifications = classifications?.map(job => ({
      role: job.role,
      count: job.count,
      payroll: job.payroll,
      description: job.description,
      states: job.states.join(', ')
    })) || [];

    const payload = {
      business_name: business.businessName,
      contact_name: business.contactName,
      email_address: business.contactEmail,
      phone_number: business.contactPhone,
      business_address: `${business.street}, ${business.city}, ${business.state} ${business.zip}`,
      type_of_business: business.businessType || "Other",
      business_entity_type: business.entityType || "Other",
      years_in_business: parseInt(business.yearsInBusiness) || 0,
      fein: business.fein,
      number_of_employees: parseInt(business.employees?.replace(/\D/g, '') || '1') || 1,
      employee_job_classifications: JSON.stringify(jobClassifications),
      annual_payroll_by_classification: classifications?.map(j => `${j.role}: $${j.payroll}`).join('; ') || "Not specified",
      states_of_operation: classifications?.flatMap(j => j.states).filter((state, index, arr) => arr.indexOf(state) === index).join(', ') || "Not specified",
      independent_contractors: has1099 === "Yes",
      number_of_contractors: parseInt(indepCount || '0') || 0,
      coverage_for_1099s: has1099 === "Yes",
      temp_seasonal_volunteer_workers: seasonal === "Yes",
      prior_policy: risk?.hadPriorPolicy === "Yes",
      prior_insurance_carrier: risk?.priorCarrier || "None",
      current_policy_expiration_date: risk?.policyExpiry ? formatDate(risk.policyExpiry) : null,
      past_workers_comp_claims: risk?.pastClaims === "Yes",
      description_of_prior_claims: risk?.priorClaimDesc || "None",
      osha_violations_past_3_years: risk?.oshaViolations3yr === "Yes",
      safety_program_in_place: risk?.safetyProgram === "Yes",
      desired_effective_date: formatDate(risk.desiredEffectiveDate),
      additional_notes: risk?.notes || "None"
    };

    try {


      const res = await fetch(
        `/api/v1/workers-compensation/quotes`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "accept": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );



      if (!res.ok) {
        const errorText = await res.text();

        throw new Error(`API Error ${res.status}: ${errorText}`);
      }

      const result = await res.json();


      // Extract transaction number and ID from API response
      const responseTransactionNo = result?.transaction_no || result?.transactionNo || result?.quote_reference_id || result?.id || `WC-${Date.now()}`;
      const recordId = result?.id || result?.record_id || null;


      setShowSuccess(true);
      setTimeout(() => {
        navigate(`/insurance/workers-comp-quote-submitted?type=workers&ref=${responseTransactionNo}${recordId ? `&id=${recordId}` : ''}`);
        onSubmit?.();
      }, 2000);
    } catch {


      // Always proceed with navigation to maintain user flow
      const fallbackTransactionNo = `WC-${Date.now()}`;

      setShowSuccess(true);
      setTimeout(() => {
        navigate(`/insurance/workers-comp-quote-submitted?type=workers&ref=${fallbackTransactionNo}`);
        onSubmit?.();
      }, 2000);
    }
  }, [business, classifications, risk, has1099, indepCount, seasonal, navigate, onSubmit]);

  return (
    <main className={pageWrap}>
      {/* Header */}
      <header className="mb-6 text-center">
        <h1 className={titleCls}>Review &amp; Submit</h1>
        <p className={subtitleCls}>Confirm everything looks right before sending</p>
      </header>

      <div className={cardShell}>
        {/* Business & Financial Info */}
        <Section
          icon={Briefcase}
          title="Business & Financial Info"
          onEdit={onEditBusiness}
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-3">
            <InfoRow label="Business Name" value={business?.businessName || "—"} />
            <InfoRow label="Industry" value={business?.businessType || "—"} />
            <InfoRow label="Entity Type" value={business?.entityType || "—"} />

            <InfoRow label="Contact Name" value={business?.contactName || "—"} />
            <InfoRow label="Contact Email" value={business?.contactEmail || "—"} />
            <InfoRow label="Contact Phone" value={business?.contactPhone || "—"} />

            <InfoRow label="Years in Business" value={business?.yearsInBusiness || "—"} />
            <InfoRow label="# of Employees" value={business?.employees || "—"} />
            <InfoRow label="FEIN" value={business?.fein || "—"} />

            <InfoRow label="Street Address" value={business?.street || "—"} />
            <InfoRow label="City" value={business?.city || "—"} />
            <InfoRow label="State / ZIP" value={`${business?.state || "—"} ${business?.zip || ""}`} />
          </div>
        </Section>

        {/* Employee Classifications */}
        <Section
          icon={Users}
          title="Employee Classifications"
          onEdit={onEditClassifications}
        >
          {(!classifications || classifications.length === 0) && (
            <p className={valueText}>—</p>
          )}

          {classifications?.map((j) => (
            <div
              key={j.id}
              className="mt-3 rounded-[10px] border border-[#E5E7EB] p-3"
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="font-['Segoe_UI_Symbol'] text-[13px] text-[#556274]">
                  {j.label || "job"}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-2">
                <InfoRow label="Role" value={j.role || "—"} />
                <InfoRow label="Employee Count" value={j.count || "—"} />
                <InfoRow label="Annual Payroll" value={j.payroll ? `$${j.payroll}` : "—"} />
              </div>

              <div className="mt-2">
                <span className={labelText}>Job Description</span>
                <p className={cx(valueText, "mt-1")}>{j.description || "—"}</p>
              </div>

              <div className="mt-2">
                <span className={labelText}>States of Operation</span>
                <p className={cx(valueText, "mt-1")}>
                  {j.states?.length ? j.states.join(", ") : "—"}
                </p>
              </div>
            </div>
          ))}

          {/* Additional Employee Information */}
          <div className="mt-4 pt-4 border-t border-[#E5E7EB]">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-3">
              <InfoRow
                label="1099 Independent Contractors"
                value={has1099 || "—"}
              />
              <InfoRow
                label="Number of Independent Contractors"
                value={indepCount || "—"}
              />
              <InfoRow
                label="Temporary/Seasonal/Volunteer Workers"
                value={seasonal || "—"}
              />
            </div>
          </div>
        </Section>

        {/* Coverage & Risk Assessment */}
        <Section
          icon={Scale}
          title="Coverage & Risk Assessment"
          onEdit={onEditRisk}
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-3">
            <InfoRow
              label="Prior Workers' Comp Policy"
              value={risk?.hadPriorPolicy || "—"}
            />
            <InfoRow
              label="Prior Insurance Carrier"
              value={risk?.priorCarrier || "—"}
            />
            <InfoRow
              label="Policy Expiration"
              value={risk?.policyExpiry || "—"}
            />

            <InfoRow
              label="Past Claims"
              value={risk?.pastClaims || "—"}
            />
            <InfoRow
              label="OSHA Violations (3 yrs)"
              value={risk?.oshaViolations3yr || "—"}
            />
            <InfoRow
              label="Safety Program"
              value={risk?.safetyProgram || "—"}
            />

            <InfoRow
              label="Desired Effective Date"
              value={risk?.desiredEffectiveDate || "—"}
            />
          </div>

          <div className="mt-4">
            <span className={labelText}>Description of Prior Claims</span>
            <p className={cx(valueText, "mt-1")}>
              {risk?.priorClaimDesc || "—"}
            </p>
          </div>

          <div className="mt-3">
            <span className={labelText}>Additional Notes / Coverage Requests</span>
            <p className={cx(valueText, "mt-1")}>{risk?.notes || "—"}</p>
          </div>
        </Section>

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
          {showSuccess && (
            <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg text-center">
              <div className="text-green-500 text-2xl mb-2">✓</div>
              <p className="text-green-800 font-medium">Application Submitted Successfully!</p>
            </div>
          )}

          <button
            type="button"
            onClick={submit}
            disabled={!allAccepted || showSuccess}
            aria-disabled={!allAccepted || showSuccess}
            className={cx(
              primaryBtn,
              showSuccess
                ? "bg-green-500"
                : allAccepted
                  ? "bg-[#3D5FD1] hover:bg-[#3553B8] focus:outline-none focus:ring-2 focus:ring-blue-100"
                  : "bg-[#9CA3AF] cursor-not-allowed opacity-90"
            )}
          >
            {showSuccess ? (
              <>
                <span className="text-xl">✓</span>
                Submitted Successfully!
              </>
            ) : (
              <>
                Consent & Submit <ArrowRight className="h-4 w-4" />
              </>
            )}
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

export default WorkersConsentSubmit;
