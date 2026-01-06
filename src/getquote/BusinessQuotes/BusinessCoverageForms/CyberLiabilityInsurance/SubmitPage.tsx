import React, { memo, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import FinalStepConditions from "../../../../components/FinalStepConditions";


/* ─────────────────────────────────────────────────────────
   Utilities
   ───────────────────────────────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

/* ─────────────────────────────────────────────────────────
   Tokens (mirrors your commercial auto screen)
   ───────────────────────────────────────────────────────── */
const titleCls =
  "self-stretch text-center font-['Segoe_UI_Symbol'] text-[31.5px] leading-[35px] font-normal text-[#101828]";

const cardBase =
  "w-full rounded-[12.75px] border [background:var(--color-white-solid,_#FFF)] p-[28px] pt-[15px] pb-[17px] bg-white " +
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

const primaryButtonCls = [
  "flex h-[41px] w-full items-center justify-center gap-[1px] self-stretch rounded-[6.75px]",
  "px-[194px] py-[10px] font-['Segoe_UI_Symbol'] text-[14px] leading-[21px] font-normal text-white",
  "transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-[#3D5FD1]/20 sm:px-[194px]",
].join(" ");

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
      <div className="flex items-center justify-between px-4 py-1">
        <div className={sectionTitleCls}>
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#EEF2FF]">{icon}</span>
          <p className="font-['Segoe_UI_Symbol'] text-[14px] sm:text-[15.8px] leading-[20px] sm:leading-[24.5px] text-[#4A5565]">
            {title}
          </p>
        </div>
        <button type="button" onClick={onEdit} className={editBtnCls}>
          <EditIcon />
          Edit
        </button>
      </div>

      <div className="grid grid-cols-1 gap-x-4 sm:gap-x-[23px] gap-y-3 px-4 sm:px-6 py-2 md:grid-cols-2">
        {children}
      </div>
    </div>
  );
});

/* ─────────────────────────────────────────────────────────
   Mock review data (replace with real form state)
   ───────────────────────────────────────────────────────── */
const businessInfo = Object.freeze([
  { k: "Business Name & Est Year", v: <>Transnational AI <span className="text-[#98A2B3]">(2007)</span></> },
  { k: "Business Type", v: "Software" },
  { k: "Industry", v: "IT" },
  { k: "Contact Name", v: "Vijay Kolla" },
  { k: "Contact Email", v: "vijaykolla@gmail.com" },
  { k: "Contact Mobile", v: "(555) 125-6586" },
  { k: "Federal Tax ID/EIN", v: "3128402031" },
  { k: "# of Employees", v: "150" },
  { k: "Annual Revenue", v: "$15 M" },
  { k: "Street Address", v: "123 Main Street" },
  { k: "City", v: "Tampa" },
  { k: "State", v: "Florida" },
  { k: "ZIP", v: "90001" },
]);

const dataTechInfo = Object.freeze([
  { k: "Data Records", v: "10,000 - 50,000 records" },
  { k: "Sensitive Data Types", v: "Personal Information, Financial Data" },
  { k: "Cloud Usage", v: "Yes - AWS, Google Cloud" },
  { k: "Online Business %", v: "75%" },
]);

const cybersecurityInfo = Object.freeze([
  { k: "Security Training", v: "Yes - Annual training" },
  { k: "Multi-Factor Authentication", v: "Yes - All accounts" },
  { k: "Data Backup", v: "Daily automated backups" },
  { k: "Incident Response Plan", v: "Yes - Updated annually" },
]);

const coverageInfo = Object.freeze([
  { k: "Prior Coverage", v: "No" },
  { k: "Security Incidents", v: "None reported" },
  { k: "Coverage Limit", v: "$1,000,000" },
  { k: "Deductible", v: "$5,000" },
  { k: "Compliance Requirements", v: "GDPR, CCPA" },
  { k: "Third-party Vendors", v: "Yes - 5 vendors" },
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
  const allAccepted = agreeConsent && agreeHipaa;

  // Debug: Log form data to check if it's being received




  // Show debug info in UI temporarily


  // Use real form data if provided, otherwise fall back to mock data
  const businessList = useMemo(() => {

    if (formData?.businessInfo) {
      return [
        { k: "Business Name & Est Year", v: <>{formData.businessInfo.businessName} <span className="text-[#98A2B3]">({formData.businessInfo.establishedYear})</span></> },
        { k: "Business Type", v: formData.businessInfo.businessType || "N/A" },
        { k: "Industry", v: formData.businessInfo.industry || "N/A" },
        { k: "Contact Name", v: formData.businessInfo.contactName || "N/A" },
        { k: "Contact Email", v: formData.businessInfo.contactEmail || "N/A" },
        { k: "Contact Mobile", v: formData.businessInfo.contactPhone || "N/A" },
        { k: "Federal Tax ID/EIN", v: formData.businessInfo.federalTaxId || "N/A" },
        { k: "# of Employees", v: formData.businessInfo.numberOfEmployees || "N/A" },
        { k: "Annual Revenue", v: formData.businessInfo.annualRevenue || "N/A" },
        { k: "Street Address", v: formData.businessInfo.streetAddress || "N/A" },
        { k: "City", v: formData.businessInfo.city || "N/A" },
        { k: "State", v: formData.businessInfo.state || "N/A" },
        { k: "ZIP", v: formData.businessInfo.zipCode || "N/A" },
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
        { k: "Online Business %", v: formData.dataTechInfo.onlineBusinessPercentage ? `${formData.dataTechInfo.onlineBusinessPercentage}%` : "N/A" },
      ];
    }
    return dataTechInfo;
  }, [formData]);

  const cybersecurityList = useMemo(() => {
    if (formData?.cybersecurityInfo) {
      return [
        { k: "Security Training", v: formData.cybersecurityInfo.securityTraining || "N/A" },
        { k: "Multi-Factor Authentication", v: formData.cybersecurityInfo.multiFactorAuth || "N/A" },
        { k: "Data Backup", v: formData.cybersecurityInfo.dataBackup || "N/A" },
        { k: "Incident Response Plan", v: formData.cybersecurityInfo.incidentResponsePlan || "N/A" },
      ];
    }
    return cybersecurityInfo;
  }, [formData]);

  const coverageList = useMemo(() => {
    if (formData?.coverageInfo) {
      return [
        { k: "Prior Coverage", v: formData.coverageInfo.priorCoverage || "N/A" },
        { k: "Security Incidents", v: formData.coverageInfo.securityIncidents || "N/A" },
        { k: "Coverage Limit", v: formData.coverageInfo.coverageLimit || "N/A" },
        { k: "Deductible", v: formData.coverageInfo.deductible || "N/A" },
        { k: "Compliance Requirements", v: formData.coverageInfo.complianceRequirements?.join(", ") || "N/A" },
        { k: "Third-party Vendors", v: formData.coverageInfo.thirdPartyVendors || "N/A" },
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

  const handleSubmit = () => {
    if (!allAccepted) return;
    onContinue?.();
    const transactionNo = "CYB-" + Math.random().toString(36).substring(2, 9).toUpperCase();
    navigate(`/insurance/cyber-quote-submitted?type=cyber&ref=${transactionNo}`);
  };

  const handleBack = () => {
    if (onBack) onBack();
    else navigate(-1);
  };

  return (
    <div className="min-h-screen w-full">
      <div className="mx-auto w-full max-w-[588px] px-4">
        <h1 className={titleCls}>Consent &amp; Submit</h1>
        <p className="mt-1 text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal text-[#009689]">
          Review your details and Submit
        </p>

        <div className="mt-5 flex w-[588px] flex-col items-start gap-[10px] self-stretch rounded-[12.75px] bg-white p-[28px] pt-[27px] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),_0_8px_10px_-6px_rgba(0,0,0,0.10)]">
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
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!allAccepted}
              className={cx(
                primaryButtonCls,
                allAccepted ? "bg-[#3D5FD1] hover:bg-[#3553B8] cursor-pointer" : "bg-[#9CA3AF] cursor-not-allowed opacity-60"
              )}
            >
              Consent &amp; Submit <ArrowRight />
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
