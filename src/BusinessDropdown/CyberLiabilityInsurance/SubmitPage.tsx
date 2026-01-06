import React, { memo, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import FinalStepConditions from "../../components/FinalStepConditions";

/* ─────────────────────────────────────────────────────────
   Utilities
   ───────────────────────────────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

/* ─────────────────────────────────────────────────────────
   Tokens (mirrors your commercial auto screen)
   ───────────────────────────────────────────────────────── */
const titleCls =
  "self-stretch text-center font-['Segoe_UI_Symbol'] text-[24px] sm:text-[31.5px] leading-[28px] sm:leading-[35px] font-normal text-[#101828]";

const cardBase =
  "w-full rounded-[12.75px] border [background:var(--color-white-solid,_#FFF)] p-[16px] sm:p-[28px] pt-[12px] sm:pt-[15px] pb-[14px] sm:pb-[17px] bg-white " +
  "shadow-[0_8px_10px_-6px_rgba(0,0,0,0.10)] [border-color:var(--color-grey-91,_#E5E7EB)] self-stretch";

const sectionTitleCls = "flex items-center gap-2";

const editBtnCls = [
  "inline-flex h-[28px] items-center justify-center text-center",
  "px-[9.75px] py-[1px] gap-[5.25px]",
  "rounded-[6.75px] border border-[#F3E8FF] bg-white text-[#3D5FD1]",
  "font-['Segoe_UI_Symbol'] text-[10.5px] leading-[14px] font-normal",
  "transition-colors hover:bg-[#F5F6FF] focus:outline-none",
].join(" ");

const kvLabel =
  "font-['Segoe_UI_Symbol'] text-[11.916px] leading-[17.5px] text-[#4A5565]";
const kvValue =
  "font-['Segoe_UI_Symbol'] text-[14px] leading-[21px] text-[#101828]";


const backButtonCls =
  "mx-auto mt-2 inline-flex w-full items-center justify-center text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal text-[#3D5FD1] underline-offset-2 hover:underline focus:outline-none";

/* ─────────────────────────────────────────────────────────
   Inline icons (lightweight, memoized)
   ───────────────────────────────────────────────────────── */
const ArrowRight = memo(function ArrowRight() {
  return (
    <svg className="ml-2 h-[16px] w-[16px]" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path d="M11 5l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 10h11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
});

const EditIcon = memo(function EditIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path
        d="M5.833 2.333H4.2c-.654 0-.98 0-1.23.127-.219.112-.398.29-.51.51-.127.25-.127.576-.127 1.23v5.6c0 .653 0 .98.127 1.229.112.22.291.398.51.51.25.127.576.127 1.229.127H9.8c.653 0 .98 0 1.23-.127.22-.112.398-.29.51-.51.127-.25.127-.576.127-1.229V8.167M9.333 2.917 5.833 6.417v1.75h1.75l3.5-3.5m-1.75-1.75L11.083 1.167 12.833 2.917 11.083 4.667m-1.75-1.75L11.083 4.667"
        stroke="#3D5FD1" strokeLinecap="round" strokeLinejoin="round"
      />
    </svg>
  );
});

const BriefcaseIcon = memo(function BriefcaseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3D5FD1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M10 3h4a2 2 0 0 1 2 2v2H8V5a2 2 0 0 1 2-2Z" />
      <path d="M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
      <path d="M16 13H8" />
    </svg>
  );
});


const DatabaseIcon = memo(function DatabaseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3D5FD1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5" />
      <path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3" />
    </svg>
  );
});

const LockIcon = memo(function LockIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3D5FD1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
});

const SettingsIcon = memo(function SettingsIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3D5FD1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.38a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
});

/* ─────────────────────────────────────────────────────────
   Small atoms
   ───────────────────────────────────────────────────────── */
const KV = memo(function KV({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <div className={kvLabel}>{k}</div>
      <div className={kvValue}>{v}</div>
    </div>
  );
});

const ReviewCard = memo(function ReviewCard({
  icon,
  title,
  onEdit,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  onEdit: () => void; // required so the Edit button is always rendered
  children: React.ReactNode;
}) {
  return (
    <div className={cardBase}>
      <div className="flex items-center justify-between px-2 sm:px-4 py-1">
        <div className={sectionTitleCls}>
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#EEF2FF]">{icon}</span>
          <p className="font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] md:text-[15.8px] leading-[18px] sm:leading-[20px] md:leading-[24.5px] text-[#4A5565]">
            {title}
          </p>
        </div>
        <button type="button" onClick={onEdit} className={editBtnCls}>
          <EditIcon />
          <span className="hidden sm:inline">Edit</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-x-3 sm:gap-x-4 md:gap-x-[23px] gap-y-3 px-2 sm:px-4 md:px-6 py-2 md:grid-cols-2">
        {children}
      </div>
    </div>
  );
});

/* ─────────────────────────────────────────────────────────
   Mock review data (replace with real form state)
   ───────────────────────────────────────────────────────── */
const businessInfo = Object.freeze([
  { k: "Business Name", v: "Transnational AI" },
  { k: "Contact Name", v: "Vijay Kolla" },
  { k: "Contact Email", v: "vijaykolla@gmail.com" },
  { k: "Contact Phone", v: "(555) 125-6586" },
  { k: "Business Address", v: "123 Main Street Tampa Florida 90001" },
  { k: "Website URL", v: "www.transnationalai.com" },
  { k: "Type of Business/Industry", v: "Tech/Software" },
  { k: "Business Entity Type", v: "LLC" },
  { k: "Years in Business", v: "17" },
  { k: "Annual Revenue", v: "$15,000,000" },
  { k: "Number of Employees", v: "51-200 Employees" },
]);

const dataTechInfo = Object.freeze([
  { k: "Data Records", v: "10,000 - 50,000 records" },
  { k: "Sensitive Data Types", v: "Personal Information, Financial Data" },
  { k: "Cloud Usage", v: "Yes - AWS, Google Cloud" },
  { k: "Cloud Provider Details", v: "AWS S3, Google Cloud Storage, Microsoft Azure" },
  { k: "Online Business %", v: "75%" },
]);

const cybersecurityInfo = Object.freeze([
  { k: "Cybersecurity Frameworks Followed", v: "NIST, ISO 27001" },
  { k: "MFA (Multi-Factor Authentication) Used?", v: "Yes - All accounts" },
  { k: "Data Encryption Used?", v: "Yes - AES-256" },
  { k: "Endpoint Protection in Place?", v: "Yes - Enterprise antivirus" },
  { k: "Cybersecurity Awareness Training Conducted?", v: "Yes - Quarterly training" },
]);

const coverageInfo = Object.freeze([
  { k: "Prior Cyber Insurance Coverage?", v: "No" },
  { k: "Previous Insurer", v: "N/A" },
  { k: "Current Policy Expiration Date", v: "N/A" },
  { k: "Any Prior Cyber Incidents or Breaches?", v: "No" },
  { k: "Description of Past Incidents", v: "N/A" },
  { k: "Desired Coverage Start Date", v: "01/01/2024" },
  { k: "Desired Coverage Limit", v: "$1,000,000" },
  { k: "Desired Deductible", v: "$5,000" },
  { k: "Regulatory or Compliance Requirements", v: "GDPR, CCPA" },
  { k: "Third-Party Vendors with Data Access", v: "Yes - 5 vendors" },
  { k: "Business Continuity or Incident Response Plan?", v: "Yes" },
  { k: "Special Requirements or Notes", v: "None" },
]);

/* ─────────────────────────────────────────────────────────
   Main component
   ───────────────────────────────────────────────────────── */
export default function ConsentSubmit({
  onBack,
  onContinue,
  onEditBusiness,
  onEditDataTech,
  onEditCybersecurity,
  onEditCoverage,
  onSetStep,
  formData,
}: {
  onBack?: () => void;
  onContinue?: () => void;
  onEditBusiness?: () => void;
  onEditDataTech?: () => void;
  onEditCybersecurity?: () => void;
  onEditCoverage?: () => void;
  onSetStep?: (step: number) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  formData?: any;
}) {
  const navigate = useNavigate();

  const [agreeConsent, setAgreeConsent] = useState(false);
  const [agreeHipaa, setAgreeHipaa] = useState(false);
  const [showValidationError, setShowValidationError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const allAccepted = agreeConsent && agreeHipaa;

  const businessList = useMemo(() => {




    if (formData?.businessInfo) {


      return [
        { k: "Business Name", v: formData.businessInfo.businessName || "N/A" },
        { k: "Contact Name", v: formData.businessInfo.contactName || "N/A" },
        { k: "Contact Email", v: formData.businessInfo.contactEmail || "N/A" },
        { k: "Contact Phone", v: formData.businessInfo.contactPhone || "N/A" },
        { k: "Business Address", v: `${formData.businessInfo.streetAddress || ""} ${formData.businessInfo.city || ""} ${formData.businessInfo.state || ""} ${formData.businessInfo.zipCode || ""}`.trim() || "N/A" },
        { k: "Website URL", v: formData.businessInfo.website || "N/A" },
        { k: "Type of Business/Industry", v: formData.businessInfo.industry || "N/A" },
        { k: "Business Entity Type", v: formData.businessInfo.entityType || "N/A" },
        { k: "Years in Business", v: formData.businessInfo.yearsInBusiness || "N/A" },
        { k: "Annual Revenue", v: formData.businessInfo.annualRevenue || "N/A" },
        { k: "Number of Employees", v: formData.businessInfo.numberOfEmployees || "N/A" },
      ];
    }

    return businessInfo;
  }, [formData]);

  const dataTechList = useMemo(() => {
    if (formData?.dataTechInfo) {
      return [
        { k: "Data Records", v: formData.dataTechInfo.dataRecords || "N/A" },
        { k: "Sensitive Data Types", v: formData.dataTechInfo.sensitiveDataTypes?.join(", ") || "N/A" },
        { k: "Cloud Usage", v: formData.dataTechInfo.cloudUsage || "N/A" },
        { k: "Cloud Provider Details", v: formData.dataTechInfo.cloudProviderDetails || "N/A" },
        { k: "Online Business %", v: formData.dataTechInfo.onlineBusinessPercentage ? `${formData.dataTechInfo.onlineBusinessPercentage}%` : "N/A" },
      ];
    }
    return dataTechInfo;
  }, [formData]);

  const cybersecurityList = useMemo(() => {



    if (formData?.cybersecurityInfo) {


      return [
        { k: "Cybersecurity Frameworks Followed", v: formData.cybersecurityInfo.cybersecurityFrameworks || "N/A" },
        { k: "MFA (Multi-Factor Authentication) Used?", v: formData.cybersecurityInfo.mfaUsed || "N/A" },
        { k: "Data Encryption Used?", v: formData.cybersecurityInfo.dataEncryption || "N/A" },
        { k: "Endpoint Protection in Place?", v: formData.cybersecurityInfo.endpointProtection || "N/A" },
        { k: "Cybersecurity Awareness Training Conducted?", v: formData.cybersecurityInfo.awarenessTraining || "N/A" },
      ];
    }

    return cybersecurityInfo;
  }, [formData]);

  const coverageList = useMemo(() => {
    if (formData?.coverageInfo) {
      return [
        { k: "Prior Cyber Insurance Coverage?", v: formData.coverageInfo.priorCoverage === 'yes' ? 'Yes' : 'No' },
        { k: "Previous Insurer", v: formData.coverageInfo.previousInsurer || "N/A" },
        { k: "Current Policy Expiration Date", v: formData.coverageInfo.expirationDate || "N/A" },
        { k: "Any Prior Cyber Incidents or Breaches?", v: formData.coverageInfo.priorIncidents === 'yes' ? 'Yes' : 'No' },
        { k: "Description of Past Incidents", v: formData.coverageInfo.incidentDesc || "N/A" },
        { k: "Desired Coverage Start Date", v: formData.coverageInfo.startDate || "N/A" },
        { k: "Desired Coverage Limit", v: formData.coverageInfo.coverageLimit || "N/A" },
        { k: "Desired Deductible", v: formData.coverageInfo.deductible || "N/A" },
        { k: "Regulatory or Compliance Requirements", v: formData.coverageInfo.complianceReqs || "N/A" },
        { k: "Third-Party Vendors with Data Access", v: formData.coverageInfo.vendors || "N/A" },
        { k: "Business Continuity or Incident Response Plan?", v: formData.coverageInfo.continuityPlan === 'yes' ? 'Yes' : 'No' },
        { k: "Special Requirements or Notes", v: formData.coverageInfo.specialNotes || "N/A" },
      ];
    }
    return coverageInfo;
  }, [formData]);

  // Step-based edit handlers
  const handleEditBusiness = () => {
    if (onEditBusiness) onEditBusiness();
    else if (onSetStep) onSetStep(0);
    else navigate(-1);
  };
  const handleEditDataTech = () => {
    if (onEditDataTech) onEditDataTech();
    else if (onSetStep) onSetStep(1);
    else navigate(-1);
  };
  const handleEditCybersecurity = () => {
    if (onEditCybersecurity) onEditCybersecurity();
    else if (onSetStep) onSetStep(2);
    else navigate(-1);
  };
  const handleEditCoverage = () => {
    if (onEditCoverage) onEditCoverage();
    else if (onSetStep) onSetStep(3);
    else navigate(-1);
  };

  const handleSubmit = async () => {
    if (!allAccepted) {
      setShowValidationError(true);
      return;
    }

    setShowValidationError(false);
    setIsSubmitting(true);

    try {
      const apiData = {
        business_name: formData?.businessInfo?.businessName || "",
        contact_name: formData?.businessInfo?.contactName || "",
        email_address: formData?.businessInfo?.contactEmail || "",
        phone_number: formData?.businessInfo?.contactPhone || "",
        business_address: `${formData?.businessInfo?.streetAddress || ""} ${formData?.businessInfo?.city || ""} ${formData?.businessInfo?.state || ""} ${formData?.businessInfo?.zipCode || ""}`.trim(),
        website_url: formData?.businessInfo?.website || "",
        type_of_business: formData?.businessInfo?.industry || "",
        business_entity_type: formData?.businessInfo?.entityType || "",
        years_in_business: parseInt(formData?.businessInfo?.yearsInBusiness) || 0,
        annual_revenue: parseInt(formData?.businessInfo?.annualRevenue?.replace(/[^0-9]/g, '')) || 0,
        number_of_employees: formData?.businessInfo?.numberOfEmployees === "1-9 Employees" ? 5 : formData?.businessInfo?.numberOfEmployees === "10-50 Employees" ? 30 : formData?.businessInfo?.numberOfEmployees === "51-200 Employees" ? 125 : 250,
        number_of_records_stored: parseInt(formData?.dataTechInfo?.dataRecords?.replace(/[^0-9]/g, '')) || 0,
        types_of_sensitive_data: formData?.dataTechInfo?.sensitiveDataTypes || [],
        use_of_cloud_providers: formData?.dataTechInfo?.cloudUsage === "Yes",
        cloud_provider_details: formData?.dataTechInfo?.cloudProviderDetails || "",
        percentage_business_online: parseInt(formData?.dataTechInfo?.onlineBusinessPercentage) || 0,
        cybersecurity_frameworks: formData?.cybersecurityInfo?.cybersecurityFrameworks?.split(", ") || [],
        endpoint_protection: formData?.cybersecurityInfo?.endpointProtection === "Yes",
        mfa_used: formData?.cybersecurityInfo?.mfaUsed === "Yes",
        cybersecurity_training: formData?.cybersecurityInfo?.awarenessTraining === "Yes",
        data_encryption: formData?.cybersecurityInfo?.dataEncryption === "Yes",
        prior_cyber_insurance: formData?.coverageInfo?.priorCoverage === "yes",
        previous_insurer: formData?.coverageInfo?.previousInsurer || "",
        current_policy_expiration: formData?.coverageInfo?.expirationDate ? new Date(formData.coverageInfo.expirationDate.split('/').reverse().join('-')).toISOString().split('T')[0] : null,
        prior_cyber_incidents: formData?.coverageInfo?.priorIncidents === "yes",
        past_incidents_description: formData?.coverageInfo?.incidentDesc || "",
        desired_coverage_limit: parseInt(formData?.coverageInfo?.coverageLimit?.replace(/[^0-9]/g, '')) || 0,
        desired_deductible: parseInt(formData?.coverageInfo?.deductible?.replace(/[^0-9]/g, '')) || 0,
        compliance_requirements: formData?.coverageInfo?.complianceReqs ? [formData.coverageInfo.complianceReqs] : [],
        third_party_vendors_access: !!formData?.coverageInfo?.vendors,
        incident_response_plan: formData?.coverageInfo?.continuityPlan === "yes",
        desired_policy_start_date: formData?.coverageInfo?.startDate ? new Date(formData.coverageInfo.startDate.split('/').reverse().join('-')).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        special_coverage_notes: formData?.coverageInfo?.specialNotes || ""
      };

      const response = await fetch('/api/v1/cyberliability/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'accept': 'application/json'
        },
        body: JSON.stringify(apiData)
      });

      if (response.ok) {
        const result = await response.json();


        // Extract transaction number and ID from API response
        const transactionNo = result.transaction_no || result.transactionNo || result.quote_reference_id || result.id || 'CYBER-' + Date.now();
        const recordId = result.id || result.record_id || null;

        setShowSuccess(true);
        setTimeout(() => {
          setShowSuccess(false);
          onContinue?.();
          navigate(`/insurance/cyber-quote-submitted?type=cyber&ref=${transactionNo}${recordId ? `&id=${recordId}` : ''}`);
        }, 2000);
      } else {
        throw new Error('Failed to submit form');
      }
    } catch {

      alert('Failed to submit form. Please try again.');

      // Generate fallback transaction number if API fails
      const now = new Date();
      const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
      const randomNum = Math.floor(Math.random() * 900000) + 100000;
      const fallbackTransactionNo = `CYBER-${dateStr}-${randomNum}`;

      // Continue with fallback transaction number
      setTimeout(() => {
        navigate(`/insurance/cyber-quote-submitted?type=cyber&ref=${fallbackTransactionNo}`);
      }, 2000);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBack = () => {
    if (onBack) onBack();
    else navigate(-1);
  };

  return (
    <div className="min-h-screen w-full bg-[#F9FAFB]">
      <div className="mx-auto w-full max-w-[588px] px-4">
        <h1 className={titleCls}>Consent &amp; Submit</h1>
        <p className="mt-1 text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal text-[#009689]">
          Review your details and Submit
        </p>

        <div className="mt-5 flex w-full max-w-[588px] flex-col items-start gap-[8px] sm:gap-[10px] self-stretch rounded-[12.75px] bg-white p-[16px] sm:p-[28px] pt-[20px] sm:pt-[27px] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),_0_8px_10px_-6px_rgba(0,0,0,0.10)]">
          {/* Debug Info - Remove this after testing */}

          {/* Business Information */}
          <ReviewCard icon={<BriefcaseIcon />} title="Business Information" onEdit={handleEditBusiness}>
            {businessList.map((it) => (
              <KV key={it.k} k={it.k} v={it.v} />
            ))}
          </ReviewCard>

          {/* Data & Technology */}
          <ReviewCard icon={<DatabaseIcon />} title="Data & Technology" onEdit={handleEditDataTech}>
            {dataTechList.map((it) => (
              <KV key={it.k} k={it.k} v={it.v} />
            ))}
          </ReviewCard>

          {/* Cybersecurity Measures */}
          <ReviewCard icon={<LockIcon />} title="Cybersecurity Measures" onEdit={handleEditCybersecurity}>
            {cybersecurityList.map((it) => (
              <KV key={it.k} k={it.k} v={it.v} />
            ))}
          </ReviewCard>

          {/* Coverage Preferences */}
          <ReviewCard icon={<SettingsIcon />} title="Coverage Preferences" onEdit={handleEditCoverage}>
            {coverageList.map((it) => (
              <KV key={it.k} k={it.k} v={it.v} />
            ))}
          </ReviewCard>

          {/* Consent gating */}
          <FinalStepConditions
            defaultOpen={false}
            agreeConsent={agreeConsent}
            agreeHipaa={agreeHipaa}
            onChangeConsent={setAgreeConsent}
            onChangeHipaa={setAgreeHipaa}
          />

          {/* Actions */}
          <div className="mt-6 w-full">
            {showValidationError && (
              <div className="mb-3 p-3 rounded-md bg-red-50 border border-red-200">
                <p className="text-sm text-red-600 font-['Segoe_UI_Symbol']">
                  Please accept both consent agreements to continue.
                </p>
              </div>
            )}
            {showSuccess && (
              <div className="mb-3 p-3 rounded-md bg-green-50 border border-green-200">
                <p className="text-sm text-green-600 font-['Segoe_UI_Symbol']">
                  Form submitted successfully! Redirecting...
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!allAccepted || isSubmitting}
              className={cx(
                "flex h-[41px] w-full items-center justify-center gap-[1px] self-stretch rounded-[6.75px] px-4 py-[10px]",
                "font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] leading-[18px] sm:leading-[21px] font-normal text-white",
                "transition-colors focus:outline-none focus:ring-2 focus:ring-[#3D5FD1]/20",
                allAccepted && !isSubmitting
                  ? "bg-[#3D5FD1] hover:bg-[#3553B7] cursor-pointer"
                  : "bg-[#9CA3AF] cursor-not-allowed opacity-60"
              )}
            >
              {isSubmitting ? "Submitting..." : "Save & Continue"} {!isSubmitting && <ArrowRight />}
            </button>


            <button type="button" onClick={handleBack} className={backButtonCls}>
              <svg viewBox="0 0 20 18" className="h-[18px] w-[20px]" aria-hidden>
                <path
                  d="M8.97699 9.00053L12.6187 5.55053L12.0582 5.01953L7.85599 9.00053L12.0582 12.9815L12.6187 12.4505L8.97699 9.00053Z"
                  fill="currentColor"
                />
              </svg>
              Back
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
