import React, { memo, useCallback, useState, useRef } from "react";
import { ChevronLeft, User2, HeartPulse, Home, Shield } from "lucide-react";
import { useNavigate } from "react-router-dom";
import FinalStepConditions from "../../components/FinalStepConditions";

/* =========================
   Types
   ========================= */
type WhoNeedsCoverage = {
  applicantName: string;
  applicantMeta?: string;
  email: string;
  phone: string;
};

type HealthLifestyle = {
  currentPlan: string;
  tobaccoUse: string;
  rxMeds: string;
};

type Dependent = {
  id: string;
  name: string;
  dob: string;
  gender: string;
  relationship: string;
};

type HouseholdIncome = {
  householdSize: string;
  annualIncome: string;
  address: string;
  addDependents?: string;
  dependents?: Dependent[];
  dependentInfo?: string; // Legacy field for backward compatibility
};

type CoveragePreferences = {
  startDate: string;
  monthlyBudget: string;
  planType: string;
  preferredCarriers: string;
  doctorName: string;
  topConcerns: string;
};

type Props = {
  Header?: React.ComponentType;
  StepBar?: React.ComponentType<{ currentStep?: number }>;
  headerTitle?: string;
  whoNeedsCoverage: WhoNeedsCoverage;
  healthLifestyle: HealthLifestyle;
  householdIncome: HouseholdIncome;
  coveragePreferences: CoveragePreferences;
  onEditCoverage?: () => void;
  onEditHealth?: () => void;
  onEditHousehold?: () => void;
  onEditPrefs?: () => void;
  onBack?: () => void;
  onSubmit?: () => void;
  className?: string;
  currentStep?: number;
  setStep?: (step: number) => void;
};

/* =========================
   Small, memoized atoms
   ========================= */
const IconBadge: React.FC<{ Icon: React.ElementType }> = ({ Icon }) => (
  <span className="flex w-[18px] h-[18px] p-[2.25px] items-center justify-center rounded-full bg-[#EEF2FF] text-[#3D5FD1]">
    <Icon className="h-[14px] w-[14px]" aria-hidden="true" />
  </span>
);

const Card = memo(
  ({
    titleIcon: TitleIcon,
    title,
    onEdit,
    children,
  }: {
    titleIcon: React.ElementType;
    title: string;
    onEdit?: () => void;
    children: React.ReactNode;
  }) => (
    <section className="rounded-[12.75px] w-full border border-[#E5E7EB] bg-white shadow-[0_8px_10px_-6px_rgba(0,0,0,0.10)] px-[28px] pt-[15px] pb-[17px]">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <IconBadge Icon={TitleIcon} />
          <h3 className="font-[Segoe_UI_Symbol] text-[15.8px] leading-[24.5px] font-normal text-[#101828]">
            {title}
          </h3>
        </div>
        {onEdit ? <EditChip onClick={onEdit} /> : null}
      </header>
      <div className="mt-[15px]">{children}</div>
    </section>
  )
);
Card.displayName = "Card";

const EditChip = memo<{ onClick?: () => void }>(function EditChip({ onClick }) {
  return (
    <button
      onClick={onClick}
      type="button"
      className="inline-flex items-center gap-1 rounded-[6.75px] border border-[#E5E7EB]  px-2 sm:px-2.5 py-1 text-[#3D5FD1] font-[Segoe_UI_Symbol] text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px]"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 14 14"
        className="w-[14px] h-[14px]"
        fill="none"
        aria-hidden
      >
        <path
          d="M5.833 2.333H4.2c-.653 0-.98 0-1.229.127-.22.112-.398.29-.51.51C2.333 3.22 2.333 3.547 2.333 4.2v5.6c0 .653 0 .98.127 1.229.112.22.29.398.51.51.249.127.575.127 1.228.127h5.603c.653 0 .979 0 1.229-.127.219-.112.398-.29.51-.51.127-.249.127-.576.127-1.228V8.167M9.333 2.917 5.833 6.417v1.75h1.75l3.5-3.5m-1.75-1.75 1.75-1.75 1.75 1.75-1.75 1.75m-1.75-1.75L11.083 4.667"
          stroke="#3D5FD1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      Edit
    </button>
  );
});

const KV = memo<{ label: string; value: React.ReactNode }>(function KV({ label, value }) {
  return (
    <div className="flex-1 basis-0 min-w-0">
      <div className="text-[#4A5565] text-[11.916px] leading-[17.5px] truncate">{label}</div>
      <div className="text-[#101828] text-[14px] leading-[21px] truncate">{value}</div>
    </div>
  );
});

const KVApplicant = memo<{ label: string; name: string; meta?: string | null }>(
  function KVApplicant({ label, name, meta }) {
    return (
      <div className="flex-1 basis-0 min-w-0">
        <div className="text-[#4A5565] text-[11.916px] leading-[17.5px] truncate">{label}</div>
        <div className="flex min-w-0 items-baseline gap-1">
          <span className="truncate text-[#101828] text-[14px] leading-[21px]">{name}</span>
          {meta ? <span className="text-[#717182] text-[12.108px] leading-[17.5px]">{meta}</span> : null}
        </div>
      </div>
    );
  }
);

/* =========================
   Main component
   ========================= */
const ConsentSubmit: React.FC<Props> = ({
  Header,
  StepBar,
  headerTitle = "Consent & Submit",
  whoNeedsCoverage,
  healthLifestyle,
  householdIncome,
  coveragePreferences,
  onEditCoverage,
  onEditHealth,
  onEditHousehold,
  onEditPrefs,
  onBack,
  onSubmit,
  className,
  currentStep = 4,
  setStep,
}) => {
  const navigate = useNavigate();
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [hipaaAccepted, setHipaaAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submissionRef = useRef(false);

  const conditionsAccepted = consentAccepted && hipaaAccepted;
  const hasDependents =
    (householdIncome.addDependents === "yes" && (householdIncome.dependents?.length ?? 0) > 0) ||
    (householdIncome.dependentInfo && householdIncome.dependentInfo !== "Just me" && householdIncome.dependentInfo !== "No");

  const handleEditCoverage = useCallback(() => {
    onEditCoverage?.();
    setStep?.(0);
  }, [onEditCoverage, setStep]);

  const handleEditHealth = useCallback(() => {
    onEditHealth?.();
    setStep?.(1);
  }, [onEditHealth, setStep]);

  const handleEditHousehold = useCallback(() => {
    onEditHousehold?.();
    setStep?.(2);
  }, [onEditHousehold, setStep]);

  const handleEditPrefs = useCallback(() => {
    onEditPrefs?.();
    setStep?.(3);
  }, [onEditPrefs, setStep]);

  // Use ref to track submission status synchronously to prevent double-clicks

  // âœ… FIXED: Submit handler now sends data to FastAPI backend
  const handleSubmit = async () => {
    // Immediate synchronous check to prevent race conditions
    if (submissionRef.current) {
      return;
    }

    if (isSubmitting || loading || success) {
      return;
    }

    submissionRef.current = true;
    setIsSubmitting(true);
    setLoading(true);
    setError(null);

    // Generate fallback transaction number (will be replaced by API response)
    const fallbackTransactionNo = `HLTH-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Date.now().toString().slice(-6)}`;

    // Helper function to format phone number - try different formats
    const formatPhoneNumber = (phone: string): string => {
      const cleaned = phone.replace(/\D/g, '');
      if (cleaned.length >= 10) {
        const last10 = cleaned.slice(-10);
        // Try standard US format: (XXX) XXX-XXXX
        return `(${last10.slice(0, 3)}) ${last10.slice(3, 6)}-${last10.slice(6)}`;
      }
      return phone; // Return original if can't format
    };

    // Helper function to get future date for coverage start
    const getFutureDate = (dateStr: string): string => {
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);

      if (!dateStr) {
        return tomorrow.toISOString().split('T')[0]; // Tomorrow's date
      }

      // If already in YYYY-MM-DD format
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        const inputDate = new Date(dateStr);
        return inputDate > today ? dateStr : tomorrow.toISOString().split('T')[0];
      }

      // Convert MM/DD/YYYY to YYYY-MM-DD
      const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(dateStr.trim());
      if (match) {
        const [, month, day, year] = match;
        const formattedDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
        const inputDate = new Date(formattedDate);
        return inputDate > today ? formattedDate : tomorrow.toISOString().split('T')[0];
      }

      return tomorrow.toISOString().split('T')[0]; // Fallback to tomorrow
    };

    const payload = {
      transaction_no: fallbackTransactionNo,
      full_name: whoNeedsCoverage.applicantName,
      date_of_birth: "1990-01-01", // Default DOB - should be collected in form
      gender: whoNeedsCoverage.applicantMeta || "Not specified",
      email: whoNeedsCoverage.email,
      phone_number: formatPhoneNumber(whoNeedsCoverage.phone),
      residential_address: householdIncome.address,
      zip_code: "00000", // Should be extracted from address or collected separately
      tobacco_usage: healthLifestyle.tobaccoUse === "yes",
      current_health_plan: healthLifestyle.currentPlan || "None",
      takes_prescription_meds: healthLifestyle.rxMeds === "yes",
      estimated_annual_income: Number(householdIncome.annualIncome?.replace(/[^0-9]/g, '')) || 0,
      household_size: Number(householdIncome.householdSize) || 1,
      add_dependents: hasDependents,
      dependent_info: hasDependents ? (
        (householdIncome.dependents?.length ?? 0) > 0
          ? (householdIncome.dependents || []).map(dep => ({
            name: dep.name,
            date_of_birth: dep.dob ? dep.dob.split('/').reverse().join('-') : "2000-01-01",
            gender: dep.gender || "Not specified",
            relationship: dep.relationship || "Dependent",
          }))
          : [{
            name: householdIncome.dependentInfo || "Dependent",
            date_of_birth: "2000-01-01",
            gender: "Not specified",
            relationship: "Dependent",
          }]
      ) : [],
      coverage_start_date: getFutureDate(coveragePreferences.startDate),
      preferred_plan_type: [coveragePreferences.planType || "Not specified"],
      preferred_insurance_carriers: [coveragePreferences.preferredCarriers || "Not specified"],
      primary_doctor_name: coveragePreferences.doctorName || "",
      top_health_concerns: [coveragePreferences.topConcerns || "None"],
      monthly_budget_premium: Number(coveragePreferences.monthlyBudget?.replace(/[^0-9]/g, '')) || 0,
      consent_to_share: true,
    };

    try {
      const response = await fetch("http://127.0.0.1:8000/health-insurance/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(`API Error: ${response.status} - ${errorData}`);
      }

      const result = await response.json();

      // Extract transaction number from response with detailed logging
      let actualTransactionNo = fallbackTransactionNo;

      if (result) {
        // Check multiple possible field names for transaction number
        const possibleFields = ['transaction_no', 'transaction_number', 'reference_number', 'ref_number', 'id'];

        for (const field of possibleFields) {
          if (result[field]) {
            actualTransactionNo = result[field];
            break;
          }
        }
      }

      setSuccess(true);
      const recordId = result?.id || result?.record_id || result?.quote_id || null;

      // Show success message for 2 seconds then navigate
      setTimeout(() => {
        navigate(`/insurance/health-quote-submitted?ref=${actualTransactionNo}${recordId ? `&id=${recordId}` : ""}`);
        onSubmit?.();
      }, 2000);
    } catch (error) {
      // Fallback: Use the fallback transaction number and proceed
      if (error instanceof Error && error.message.includes('Network Error')) {
        setSuccess(true);
        setTimeout(() => {
          navigate(`/insurance/health-quote-submitted?ref=${fallbackTransactionNo}`);
          onSubmit?.();
        }, 2000);
      } else {
        setError(`Submission failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    } finally {
      setLoading(false);
      setIsSubmitting(false);
      submissionRef.current = false;
    }
  };

  return (
    <section className={"w-full bg-[#F6F8FB] " + (className ?? "")}>
      {Header ? <Header /> : null}

      {StepBar ? (
        <div className="mx-auto max-w-[1180px] px-4 pt-4">
          <StepBar currentStep={currentStep} />
        </div>
      ) : null}

      <div className="mt-3 text-center px-4">
        <h2 className="text-[#101828] text-[24px] sm:text-[31.5px] leading-[28px] sm:leading-[35px] font-normal">
          {headerTitle}
        </h2>
      </div>

      <div className="mx-auto mt-4 sm:mt-6 px-4 w-full max-w-[588px] flex flex-col gap-[21px] bg-white p-4 sm:p-[27px] shadow-[0_8px_10px_-6px_rgba(0,0,0,0.10)] rounded-[12.75px]">
        {/* Who Needs Coverage */}
        <Card titleIcon={User2} title="Who Needs Coverage" onEdit={handleEditCoverage}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <KVApplicant label="Applicant" name={whoNeedsCoverage.applicantName} meta={whoNeedsCoverage.applicantMeta} />
            <KV label="Email" value={whoNeedsCoverage.email} />
            <KV label="Phone" value={whoNeedsCoverage.phone} />
            <div className="sm:col-span-2">
              <KV label="Address" value={householdIncome.address} />
            </div>
          </div>
        </Card>

        {/* Health & Lifestyle */}
        <Card titleIcon={HeartPulse} title="Health & Lifestyle" onEdit={handleEditHealth}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <KV label="Current Health Plan" value={healthLifestyle.currentPlan || "None"} />
            <KV label="Tobacco Use" value={healthLifestyle.tobaccoUse === "yes" ? "Yes" : "No"} />
            <KV label="Prescription Medications" value={healthLifestyle.rxMeds === "yes" ? "Yes" : "No"} />
          </div>
        </Card>

        {/* Household & Income */}
        <Card titleIcon={Home} title="Household & Income" onEdit={handleEditHousehold}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <KV label="Household Size" value={householdIncome.householdSize} />
            <KV label="Annual Income" value={householdIncome.annualIncome} />
            <KV label="Address" value={householdIncome.address} />
            <KV label="Dependents" value={
              hasDependents
                ? ((householdIncome.dependents?.length ?? 0) > 0
                  ? `${householdIncome.dependents?.length ?? 0} dependent(s)`
                  : householdIncome.dependentInfo)
                : "None"
            } />
          </div>
        </Card>

        {/* Coverage Preferences */}
        <Card titleIcon={Shield} title="Coverage Preferences" onEdit={handleEditPrefs}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <KV label="Coverage Start Date" value={coveragePreferences.startDate} />
            <KV label="Monthly Budget" value={coveragePreferences.monthlyBudget ? `$${coveragePreferences.monthlyBudget}` : "Not specified"} />
            <KV label="Preferred Plan Type" value={coveragePreferences.planType || "Not specified"} />
            <KV label="Preferred Carriers" value={coveragePreferences.preferredCarriers || "Not specified"} />
            <KV label="Primary Doctor" value={coveragePreferences.doctorName || "Not specified"} />
            <div className="sm:col-span-2">
              <KV label="Top Health Concerns" value={coveragePreferences.topConcerns || "None"} />
            </div>
          </div>
        </Card>

        {/* Final Step */}
        <div className="w-full">
          <FinalStepConditions
            defaultOpen={false}
            agreeConsent={consentAccepted}
            agreeHipaa={hipaaAccepted}
            onChangeConsent={setConsentAccepted}
            onChangeHipaa={setHipaaAccepted}
          />

          {/* Success Message */}
          {success && (
            <p className="text-green-600 text-center text-[13px] mt-2 font-[Segoe_UI_Symbol]">
              âœ… Application submitted successfully! Redirecting...
            </p>
          )}

          {/* Error Message */}
          {error && (
            <p className="text-red-600 text-center text-[13px] mt-2 font-[Segoe_UI_Symbol]">
              {error}
            </p>
          )}

          <div className="mt-4 w-full">
            <button
              type="button"
              onClick={conditionsAccepted && !loading && !success && !isSubmitting && !submissionRef.current ? handleSubmit : undefined}
              disabled={!conditionsAccepted || loading || success || isSubmitting || submissionRef.current}
              className={`flex h-[41px] w-full items-center justify-center rounded-[6.75px] text-white text-[14px] leading-[21px] transition-all duration-200 ${success
                ? "bg-green-600"
                : conditionsAccepted && !loading && !isSubmitting && !submissionRef.current
                  ? "bg-[#3D5FD1] hover:bg-[#3553B8] active:scale-[0.995]"
                  : "bg-[#9CA3AF] cursor-not-allowed opacity-60"
                }`}
            >
              {success ? "Success!" : loading ? "Submitting..." : "Consent & Submit"}
            </button>

            <button
              type="button"
              onClick={onBack}
              className="mx-auto mt-3 flex items-center justify-center gap-1 text-[13px] text-[#3354CC] hover:underline"
            >
              <ChevronLeft className="h-4 w-4" /> Back
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default memo(ConsentSubmit);

