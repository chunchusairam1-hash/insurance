// ConsentSubmit.tsx
import React, { memo, useCallback, useState } from "react";
import {
  Briefcase,
  ClipboardList,
  DollarSign,
  ArrowRight,
  ShieldCheck,

} from "lucide-react";
import FinalStepConditions from "../../components/FinalStepConditions";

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
  contactMethod: string;
  street: string;
  city: string;
  state: string;
  zip: string;
};

export type ApplicationSummary = {
  eligibleEmployees: string;
  employeesToBeInsured: string;
  effectiveDate: string;

  currentPlanType: string;
  currentCarrier: string;
  coverageTypes: string;
};

export type CurrentBenefits = {
  monthlyPremium: string;
  averageAge: string;
  censusFile: File | null;
  contributionStrategy: string;
  waitingPeriod: string;
  brokerInvolved: string;
  brokerName: string;
  notes: string;
};

type Props = {
  business?: BusinessInfo;
  summary?: ApplicationSummary;
  benefits?: CurrentBenefits;
  onBack?: () => void;
  onSubmit?: (transactionNo?: string, recordId?: string) => void;
  onEditBusiness?: () => void;
  onEditSummary?: () => void;
  onEditBenefits?: () => void;
  onSetStep?: (step: number) => void;
};

/* ────────────────────────────── page component ────────────────────────────── */
const ConsentSubmit = memo(function ConsentSubmit({
  onBack,
  onSubmit,
  onEditBusiness,
  onEditSummary,

  onSetStep,
  business = {
    businessName: "Transnational AI",
    industryType: "22 - Utilities",
    federalTaxId: "32-1233245",
    groupType: "Sole Proprietorship",
    contactName: "Vijay Kolla",
    contactEmail: "vijaykolla@gmail.com",
    contactMobile: "(555) 125-6586",
    contactMethod: "Phone & Email",
    street: "123 Main Street",
    city: "Tampa",
    state: "Florida",
    zip: "90001",
  },
  summary = {
    eligibleEmployees: "150",
    employeesToBeInsured: "50",
    effectiveDate: "2025-12-10",

    currentPlanType: "HMO",
    currentCarrier: "Blue Cross Blue Shield",
    coverageTypes:
      "Medical, Short-Term Disability, Dental, Long-Term Disability, Cancer Insurance, Accident Insurance",
  },
  benefits = {
    monthlyPremium: "",
    averageAge: "",
    censusFile: null,
    contributionStrategy: "",
    waitingPeriod: "",
    brokerInvolved: "",
    brokerName: "",
    notes: "",
  },
}: Props) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Helper functions outside try block for proper scope
  const formatFederalTaxId = (taxId: string) => {
    const cleaned = taxId.replace(/[^\d]/g, "");
    return cleaned.slice(0, 9);
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "";
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
    const parts = dateStr.split("/");
    if (parts.length === 3) {
      const [month, day, year] = parts;
      return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
    }
    return dateStr;
  };

  const validateAge = (age: string) => {
    const ageNum = parseInt(age) || 18;
    return Math.min(Math.max(ageNum, 18), 100);
  };

  const generateTransactionNo = () => {
    const timestamp = Date.now().toString();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `GH${timestamp.slice(-8)}${random}`;
  };

  const submit = useCallback(async () => {
    if (!business || !summary || !benefits) return;

    setIsSubmitting(true);

    // Generate transaction number outside try block
    const transactionNo = generateTransactionNo();

    try {
      const payload = {
        transaction_no: transactionNo,
        company_name: business.businessName,
        industry_sic_code: business.industryType,
        company_address: business.street,
        city: business.city,
        state: business.state,
        zip_code: business.zip,
        federal_tax_id: formatFederalTaxId(business.federalTaxId),
        number_of_employees: parseInt(summary.eligibleEmployees) || 0,
        number_of_employees_to_be_covered: parseInt(summary.employeesToBeInsured) || 0,
        average_age_of_employees: validateAge(benefits.averageAge),
        employee_census_file_path: benefits.censusFile?.name || "",
        type_of_coverage_requested: summary.coverageTypes,
        desired_coverage_start_date: formatDate(summary.effectiveDate),
        current_insurance_carrier: summary.currentCarrier,
        current_plan_type: summary.currentPlanType,
        monthly_premium_current_plan: parseFloat(benefits.monthlyPremium.replace(/[^\d.]/g, "")) || 0,
        contribution_strategy: benefits.contributionStrategy,
        waiting_period_new_employees: benefits.waitingPeriod,
        broker_agent_involved: benefits.brokerInvolved === "Yes",
        broker_agent_name: benefits.brokerName,
        contact_person_name: business.contactName,
        contact_email: business.contactEmail,
        contact_phone: business.contactMobile,
        preferred_contact_method: business.contactMethod,
        notes_special_requirements: benefits.notes,
      };

      const response = await fetch('/api/v1/group-health/quotes', {
        method: 'POST',
        headers: {
          'accept': 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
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

        // Continue with fallback transaction number

        onSubmit?.(transactionNo);
      }
    } catch {

      // Continue with fallback transaction number

      onSubmit?.(transactionNo);
    } finally {
      setIsSubmitting(false);
    }
  }, [business, summary, benefits, onSubmit]);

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
            <InfoRow label="Preferred Contact Method" value={business.contactMethod} />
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

            <InfoRow label="Current Plan Type" value={summary.currentPlanType} />
            <InfoRow label="Current Insurance Carrier" value={summary.currentCarrier} />
          </div>

          <div className="mt-4">
            <span className={labelText}>Coverage Types Requested</span>
            <p className={cx(valueText, "mt-1")}>{summary.coverageTypes}</p>
          </div>
        </Section>

        {/* Current Benefits */}
        <Section icon={DollarSign} title="Current Benefits" onEdit={() => onSetStep?.(2)}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
            <InfoRow label="Average Age of Employees" value={benefits.averageAge || "Not specified"} />
            <InfoRow label="Monthly Premium" value={benefits.monthlyPremium || "Not specified"} />
            <InfoRow label="Employee Census Upload" value={benefits.censusFile ? benefits.censusFile.name : "Not uploaded"} />
            <InfoRow label="Contribution Strategy" value={benefits.contributionStrategy || "Not specified"} />
            <InfoRow label="Waiting Period" value={benefits.waitingPeriod || "Not specified"} />
            <InfoRow label="Broker Involved" value={benefits.brokerInvolved || "Not specified"} />
            {benefits.brokerInvolved === "Yes" && (
              <InfoRow label="Broker Name" value={benefits.brokerName} />
            )}
          </div>

          {benefits.notes && (
            <div className="mt-4">
              <span className={labelText}>Notes / Special Requirements</span>
              <p className={cx(valueText, "mt-1")}>{benefits.notes}</p>
            </div>
          )}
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
          {/* Success Message */}
          {showSuccess && (
            <div className="mb-4 flex items-center justify-center gap-2 rounded-lg bg-green-50 p-3 text-green-700">
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="font-medium">Application submitted successfully!</span>
            </div>
          )}

          <button
            type="button"
            onClick={submit}
            disabled={!allAccepted || isSubmitting}
            aria-disabled={!allAccepted || isSubmitting}
            className={cx(
              primaryBtn,
              allAccepted && !isSubmitting
                ? "bg-[#3D5FD1] hover:bg-[#3553B8] focus:outline-none focus:ring-2 focus:ring-blue-100"
                : "bg-[#9CA3AF] cursor-not-allowed opacity-90"
            )}
          >
            {isSubmitting ? "Submitting..." : "Consent & Submit"}
            {!isSubmitting && <ArrowRight className="h-4 w-4" />}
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
