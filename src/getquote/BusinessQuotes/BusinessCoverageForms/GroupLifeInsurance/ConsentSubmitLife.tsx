// ConsentSubmit.tsx
import React, { memo, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import FinalStepConditions from "../../../../components/FinalStepConditions";


/* ─────────────────────────────────────────────────────────
   Utilities
   ───────────────────────────────────────────────────────── */


/* ─────────────────────────────────────────────────────────
   Tokens (aligned with your reference)
   ───────────────────────────────────────────────────────── */
const pageWrap = "min-h-screen bg-[#F9FAFB]";

const titleCls =
  "self-stretch text-center font-['Segoe_UI_Symbol'] text-[31.5px] leading-[35px] font-normal text-[#101828]";
const subtitleCls =
  "mt-1 text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal text-[#009689]";

const outerCard =
  "mt-5 gap-[14px] rounded-[12.75px] mx-auto w-full max-w-[588px] px-4 sm:px-6 bg-white shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),_0_8px_10px_-6px_rgba(0,0,0,0.10)] " +
  "p-[18px] sm:p-[22px] md:p-[26px]";

const sectionCard =
  "rounded-[10.5px] border border-[#E7E9F2] bg-white p-[14px] sm:p-4 md:p-[18px]";
const sectionHeader =
  "flex items-center justify-between rounded-[10.5px] bg-white/0 px-2 sm:px-1";
const sectionTitle =
  "flex items-center gap-2 font-['Segoe_UI_Symbol'] text-[14px] sm:text-[15px] leading-[20px] sm:leading-[22px] text-[#4A5565]";

const editBtn =
  "inline-flex h-[28px] items-center justify-center gap-[5.25px] rounded-[6.75px] " +
  "border border-[#F3E8FF] bg-white px-[9.75px] py-[1px] text-[#3D5FD1] " +
  "font-['Segoe_UI_Symbol'] text-[10.5px] leading-[14px] hover:bg-[#F5F6FF] focus:outline-none transition-colors";

const kvLabel =
  "font-['Segoe_UI_Symbol'] text-[11.916px] leading-[17.5px] text-[#4A5565]";
const kvValue =
  "font-['Segoe_UI_Symbol'] text-[14px] leading-[21px] text-[#101828]";

const primaryBtn =
  "flex h-[41px] w-full items-center justify-center gap-[1px] rounded-[6.75px] " +
  "px-6 py-[10px] font-['Segoe_UI_Symbol'] text-[14px] leading-[21px] text-white " +
  "transition-colors";
const backBtn =
  "mx-auto mt-2 inline-flex w-full items-center justify-center text-center font-['Segoe_UI_Symbol'] " +
  "text-[12.3px] leading-[17.5px] text-[#3D5FD1] underline-offset-2 hover:underline focus:outline-none";

/* ─────────────────────────────────────────────────────────
   Small memo icons (no re-renders)
   ───────────────────────────────────────────────────────── */
const EditIcon = memo(function EditIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path
        d="M5.833 2.333H4.2c-.654 0-.98 0-1.23.127-.219.112-.398.29-.51.51-.127.25-.127.576-.127 1.23v5.6c0 .653 0 .98.127 1.229.112.22.291.398.51.51.25.127.576.127 1.229.127H9.8c.653 0 .98 0 1.23-.127.22-.112.398-.29.51-.51.127-.25.127-.576.127-1.229V8.167M9.333 2.917 5.833 6.417v1.75h1.75l3.5-3.5m-1.75-1.75L11.083 1.167 12.833 2.917 11.083 4.667m-1.75-1.75L11.083 4.667"
        stroke="#3D5FD1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
});

const BizGlyph = memo(() => (
  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#EEF2FF]">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3D5FD1" strokeWidth="2" aria-hidden>
      <path d="M3 21V7a2 2 0 0 1 2-2h4v16M13 21V3h4a2 2 0 0 1 2 2v16M3 10h18" />
    </svg>
  </span>
));

const SummaryGlyph = memo(() => (
  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#EEF2FF]">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3D5FD1" strokeWidth="2" aria-hidden>
      <path d="M20 6H9M20 12H9M20 18H9M7 6H4M7 12H4M7 18H4" />
    </svg>
  </span>
));

const BenefitsGlyph = memo(() => (
  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#EEF2FF]">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3D5FD1" strokeWidth="2" aria-hidden>
      <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  </span>
));

const ArrowRight = memo(() => (
  <svg className="ml-2 h-[16px] w-[16px]" viewBox="0 0 20 20" fill="none" aria-hidden>
    <path d="M11 5l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M4 10h11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
));

/* ─────────────────────────────────────────────────────────
   Tiny memo atoms
   ───────────────────────────────────────────────────────── */
const KV = memo(({ k, v }: { k: string; v: React.ReactNode }) => (
  <div className="space-y-[2px]">
    <div className={kvLabel}>{k}</div>
    <div className={kvValue}>{v}</div>
  </div>
));

const Section = memo(function Section({
  id,
  title,
  icon,
  onEdit,
  children,
}: {
  id?: string;
  title: string;
  icon: React.ReactNode;
  onEdit?: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className={sectionCard} aria-labelledby={id}>
      <div className={sectionHeader}>
        <div id={id} className={sectionTitle}>
          {icon}
          <span>{title}</span>
        </div>
        {onEdit && (
          <button type="button" onClick={onEdit} className={editBtn} aria-label={`Edit ${title}`}>
            <EditIcon />
            Edit
          </button>
        )}
      </div>
      <div className="mt-2 grid grid-cols-1 gap-x-[22px] gap-y-3 sm:grid-cols-2">{children}</div>
    </div>
  );
});

/* ─────────────────────────────────────────────────────────
   Types
   ───────────────────────────────────────────────────────── */
export type BusinessInfo = {
  businessName: string;
  industryType: string;
  federalTaxId: string;
  typeOfGroup: string;
  contactName: string;
  contactEmail: string;
  contactMobile: string;
  street: string;
  city: string;
  state: string;
  zip: string;
};

export type ApplicationSummary = {
  eligibleEmployees: string;
  employeesToInsure: string;
  effectiveDate: string;
  waitingPeriod: string;
  employeeLocations: string;
  coverageTypes: string;
};

export type CurrentBenefitsInfo = {
  currentCarrier: string;
  monthlyPremium: string;
  employerContribution: string;
  renewalMonth: string;
  benefitDesign: string;
  unionMix: string;
  brokerName: string;
};

type Props = {
  business: BusinessInfo;
  summary: ApplicationSummary;
  benefits: CurrentBenefitsInfo;
  onEditBusiness?: () => void;
  onEditSummary?: () => void;
  onEditBenefits?: () => void;
  onSubmit?: () => void;
  onBack?: () => void;
};

/* ─────────────────────────────────────────────────────────
   Main component (with consent gating)
   ───────────────────────────────────────────────────────── */
export default function ConsentSubmit({
  business,
  summary,
  benefits,
  onEditBusiness,
  onEditSummary,
  onEditBenefits,
  onSubmit,
  onBack,
}: Props) {
  const [agreeConsent, setAgreeConsent] = useState(false);
  const [agreeHipaa, setAgreeHipaa] = useState(false);
  const allAccepted = agreeConsent && agreeHipaa;

  const navigate = useNavigate();
  const submit = useCallback(() => {
    if (allAccepted) {
      const transactionNo = "GL-" + Math.random().toString(36).substring(2, 9).toUpperCase();
      navigate(`/insurance/group-life-quote-submitted?type=group-life&ref=${transactionNo}`);
      onSubmit?.();
    }
  }, [allAccepted, navigate, onSubmit]);

  return (
    <div className={pageWrap}>

      <h1 className={titleCls}>Consent &amp; Submit</h1>
      <p className={subtitleCls}>Review your details and Submit</p>
      <div className={outerCard}>
        {/* Business Information Card */}
        <div className="mt-5">
          <Section id="biz-info" title="Business Information" icon={<BizGlyph />} onEdit={onEditBusiness}>
            <KV k="Business Name" v={business.businessName} />
            <KV k="Industry Type" v={business.industryType} />
            <KV k="Federal Tax ID" v={business.federalTaxId} />
            <KV k="Type of Group" v={business.typeOfGroup} />
            <KV k="Contact Name" v={business.contactName} />
            <KV k="Contact Email" v={business.contactEmail} />
            <KV k="Contact Mobile" v={business.contactMobile} />
            <KV k="Street Address" v={business.street} />
            <KV k="City" v={business.city} />
            <KV k="State" v={business.state} />
            <KV k="ZIP" v={business.zip} />
          </Section>
        </div>

        {/* Employee & Coverage Card */}
        <div className=" mt-5">
          <Section id="emp-coverage" title="Employee & Coverage" icon={<SummaryGlyph />} onEdit={onEditSummary}>
            <KV k="Eligible Employees" v={summary.eligibleEmployees} />
            <KV k="Employees to be Insured" v={summary.employeesToInsure} />
            <KV k="Effective Date" v={summary.effectiveDate} />
            <KV k="Waiting Period" v={summary.waitingPeriod} />
            <div className="sm:col-span-2">
              <KV k="Employee Locations" v={summary.employeeLocations} />
            </div>
            <div className="sm:col-span-2">
              <div className="space-y-[2px]">
                <div className={kvLabel}>Coverage Types Requested</div>
                <p className={kvValue}>{summary.coverageTypes}</p>
              </div>
            </div>
          </Section>
        </div>

        {/* Current Benefits Card */}
        <div className="  mt-5">
          <Section id="curr-benefits" title="Current Benefits" icon={<BenefitsGlyph />} onEdit={onEditBenefits}>
            <KV k="Current Group Life Carrier" v={benefits.currentCarrier} />
            <KV k="Current Monthly Premium" v={benefits.monthlyPremium} />
            <KV k="Employer Contribution %" v={benefits.employerContribution} />
            <KV k="Renewal Month" v={benefits.renewalMonth} />
            <KV k="Union / Non-Union Mix" v={benefits.unionMix} />
            <KV k="Broker/Consultant Name" v={benefits.brokerName} />
            <div className="sm:col-span-2">
              <KV k="Current Benefit Design" v={benefits.benefitDesign} />
            </div>
          </Section>
        </div>

        {/* Consent conditions */}
        <div className="mt-4">
          <FinalStepConditions
            defaultOpen={false}
            agreeConsent={agreeConsent}
            agreeHipaa={agreeHipaa}
            onChangeConsent={setAgreeConsent}
            onChangeHipaa={setAgreeHipaa}
          />
        </div>

        {/* Actions */}
        <div className="mt-2 w-full">
          <button
            type="button"
            onClick={submit}
            disabled={!allAccepted}
            aria-disabled={!allAccepted}
            className={
              allAccepted
                ? `${primaryBtn} bg-[#3D5FD1] hover:bg-[#3553B8] focus:outline-none focus:ring-2 focus:ring-blue-100`
                : `${primaryBtn} bg-[#9CA3AF] cursor-not-allowed opacity-90`
            }
          >
            Consent &amp; Submit <ArrowRight />
          </button>

          <button type="button" onClick={onBack} className={backBtn}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 18" className="h-[18px] w-[20px]" aria-hidden="true">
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
  );
}
