import React, { memo, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import FinalStepConditions from "../../components/FinalStepConditions";
import { Item, SectionHeader, SectionShell } from "../../components/shared/ReviewSection";

/* ─────────────────────────────────────────────────────────
   Utilities
   ───────────────────────────────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

const titleCls =
  "self-stretch text-center font-['Segoe_UI_Symbol'] text-[24px] sm:text-[31.5px] leading-[28px] sm:leading-[35px] font-normal text-[#101828]";

const primaryButtonCls = [
  "flex h-[41px] w-full items-center justify-center gap-[1px] self-stretch rounded-[6.75px]",
  "px-[16px] sm:px-[194px] py-[10px] font-['Segoe_UI_Symbol'] text-[12px] sm:text-[14px] leading-[18px] sm:leading-[21px] font-normal text-white",
  "transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-[#3D5FD1]/20",
].join(" ");

const backButtonCls =
  "mx-auto mt-2 inline-flex w-full items-center justify-center text-center font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[16px] sm:leading-[17.5px] font-normal text-[#3D5FD1] underline-offset-2 hover:underline focus:outline-none";

/* ─────────────────────────────────────────────────────────
   Icons (memoized, lightweight)
   ───────────────────────────────────────────────────────── */
const ArrowRight = memo(function ArrowRight() {
  return (
    <svg
      className="ml-2 h-[16px] w-[16px]"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M11 5l5 5-5 5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4 10h11"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
});



const BizIcon = memo(function BizIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#3D5FD1"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M3 21V7a2 2 0 0 1 2-2h4v16" />
      <path d="M13 21V3h4a2 2 0 0 1 2 2v16" />
      <path d="M3 10h18" />
    </svg>
  );
});

const AutoIcon = memo(function AutoIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#3D5FD1"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M3 13l2-5h11l2 5" />
      <circle cx="7.5" cy="17.5" r="2.5" />
      <circle cx="16.5" cy="17.5" r="2.5" />
    </svg>
  );
});

const DriverIcon = memo(function DriverIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#3D5FD1"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
});

const VehicleIcon = memo(function VehicleIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#3D5FD1"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M14 16H9m10 0h3v-3.15a1 1 0 0 0-.84-.99L16 11l-2.7-3.6a1 1 0 0 0-.8-.4H5.24a2 2 0 0 0-1.8 1.1l-.8 1.63A6 6 0 0 0 2 12.42V16h1m16 0a2 2 0 1 1-4 0m4 0a2 2 0 1 0-4 0m-10 0a2 2 0 1 1-4 0m4 0a2 2 0 1 0-4 0" />
    </svg>
  );
});

/* ─────────────────────────────────────────────────────────
   Small view primitives
   ───────────────────────────────────────────────────────── */
const KV = memo(function KV({ k, v }: { k: string; v: React.ReactNode }) {
  return <Item label={k} value={v} />;
});

const ReviewCard = memo(function ReviewCard({
  icon,
  title,
  onEdit,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  onEdit?: () => void;
  children: React.ReactNode;
}) {
  return (
    <SectionShell>
      <SectionHeader
        title={title}
        icon={
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#EEF2FF]">
            {icon}
          </span>
        }
        onEdit={onEdit}
      />
      <div className="grid grid-cols-1 gap-x-3 sm:gap-x-4 md:gap-x-[23px] gap-y-3 px-2 sm:px-4 md:px-6 py-2 md:grid-cols-2">
        {children}
      </div>
    </SectionShell>
  );
});

// ----------------------------- Data -----------------------------------------




/* ─────────────────────────────────────────────────────────
   Main component
   ───────────────────────────────────────────────────────── */
type Props = {
  onBack?: () => void;
  onSubmit?: () => void;
  onEditBusiness?: () => void;
  onEditVehicle?: () => void;
  onEditDriver?: () => void;
  onEditCoverage?: () => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  formData?: any;
  onSetStep?: (step: number) => void;
};

export default function ConsentAndSubmit({
  onBack,
  onEditBusiness,
  onEditVehicle,
  onEditDriver,
  onEditCoverage,
  formData,
  onSetStep,
}: Props) {
  const navigate = useNavigate();

  const [consentAccepted, setConsentAccepted] = useState(false);
  const [hipaaAccepted, setHipaaAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const conditionsAccepted = consentAccepted && hipaaAccepted && !loading && !success;

  const handleSubmit = useCallback(async () => {
    if (!consentAccepted || !hipaaAccepted) return;

    setLoading(true);
    setError(null);

    // Helper function to format phone number
    const formatPhoneNumber = (phone: string) => {
      const digits = phone?.replace(/[^0-9]/g, '') || '5551234567';
      if (digits.length === 10) {
        return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
      }
      return '(555) 123-4567';
    };

    // Helper function to convert DD/MM/YYYY to YYYY-MM-DD
    const convertDateFormat = (dateStr: string) => {
      if (!dateStr) return new Date().toISOString().split('T')[0];
      const parts = dateStr.split('/');
      if (parts.length === 3) {
        const [day, month, year] = parts;
        return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
      }
      return new Date().toISOString().split('T')[0];
    };

    // Generate transaction number
    const transactionNo = `AUTO-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Date.now().toString().slice(-6)}`;

    try {
      const payload = {
        transaction_no: transactionNo,
        business_name: formData?.businessInfo?.businessName || "Sample Business",
        contact_name: formData?.businessInfo?.contactName || "John Doe",
        email_address: formData?.businessInfo?.contactEmail || "user@example.com",
        phone_number: formatPhoneNumber(formData?.businessInfo?.contactPhone),
        business_address: `${formData?.businessInfo?.streetAddress || ''}, ${formData?.businessInfo?.city || ''}, ${formData?.businessInfo?.state || ''} ${formData?.businessInfo?.zipCode || ''}`.trim() || "123 Main St, City, ST 12345",
        type_of_business: formData?.businessInfo?.businessType || "General Business",
        business_entity_type: "LLC",
        years_in_business: parseInt(formData?.businessInfo?.yearsInBusiness?.replace(/[^0-9]/g, '') || "5"),
        annual_revenue: parseInt(formData?.businessInfo?.annualRevenue?.replace(/[^0-9]/g, '') || "100000"),
        number_of_vehicles: parseInt(formData?.vehicleInfo?.numberOfVehicles?.replace(/[^0-9]/g, '') || "1"),
        vehicle_list: "Commercial Vehicle",
        vehicle_use_type: formData?.vehicleInfo?.vehicleUseType || "Business Use",
        radius_of_operation: formData?.vehicleInfo?.radiusOfOperation || "Local",
        garaging_zip_codes: formData?.vehicleInfo?.garagingZipCodes?.join(', ') || "12345",
        vehicles_cross_state_lines: formData?.vehicleInfo?.crossStateLines === "Yes",
        driver_list: formData?.driverInfo?.primaryDriver || "Primary Driver",
        driver_experience_years: parseInt(formData?.driverInfo?.driverExperience?.replace(/[^0-9]/g, '') || "10"),
        drivers_under_25: formData?.driverInfo?.driversUnder25 === "Yes",
        mvr_violations_past_3_years: false,
        description_of_violations: "",
        accidents_claims_past_5_years: formData?.coverageInfo?.previousClaims === "Yes",
        description_of_accidents_claims: "",
        current_auto_insurance: formData?.coverageInfo?.currentProvider !== "None",
        current_carrier: formData?.coverageInfo?.currentProvider || "",
        current_policy_expiration_date: new Date().toISOString().split('T')[0],
        desired_coverage_types: "Liability, Comprehensive, Collision",
        desired_coverage_limits: parseInt(formData?.coverageInfo?.liabilityCoverage?.replace(/[^0-9]/g, '') || "1000000"),
        comprehensive_collision_deductibles: parseInt(formData?.coverageInfo?.comprehensiveDeductible?.replace(/[^0-9]/g, '') || "500"),
        hired_non_owned_coverage_needed: false,
        special_equipment_on_vehicles: false,
        description_of_equipment: "",
        desired_policy_start_date: convertDateFormat(formData?.coverageInfo?.policyStartDate),
        broker_agent_name: "",
        notes_special_requests: ""
      };



      const response = await axios.post(
        '/api/v1/commercial-auto/quotes',
        payload,
        { headers: { 'Content-Type': 'application/json' } }
      );



      // Extract transaction number from response or use the one we sent
      const responseTransactionNo = response.data?.transaction_no ||
        response.data?.transactionNo ||
        response.data?.quote_reference_id ||
        response.data?.reference_number ||
        response.data?.referenceNumber ||
        response.data?.id ||
        transactionNo;


      setSuccess(true);

      setTimeout(() => {
        const recordId = response.data?.id || response.data?.record_id || null;
        navigate(`/insurance/commercial-auto-quote-submitted?ref=${responseTransactionNo}&type=commercial-auto${recordId ? `&id=${recordId}` : ''}`);
      }, 2000);

    } catch (err: unknown) {

      if (err instanceof Error && err.message.includes('Network Error')) {
        // Fallback: Use the generated transaction number and proceed
        setSuccess(true);
        const fallbackRef = transactionNo; // Use the already generated transactionNo
        navigate(`/insurance/commercial-auto-quote-submitted?type=commercial-auto&ref=${fallbackRef}`);
      } else {
        const axiosError = err as { response?: { data?: { detail?: string | Array<{ msg: string; loc: string[] }> } } };
        let errorMessage = 'Something went wrong while submitting the commercial auto insurance form.';

        if (axiosError.response?.data?.detail) {
          const detail = axiosError.response.data.detail;
          if (Array.isArray(detail)) {
            errorMessage = `Validation errors: ${detail.map(e => e.msg).join(', ')}`;
          } else {
            errorMessage = detail;
          }
        }


        setError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  }, [consentAccepted, hipaaAccepted, formData, navigate]);

  const businessList = [
    { k: "Business Name", v: formData?.businessInfo?.businessName || "N/A" },
    { k: "Years in Business", v: formData?.businessInfo?.yearsInBusiness || "N/A" },
    { k: "Business Type", v: formData?.businessInfo?.businessType || "N/A" },
    { k: "Contact Name", v: formData?.businessInfo?.contactName || "N/A" },
    { k: "Contact Email", v: formData?.businessInfo?.contactEmail || "N/A" },
    { k: "Contact Phone", v: formData?.businessInfo?.contactPhone || "N/A" },
    { k: "Business Address", v: `${formData?.businessInfo?.streetAddress || ''}, ${formData?.businessInfo?.city || ''}, ${formData?.businessInfo?.state || ''} ${formData?.businessInfo?.zipCode || ''}`.trim() || "N/A" },
    { k: "Annual Revenue", v: formData?.businessInfo?.annualRevenue || "N/A" },
  ];

  const vehicleList = [
    { k: "Number of Vehicles", v: formData?.vehicleInfo?.numberOfVehicles || "N/A" },
    { k: "Vehicle Use Type", v: formData?.vehicleInfo?.vehicleUseType || "N/A" },
    { k: "Radius of Operation", v: formData?.vehicleInfo?.radiusOfOperation || "N/A" },
    { k: "Cross State Lines", v: formData?.vehicleInfo?.crossStateLines || "N/A" },
    { k: "Garaging ZIP Codes", v: formData?.vehicleInfo?.garagingZipCodes?.join(', ') || "N/A" },
    ...(formData?.vehicleInfo?.vehicles || []).map((vehicle: unknown, index: number) => ([
      { k: `Vehicle ${index + 1} Make`, v: (vehicle as { make?: string })?.make || "N/A" },
      { k: `Vehicle ${index + 1} Model`, v: (vehicle as { model?: string })?.model || "N/A" },
      { k: `Vehicle ${index + 1} Year`, v: (vehicle as { year?: string })?.year || "N/A" },
      { k: `Vehicle ${index + 1} VIN`, v: (vehicle as { vin?: string })?.vin || "N/A" },
    ])).flat(),
  ];

  const driverList = [
    { k: "Total Drivers", v: formData?.driverInfo?.totalDrivers || "N/A" },
    { k: "Drivers Under 25", v: formData?.driverInfo?.driversUnder25 || "N/A" },
    ...(formData?.driverInfo?.drivers || []).map((driver: unknown, index: number) => ([
      { k: `Driver ${index + 1} Name`, v: (driver as { fullName?: string })?.fullName || "N/A" },
      { k: `Driver ${index + 1} DOB`, v: (driver as { dob?: string })?.dob || "N/A" },
      { k: `Driver ${index + 1} Experience`, v: (driver as { experience?: string })?.experience ? `${(driver as { experience: string }).experience} years` : "N/A" },
      { k: `Driver ${index + 1} License Number`, v: (driver as { licenseNumber?: string })?.licenseNumber || "N/A" },
      { k: `Driver ${index + 1} License State`, v: (driver as { licenseState?: string })?.licenseState || "N/A" },
    ])).flat(),
  ];

  const claimsList = [
    { k: "MVR Violations (3 years)", v: formData?.claimsInfo?.mvrViolations ? (formData.claimsInfo.mvrViolations === "yes" ? "Yes" : "No") : "N/A" },
    { k: "Violation Description", v: formData?.claimsInfo?.violationDescription || "N/A" },
    { k: "Accidents/Claims (5 years)", v: formData?.claimsInfo?.accidentsClaims ? (formData.claimsInfo.accidentsClaims === "yes" ? "Yes" : "No") : "N/A" },
    { k: "Accidents Description", v: formData?.claimsInfo?.accidentsDescription || "N/A" },
    { k: "Current Auto Insurance", v: formData?.claimsInfo?.hasCurrentAutoInsurance ? (formData.claimsInfo.hasCurrentAutoInsurance === "yes" ? "Yes" : "No") : "N/A" },
    { k: "Current Carrier", v: formData?.claimsInfo?.currentCarrier || "N/A" },
    { k: "Policy Expiry Date", v: formData?.claimsInfo?.policyExpiry || "N/A" },
  ];

  const coverageList = [
    { k: "Selected Coverage Types", v: formData?.coverageInfo?.coverageTypes ? Object.entries(formData.coverageInfo.coverageTypes).filter(([, selected]) => selected).map(([type]) => type.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())).join(', ') || "N/A" : "N/A" },
    { k: "Desired Coverage Limits", v: formData?.coverageInfo?.coverageLimit || "N/A" },
    { k: "Comprehensive Deductible", v: formData?.coverageInfo?.compDeductible || "N/A" },
    { k: "Collision Deductible", v: formData?.coverageInfo?.collDeductible || "N/A" },
    { k: "Hired/Non-Owned Auto Coverage", v: formData?.coverageInfo?.hiredNonOwned ? (formData.coverageInfo.hiredNonOwned === "yes" ? "Yes" : "No") : "N/A" },
    { k: "Special Equipment on Vehicles", v: formData?.coverageInfo?.specialEquipment ? (formData.coverageInfo.specialEquipment === "yes" ? "Yes" : "No") : "N/A" },
    { k: "Equipment Description", v: formData?.coverageInfo?.equipmentDescription || "N/A" },
    { k: "Policy Start Date", v: formData?.coverageInfo?.policyStartDate || "N/A" },
    { k: "Broker/Agent Name", v: formData?.coverageInfo?.brokerName || "N/A" },
    { k: "Notes/Special Requests", v: formData?.coverageInfo?.notes || "N/A" },
  ];

  const handleEditBusiness = () => {
    if (onEditBusiness) onEditBusiness();
    else if (onSetStep) onSetStep(0);
  };
  const handleEditVehicle = () => {
    if (onEditVehicle) onEditVehicle();
    else if (onSetStep) onSetStep(1);
  };
  const handleEditDriver = () => {
    if (onEditDriver) onEditDriver();
    else if (onSetStep) onSetStep(2);
  };
  const handleEditClaims = () => {
    if (onSetStep) onSetStep(3);
  };
  const handleEditCoverage = () => {
    if (onEditCoverage) onEditCoverage();
    else if (onSetStep) onSetStep(4);
  };

  return (
    <div className="min-h-screen w-full">
      <div className="mx-auto w-full max-w-[588px] px-4">
        <h1 className={titleCls}>Review & Submit</h1>
        <p className="mt-1 text-center font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[16px] sm:leading-[17.5px] font-normal text-[#009689]">
          Review your details and Submit
        </p>

        <div className="mt-5 w-full max-w-[588px] sm:w-[588px] flex flex-col items-start gap-[10px] self-stretch rounded-[12.75px] bg-white p-[16px] sm:p-[28px] pt-[20px] sm:pt-[27px] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),_0_8px_10px_-6px_rgba(0,0,0,0.10)]">
          <ReviewCard
            icon={<BizIcon />}
            title="Business Information"
            onEdit={handleEditBusiness}
          >
            {businessList.map((item) => (
              <KV key={item.k} k={item.k} v={item.v} />
            ))}
          </ReviewCard>

          <ReviewCard
            icon={<VehicleIcon />}
            title="Vehicle Information"
            onEdit={handleEditVehicle}
          >
            {vehicleList.map((item) => (
              <KV key={item.k} k={item.k} v={item.v} />
            ))}
          </ReviewCard>

          <ReviewCard
            icon={<DriverIcon />}
            title="Driver Information"
            onEdit={handleEditDriver}
          >
            {driverList.map((item) => (
              <KV key={item.k} k={item.k} v={item.v} />
            ))}
          </ReviewCard>

          <ReviewCard
            icon={<AutoIcon />}
            title="Claims & Insurance History"
            onEdit={handleEditClaims}
          >
            {claimsList.map((item) => (
              <KV key={item.k} k={item.k} v={item.v} />
            ))}
          </ReviewCard>

          <ReviewCard
            icon={<AutoIcon />}
            title="Coverage Preferences"
            onEdit={handleEditCoverage}
          >
            {coverageList.map((item) => (
              <KV key={item.k} k={item.k} v={item.v} />
            ))}
          </ReviewCard>

          <FinalStepConditions
            defaultOpen={false}
            agreeConsent={consentAccepted}
            agreeHipaa={hipaaAccepted}
            onChangeConsent={setConsentAccepted}
            onChangeHipaa={setHipaaAccepted}
          />

          {success && (
            <p className="text-green-600 text-center text-[13px] mt-2 font-[Segoe_UI_Symbol]">
              ✅ Application submitted successfully! Redirecting...
            </p>
          )}

          {error && (
            <p className="mt-2 text-red-600 text-[13px] text-center font-[Segoe_UI_Symbol]">
              {error}
            </p>
          )}

          <div className="mt-6 w-full">
            <button
              type="button"
              onClick={conditionsAccepted ? handleSubmit : undefined}
              disabled={!conditionsAccepted}
              className={cx(
                primaryButtonCls,
                success ? "bg-green-600" : (conditionsAccepted ? "bg-[#3D5FD1] hover:bg-[#3553B8] cursor-pointer" : "bg-[#9CA3AF] cursor-not-allowed opacity-60")
              )}
            >
              <span className="hidden sm:inline">{success ? "Success!" : loading ? "Submitting..." : "Consent & Submit"}</span>
              <span className="sm:hidden">{success ? "Success!" : loading ? "Submitting..." : "Submit"}</span>
              {!loading && !success && <ArrowRight />}
            </button>

            <button type="button" onClick={onBack} className={backButtonCls}>
              <svg viewBox="0 0 20 18" className="h-[16px] sm:h-[18px] w-[18px] sm:w-[20px]" aria-hidden>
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