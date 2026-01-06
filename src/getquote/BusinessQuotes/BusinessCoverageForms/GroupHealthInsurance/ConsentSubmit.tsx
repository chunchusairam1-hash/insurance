// ConsentSubmit.tsx
import React, { memo, useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Briefcase,
  ClipboardList,

  ArrowRight,
  ShieldCheck,

} from "lucide-react";
import FinalStepConditions from "../../../../components/FinalStepConditions";

/* ────────────────────────────── tiny util ────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/* ────────────────────────────── tokens ────────────────────────────── */
const pageWrap =
  "min-h-screen bg-[#F9FAFB] px-4 sm:px-6 lg:px-8 py-8";

const titleCls =
  "text-center text-[#101828] font-['Segoe_UI_Symbol'] text-[31.5px] leading-[35px] font-[400]";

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

/* ────────────────────────────── small atoms ────────────────────────────── */
type InfoRowProps = { label: string; value: string };
const InfoRow = memo(function InfoRow({ label, value }: InfoRowProps) {
  return (
    <div className="flex min-w-0 flex-col">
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

/* ────────────────────────────── Final step conditions ────────────────────────────── */


/* ────────────────────────────── types ────────────────────────────── */
export type BusinessInfo = {
  businessName: string;
  industryType: string;
  federalTaxId: string;
  groupType: string;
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
  employeesToBeInsured: string;
  effectiveDate: string;
  waitingPeriod: string;
  brokerInvolved: string;
  coverageTypes: string;
};

type Props = {
  business?: BusinessInfo;
  summary?: ApplicationSummary;
  onBack?: () => void;
  onSubmit?: () => void;
  onEditBusiness?: () => void;
  onEditSummary?: () => void;
};

/* ────────────────────────────── page component ────────────────────────────── */
const ConsentSubmit = memo(function ConsentSubmit({
  onBack,
  onSubmit,
  onEditBusiness,
  onEditSummary,
  business = {
    businessName: "Transnational AI",
    industryType: "22 - Utilities",
    federalTaxId: "32-1233245",
    groupType: "Sole Proprietorship",
    contactName: "Vijay Kolla",
    contactEmail: "vijaykolla@gmail.com",
    contactMobile: "(555) 125-6586",
    street: "123 Main Street",
    city: "Tampa",
    state: "Florida",
    zip: "90001",
  },
  summary = {
    eligibleEmployees: "150",
    employeesToBeInsured: "50",
    effectiveDate: "2025-12-10",
    waitingPeriod: "First of month following 30 days",
    brokerInvolved: "Yes",
    coverageTypes:
      "Medical, Short-Term Disability, Dental, Long-Term Disability, Cancer Insurance, Accident Insurance",
  },
}: Props) {
  const navigate = useNavigate();
  const submit = useCallback(() => {
    const transactionNo = "GH-" + Math.random().toString(36).substring(2, 9).toUpperCase();
    navigate(`/insurance/group-health-quote-submitted?type=group-health&ref=${transactionNo}`);
    onSubmit?.();
  }, [navigate, onSubmit]);

  // ─ Consent controls for the final button
  const [agreeConsent, setAgreeConsent] = useState(false);
  const [agreeHipaa, setAgreeHipaa] = useState(false);
  const allAccepted = agreeConsent && agreeHipaa;

  return (
    <main className={pageWrap}>
      {/* Header */}
      <header className="mb-6 text-center">
        <h1 className={titleCls}>Consent &amp; Submit</h1>
        <p className={subtitleCls}>Review your details and Submit</p>
      </header>

      {/* Card container */}
      <div className={cardShell}>
        {/* Business Information */}
        <Section icon={Briefcase} title="Business Information" onEdit={onEditBusiness}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-3">
            <InfoRow label="Business Name" value={business.businessName} />
            <InfoRow label="Industry Type" value={business.industryType} />
            <div className="hidden sm:block" />
            <InfoRow label="Federal Tax ID" value={business.federalTaxId} />
            <InfoRow label="Type of Group" value={business.groupType} />
            <div className="hidden sm:block" />
            <InfoRow label="Contact Name" value={business.contactName} />
            <InfoRow label="Contact Email" value={business.contactEmail} />
            <InfoRow label="Contact Mobile" value={business.contactMobile} />
            <InfoRow label="Street Address" value={business.street} />
            <InfoRow label="City" value={business.city} />
            <InfoRow label="State" value={business.state} />
            <InfoRow label="ZIP" value={business.zip} />
          </div>
        </Section>

        {/* Application Summary */}
        <Section icon={ClipboardList} title="Application Summary" onEdit={onEditSummary}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
            <InfoRow label="Eligible Employees" value={summary.eligibleEmployees} />
            <InfoRow label="Employees to be Insured" value={summary.employeesToBeInsured} />
            <InfoRow label="Effective Date" value={summary.effectiveDate} />
            <InfoRow label="Waiting Period" value={summary.waitingPeriod} />
            <InfoRow label="Broker Involved" value={summary.brokerInvolved} />
          </div>

          <div className="mt-4">
            <span className={labelText}>Coverage Types Requested</span>
            <p className={cx(valueText, "mt-1")}>{summary.coverageTypes}</p>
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

      {/* tiny "secured" footer hint (optional) */}
      <div className="mx-auto mt-4 flex max-w-[700px] items-center justify-center gap-2 text-[#717182]">
        <ShieldCheck className="h-4 w-4" />
        <span className="font-['Segoe_UI_Symbol'] text-[12px] leading-[16px]">
          Your data is encrypted and securely transmitted.
        </span>
      </div>
    </main>
  );
});

export default ConsentSubmit;
