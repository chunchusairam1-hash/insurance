import React, { memo, useState } from "react";
import { ArrowRight, DollarSign } from "lucide-react";
import { useNavigate } from "react-router-dom";

import FinalStepConditions from "../../components/FinalStepConditions";
import {
  SectionShell,
  SectionHeader,
  Item,
} from "../../components/shared/ReviewSection";

/* ---------- Types ---------- */
type Summary = {
  vehicle: string;
  licensePlate: string;
  make: string;
  model: string;
  year: string;
  vin: string;
  state: string;
  primaryUse: string;
  drivingHistory: string;
  ownerName: string;
  dateOfBirth: string;
  location: string;
  phone: string;
  email: string;
  coverageType: string;
  addons: string;
};

type Premium = {
  baseLabel: string;
  baseAmount: string;
  addons: { label: string; amount: string }[];
  total: string;
};

type Props = {
  summary: Summary;
  premium: Premium;
  onEditSummary?: () => void;
  onEditPremium?: () => void;
  onBack?: () => void;
  onSubmit?: (transactionNo?: string) => void;
};

/* ---------- Small UI bits ---------- */
const IconBadge: React.FC<{ Icon: React.ComponentType<{ className?: string }> }> = ({ Icon }) => (
  <span className="flex w-[18px] h-[18px] p-[2.25px] items-center justify-center rounded-full bg-[#EEF2FF] text-[#3D5FD1]">
    <Icon className="h-[14px] w-[14px]" aria-hidden />
  </span>
);

/* ---------- Page ---------- */
const ReviewSubmit: React.FC<Props> = memo(
  ({ summary, premium, onEditSummary, onEditPremium, onSubmit, onBack }) => {
    const navigate = useNavigate();
    const [consentAccepted, setConsentAccepted] = useState(false);
    const [hipaaAccepted, setHipaaAccepted] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const conditionsAccepted = consentAccepted && hipaaAccepted;

    const generateTransactionNo = () => {
      const timestamp = Date.now().toString();
      const random = Math.random().toString(36).substring(2, 8).toUpperCase();
      return `AUTO${timestamp.slice(-8)}${random}`;
    };

    const handleSubmit = async () => {
      if (!conditionsAccepted || isSubmitting) return;

      // Validate required fields
      if (!summary.ownerName || !summary.email || !summary.phone) {
        alert("Missing required personal information. Please go back and complete all fields.");
        return;
      }

      if (!summary.make || !summary.model || !summary.year) {
        alert("Missing required vehicle information. Please go back and complete all fields.");
        return;
      }

      setIsSubmitting(true);

      // Generate transaction number
      const transactionNo = generateTransactionNo();

      // Parse location to extract city, state, zip
      const locationParts = summary.location?.split(", ") || [];
      const zipCode = locationParts[locationParts.length - 1] || "90001";
      const state = summary.state || "CA";
      const city = locationParts[0] || "Unknown City";

      // Convert date format from MM/DD/YYYY to YYYY-MM-DD
      const formatDate = (dateStr: string) => {
        if (!dateStr) return "1990-01-01";
        const parts = dateStr.split("/");
        if (parts.length === 3) {
          return `${parts[2]}-${parts[0].padStart(2, '0')}-${parts[1].padStart(2, '0')}`;
        }
        return "1990-01-01";
      };

      try {
        const payload = {
          transaction_no: transactionNo,
          quote_reference_id: transactionNo,
          submission_timestamp: new Date().toISOString(),
          first_name: summary.ownerName.split(" ")[0] || "Unknown",
          last_name: summary.ownerName.split(" ").slice(1).join(" ") || "Unknown",
          date_of_birth: formatDate(summary.dateOfBirth),
          gender: "Male",
          marital_status: "Single",
          driver_license_number: "DL123456789",
          license_state: state.substring(0, 2),
          years_licensed: 10,
          email: summary.email,
          phone_number: summary.phone,
          non_us_citizen: false,
          street_address: summary.location || "Unknown Address",
          city: city,
          state: state.substring(0, 2),
          zip_code: zipCode,
          county: "Unknown",
          residence_type: "Own",
          duration_at_address: 5,
          vehicle_year: parseInt(summary.year) || 1980,
          make: summary.make || "Unknown",
          model: summary.model || "Unknown",
          trim: "Base",
          vin: summary.vin || "stringstringstrin",
          ownership_type: "Owned",
          primary_use: summary.primaryUse === "Personal" ? "Commute" : summary.primaryUse || "Commute",
          annual_mileage: 12000,
          days_driven_per_week: 5,
          distance_to_work: 10,
          garaging_zip: zipCode,
          anti_theft_device: true,
          safety_features: ["Airbags"],
          number_of_drivers: 1,
          relationship_to_applicant: "Self",
          driver_name: summary.ownerName,
          driver_dob: formatDate(summary.dateOfBirth),
          license_number: "DL123456789",
          driver_years_licensed: 10,
          accidents_last_5yrs: 0,
          violations_last_5yrs: 0,
          sr22_required: false,
          education_level: "High School",
          occupation: "Driver",
          coverage_type: summary.coverageType || "Liability Only",
          bodily_injury_liability: "50/100",
          property_damage_liability: "50",
          medical_payments: "5000",
          uninsured_motorist_coverage: false,
          collision_deductible: 500,
          comprehensive_deductible: 500,
          rental_reimbursement: summary.addons?.includes("Rental Car") || false,
          roadside_assistance: summary.addons?.includes("Roadside Assist") || false,
          gap_coverage: false,
          currently_insured: true,
          current_carrier: "Previous Carrier",
          policy_expiration_date: "2025-10-28",
          years_continuously_insured: 5,
          prior_lapse: false,
          claims_past_5yrs: 0,
          good_student_discount: false,
          multi_car_discount: false,
          multi_policy_discount: false,
          safe_driver_discount: false,
          defensive_driving_course: false,
          paperless_preference: false,
          payment_preference: "Monthly",
          preferred_quote_delivery: "Email",
          agent_id: "TNS001",
          source_platform: "Transnational AI Frontend",
        };

        const res = await fetch(
          `/api/v1/personalautoinsurance/`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "accept": "application/json",
            },
            body: JSON.stringify(payload),
          }
        );

        if (res.ok) {
          const result = await res.json();
          const apiTransactionNo = result?.transaction_no || result?.transactionNo || result?.quote_reference_id || transactionNo;
          const recordId = result?.id || result?.record_id || result?.quote_id || null;




          setShowSuccess(true);

          // Navigate to success page with transaction number and ID
          setTimeout(() => {
            navigate(`/insurance/auto-quote-submitted?type=auto&ref=${apiTransactionNo}${recordId ? `&id=${recordId}` : ''}`, {
              state: { id: recordId, transactionNo: apiTransactionNo }
            });
          }, 1000);


          onSubmit?.(apiTransactionNo);
        } else {
          await res.text();



          // Navigate with fallback transaction number
          setTimeout(() => {
            navigate(`/insurance/auto-quote-submitted?ref=${transactionNo}`);
          }, 1000);

          onSubmit?.(transactionNo);
        }
      } catch {



        // Navigate with fallback transaction number
        setTimeout(() => {
          navigate(`/insurance/auto-quote-submitted?ref=${transactionNo}`);
        }, 1000);

        onSubmit?.(transactionNo);
      } finally {
        setIsSubmitting(false);
      }
    };

    return (
      <div className="min-h-screen w-full bg-[#F6F8FB] pb-4 sm:pb-8">
        <h1 className="mx-auto mt-1 max-w-[900px] px-4 sm:px-6 text-center font-[Segoe_UI_Symbol] text-[20px] sm:text-[24px] lg:text-[31.5px] leading-[24px] sm:leading-[28px] lg:leading-[35px] font-normal text-[#101828]">
          Review Application & Submit
        </h1>

        <main className="mx-auto mb-6 sm:mb-10 w-full max-w-[588px] px-4 sm:px-6 flex flex-col items-stretch pt-[2px] gap-6">

          {/* Vehicle Card */}
          <SectionShell>
            <SectionHeader
              title="Vehicle"
              icon={
                <IconBadge Icon={() => (
                  <svg viewBox="0 0 18 18" className="w-[14px] h-[14px]" fill="currentColor">
                    <path d="M15 7.5H14.25V6C14.25 5.175 13.575 4.5 12.75 4.5H5.25C4.425 4.5 3.75 5.175 3.75 6V7.5H3C2.175 7.5 1.5 8.175 1.5 9V12C1.5 12.825 2.175 13.5 3 13.5H3.75V15C3.75 15.825 4.425 16.5 5.25 16.5H12.75C13.575 16.5 14.25 15.825 14.25 15V13.5H15C15.825 13.5 16.5 12.825 16.5 12V9C16.5 8.175 15.825 7.5 15 7.5Z" />
                  </svg>
                )} />
              }
              onEdit={onEditSummary}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 sm:gap-y-4">
              <Item label="Make" value={summary.make} />
              <Item label="Model" value={summary.model} />
              <Item label="Year" value={summary.year} />
              <Item label="VIN" value={summary.vin} />
              <Item label="State" value={summary.state} />
              <Item label="License Plate" value={summary.licensePlate} />
            </div>
          </SectionShell>

          {/* About You Card */}
          <SectionShell>
            <SectionHeader
              title="About You"
              icon={
                <IconBadge Icon={() => (
                  <svg viewBox="0 0 18 18" className="w-[14px] h-[14px]" fill="currentColor">
                    <path d="M9 9C11.07 9 12.75 7.32 12.75 5.25S11.07 1.5 9 1.5 5.25 3.18 5.25 5.25 6.93 9 9 9ZM9 10.5C6.015 10.5 0 11.9925 0 15V16.5H18V15C18 11.9925 11.985 10.5 9 10.5Z" />
                  </svg>
                )} />
              }
              onEdit={onEditSummary}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3">
              <Item label="Owner's Name" value={summary.ownerName} />
              <Item label="Date of Birth" value={summary.dateOfBirth} />
              <Item label="Location" value={summary.location} />
              <Item label="Phone Number" value={summary.phone} />
              <Item label="Email Address" value={summary.email} />
            </div>
          </SectionShell>

          {/* Coverage Card */}
          <SectionShell>
            <SectionHeader
              title="Coverage"
              icon={
                <IconBadge Icon={() => (
                  <svg viewBox="0 0 18 18" className="w-[14px] h-[14px]" fill="currentColor">
                    <path d="M9 1.5L2.25 4.5V8.25C2.25 12.375 5.1 16.125 9 16.5C12.9 16.125 15.75 12.375 15.75 8.25V4.5L9 1.5Z" />
                  </svg>
                )} />
              }
              onEdit={onEditPremium}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3">
              <Item label="Primary Use" value={summary.primaryUse} />
              <Item label="Driving History" value={summary.drivingHistory} />
              <Item label="Coverage Type" value={summary.coverageType} />
              <Item label="Add-ons" value={summary.addons} />
            </div>
          </SectionShell>

          {/* Premium Breakdown */}
          <SectionShell>
            <SectionHeader
              title="Monthly Premium Breakdown"
              icon={
                <IconBadge Icon={DollarSign} />
              }
              onEdit={onEditPremium}
            />
            <div className="space-y-2 sm:space-y-3">
              <div className="flex justify-between">
                <span className="text-[#101828] text-[14px]">{premium.baseLabel}</span>
                <span className="text-[#101828] text-[14px]">N/A</span>
              </div>
              {premium.addons.map((a) => (
                <div key={a.label} className="flex justify-between text-[#717182]">
                  <span className="text-[14px]">{a.label}</span>
                  <span className="text-[14px]">N/A</span>
                </div>
              ))}
              <hr className="border-t border-[#E5E7EB]" />
              <div className="flex justify-between font-semibold">
                <span className="text-[#101828] text-[14px]">Total</span>
                <span className="text-[#101828] text-[14px]">N/A</span>
              </div>
            </div>
          </SectionShell>

          {/* Consent and Submit */}
          
          <FinalStepConditions
            defaultOpen={false}
            agreeConsent={consentAccepted}
            agreeHipaa={hipaaAccepted}
            onChangeConsent={setConsentAccepted}
            onChangeHipaa={setHipaaAccepted}
          />

          <div className="mx-auto flex w-full flex-col items-center gap-3">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!conditionsAccepted || isSubmitting || showSuccess}
              className={`flex h-[41px] w-full items-center justify-center gap-2 rounded-[6.75px] px-4 sm:px-6 shadow-[0_10px_18px_-8px_rgba(61,95,209,0.55)] text-white text-[14px] font-medium leading-[21px] transition-all duration-200 ${showSuccess
                ? "bg-green-500"
                : conditionsAccepted && !isSubmitting
                  ? "bg-[#3D5FD1] hover:bg-[#3553B8]"
                  : "bg-[#9CA3AF] cursor-not-allowed opacity-60"
                }`}
            >
              {showSuccess ? (
                <>
                  <span className="text-2xl">✓</span>
                  Application Submitted Successfully!
                </>
              ) : isSubmitting ? (
                <>
                  <svg className="animate-spin h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Submitting...
                </>
              ) : (
                <>
                  Review & Submit
                  <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4" aria-hidden />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1 text-[12.3px] leading-[17.5px] text-[#667085] hover:text-[#3D5FD1] transition-colors"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 18"
                className="w-[16px] h-[15px] fill-[#3D5FD1]"
              >
                <path d="M8.977 9 12.619 5.55l-.56-.531-4.202 3.98 4.202 3.981.56-.531L8.977 9Z" />
              </svg>
              Back
            </button>
          </div>
        </main>
      </div>
    );
  }
);

ReviewSubmit.displayName = "ReviewSubmit";
export default ReviewSubmit;
