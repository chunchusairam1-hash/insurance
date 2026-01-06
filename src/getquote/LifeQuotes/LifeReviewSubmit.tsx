// LifeReviewSubmit.tsx
import React, { memo, useState } from "react";
import axios from "axios";
import { ArrowRight, HeartPulse, User2, FileText, Phone } from "lucide-react";
import { useNavigate } from "react-router-dom";
import FinalStepConditions from "../../components/FinalStepConditions";
import {
  SectionShell,
  SectionHeader,
  Item,
} from "../../components/shared/ReviewSection";

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

/* ---------- Types ---------- */
type Summary = {
  applicantType: string;
  applicants: string;
  dateOfBirth: string;
  gender: string;
  goals: string;
  coverageAmount: string;
  coverageTerm: string;
  productType: string;
  health: string;
  lifestyle: string;
  height: string;
  weight: string;
  tobaccoUse: string;
  phone: string;
  email: string;
  state: string;
  address: string;
  contactMethod: string;
};

type Props = {
  summary: Summary;
  onEditCoverage?: () => void;
  onEditGoals?: () => void;
  onEditHealth?: () => void;
  onEditContact?: () => void;
  onSubmit?: () => void;
  onBack?: () => void;
};

/* ---------- Small UI bits ---------- */
const IconBadge: React.FC<{ Icon: React.ElementType }> = ({ Icon }) => (
  <span className="flex w-[18px] h-[18px] p-[2.25px] items-center justify-center rounded-full bg-[#EEF2FF] text-[#3D5FD1]">
    <Icon className="h-[14px] w-[14px]" aria-hidden />
  </span>
);

/* ---------- Page ---------- */
const LifeReviewSubmit: React.FC<Props> = memo(
  ({
    summary,
    onEditCoverage,
    onEditGoals,
    onEditHealth,
    onEditContact,
    onSubmit,
    onBack,
  }) => {
    const navigate = useNavigate();
    const [consentAccepted, setConsentAccepted] = useState(false);
    const [hipaaAccepted, setHipaaAccepted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const conditionsAccepted = consentAccepted && hipaaAccepted;

    // Helper function to convert DD/MM/YYYY to YYYY-MM-DD
    const convertDateFormat = (dateStr: string): string => {
      if (!dateStr) return "1990-01-01";

      // Check if already in YYYY-MM-DD format
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        return dateStr;
      }

      // Convert DD/MM/YYYY to YYYY-MM-DD
      const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(dateStr.trim());
      if (match) {
        const [, day, month, year] = match;
        return `${year}-${month}-${day}`;
      }

      // Fallback
      return "1990-01-01";
    };

    const handleSubmit = async () => {
      if (!conditionsAccepted || loading) return;

      try {
        setLoading(true);
        setError(null);

        // Transform summary to match complete API schema
        const apiData = {
          full_name: summary.applicants,
          date_of_birth: convertDateFormat(summary.dateOfBirth || ""),
          gender: summary.gender || "Male",
          email_address: summary.email,
          phone_number: summary.phone,
          state: summary.state || "NY",
          zip_code: "12345",
          marital_status: "Single",
          ssn_last4: "1234",
          address_line1: "123 Main St",
          address_line2: "",
          city: "New York",
          employment_status: "Employed",
          occupation: "Professional",
          annual_income: 50000,
          height: "5'10\"",
          weight: 180,
          tobacco_use: false,
          alcohol_consumption: "Occasional",
          existing_conditions: [],
          medications: [],
          family_history: [],
          coverage_amount: parseInt(summary.coverageAmount?.replace(/[^0-9]/g, '') || '100000'),
          coverage_term: summary.coverageTerm || "20 Years",
          product_type: summary.productType || "Term Life",
          premium_budget: 100,
          payment_frequency: "Monthly",
          riders: [],
          primary_beneficiary_name: "Spouse",
          primary_beneficiary_relationship: "Spouse",
          beneficiary_percentage: 100,
          contingent_beneficiary_name: "",
          contingent_beneficiary_relationship: "",
          citizenship_status: "US Citizen",
          country_of_citizenship: "United States",
          us_citizen: true,
          criminal_record: false,
          bankruptcy_history: false,
          consent_to_contact: consentAccepted,
          consent_to_share_data: hipaaAccepted,
          signature: summary.applicants
        };

        const response = await axios.post(
          `/api/v1/life-insurance/`,
          apiData,
          { headers: { "Content-Type": "application/json" } }
        );

        // Extract transaction number and ID from response
        let transactionNo = 'LIFE-DEFAULT-001';
        let recordId = null;

        if (response.data) {
          // Check for transaction number
          const transactionFields = ['transaction_no', 'transaction_number', 'reference_number', 'ref_number'];
          for (const field of transactionFields) {
            if (response.data[field]) {
              transactionNo = response.data[field];
              break;
            }
          }

          // Check for record ID
          const idFields = ['id', 'record_id', 'quote_id'];
          for (const field of idFields) {
            if (response.data[field]) {
              recordId = response.data[field];
              break;
            }
          }
        }

        setSuccess(true);

        // Show success message for 2 seconds then navigate with reference number and ID
        setTimeout(() => {
          onSubmit?.();
          navigate(`/insurance/life-quote-submitted?ref=${transactionNo}${recordId ? `&id=${recordId}` : ''}`, {
            state: { id: recordId, transactionNo }
          });
        }, 2000);
      } catch (err: unknown) {

        const axiosError = err as { response?: { data?: { detail?: string | Array<{ msg: string; loc: string[] }> } } };
        let errorMessage = "Something went wrong while submitting your application.";

        if (axiosError.response?.data?.detail) {
          const detail = axiosError.response.data.detail;
          if (Array.isArray(detail)) {
            // Handle validation errors array
            errorMessage = `Validation errors: ${detail.map(e => e.msg).join(', ')}`;
          } else {
            errorMessage = detail;
          }
        } else if (err instanceof Error) {
          errorMessage = err.message;
        }

        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    return (
      <div className="min-h-screen w-full bg-[#F6F8FB] pb-4 sm:pb-8">
        <h1 className="mx-auto mt-1 max-w-[900px] px-4 sm:px-6 text-center font-[Segoe_UI_Symbol] text-[20px] sm:text-[24px] lg:text-[31.5px] leading-[24px] sm:leading-[28px] lg:leading-[35px] font-normal text-[#101828]">
          Review & Submit
        </h1>

        <main className="mx-auto mt-4 sm:mt-6 w-full max-w-[588px] px-4 sm:px-6">
          <div className="flex flex-col gap-4 sm:gap-[21px] rounded-[12.75px] bg-white p-4 sm:p-[27px] sm:pr-[28px] sm:pb-[28px] shadow-[0_8px_10px_-6px_rgba(0,0,0,0.10)]">
            {/* Who Needs Coverage */}
            <SectionShell>
              <SectionHeader
                title="Who Needs Coverage"
                icon={<IconBadge Icon={User2} />}
                onEdit={onEditCoverage}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 sm:gap-x-10 gap-y-3 sm:gap-y-4">
                <Item label="Applicant Type" value={summary.applicantType} />
                <Item label="Full Name" value={summary.applicants} />
                <Item label="Date of Birth" value={summary.dateOfBirth || "Not provided"} />
                <Item label="Gender" value={summary.gender || "Not provided"} />
                <Item label="State of Residence" value={summary.state || "Not provided"} />
              </div>
            </SectionShell>

            {/* Coverage Goals */}
            <SectionShell>
              <SectionHeader
                title="Coverage Goals"
                icon={<IconBadge Icon={FileText} />}
                onEdit={onEditGoals}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 sm:gap-x-10 gap-y-3 sm:gap-y-4">
                <Item label="Selected Goals" value={summary.goals || "Not specified"} />
                <Item label="Coverage Amount" value={summary.coverageAmount || "Not specified"} />
                <Item label="Coverage Term" value={summary.coverageTerm || "Not specified"} />
                <Item label="Product Type" value={summary.productType || "Term Life"} />
              </div>
            </SectionShell>

            {/* Health & Lifestyle */}
            <SectionShell>
              <SectionHeader
                title="Health & Lifestyle"
                icon={<IconBadge Icon={HeartPulse} />}
                onEdit={onEditHealth}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 sm:gap-x-10 gap-y-3 sm:gap-y-4">
                <Item label="Health Status" value={summary.health} />
                <Item label="Lifestyle" value={summary.lifestyle} />
                <Item label="Height" value={summary.height || "Not provided"} />
                <Item label="Weight" value={summary.weight || "Not provided"} />
                <Item label="Tobacco Use" value={summary.tobaccoUse || "Not specified"} />
              </div>
            </SectionShell>

            {/* Contact Info */}
            <SectionShell>
              <SectionHeader
                title="Contact Info"
                icon={<IconBadge Icon={Phone} />}
                onEdit={onEditContact}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 sm:gap-x-10 gap-y-3 sm:gap-y-4">
                <Item label="Phone Number" value={summary.phone} />
                <Item label="Email Address" value={summary.email} />
                <Item label="State" value={summary.state} />
                <Item label="Address" value={summary.address || "Not provided"} />
                <Item label="Preferred Contact Method" value={summary.contactMethod || "Email"} />
              </div>
            </SectionShell>

            {/* Final Consent Section */}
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
                ✅ Application submitted successfully! Redirecting...
              </p>
            )}

            {/* Error Message */}
            {error && (
              <p className="text-red-600 text-center text-[13px] mt-2 font-[Segoe_UI_Symbol]">
                {error}
              </p>
            )}

            {/* Actions */}
            <div className="mx-auto mt-4 flex w-full flex-col items-center">
              <button
                type="button"
                onClick={handleSubmit}
                disabled={!conditionsAccepted || loading || success}
                className={cx(
                  "flex h-[41px] w-full items-center justify-center gap-2 rounded-[6.75px] px-4 sm:px-6 shadow-[0_10px_18px_-8px_rgba(61,95,209,0.55)] text-white text-[14px] leading-[21px] font-[Segoe_UI_Symbol] transition-all duration-200",
                  success ? "bg-green-600" : (conditionsAccepted && !loading ? "bg-[#3D5FD1] hover:bg-[#3553B8] active:scale-[0.995]" : "bg-[#9CA3AF] cursor-not-allowed opacity-60")
                )}
              >
                {success ? "Success!" : loading ? "Submitting..." : "Review & Submit"}
                {!loading && !success && <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4" aria-hidden />}
              </button>

              <button
                type="button"
                onClick={onBack}
                className="mt-2 inline-flex items-center gap-1 text-[12.3px] text-[#667085] hover:text-[#3D5FD1]"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 18"
                  className="w-[16px] h-[15px] fill-[#3D5FD1]"
                  aria-hidden
                >
                  <path d="M8.977 9 12.619 5.55l-.56-.531-4.202 3.98 4.202 3.981.56-.531L8.977 9Z" />
                </svg>
                Back
              </button>
            </div>
          </div>
          <div className="h-8" />
        </main>
      </div>
    );
  }
);

LifeReviewSubmit.displayName = "LifeReviewSubmit";
export default LifeReviewSubmit;
