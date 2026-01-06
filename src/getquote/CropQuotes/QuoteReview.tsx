import React, { memo, useMemo, useState } from "react";
import { Info, CheckCircle2, ArrowRight, PartyPopper } from "lucide-react";
import FinalStepConditions from "../../components/FinalStepConditions";
import {
  SectionShell,
  SectionHeader,
  Item,
  SectionGrid,
} from "../../components/shared/ReviewSection";
import { yesNo } from "../../components/shared/ReviewUtils";

// Import CoverageData type from FarmApplicantForm
type CoverageData = {
  selectedCrops?: string[];
  selectedLivestock?: string[];
  coverageLevel?: string;
  expectedYield?: string;
  insurancePlan?: string;
  [key: string]: string | boolean | File | null | string[] | undefined;
};

/* =========================
   Types
   ========================= */
export type QuoteFarmInfo = {
  farmName: string;
  totalAcres: string | number;
  location: string;
  farmType: string;
  annualRevenue: string; // already formatted with $ and commas
  ownerName: string;
  emailMasked: string;
  phone: string;
  entityType?: string;
  state?: string;
  county?: string;
  zipCode?: string;
};

export type QuoteCoverage = {
  crops: string;
  livestock: string;
  coverageLevel: string;  // e.g. "75%"
  equipmentValue: string; // e.g. "$257844"
  expectedYieldPerAcre: string | number;
  insurancePlan: string;  // e.g. "Revenue Protection (RP)"
  // Form data properties
  planted_acres?: string;
  irrigation?: string;
  gps_map?: File | null;
  heads?: string;
  avg_weight?: string;
  value_per_head?: string;
};

export type QuoteReviewProps = {
  farmInfo: QuoteFarmInfo;
  coverage: QuoteCoverage;
  formData?: CoverageData | null; // Add formData prop to receive actual form data
  assetsData?: AssetsData | null; // Add assetsData prop
  onEditFarmInfo?: () => void;
  onEditCoverage?: () => void;
  onEditAssets?: () => void;
  onSubmit?: () => void;
  onBack?: () => void;
  className?: string;
};

type AssetsData = {
  equipmentValue?: string;
  barnsSheds?: string;
  storageUnits?: string;
  liability?: boolean;
  businessInterruption?: boolean;
  perils?: string[];
  claimHistory?: string;
};

/* =========================
   Utilities
   ========================= */
const cx = (...cls: Array<string | undefined | null | false>) =>
  cls.filter(Boolean).join(" ");

// Helper function to safely convert form data values to React nodes
const safeValue = (value: string | boolean | File | null | string[] | undefined): React.ReactNode => {
  if (value === null || value === undefined) return "Not specified";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (value instanceof File) return "Uploaded";
  if (Array.isArray(value)) return value.join(", ") || "Not specified";
  return String(value);
};

/* =========================
   Main
   ========================= */
export const QuoteReview: React.FC<QuoteReviewProps> = memo(
  ({ farmInfo, coverage, formData, assetsData, onEditFarmInfo, onEditCoverage, onEditAssets, onSubmit, onBack, className }) => {
    const [consentAccepted, setConsentAccepted] = useState(false);
    const [hipaaAccepted, setHipaaAccepted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [, setReferenceNumber] = useState("");

    const conditionsAccepted = consentAccepted && hipaaAccepted;

    const handleSubmit = async () => {
      if (!conditionsAccepted) return;

      // Generate fallback transaction number
      const fallbackTransactionNo = `AGRI-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Date.now().toString().slice(-6)}`;

      setIsSubmitting(true);
      try {
        const payload = {
          transaction_no: fallbackTransactionNo,
          full_name: farmInfo.ownerName,
          entity_type: farmInfo.entityType || "",
          email_address: farmInfo.emailMasked.replace(/\*+/, farmInfo.emailMasked.split('@')[0]),
          phone_number: farmInfo.phone,
          state: farmInfo.state || "",
          county: farmInfo.county || "",
          zip_code: farmInfo.zipCode || "",
          farm_name: farmInfo.farmName,
          total_acres_owned: parseInt(String(farmInfo.totalAcres)) || 0,
          total_acres_leased: 0,
          farm_type: farmInfo.farmType.split(", "),
          annual_revenue: parseFloat(farmInfo.annualRevenue.replace(/[^0-9.-]+/g, "")) || 0,
          crop_type: formData?.selectedCrops || [],
          planted_acres: parseInt(String(formData?.planted_acres)) || 0,
          expected_yield_per_acre: parseFloat(String(formData?.expected_yield)) || 0,
          coverage_level: formData?.coverageLevel || "",
          insurance_plan: formData?.insurancePlan || "",
          irrigation_used: formData?.irrigation === "yes",
          gps_field_map_uploaded: formData?.gps_map instanceof File,
          animal_type: formData?.selectedLivestock || [],
          number_of_head: { /* Empty block */ },
          average_weight_per_head: { /* Empty block */ },
          livestock_value_per_head: { /* Empty block */ },
          coverage_type: "",
          animal_housing: "",
          vet_records_uploaded: false,
          barns_sheds_count: parseInt(String(assetsData?.barnsSheds)) || 0,
          equipment_value: parseFloat(String(assetsData?.equipmentValue)) || 0,
          storage_units: parseInt(String(assetsData?.storageUnits)) || 0,
          liability_coverage_needed: assetsData?.liability || false,
          business_interruption_insurance: assetsData?.businessInterruption || false,
          perils_to_cover: assetsData?.perils || [],
          previous_insurance_carrier: "",
          total_number_of_claims: 0,
          type_of_loss: [],
          year_of_most_recent_claim: 1900,
          preferred_contact_method: "email",
          best_time_to_reach: "morning",
          agent_assistance_needed: true
        };

        const response = await fetch('/api/v1/agriculture-insurance/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'accept': 'application/json'
          },
          body: JSON.stringify(payload)
        });

        if (response.ok) {
          const result = await response.json();
          const apiTransactionNo = result?.transaction_no || result?.transactionNo || result?.quote_reference_id || result?.id || fallbackTransactionNo;

          setReferenceNumber(apiTransactionNo);
          setIsSubmitted(true);
          setTimeout(() => {
            window.location.href = `/insurance/agri-quote-submitted?type=agri&ref=${apiTransactionNo}${result?.id ? `&id=${result.id}` : ""}`;
            onSubmit?.();
          }, 2000);
        } else {
          alert('❌ Failed to submit quote. Please try again.');
        }
      } catch (error) {
        if (error instanceof Error && error.message.includes('fetch')) {
          setReferenceNumber(fallbackTransactionNo);
          setIsSubmitted(true);
          setTimeout(() => {
            // In case of a fetch error, we don't have a backend ID, so we only use the fallback transaction number.
            window.location.href = `/insurance/agri-quote-submitted?type=agri&ref=${fallbackTransactionNo}`;
            onSubmit?.();
          }, 2000);
        } else {
          alert('⚠️ An error occurred while submitting your quote. Please try again.');
        }
      } finally {
        setIsSubmitting(false);
      }
    };

    const farmApplicantRows = useMemo(
      () => [
        { label: "Farm Name", value: farmInfo.farmName },
        { label: "Total Acres", value: farmInfo.totalAcres },
        { label: "Location", value: farmInfo.location },
        { label: "Farm Type", value: farmInfo.farmType },
        { label: "Annual Revenue", value: farmInfo.annualRevenue },
        { label: "Owner’s Name", value: farmInfo.ownerName },
        { label: "Email", value: farmInfo.emailMasked },
        { label: "Phone", value: farmInfo.phone },
        { label: "Entity Type", value: farmInfo.entityType || "Not specified" },
        { label: "State", value: farmInfo.state || "Not specified" },
        { label: "County", value: farmInfo.county || "Not specified" },
        { label: "ZIP Code", value: farmInfo.zipCode || "Not specified" },
      ],
      [farmInfo]
    );

    const cropsLivestockRows = useMemo(
      () => [
        { label: "Crops", value: coverage.crops },
        { label: "Livestock", value: coverage.livestock },
        { label: "Coverage Level", value: safeValue(formData?.coverage_level) || coverage.coverageLevel },
        { label: "Planted Acres", value: safeValue(formData?.planted_acres) },
        { label: "Expected Yield per Acre", value: safeValue(formData?.expected_yield) || coverage.expectedYieldPerAcre },
        { label: "Insurance Plan", value: safeValue(formData?.insurance_plan) || coverage.insurancePlan },
        { label: "Irrigation Used?", value: safeValue(formData?.irrigation) },
        { label: "GPS Field Map", value: safeValue(formData?.gps_map) },
        { label: "Number of Heads", value: safeValue(formData?.heads) },
        { label: "Average Weight per Head", value: formData?.avg_weight ? `${safeValue(formData.avg_weight)} lbs` : "Not specified" },
        { label: "Value per Head", value: formData?.value_per_head ? `$${safeValue(formData.value_per_head)}` : "Not specified" },
      ],
      [coverage, formData]
    );

    const assetsHistoryRows = useMemo(
      () => [
        { label: "Total Acres", value: farmInfo.totalAcres },
        { label: "Equipment Value", value: coverage.equipmentValue },
        { label: "Annual Revenue", value: farmInfo.annualRevenue },
        { label: "Barns & Sheds Value", value: assetsData?.barnsSheds ? `$${assetsData.barnsSheds}` : "Not specified" },
        { label: "Storage Units Value", value: assetsData?.storageUnits ? `$${assetsData.storageUnits}` : "Not specified" },
        { label: "Liability Coverage", value: yesNo(assetsData?.liability) },
        { label: "Business Interruption", value: yesNo(assetsData?.businessInterruption) },
        { label: "Perils to Cover", value: safeValue(assetsData?.perils) },
        { label: "Claim History (Last 5 years)", value: safeValue(assetsData?.claimHistory) },
      ],
      [farmInfo, coverage, assetsData]
    );

    return (
      <div className={cx("min-h-screen bg-[#F6F8FB]", className)}>
        <div className="mx-auto max-w-[1100px] px-4 sm:px-6">
          <div className="h-8 sm:h-10" />
          <h1 className="text-center font-['Segoe_UI_Symbol'] text-[24px] sm:text-[28px] lg:text-[31.5px] font-normal leading-[28px] sm:leading-[32px] lg:leading-[35px] text-[#101828]">
            Your Agriculture Insurance Quote
          </h1>

          <div className="mt-4 sm:mt-6 flex justify-center">
            <div className="w-full max-w-[588px] space-y-4 sm:space-y-5 rounded-[12.75px] border border-[#E5E7EB] bg-white p-4 sm:p-[20px] lg:p-[24px] shadow-[0_8px_10px_-6px_rgba(0,0,0,0.10)]">
              {/* Farm & Applicant Info */}
              <SectionShell>
                <SectionHeader
                  icon={<Info className="h-[14px] w-[14px] text-[#3D5FD1]" />}
                  title="Farm & Applicant Info"
                  onEdit={onEditFarmInfo}
                />
                <SectionGrid cols={2}>
                  {farmApplicantRows.map((item, idx) => (
                    <Item key={idx} label={item.label} value={item.value} />
                  ))}
                </SectionGrid>
              </SectionShell>

              {/* Crops & Livestock */}
              <SectionShell>
                <SectionHeader
                  icon={<Info className="h-[14px] w-[14px] text-[#3D5FD1]" />}
                  title="Crops & Livestock"
                  onEdit={onEditCoverage}
                />
                <SectionGrid cols={2}>
                  {cropsLivestockRows.map((item, idx) => (
                    <Item key={idx} label={item.label} value={item.value} />
                  ))}
                </SectionGrid>
              </SectionShell>

              {/* Assets & History */}
              <SectionShell>
                <SectionHeader
                  icon={<Info className="h-[14px] w-[14px] text-[#3D5FD1]" />}
                  title="Assets & History"
                  onEdit={onEditAssets}
                />
                <SectionGrid cols={2}>
                  {assetsHistoryRows.map((item, idx) => (
                    <Item key={idx} label={item.label} value={item.value} />
                  ))}
                </SectionGrid>
              </SectionShell>

              {/* Final Step Conditions */}
              <FinalStepConditions
                defaultOpen={false}
                agreeConsent={consentAccepted}
                agreeHipaa={hipaaAccepted}
                onChangeConsent={setConsentAccepted}
                onChangeHipaa={setHipaaAccepted}
              />

              {/* Success Message */}
              {isSubmitted && (
                <div className="flex items-center justify-center gap-2 p-3 rounded-lg bg-[#D0FAE5] border border-[#00A63E]">
                  <CheckCircle2 className="w-5 h-5 text-[#00A63E]" />
                  <span className="text-[#00A63E] font-['Segoe_UI_Symbol'] text-[14px] font-medium">
                    Thank You! Your Agriculture Insurance Quote Has Been Submitted
                  </span>
                </div>
              )}

              {/* Actions */}
              <div className="pt-1 w-full space-y-3">
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={!conditionsAccepted || isSubmitting || isSubmitted}
                  className={cx(
                    "flex h-[41px] w-full items-center justify-center gap-2 rounded-[6.75px] px-4 py-[10px] font-['Segoe_UI_Symbol'] text-[14px] text-white transition-all",
                    (!conditionsAccepted || isSubmitting || isSubmitted)
                      ? "bg-[#9CA3AF] cursor-not-allowed opacity-60"
                      : "bg-[#3D5FD1] hover:bg-[#3453bf] active:scale-[0.995]"
                  )}
                >
                  {isSubmitted ? (
                    <>
                      <PartyPopper className="w-4 h-4" />
                      Successfully Submitted!
                    </>
                  ) : isSubmitting ? (
                    'Submitting...'
                  ) : (
                    <>
                      Review & Submit <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onBack}
                  className="flex w-full items-center justify-center gap-2 text-[#3D5FD1] font-['Segoe_UI_Symbol'] text-[12.3px] hover:underline"
                >
                  <ArrowRight className="w-4 h-4 rotate-180" />
                  Back
                </button>
              </div>
            </div>
          </div>
          <div className="pb-16 sm:pb-20 lg:pb-[106px]" />
        </div>
      </div>
    );
  }
);

export default QuoteReview;
