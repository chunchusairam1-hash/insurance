import React, { memo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../components/Header";

import BusinessInfo, { type BusinessInfoProps } from "./BusinessInfo";
import InsuranceHistory from "./InsuranceHistory";
import SelectCoverages from "./SelectCoverages";
import RiskFactors from "./RiskFactors";
import CoveragePreferences from "./CoveragePreferences";
import AdditionalInfo from "./AdditionalInfo";
import ReviewSubmit, { type CoveragePreferences as CoveragePreferencesType, type CoverageData, type RiskFactors as RiskFactorsType, type AdditionalInfo as AdditionalInfoType } from "./ReviewSubmit";


// Validation types
type ValidationErrors = {
  [key: string]: string[];
};


// Coverage forms
import BopPropertyInfo from "./coverageforms/BopPropertyInfo";
import BopCoverageRequirements from "./coverageforms/CoverageRequirements";
import AutoInsuranceForm from "../BusinessQuotes/BusinessCoverageForms/commercialautoinsurance/VehicleInformation";
import DriverInformation from "../BusinessQuotes/BusinessCoverageForms/commercialautoinsurance/DriverInformation";




import ClaimsInsuranceHistory from "./BusinessCoverageForms/commercialautoinsurance/ClaimsInsuranceHistory";
import PropertyInformationForm from "./BusinessCoverageForms/CommercialPropertyInsurance/PropertyInformationForm";
import DataTechnologyAssessment from "./BusinessCoverageForms/CyberLiabilityInsurance/DataTechnologyAssessment";
import CybersecurityMeasures from "./BusinessCoverageForms/CyberLiabilityInsurance/CybersecurityMeasures";
import CargoShipping from "./BusinessCoverageForms/OceanMarineInsurance/CargoShipping";
import GroupHealthIntake from "./BusinessCoverageForms/GroupHealthInsurance/GroupHealthIntake";

import GroupLifeIntake from "./BusinessCoverageForms/GroupLifeInsurance/GroupLifeIntake";


import UmbrellaClaimsHistory from "./BusinessCoverageForms/Umbrellaforbusiness/UmbrellaClaimsHistory";
import PolicyDetails from "./BusinessCoverageForms/Umbrellaforbusiness/PolicyDetails";
import EmployeeClassifications from "./BusinessCoverageForms/WorkersCompensation/EmployeeClassifications";
import GeneralLiabilityIntake from "./BusinessCoverageForms/GeneralLiabilityInsurance/GeneralLiabilityIntake";
import RiskAssessmentHistory from "./BusinessCoverageForms/GeneralLiabilityInsurance/RiskAssessmentHistory";
import CoverageRequirements from "./BusinessCoverageForms/GeneralLiabilityInsurance/CoverageRequirements";
import ProfessionalLiabilityStart from "./BusinessCoverageForms/ProfessionalLiability/ProfessionalLiabilityStart";

// Wrapper components to match the expected interface
const GeneralLiabilityIntakeWrapper: React.FC<Record<string, unknown>> = (props) => (
  <GeneralLiabilityIntake {...(props as Record<string, unknown>)} />
);

const RiskAssessmentHistoryWrapper: React.FC<Record<string, unknown>> = (props) => {
  const handleDataChange = (data: Record<string, unknown>) => {
    // Pass the data to the parent's onNext function
    (props.onNext as (data: Record<string, unknown>) => void)(data);
  };

  return (
    <RiskAssessmentHistory
      onBack={props.onBack as () => void}
      onContinue={() => {
        // This will be called after onDataChange, so data is already passed
      }}
      initialData={props.data as never}
      onDataChange={handleDataChange}
      {...(props as Record<string, unknown>)}
    />
  );
};

const CoverageRequirementsWrapper: React.FC<Record<string, unknown>> = (props) => {
  const handleDataChange = (data: Record<string, unknown>) => {
    (props.onNext as (data: Record<string, unknown>) => void)(data);
  };

  return (
    <CoverageRequirements
      onBack={props.onBack as () => void}
      onContinue={() => { /* Empty block */ }}
      initialData={props.data as never}
      onDataChange={handleDataChange}
      {...(props as Record<string, unknown>)}
    />
  );
};

// Map coverage IDs to their forms
const coverageFormsMap: Record<string, React.FC<Record<string, unknown>>[]> = {
  bop: [BopPropertyInfo, BopCoverageRequirements],
  auto: [AutoInsuranceForm, ClaimsInsuranceHistory, DriverInformation],
  property: [PropertyInformationForm],
  cyber: [DataTechnologyAssessment, CybersecurityMeasures],
  gl: [GeneralLiabilityIntakeWrapper, RiskAssessmentHistoryWrapper, CoverageRequirementsWrapper],
  groupHealth: [GroupHealthIntake],
  groupLife: [GroupLifeIntake],
  ocean: [CargoShipping],
  eando: [ProfessionalLiabilityStart],
  umbrella: [UmbrellaClaimsHistory, PolicyDetails],
  workers: [EmployeeClassifications],
};

type BusinessData = Parameters<NonNullable<BusinessInfoProps["onNext"]>>[0];

export type BusinessInsuranceStartProps = {
  className?: string;
};

// Validation functions
const validateBusinessInfo = (data: BusinessData): ValidationErrors => {
  const errors: ValidationErrors = { /* Empty block */ };

  if (!data.businessName?.trim()) errors.businessName = ['Business name is required'];
  if (!data.businessType) errors.businessType = ['Business type is required'];
  if (!data.industry) errors.industry = ['Industry is required'];
  if (!data.ein?.trim()) errors.ein = ['Federal Tax ID (EIN) is required'];
  else if (!/^\d{2}-?\d{7}$/.test(data.ein.replace(/\D/g, ''))) {
    errors.ein = ['Invalid EIN format (should be XX-XXXXXXX)'];
  }
  if (!data.yearEstablished) errors.yearEstablished = ['Year established is required'];
  else if (!/^\d{4}$/.test(data.yearEstablished) || parseInt(data.yearEstablished) > new Date().getFullYear()) {
    errors.yearEstablished = ['Invalid year'];
  }
  if (!data.employees) errors.employees = ['Number of employees is required'];
  if (!data.annualRevenue?.trim()) errors.annualRevenue = ['Annual revenue is required'];
  if (!data.street?.trim()) errors.street = ['Street address is required'];
  if (!data.city?.trim()) errors.city = ['City is required'];
  if (!data.state) errors.state = ['State is required'];
  if (!data.zip?.trim()) errors.zip = ['Zip code is required'];
  else if (!/^\d{5}(-\d{4})?$/.test(data.zip)) {
    errors.zip = ['Invalid zip code format'];
  }
  if (!data.fullName?.trim()) errors.fullName = ['Full name is required'];
  if (!data.phone?.trim()) errors.phone = ['Phone number is required'];
  else if (!/^[\d\s()\-+]{10,}$/.test(data.phone.replace(/\D/g, ''))) {
    errors.phone = ['Invalid phone number'];
  }
  if (!data.email?.trim()) errors.email = ['Email is required'];
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = ['Invalid email format'];
  }

  return errors;
};

const validateCoverageSelection = (coverages: string[]): ValidationErrors => {
  const errors: ValidationErrors = { /* Empty block */ };
  if (coverages.length === 0) {
    errors.coverages = ['At least one coverage type must be selected'];
  }
  return errors;
};

const BusinessInsuranceStart: React.FC<BusinessInsuranceStartProps> = ({ className }) => {
  // ──────────── HOOKS ────────────
  const navigate = useNavigate();

  // ──────────── STATE ────────────
  const [step, setStep] = useState(0);
  const [selectedCoverages, setSelectedCoverages] = useState<string[]>([]);
  const [currentCoverageIndex, setCurrentCoverageIndex] = useState(0);
  const [coverageSubStep, setCoverageSubStep] = useState(0);
  const [, setValidationErrors] = useState<ValidationErrors>({ /* Empty block */ });

  const [businessData, setBusinessData] = useState<BusinessData | null>(null);
  const [insuranceHistoryData, setInsuranceHistoryData] = useState<Record<string, unknown> | null>(null);
  const [coverageFormData, setCoverageFormData] = useState<Record<string, unknown>>({ /* Empty block */ });
  const [riskFactorsData, setRiskFactorsData] = useState<Record<string, unknown> | null>(null);
  const [coveragePreferencesData, setCoveragePreferencesData] = useState<Record<string, unknown> | null>(null);
  const [additionalInfoData, setAdditionalInfoData] = useState<Record<string, unknown> | null>(null);

  // ──────────── COVERAGE NAVIGATION ────────────
  const handleNextCoverage = (data: Record<string, unknown>) => {
    const currentId = selectedCoverages[currentCoverageIndex];
    const forms = coverageFormsMap[currentId];
    const nextSubStep = coverageSubStep + 1;

    setCoverageFormData((prev) => {
      const existingData = (prev[currentId] as Record<string, unknown>) || { /* Empty block */ };
      const mergedData = { ...existingData } as Record<string, unknown>;

      // Preserve array structures for vehicles and drivers
      Object.entries(data).forEach(([key, value]) => {
        if ((key === 'vehicles' || key === 'drivers') && Array.isArray(value)) {
          mergedData[key] = value; // Replace with new array, don't merge
        } else {
          mergedData[key] = value; // Normal merge for other fields
        }
      });

      return {
        ...prev,
        [currentId]: mergedData,
      };
    });

    if (forms && nextSubStep < forms.length) {
      setCoverageSubStep(nextSubStep);
      return;
    }

    if (currentCoverageIndex < selectedCoverages.length - 1) {
      setCurrentCoverageIndex(currentCoverageIndex + 1);
      setCoverageSubStep(0);
      return;
    }

    setStep(4);
  };

  const handleBackCoverage = () => {
    if (coverageSubStep > 0) {
      setCoverageSubStep(coverageSubStep - 1);
      return;
    }

    if (currentCoverageIndex > 0) {
      const prevId = selectedCoverages[currentCoverageIndex - 1];
      const prevForms = coverageFormsMap[prevId];
      setCurrentCoverageIndex(currentCoverageIndex - 1);
      setCoverageSubStep(prevForms?.length - 1 || 0);
      return;
    }

    setStep(2);
  };

  // ──────────── RENDER ────────────
  return (
    <div className={`flex flex-col md:flex-row ${className}`}>
      {/* Right Form Content */}
      <div className="flex-1 overflow-y-auto">
        {step === 0 && (
          <BusinessInfo
            onNext={(data) => {
              const errors = validateBusinessInfo(data);
              if (Object.keys(errors).length > 0) {
                setValidationErrors(errors);
                // Show validation errors to user
                const errorMessages = Object.values(errors).flat();
                alert('Please fix the following errors:\n' + errorMessages.join('\n'));
                return;
              }
              setValidationErrors({ /* Empty block */ });
              setBusinessData(data);
              setStep(1);
            }}
          />
        )}

        {step === 1 && (
          <InsuranceHistory

            onBack={() => setStep(0)}
            onNext={(data) => {
              setInsuranceHistoryData(data);
              setStep(2);
            }}
          />
        )}

        {step === 2 && (
          <SelectCoverages
            defaultSelectedIds={selectedCoverages}
            onBack={() => setStep(1)}
            onNext={(data) => {
              const errors = validateCoverageSelection(data);
              if (Object.keys(errors).length > 0) {
                setValidationErrors(errors);
                alert('Please select at least one coverage type.');
                return;
              }
              setValidationErrors({ /* Empty block */ });
              setSelectedCoverages(data);
              setCurrentCoverageIndex(0);
              setCoverageSubStep(0);
              setStep(3);
            }}
          />
        )}

        {step === 3 &&
          (() => {
            const currentId = selectedCoverages[currentCoverageIndex];
            const currentForms = coverageFormsMap[currentId];
            if (!currentForms || currentForms.length === 0) {
              return (
                <div className="p-8 text-center">
                  <h1>Coverage form for {currentId} coming soon...</h1>
                  <button
                    onClick={() => handleNextCoverage({ /* Empty block */ })}
                    className="mt-4 px-4 py-2 bg-blue-500 text-white rounded"
                  >
                    Continue
                  </button>
                </div>
              );
            }
            const CurrentForm = currentForms[coverageSubStep];
            return (
              <CurrentForm
                defaultSelectedIds={selectedCoverages}
                data={(coverageFormData[currentId] as Record<string, unknown>) || { /* Empty block */ }}
                onNext={handleNextCoverage}
                onBack={handleBackCoverage}
              />
            );
          })()}

        {step === 4 && (
          <RiskFactors

            onNext={(data) => {
              setRiskFactorsData(data);

              setStep(5);
            }}
            onBack={() => {
              setCurrentCoverageIndex(selectedCoverages.length - 1);
              setStep(3);
            }}
          />
        )}

        {step === 5 && (
          <CoveragePreferences
            onNext={(data) => {
              setCoveragePreferencesData(data);
              setStep(6);
            }}
            onBack={() => setStep(4)}
          />
        )}

        {step === 6 && (
          <AdditionalInfo
            onNext={(data) => {
              setAdditionalInfoData(data);
              setStep(7);
            }}
            onBack={() => setStep(5)}
          />
        )}

        {step === 7 && (
          <ReviewSubmit
            Header={Header}
            currentStep={6}
            biz={{
              businessName: businessData?.businessName || "",
              estYear: businessData?.yearEstablished || "",
              taxId: businessData?.ein || "",
              businessType: businessData?.businessType || "",
              industry: businessData?.industry || "",
              employees: businessData?.employees || "",
              annualRevenue: businessData?.annualRevenue || "",
              street: businessData?.street || "",
              city: businessData?.city || "",
              state: businessData?.state || "",
              zip: businessData?.zip || "",
              ownerName: businessData?.fullName || "",
              title: businessData?.title || "",
              ownerMobile: businessData?.phone || "",
              ownerEmail: businessData?.email || "",
            }}
            insuranceHistory={{
              reason: insuranceHistoryData?.reason as string || "New business",
              hasInsurance: insuranceHistoryData?.hasInsurance as string || "No",
              hasClaims5y: insuranceHistoryData?.hasClaims5y as string || "No",
              currentProvider: insuranceHistoryData?.currentProvider as string || "",
              policyExpiry: insuranceHistoryData?.policyExpiry as string || ""
            }}
            selectedCoverages={{
              coverages: selectedCoverages,
              coverageTypes: selectedCoverages.join(", "),
            }}
            coverageData={coverageFormData as Record<string, CoverageData>}
            riskFactors={riskFactorsData as RiskFactorsType || { /* Empty block */ }}
            coveragePreferences={coveragePreferencesData as CoveragePreferencesType || { /* Empty block */ }}
            additionalInfo={additionalInfoData as AdditionalInfoType || { /* Empty block */ }}
            onEditBusiness={() => setStep(0)}
            onEditInsuranceHistory={() => setStep(1)}
            onEditCoverages={() => setStep(2)}
            onEditCoverage={(coverageType) => {
              const coverageIndex = selectedCoverages.findIndex(c => c === coverageType);
              if (coverageIndex !== -1) {
                setCurrentCoverageIndex(coverageIndex);
                setCoverageSubStep(0);
                setStep(3);
              }
            }}
            onEditRiskFactors={() => setStep(4)}
            onEditCoveragePreferences={() => setStep(5)}
            onEditAdditionalInfo={() => setStep(6)}
            onSubmit={(transactionNo, recordId) => {
              // Navigate to the submitted page with transaction number and ID
              const idParam = recordId ? `&id=${recordId}` : '';
              const url = `/insurance/commercial-quote-submitted?ref=${transactionNo}&type=business${idParam}`;
              navigate(url, {
                state: { id: recordId, transactionNo }
              });
            }}
          />
        )}


      </div>
    </div>
  );
};

export default memo(BusinessInsuranceStart);
