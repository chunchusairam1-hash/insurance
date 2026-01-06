import React, { useState } from "react";
import FinalStepConditions from "../../components/FinalStepConditions";
import StepBar from "../../components/StepBar";
import { ArrowRight, Briefcase, History, Layers, Shield, AlertTriangle, Settings, Info } from "lucide-react";
import {
  SectionShell,
  SectionHeader,
  Item,
  SectionGrid,
} from "../../components/shared/ReviewSection";

/* ===================== Types ===================== */
export type BizInfo = {
  businessName: string;
  estYear?: string;
  taxId?: string;
  businessType?: string;
  industry?: string;
  employees?: string;
  annualRevenue?: string;
  street?: string;
  city?: string;
  state?: string;
  zip?: string;
  ownerName?: string;
  title?: string;
  ownerMobile?: string;
  ownerEmail?: string;
  ownershipPct?: string;
};

export type InsuranceHistory = {
  reason?: string;
  hasInsurance?: string;
  hasClaims5y?: string;
  currentProvider?: string;
  policyExpiry?: string;
};

export type SelectedCoverages = {
  coverages?: string[];
  coverageTypes?: string;
};

// Generic coverage data type for all insurance forms
export type CoverageData = {
  [key: string]: string | number | boolean | string[] | Record<string, unknown>;
};

export type RiskFactors = {
  [key: string]: string | number | boolean | string[];
};

export type CoveragePreferences = {
  [key: string]: string | number | boolean | string[];
};

export type AdditionalInfo = {
  [key: string]: string | number | boolean | string[];
};

export type OwnerPolicy = {
  sqft?: string;
  buildingOwnership?: string;
  constructionType?: string;
  fireSafety?: string;
  coverageStartDate?: string;
  currentProvider?: string;
  annualPremium?: string;
  previousClaims?: string;
};

export type ReviewSubmitProps = {
  className?: string;
  Header?: React.ComponentType;
  currentStep?: number;
  biz: BizInfo;
  insuranceHistory: InsuranceHistory;
  selectedCoverages: SelectedCoverages;
  policy?: OwnerPolicy;
  coverageData?: Record<string, CoverageData>; // Dynamic coverage data by type
  riskFactors?: RiskFactors;
  coveragePreferences?: CoveragePreferences;
  additionalInfo?: AdditionalInfo;
  onEditBusiness?: () => void;
  onEditInsuranceHistory?: () => void;
  onEditCoverages?: () => void;
  onEditPolicy?: () => void;
  onEditCoverage?: (coverageType: string) => void;
  onEditRiskFactors?: () => void;
  onEditCoveragePreferences?: () => void;
  onEditAdditionalInfo?: () => void;
  onBack?: () => void;
  onSubmit?: (transactionNo?: string, recordId?: string | number) => void;
};

/* ===================== Helpers ===================== */
const cx = (...c: Array<string | false | undefined | null>) =>
  c.filter(Boolean).join(" ");

/* ===================== Interfaces ===================== */
interface VehicleData {
  year?: string;
  make?: string;
  model?: string;
  vin?: string;
}

interface DriverData {
  fullName?: string;
  dob?: string;
  experience?: string;
  licenseNumber?: string;
  licenseState?: string;
}

interface JobData {
  role?: string;
  count?: number;
  payroll?: string | number;
}



/* ===================== Constants & Helpers for Formatting ===================== */

const SECURITY_FEATURES_MAP: Record<string, string> = {
  'alarm': 'Burglar/Fire Alarm',
  'sprinkler': 'Sprinkler System',
  'cameras': 'Security Cameras',
  'guards': 'Security Guards',
  'extinguishers': 'Fire Extinguishers',
  'smoke': 'Smoke Detectors'
};

const FIELD_NAME_MAP: Record<string, string> = {
  // BOP fields
  'tenure': 'Property Ownership',
  'address': 'Property Address',
  'sqft': 'Square Footage',
  'construction': 'Building Construction Type',
  'yearBuilt': 'Year Built',
  'bppValue': 'Business Personal Property Value',
  'options': 'Additional Coverage Options',
  'features': 'Security and Safety Features',
  // Auto insurance fields
  'vehicles': 'Vehicle Information',
  'numberOfVehicles': 'Number of Vehicles',
  'vehicleUseType': 'Vehicle Use Type',
  'radius': 'Radius of Operation',
  'crossState': 'Cross State Lines',
  'garagingZips': 'Garaging ZIP Codes',
  'mvrViolations': 'MVR Violations (3 years)',
  'violationDescription': 'Violation Description',
  'accidentsClaims': 'Accidents/Claims (5 years)',
  'accidentsDescription': 'Accidents Description',
  'hasCurrentAutoInsurance': 'Current Auto Insurance',
  'currentCarrier': 'Current Carrier',
  'policyExpiry': 'Policy Expiry Date',
  'drivers': 'Driver Information',
  'totalDrivers': 'Total Drivers',
  'under25': 'Drivers Under 25',
  // Vehicle specific fields
  'make': 'Make',
  'model': 'Model',
  'year': 'Year',
  'vin': 'VIN',
  // Driver specific fields
  'firstName': 'First Name',
  'lastName': 'Last Name',
  'fullName': 'Name',
  'dob': 'Date of Birth',
  'age': 'Age',
  'experience': 'Driving Experience',
  'licenseNumber': 'License Number',
  'licenseState': 'License State',
  // Coverage preferences
  'selectedCoverageTypes': 'Selected Coverage Types',
  'desiredCoverageLimits': 'Desired Coverage Limits',
  'comprehensiveDeductible': 'Comprehensive Deductible',
  'collisionDeductible': 'Collision Deductible',
  'hiredNonOwnedAuto': 'Hired/Non-Owned Auto Coverage',
  'specialEquipment': 'Special Equipment on Vehicles',
  'equipmentDescription': 'Equipment Description',
  'policyStartDate': 'Policy Start Date',
  'brokerAgent': 'Broker/Agent Name',
  'brokerName': 'Broker/Agent Name (Optional)',
  'startDate': 'Desired Policy Start Date',
  'specialNotes': 'Special Coverage Needs or Notes',
  'specialRequests': 'Notes/Special Requests',
  // Workers Compensation fields
  'jobs': 'Job Classifications',
  'has1099': 'Has 1099 Contractors',
  'indepCount': 'Independent Contractor Count',
  'seasonal': 'Seasonal Workers',
  'jobTitle': 'Job Title',
  'jobDescription': 'Job Description',
  'employeeCount': 'Employee Count',
  'payroll': 'Annual Payroll',
  'classCode': 'Class Code',
  'ratePerHundred': 'Rate per $100 of Payroll',
  // General Liability fields - GeneralLiabilityIntake
  'businessName': 'Business Name',
  'contactName': 'Contact Name',
  'contactEmail': 'Contact Email',
  'contactPhone': 'Contact Phone',
  'streetAddress': 'Street Address',
  'city': 'City',
  'state': 'State',
  'zipCode': 'Zip Code',
  'businessType': 'Business Type',
  'entityType': 'Entity Type',
  'yearsInOperation': 'Years In Operation',
  'fein': 'Fein',
  'numEmployees': 'Num Employees',
  'annualGrossRevenue': 'Annual Gross Revenue',
  'annualPayroll': 'Annual Payroll',
  'primaryActivities': 'Primary Activities',
  'premisesOwnedOrLeased': 'Premises Owned Or Leased',
  'squareFootage': 'Square Footage',
  // RiskAssessmentHistory fields
  'hasSubcontractors': 'Any Subcontractors or Independent Contractors?',
  'subcontractPct': 'Percentage of Work Subcontracted',
  'requireInsurance': 'Do You Require Them to Carry Insurance?',
  'collectCertificates': 'Do You Collect Certificates from Them?',
  'statesCSV': 'States of Operation',
  'customersVisit': 'Do Customers Visit Your Business Location?',
  'highRiskUsed': 'Any High-Risk Operations or Equipment Used?',
  'highRiskDesc': 'Description of High-Risk Operations',
  // CoverageRequirements fields
  'priorGL': 'Prior General Liability Coverage?',
  'prevCarrier': 'Previous Carrier',
  'policyExp': 'Policy Expiration Date',
  'anyClaims': 'Any Liability Claims in the Last 5 Years?',
  'claimsDesc': 'Claims Description',
  'coverageLimit': 'Coverage Limit',
  'deductible': 'Desired Deductible',
  'additionalInsured': 'Additional Insured Parties',
  'certNeeded': 'Certificate of Insurance Needed?',
  'policyStart': 'Desired Policy Start Date',
  'notes': 'Notes or Special Requests',
  // Group Health Insurance fields
  'companyName': 'Company Name',
  'industry': 'Industry',
  'ein': 'EIN',
  'numInsured': 'Number of Employees to be Insured',
  'coverages': 'Coverage Types',
  'monthlyPremium': 'Current Monthly Premium',
  'averageAge': 'Average Age of Employees',
  'censusFile': 'Employee Census File',
  'currentProvider': 'Current Insurance Provider',
  'renewalDate': 'Current Policy Renewal Date',
  'satisfactionLevel': 'Satisfaction with Current Provider',
  'primaryConcerns': 'Primary Concerns with Current Coverage',
  'specificNeeds': 'Specific Coverage Needs',
  'budgetRange': 'Monthly Budget Range',
  'effectiveDate': 'Desired Effective Date',
  'brokerPreference': 'Broker Preference',
  'additionalComments': 'Additional Comments'
};

const formatVehicles = (vehicles: unknown): string => {
  if (!Array.isArray(vehicles)) return 'No vehicle data';
  return (vehicles as VehicleData[]).map((v) =>
    v && typeof v === 'object'
      ? `${v.year || ''} ${v.make || ''} ${v.model || ''} (VIN: ${v.vin || 'N/A'})`
      : 'Vehicle details incomplete'
  ).join('; ');
};

const formatDrivers = (drivers: unknown): string => {
  if (!Array.isArray(drivers)) return 'No driver data';
  return (drivers as DriverData[]).map((d) =>
    d && typeof d === 'object'
      ? `${d.fullName || ''} (DOB: ${d.dob || 'N/A'}, Experience: ${d.experience || 'N/A'} years, License: ${d.licenseNumber || 'N/A'} -${d.licenseState || 'N/A'})`
      : 'Driver details incomplete'
  ).join('; ');
};

const formatJobs = (jobs: unknown): string => {
  if (!Array.isArray(jobs)) return 'Invalid job data format';
  if (jobs.length === 0) return 'No job classifications added';
  return (jobs as JobData[]).map((job) => {
    if (job && typeof job === 'object') {
      const { role, count, payroll } = job;
      return `${role || 'Job'} - ${count || 0} employees, $${payroll || 0} payroll`;
    }
    return 'Job details incomplete';
  }).join('; ');
};

const formatComplexObject = (obj: Record<string, unknown>): string => {
  if ('jobs' in obj && Array.isArray(obj.jobs)) {
    return formatJobs(obj.jobs);
  }

  try {
    const keys = Object.keys(obj);
    if (keys.length === 0) return 'None';
    return keys.map(k => {
      const label = FIELD_NAME_MAP[k] || k.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
      const val = obj[k];
      return `${label}: ${val instanceof File ? val.name : val}`;
    }).join(', ');
  } catch {
    return JSON.stringify(obj);
  }
};

/* ===================== Main ===================== */
// Helper function to format coverage data for display
const formatCoverageData = (data: CoverageData) => {
  const entries = Object.entries(data).filter(([key, value]) =>
    value !== undefined && value !== null && value !== '' && key !== 'id'
  );

  return entries.map(([key, value]) => {
    const label = FIELD_NAME_MAP[key] || key.replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase())
      .replace(/([a-z])([A-Z])/g, '$1 $2');

    let formattedValue: string;

    if (typeof value === 'boolean') {
      formattedValue = value ? 'Yes' : 'No';
    } else if (Array.isArray(value)) {
      const isSecurity = key === 'features' || label.toLowerCase().includes('security') || label.toLowerCase().includes('safety');
      formattedValue = isSecurity
        ? value.map(id => SECURITY_FEATURES_MAP[id] || id).join(', ')
        : value.join(', ');
    } else if (typeof value === 'object' && value !== null) {
      if (key === 'vehicles') formattedValue = formatVehicles(value);
      else if (key === 'drivers') formattedValue = formatDrivers(value);
      else if (key === 'jobs') formattedValue = formatJobs(value);
      else if (key === 'errors') return null;
      else formattedValue = formatComplexObject(value);
    } else {
      formattedValue = String(value);
    }

    return { label, value: formattedValue };
  }).filter((item): item is { label: string; value: string } => item !== null);
};



export default function ReviewSubmit({
  className,
  Header = () => null,
  biz,
  insuranceHistory,
  selectedCoverages,
  policy,
  coverageData = { /* Empty block */ },
  riskFactors,
  coveragePreferences,
  additionalInfo,
  onEditBusiness,
  onEditInsuranceHistory,
  onEditCoverages,
  onEditPolicy,
  onEditCoverage,
  onEditRiskFactors,
  onEditCoveragePreferences,
  onEditAdditionalInfo,
  onBack,
  onSubmit,
}: ReviewSubmitProps) {
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [hipaaAccepted, setHipaaAccepted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const conditionsAccepted = consentAccepted && hipaaAccepted;

  const handleSubmit = async () => {
    if (!conditionsAccepted) return;

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      // Transform the data to match the API structure
      const payload = {
        businessInfo: {
          businessName: biz.businessName || "string",
          estYear: biz.estYear || "string",
          taxId: biz.taxId || "string",
          businessType: biz.businessType || "string",
          industry: biz.industry || "string",
          employees: biz.employees || "string",
          annualRevenue: biz.annualRevenue || "string",
          street: biz.street || "string",
          city: biz.city || "string",
          state: biz.state || "string",
          zip: biz.zip || "string",
          ownerName: biz.ownerName || "string",
          title: biz.title || "string",
          ownerMobile: biz.ownerMobile || "string",
          ownerEmail: biz.ownerEmail || "user@example.com"
        },
        insuranceHistory: {
          reason: insuranceHistory.reason || "string",
          hasInsurance: insuranceHistory.hasInsurance || "string",
          hasClaims5y: insuranceHistory.hasClaims5y || "string",
          currentProvider: insuranceHistory.currentProvider || "",
          policyExpiry: insuranceHistory.policyExpiry || ""
        },
        selectedCoverages: {
          coverages: selectedCoverages.coverages || ["string"],
          coverageTypes: selectedCoverages.coverageTypes || "string"
        },
        coverageData: coverageData || {
          additionalProp1: { /* Empty block */ }
        },
        riskFactors: riskFactors || {
          additionalProp1: { /* Empty block */ }
        },
        coveragePreferences: coveragePreferences || {
          additionalProp1: { /* Empty block */ }
        },
        additionalInfo: additionalInfo || {
          additionalProp1: { /* Empty block */ }
        },
        consentAccepted: consentAccepted,
        hipaaAccepted: hipaaAccepted
      };



      const response = await fetch('/api/v1/business-insurance-main/', {
        method: 'POST',
        mode: 'cors',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorText = await response.text();

        throw new Error(`HTTP error! status: ${response.status} - ${errorText} `);
      }

      const result = await response.json();


      // Extract transaction number and ID from response
      const transactionNo = result.transaction_no || result.transactionNo || 'BIZ-DEFAULT-001';
      const recordId = result.id || result.record_id || result.quote_id || null;





      // Show success message
      setSubmitSuccess(true);
      setTimeout(() => setSubmitSuccess(false), 2000);

      // Call the original onSubmit callback with transaction number and ID
      onSubmit?.(transactionNo, recordId);

    } catch (error) {

      if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
        setSubmitError('Unable to connect to server. Please check if the backend is running and CORS is configured.');
      } else {
        setSubmitError(error instanceof Error ? error.message : 'Submission failed. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };




  return (
    <>
      <Header />
      <section className={cx("w-full bg-[#F6F8FB] min-h-screen", className)}>
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 pb-16 pt-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr] xl:grid-cols-[300px_1fr]">
            <div className="lg:sticky lg:top-6 lg:h-fit">
              <StepBar
                steps={[
                  "Business Info",
                  "Insurance History",
                  "Select Coverages",
                  "Risk & Asset Details",
                  "Coverage Preferences",
                  "Additional Info",
                  "Review & Submit",
                ]}
                active={6}
                progressLabel="Application 95% completed"
              />
            </div>

            <div className="w-full max-w-none lg:max-w-[588px]">
              <div className="mb-6 text-center">
                <h1 className="text-[#101828] font-[Segoe_UI_Symbol] text-[24px] sm:text-[28px] lg:text-[31.5px] leading-[28px] sm:leading-[32px] lg:leading-[35px] font-normal">
                  Review & Submit
                </h1>
              </div>

              <div className="w-full flex pt-6 sm:pt-[27px] px-4 sm:px-[28px] pb-6 sm:pb-[28px] flex-col items-start gap-[13px] rounded-[12.75px] bg-white shadow-[0_8px_10px_-6px_rgba(0,0,0,0.10)]">
                {/* Business Information */}
                <SectionShell>
                  <SectionHeader icon={<Briefcase className="text-[#3D5FD1]" />} title="Business Information" onEdit={onEditBusiness} />
                  <div className="w-full">
                    <SectionGrid cols={3}>
                      <Item label="Business Name" value={biz.businessName} />
                      <Item label="Year Established" value={biz.estYear} />
                      <Item label="Business Type" value={biz.businessType} />
                      <Item label="Industry" value={biz.industry} />
                      <Item label="Federal Tax ID/EIN" value={biz.taxId} />
                      <Item label="# of Employees" value={biz.employees} />
                      <Item label="Annual Revenue" value={biz.annualRevenue} />
                      <Item label="Street Address" value={biz.street} />
                      <Item label="City" value={biz.city} />
                      <Item label="State" value={biz.state} />
                      <Item label="ZIP" value={biz.zip} />
                      <Item label="Full Name" value={biz.ownerName} />
                      <Item label="Title/Position" value={biz.title} />
                      <Item label="Owner Mobile" value={biz.ownerMobile} />
                      <Item label="Email" value={biz.ownerEmail} />
                    </SectionGrid>
                  </div>
                </SectionShell>

                {/* Insurance History */}
                <SectionShell>
                  <SectionHeader icon={<History className="text-[#3D5FD1]" />} title="Insurance History" onEdit={onEditInsuranceHistory} />
                  <div className="w-full">
                    <SectionGrid cols={2}>
                      <Item label="Primary Reason for Quote" value={insuranceHistory.reason} />
                      <Item label="Currently Have Business Insurance" value={insuranceHistory.hasInsurance} />
                      <Item label="Claims in Past 5 Years" value={insuranceHistory.hasClaims5y} />
                      <Item label="Current Provider" value={insuranceHistory.currentProvider} />
                    </SectionGrid>
                  </div>
                </SectionShell>

                {/* Selected Coverages */}
                <SectionShell>
                  <SectionHeader icon={<Layers className="text-[#3D5FD1]" />} title="Selected Coverages" onEdit={onEditCoverages} />
                  <div className="w-full">
                    <SectionGrid cols={1}>
                      <Item label="Coverage Types" value={selectedCoverages.coverages?.join(', ') || selectedCoverages.coverageTypes} />
                    </SectionGrid>
                  </div>
                </SectionShell>

                {/* Dynamic Coverage Data Cards */}
                {Object.entries(coverageData).map(([coverageType, data]) => {
                  // Debug log

                  const formattedData = formatCoverageData(data);
                  if (formattedData.length === 0) return null;

                  // Map coverage type names for better display
                  const coverageTypeNames: Record<string, string> = {
                    'bop': 'Business Owner\'s Policy',
                    'auto': 'Commercial Auto Insurance',
                    'workers': 'Workers\' Compensation',
                    'gl': 'General Liability',
                    'property': 'Commercial Property',
                    'cyber': 'Cyber Liability',
                    'umbrella': 'Umbrella Insurance',
                    'groupHealth': 'Group Health Insurance',
                    'groupLife': 'Group Life Insurance',
                    'ocean': 'Ocean Marine Insurance',
                    'eando': 'Professional Liability'
                  };

                  const displayName = coverageTypeNames[coverageType] ||
                    coverageType.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());

                  return (
                    <SectionShell key={coverageType}>
                      <SectionHeader
                        icon={<Shield className="text-[#3D5FD1]" />}
                        title={displayName}
                        onEdit={() => onEditCoverage?.(coverageType)}
                      />
                      <div className="w-full">
                        <SectionGrid cols={2}>
                          {formattedData.map(({ label, value }, index) => (
                            <Item key={index} label={label} value={value} />
                          ))}
                        </SectionGrid>
                      </div>
                    </SectionShell>
                  );
                })}

                {/* Risk & Asset Details */}
                {riskFactors && Object.keys(riskFactors).length > 0 && (
                  <SectionShell>
                    <SectionHeader icon={<AlertTriangle className="text-[#3D5FD1]" />} title="Risk & Asset Details" onEdit={onEditRiskFactors} />
                    <div className="w-full">
                      <SectionGrid cols={2}>
                        {formatCoverageData(riskFactors).map(({ label, value }, index) => (
                          <Item key={index} label={label} value={value} />
                        ))}
                      </SectionGrid>
                    </div>
                  </SectionShell>
                )}

                {/* Coverage Preferences */}
                {coveragePreferences && Object.keys(coveragePreferences).length > 0 && (
                  <SectionShell>
                    <SectionHeader icon={<Settings className="text-[#3D5FD1]" />} title="Coverage Preferences" onEdit={onEditCoveragePreferences} />
                    <div className="w-full">
                      <SectionGrid cols={2}>
                        {formatCoverageData(coveragePreferences).map(({ label, value }, index) => (
                          <Item key={index} label={label} value={value} />
                        ))}
                      </SectionGrid>
                    </div>
                  </SectionShell>
                )}

                {/* Additional Info */}
                {additionalInfo && Object.keys(additionalInfo).length > 0 && (
                  <SectionShell>
                    <SectionHeader icon={<Info className="text-[#3D5FD1]" />} title="Additional Info" onEdit={onEditAdditionalInfo} />
                    <div className="w-full">
                      <SectionGrid cols={2}>
                        {formatCoverageData(additionalInfo).map(({ label, value }, index) => (
                          <Item key={index} label={label} value={value} />
                        ))}
                      </SectionGrid>
                    </div>
                  </SectionShell>
                )}

                {/* Business Owner's Policy (if exists) */}
                {policy && (
                  <SectionShell>
                    <SectionHeader icon={<Shield className="text-[#3D5FD1]" />} title="Business Owner's Policy" onEdit={onEditPolicy} />
                    <div className="w-full">
                      <SectionGrid cols={2}>
                        <Item label="Sqft of Premises" value={policy.sqft} />
                        <Item label="Building Ownership" value={policy.buildingOwnership} />
                        <Item label="Type of Building Construction" value={policy.constructionType} />
                        <Item label="Fire Safety Features" value={policy.fireSafety} />
                        <Item label="Coverage Start Date" value={policy.coverageStartDate} />
                        <Item label="Current Insurance Provider" value={policy.currentProvider} />
                        <Item label="Annual Premium" value={policy.annualPremium} />
                        <Item label="Previous Claims in Last 5 Years?" value={policy.previousClaims} />
                      </SectionGrid>
                    </div>
                  </SectionShell>
                )}

                {/* Final Step Conditions */}
                <FinalStepConditions
                  agreeConsent={consentAccepted}
                  agreeHipaa={hipaaAccepted}
                  onChangeConsent={setConsentAccepted}
                  onChangeHipaa={setHipaaAccepted}
                />

                {/* Submit Button */}
                <div className="w-full">
                  {submitSuccess && (
                    <div className="mb-3 p-3 bg-green-50 border border-green-200 rounded-md text-green-700 text-sm">
                      ✓ Application submitted successfully!
                    </div>
                  )}
                  {submitError && (
                    <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-md text-red-700 text-sm">
                      {submitError}
                    </div>
                  )}
                  <button
                    onClick={handleSubmit}
                    disabled={!conditionsAccepted || isSubmitting}
                    className={cx(
                      "flex h-[41px] w-full items-center justify-center gap-2 rounded-[6.75px] px-4 text-white font-[Segoe_UI_Symbol] text-[14px] leading-[21px] shadow-[0_10px_18px_-8px_rgba(61,95,209,0.55)] transition-all duration-200",
                      conditionsAccepted && !isSubmitting
                        ? "bg-[#3D5FD1] hover:bg-[#3553B8] active:scale-[0.995] cursor-pointer"
                        : "bg-[#9CA3AF] cursor-not-allowed opacity-60"
                    )}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        Submit Application <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                  {onBack && (
                    <button
                      type="button"
                      onClick={onBack}
                      className="mt-3 text-[#3D5FD1] text-[13px] leading-[18px] font-['Segoe_UI_Symbol'] 
                                 underline-offset-2 hover:underline flex items-center justify-center gap-1 w-full"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 18"
                        className="h-[14px] w-[14px]"
                      >
                        <path
                          d="M8.977 9.001 12.619 5.55l-.561-.53L7.856 9l4.202 3.982.56-.531L8.977 9Z"
                          fill="currentColor"
                        />
                      </svg>
                      Back
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}