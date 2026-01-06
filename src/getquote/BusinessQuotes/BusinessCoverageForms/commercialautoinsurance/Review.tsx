import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Building2, User, Truck, ShieldCheck } from "lucide-react";
import FinalStepConditions from "../../../../components/FinalStepConditions";
import {
  SectionShell,
  SectionHeader,
  Item,
  SectionGrid,
} from "../../../../components/shared/ReviewSection";
import { yesNo } from "../../../../components/shared/ReviewUtils";

/* ─────────────────────────────────────────────────────────
   Utilities
   ───────────────────────────────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

const titleCls =
  "self-stretch text-center font-['Segoe_UI_Symbol'] text-[31.5px] leading-[35px] font-normal text-[#101828]";

const primaryButtonCls = [
  "flex h-[41px] w-full items-center justify-center gap-[1px] self-stretch rounded-[6.75px]",
  "px-[194px] py-[10px] font-['Segoe_UI_Symbol'] text-[14px] leading-[21px] font-normal text-white",
  "transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-[#3D5FD1]/20 sm:px-[194px]",
].join(" ");

const backButtonCls =
  "mx-auto mt-2 inline-flex w-full items-center justify-center text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal text-[#3D5FD1] underline-offset-2 hover:underline focus:outline-none";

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
  const conditionsAccepted = consentAccepted && hipaaAccepted;

  // Dynamic data based on form input or defaults
  const businessList = [
    { k: "Business Name", v: formData?.businessInfo?.businessName },
    { k: "Years in Business", v: formData?.businessInfo?.yearsInBusiness },
    { k: "Business Type", v: formData?.businessInfo?.businessType },
    { k: "Contact Name", v: formData?.businessInfo?.contactName },
    { k: "Contact Email", v: formData?.businessInfo?.contactEmail },
    { k: "Contact Phone", v: formData?.businessInfo?.contactPhone },
    { k: "Business Address", v: `${formData?.businessInfo?.streetAddress || ''} ${formData?.businessInfo?.city || ''} ${formData?.businessInfo?.state || ''} ${formData?.businessInfo?.zipCode || ''}`.trim() },
    { k: "Annual Revenue", v: formData?.businessInfo?.annualRevenue },
  ];

  const vehicleList = [
    { k: "Number of Vehicles", v: formData?.vehicleInfo?.numberOfVehicles },
    { k: "Vehicle Use Type", v: formData?.vehicleInfo?.vehicleUseType },
    { k: "Radius of Operation", v: formData?.vehicleInfo?.radiusOfOperation },
    { k: "Cross State Lines", v: yesNo(formData?.vehicleInfo?.crossStateLines) },
    { k: "Garaging ZIP Codes", v: formData?.vehicleInfo?.garagingZipCodes?.join(', ') },
  ];

  const driverList = [
    { k: "Total Drivers", v: formData?.driverInfo?.totalDrivers },
    { k: "Primary Driver", v: formData?.driverInfo?.primaryDriver },
    { k: "Driver Experience", v: formData?.driverInfo?.driverExperience },
    { k: "License State", v: formData?.driverInfo?.licenseState },
    { k: "Drivers Under 25", v: yesNo(formData?.driverInfo?.driversUnder25) },
  ];

  const coverageList = [
    { k: "Liability Coverage", v: formData?.coverageInfo?.liabilityCoverage },
    { k: "Comprehensive Deductible", v: formData?.coverageInfo?.comprehensiveDeductible },
    { k: "Collision Deductible", v: formData?.coverageInfo?.collisionDeductible },
    { k: "Coverage Start Date", v: formData?.coverageInfo?.coverageStartDate },
    { k: "Previous Claims (5 years)", v: yesNo(formData?.coverageInfo?.previousClaims) },
    { k: "Current Insurance Provider", v: formData?.coverageInfo?.currentProvider },
  ];

  // Step-based edit handlers
  const handleEditBusiness = () => onEditBusiness ? onEditBusiness() : onSetStep?.(0);
  const handleEditVehicle = () => onEditVehicle ? onEditVehicle() : onSetStep?.(1);
  const handleEditDriver = () => onEditDriver ? onEditDriver() : onSetStep?.(2);
  const handleEditCoverage = () => onEditCoverage ? onEditCoverage() : onSetStep?.(3);

  const handleSubmit = () => {
    navigate('/insurance/commercial-auto-quote-submitted?type=commercial-auto');
  };

  return (
    <main className="min-h-screen w-full bg-[#F6F8FB]">
      <div className="mx-auto w-full max-w-[588px] px-4 py-8">
        <h1 className={titleCls}>Review & Submit</h1>
        <p className="mt-1 text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal text-[#009689]">
          Review your details and Submit
        </p>

        <div className="mt-5 flex flex-col items-start gap-4 rounded-[12.75px] bg-white p-6 shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10)]">

          <SectionShell>
            <SectionHeader
              icon={<Building2 className="h-[16px] w-[16px] text-[#3D5FD1]" />}
              title="Business Information"
              onEdit={handleEditBusiness}
            />
            <SectionGrid cols={2}>
              {businessList.map((item) => (
                <Item key={item.k} label={item.k} value={item.v} />
              ))}
            </SectionGrid>
          </SectionShell>

          <SectionShell>
            <SectionHeader
              icon={<Truck className="h-[16px] w-[16px] text-[#3D5FD1]" />}
              title="Vehicle Information"
              onEdit={handleEditVehicle}
            />
            <SectionGrid cols={2}>
              {vehicleList.map((item) => (
                <Item key={item.k} label={item.k} value={item.v} />
              ))}
            </SectionGrid>
          </SectionShell>

          <SectionShell>
            <SectionHeader
              icon={<User className="h-[16px] w-[16px] text-[#3D5FD1]" />}
              title="Driver Information"
              onEdit={handleEditDriver}
            />
            <SectionGrid cols={2}>
              {driverList.map((item) => (
                <Item key={item.k} label={item.k} value={item.v} />
              ))}
            </SectionGrid>
          </SectionShell>

          <SectionShell>
            <SectionHeader
              icon={<ShieldCheck className="h-[16px] w-[16px] text-[#3D5FD1]" />}
              title="Coverage & Insurance"
              onEdit={handleEditCoverage}
            />
            <SectionGrid cols={2}>
              {coverageList.map((item) => (
                <Item key={item.k} label={item.k} value={item.v} />
              ))}
            </SectionGrid>
          </SectionShell>

          <FinalStepConditions
            defaultOpen={false}
            agreeConsent={consentAccepted}
            agreeHipaa={hipaaAccepted}
            onChangeConsent={setConsentAccepted}
            onChangeHipaa={setHipaaAccepted}
          />

          <div className="mt-4 w-full">
            <button
              type="button"
              onClick={conditionsAccepted ? handleSubmit : undefined}
              disabled={!conditionsAccepted}
              className={cx(
                primaryButtonCls,
                conditionsAccepted
                  ? "bg-[#3D5FD1] hover:bg-[#3553B8] cursor-pointer"
                  : "bg-[#9CA3AF] cursor-not-allowed opacity-60"
              )}
            >
              Consent & Submit <ArrowRight className="ml-1 w-4 h-4" />
            </button>

            <button type="button" onClick={onBack} className={backButtonCls}>
              <svg viewBox="0 0 20 18" className="h-[18px] w-[20px] mr-1" aria-hidden>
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
    </main>
  );
}