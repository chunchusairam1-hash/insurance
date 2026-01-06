import { memo, useState, useCallback } from "react";
import { formatPhoneNumber, formatFEIN, formatNumberWithCommas } from "../../components/shared/ReviewUtils";
import { ArrowRight, Info } from "lucide-react";
import HeaderBar from "../../components/HeadersBar";
import { BopStepProgressBar } from "../../components/StepProgressBar";
import StatsSatisfaction from "../../components/StatsSatisfaction";
import PropertyDetailsForm from "./PropertyDetails";
import CoverageOptions from "./CoverageOptions";
import AdditionalInformation from "./AdditionalInformation";
import ConsentAndSubmit from "./ConsentAndSubmit";



/* ─────────────────────────────
   Page wrapper with step bar + form
   ───────────────────────────── */
const BopIntake = memo(function BopIntake() {
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState({
    businessName: "",
    contactName: "",
    contactEmail: "",
    contactPhone: "",
    street: "",
    city: "",
    state: "",
    zip: "",
    businessType: "",
    entityType: "",
    ein: "",
    yearsInBusiness: "",
    employees: "",
    annualRevenue: ""
  });
  const [propertyData, setPropertyData] = useState({
    buildingOwnership: "",
    buildingValue: "",
    propertyAddress: "",
    squareFootage: "",
    constructionType: "",
    yearBuilt: "",
    businessPropertyValue: ""
  });
  const [coverageData, setCoverageData] = useState({
    additionalCoverageOptions: [] as string[],
    hasBizInsurance: "",
    currentCarrier: "",
    policyExpiration: "",
    hadClaims: "",
    claimsDescription: ""
  });
  const [additionalData, setAdditionalData] = useState({
    coverageStartDate: "",
    propertyLimit: "",
    liabilityLimit: "",
    deductible: "",
    securityFeatures: [] as string[],
    additionalInsured: "",
    specialNotes: ""
  });
  const [errors, setErrors] = useState<Record<string, string>>({ /* Empty block */ });

  const validateForm = useCallback(() => {
    const newErrors: Record<string, string> = { /* Empty block */ };

    // Business name validation
    if (!formData.businessName.trim()) {
      newErrors.businessName = "Business name is required";
    } else if (formData.businessName.trim().length < 2) {
      newErrors.businessName = "Business name must be at least 2 characters";
    }

    // Contact name validation
    if (!formData.contactName.trim()) {
      newErrors.contactName = "Contact name is required";
    } else if (formData.contactName.trim().length < 2) {
      newErrors.contactName = "Contact name must be at least 2 characters";
    }

    // Email validation
    if (!formData.contactEmail.trim()) {
      newErrors.contactEmail = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.contactEmail)) {
      newErrors.contactEmail = "Please enter a valid email address";
    }

    // Phone validation
    if (!formData.contactPhone.trim()) {
      newErrors.contactPhone = "Phone number is required";
    } else {
      const phoneDigits = formData.contactPhone.replace(/\D/g, '');
      if (phoneDigits.length !== 10) {
        newErrors.contactPhone = "Phone number must be 10 digits";
      }
    }

    // Address validation
    if (!formData.street.trim()) newErrors.street = "Street address is required";
    if (!formData.city.trim()) newErrors.city = "City is required";
    if (!formData.state) newErrors.state = "State is required";
    if (!formData.zip.trim()) {
      newErrors.zip = "ZIP code is required";
    } else if (!/^\d{5}(-\d{4})?$/.test(formData.zip)) {
      newErrors.zip = "Please enter a valid ZIP code (12345 or 12345-6789)";
    }

    // Business type validation
    if (!formData.businessType) newErrors.businessType = "Business type is required";

    // EIN validation
    if (!formData.ein.trim()) {
      newErrors.ein = "Federal Tax ID is required";
    } else {
      const einDigits = formData.ein.replace(/\D/g, '');
      if (einDigits.length !== 9) {
        newErrors.ein = "EIN must be 9 digits (XX-XXXXXXX format)";
      }
    }

    // Years in business validation
    if (!formData.yearsInBusiness.trim()) {
      newErrors.yearsInBusiness = "Years in business is required";
    } else {
      const years = Number(formData.yearsInBusiness);
      if (isNaN(years) || years < 0) {
        newErrors.yearsInBusiness = "Please enter a valid number";
      } else if (years > 200) {
        newErrors.yearsInBusiness = "Years in business cannot exceed 200";
      }
    }

    // Employees validation
    if (!formData.employees) newErrors.employees = "Number of employees is required";

    // Annual revenue validation
    if (!formData.annualRevenue.trim()) {
      newErrors.annualRevenue = "Annual revenue is required";
    } else {
      const revenueNum = Number(formData.annualRevenue.replace(/[^\d]/g, ''));
      if (isNaN(revenueNum) || revenueNum < 1000) {
        newErrors.annualRevenue = "Annual revenue must be at least $1,000";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);


  const handleInputChange = useCallback((field: string, value: string) => {
    let formattedValue = value;

    // Apply formatting based on field type
    if (field === 'contactPhone') {
      formattedValue = formatPhoneNumber(value);
    } else if (field === 'ein') {
      formattedValue = formatFEIN(value);
    } else if (field === 'annualRevenue') {
      formattedValue = formatNumberWithCommas(value);
    } else if (field === 'yearsInBusiness') {
      // Only allow digits for years
      formattedValue = value.replace(/[^\d]/g, '');
    }

    setFormData(prev => ({ ...prev, [field]: formattedValue }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }));
    }
  }, [errors]);

  const handleSubmit = useCallback(() => {
    if (validateForm()) {
      setStep(1);
    }
  }, [validateForm]);

  // Handle step navigation
  if (step === 1) {
    return (
      <>
        <HeaderBar />
        <div className="bg-[#F9FAFB] min-h-screen">
          <BopStepProgressBar step={step} />
          <PropertyDetailsForm
            onBack={() => setStep(0)}
            onContinue={(data) => {
              setPropertyData(data);
              setStep(2);
            }}
          />
        </div>
      </>
    );
  }

  if (step === 2) {
    return (
      <>
        <HeaderBar />
        <div className="bg-[#F9FAFB] min-h-screen">
          <BopStepProgressBar step={step} />
          <CoverageOptions
            onBack={() => setStep(1)}
            onContinue={(data) => {
              setCoverageData(data);
              setStep(3);
            }}
          />
        </div>
      </>
    );
  }

  if (step === 3) {
    return (
      <>
        <HeaderBar />
        <div className="bg-[#F9FAFB] min-h-screen">
          <BopStepProgressBar step={step} />
          <AdditionalInformation
            onBack={() => setStep(2)}
            onContinue={(data) => {
              setAdditionalData(data);
              setStep(4);
            }}
          />
        </div>
      </>
    );
  }

  if (step === 4) {
    // Use actual form data for review
    const businessInfo = {
      businessName: formData.businessName,
      estYear: formData.yearsInBusiness,
      businessType: formData.entityType || formData.businessType,
      industry: formData.businessType,
      contactName: formData.contactName,
      contactEmail: formData.contactEmail,
      contactMobile: formData.contactPhone,
      ein: formData.ein,
      employees: formData.employees,
      annualRevenue: formData.annualRevenue ? `$${formData.annualRevenue}` : "",
      street: formData.street,
      city: formData.city,
      state: formData.state,
      zip: formData.zip
    };

    const policyInfo = {
      sqftPremises: propertyData.squareFootage ? `${propertyData.squareFootage} sq ft` : "",
      buildingOwnership: propertyData.buildingOwnership,
      buildingConstruction: propertyData.constructionType,
      fireSafety: "Smoke Detectors, Fire Extinguishers", // Mock data - not collected yet
      coverageStartDate: "01/01/2024", // Mock data - not collected yet
      currentProvider: "Current Insurance Co.", // Mock data - not collected yet
      annualPremium: "$2,500", // Mock data - not collected yet
      previousClaims: "No", // Mock data - not collected yet
      desiredStart: "01/15/2024", // Mock data - not collected yet
      desiredPropertyLimit: "$2,000,000", // Mock data - not collected yet
      desiredLiabilityLimit: "$1,000,000", // Mock data - not collected yet
      deductiblePreference: "$1,000", // Mock data - not collected yet
      yearBuilt: propertyData.yearBuilt,
      buildingValue: propertyData.buildingValue ? `$${propertyData.buildingValue}` : "",
      propertyAddress: propertyData.propertyAddress,
      businessPropertyValue: propertyData.businessPropertyValue ? `$${propertyData.businessPropertyValue}` : ""
    };

    const coverageInfo = {
      businessInterruption: coverageData.additionalCoverageOptions.includes('business_interruption') ? "Yes" : "No",
      cyberLiability: coverageData.additionalCoverageOptions.includes('cyber_liability') ? "Yes" : "No",
      hiredNonOwnedAuto: coverageData.additionalCoverageOptions.includes('hno_auto') ? "Yes" : "No",
      crimeCoverage: coverageData.additionalCoverageOptions.includes('crime_coverage') ? "Yes" : "No",
      additionalCoverageOptions: coverageData.additionalCoverageOptions.length > 0
        ? coverageData.additionalCoverageOptions.map(opt => {
          const optionMap: Record<string, string> = {
            'business_interruption': 'Business Interruption',
            'cyber_liability': 'Cyber Liability',
            'hno_auto': 'Hired/Non-Owned Auto',
            'crime_coverage': 'Crime Coverage'
          };
          return optionMap[opt] || opt;
        }).join(', ')
        : "None selected",
      currentInsurance: coverageData.hasBizInsurance,
      currentCarrier: coverageData.currentCarrier,
      policyExpiration: coverageData.policyExpiration,
      claimsHistory: coverageData.hadClaims,
      claimsDescription: coverageData.claimsDescription
    };

    const additionalInfo = {
      coverageStartDate: additionalData.coverageStartDate,
      propertyLimit: additionalData.propertyLimit,
      liabilityLimit: additionalData.liabilityLimit,
      deductible: additionalData.deductible,
      securityFeatures: additionalData.securityFeatures,
      additionalInsured: additionalData.additionalInsured,
      specialNotes: additionalData.specialNotes
    };

    return (
      <>
        <HeaderBar />
        <div className="bg-[#F9FAFB] min-h-screen">
          <BopStepProgressBar step={step} />
          <ConsentAndSubmit
            business={businessInfo}
            policy={policyInfo}
            coverage={coverageInfo}
            additional={additionalInfo}
            onEditBusiness={() => setStep(0)}
            onEditProperty={() => setStep(1)}
            onEditCoverage={() => setStep(2)}
            onEditAdditional={() => setStep(3)}
            onBack={() => setStep(3)}
            onSubmit={() => alert('Form submitted successfully!')}
          />
        </div>
      </>
    );
  }

  // Reusable classes
  const getInputCls = (hasError: boolean) =>
    "h-[33px] w-full self-stretch rounded-[6.75px] border px-3 " +
    "font-normal font-['Segoe UI Symbol'] text-[14px] leading-[17.5px] text-[#717182] " +
    "outline-none focus:ring-2 " +
    (hasError
      ? "border-red-500 focus:border-red-500 focus:ring-red-100"
      : "border-[#E5E7EB] bg-white focus:border-[#3D5FD1] focus:ring-blue-100");

  const getSelectCls = (hasError: boolean) =>
    "h-[33px] w-full appearance-none rounded-[6.75px] border px-[11.5px] pr-[36px] text-left " +
    "font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#717182] outline-none focus:ring-2 " +
    (hasError
      ? "border-red-500 focus:border-red-500 focus:ring-red-100"
      : "border-[#E5E7EB] bg-white focus:border-[#3D5FD1] focus:ring-blue-100");

  const labelCls =
    "block font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#364153] mb-1 self-stretch font-normal font-['Segoe UI Symbol'] text-[14px] leading-[17.5px] text-[#364153]";

  return (
    <>
      <HeaderBar />

      <div className="min-h-[1248px] bg-[#F9FAFB]">
        {/* Step bar (separate) */}
        <BopStepProgressBar step={step} />

        {/* Title */}
        <div className="mx-auto max-w-[1080px] px-4 sm:px-6 lg:px-8">
          <h1 className="self-stretch text-center font-normal font-['Segoe UI Symbol'] text-[20px] leading-[24px] sm:text-[24px] sm:leading-[28px] lg:text-[31.5px] lg:leading-[35px] text-[#101828]">
            Who needs{" "}
            <span className="text-[#3D5FD1]">Business Owner&apos;s Policy (BOP)?</span>
          </h1>

          <p className="mt-1 flex items-center justify-center gap-1 text-center font-normal font-['Segoe UI Symbol'] text-[11px] leading-[15px] sm:text-[12.3px] sm:leading-[17.5px] text-[#009689]">
            {/* tiny clock icon */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 12 12"
              className="h-3 w-3"
              fill="none"
              aria-hidden="true"
            >
              <g clipPath="url(#clip0)">
                <path
                  d="M6 3V6L8 7M11 6C11 8.761 8.761 11 6 11S1 8.761 1 6 3.239 1 6 1s5 2.239 5 5Z"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
              <defs>
                <clipPath id="clip0">
                  <rect width="12" height="12" />
                </clipPath>
              </defs>
            </svg>
            Est. 2 minutes
          </p>

        </div>

        {/* Form Card */}
        <main className="mx-auto w-full max-w-[1080px] px-4 sm:px-6 lg:px-8 pb-8 sm:pb-12 pt-3">
          <div className="mx-auto w-full max-w-[588px] flex p-4 sm:p-[28px] sm:pt-[27px] lg:p-7 flex-col items-start gap-[5px] self-stretch rounded-[12.75px] bg-white shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]">
            {/* Row 1 */}
            <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 w-full">
              <div>
                <label className={labelCls}>Business Name</label>
                <input
                  className={getInputCls(!!errors.businessName)}
                  placeholder=""
                  value={formData.businessName}
                  onChange={(e) => handleInputChange('businessName', e.target.value)}
                />
                {errors.businessName && <span className="text-red-500 text-xs mt-1">{errors.businessName}</span>}
              </div>
              <div>
                <label className={labelCls}>Contact Name</label>
                <input
                  className={getInputCls(!!errors.contactName)}
                  placeholder=""
                  value={formData.contactName}
                  onChange={(e) => handleInputChange('contactName', e.target.value)}
                />
                {errors.contactName && <span className="text-red-500 text-xs mt-1">{errors.contactName}</span>}
              </div>

              {/* Row 2 */}
              <div className="w-full">
                <div className="flex items-center gap-[6px] w-full">
                  <label className={labelCls}>Contact Email</label>
                  <span
                    className="relative inline-flex items-center group outline-none"
                    tabIndex={0}
                    aria-label="Send quotes"
                  >
                    <Info className="h-3 w-3 mb-1 text-gray-400" aria-hidden="true" />

                    {/* tooltip: top-right of icon, arrow below box (right side) */}
                    <span
                      role="tooltip"
                      className=" h-[28px] w-40 pointer-events-none absolute bottom-full right-0 z-20 mb-2
               origin-bottom-right rounded-md bg-gray-900 px-2 py-1
               text-[11px] leading-[14px] text-white shadow-lg
               opacity-0 scale-95 transition
               group-hover:opacity-100 group-hover:scale-100
               group-focus-visible:opacity-100 group-focus-visible:scale-100
               after:content-[''] after:absolute after:top-full after:right-2
               after:border-[6px] after:border-transparent after:border-t-gray-900"
                    >
                      to Send quotes & Documents
                    </span>
                  </span>
                </div>
                <input
                  type="email"
                  className={getInputCls(!!errors.contactEmail)}
                  placeholder=""
                  value={formData.contactEmail}
                  onChange={(e) => handleInputChange('contactEmail', e.target.value)}
                />
                {errors.contactEmail && <span className="text-red-500 text-xs mt-1">{errors.contactEmail}</span>}
              </div>
              <div>
                <label className={labelCls}>Contact Phone</label>
                <div className="flex h-[33px] overflow-hidden rounded-[6.75px] border border-[#E5E7EB] bg-white">
                  <span className="flex w-[32px] items-center justify-center border-r border-gray-200 bg-[#F9FAFB] font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#99A1AF]">
                    +1
                  </span>
                  <input
                    type="tel"
                    className="h-full flex-1 border-0 bg-transparent px-3 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] outline-none"
                    placeholder="(XXX) XXX-XXXX"
                    value={formData.contactPhone}
                    onChange={(e) => handleInputChange('contactPhone', e.target.value)}
                  />
                </div>
                {errors.contactPhone && <span className="text-red-500 text-xs mt-1">{errors.contactPhone}</span>}
              </div>
            </div>

            {/* Row 3: Address */}
            <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-4">
              {/* label across the full row */}
              <label className={`col-span-1 sm:col-span-2 md:col-span-4 ${labelCls}`}>Business Address</label>

              <div className="col-span-1 sm:col-span-2 md:col-span-1">
                <input
                  className={getInputCls(!!errors.street)}
                  placeholder="Street Address"
                  value={formData.street}
                  onChange={(e) => handleInputChange('street', e.target.value)}
                />
                {errors.street && <span className="text-red-500 text-xs mt-1">{errors.street}</span>}
              </div>

              <div className="col-span-1">
                <input
                  className={getInputCls(!!errors.city)}
                  placeholder="City"
                  value={formData.city}
                  onChange={(e) => handleInputChange('city', e.target.value)}
                />
                {errors.city && <span className="text-red-500 text-xs mt-1">{errors.city}</span>}
              </div>

              <div className="relative col-span-1">
                <select
                  className={`${getSelectCls(!!errors.state)} w-full appearance-none pr-8`}
                  value={formData.state}
                  onChange={(e) => handleInputChange('state', e.target.value)}
                >
                  <option value="" disabled hidden>
                    Select State
                  </option>
                  {[
                    "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA", "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA",
                    "ME", "MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ", "NM", "NY", "NC", "ND", "OH", "OK",
                    "OR", "PA", "RI", "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY",
                  ].map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                {/* chevron */}
                <svg
                  className="pointer-events-none absolute right-[11.5px] top-1/2 h-[14px] w-[14px] -translate-y-1/2 text-[#717182] opacity-50"
                  viewBox="0 0 15 15"
                  fill="none"
                >
                  <path
                    d="M4 5.75L7.5 9.25L11 5.75"
                    stroke="currentColor"
                    strokeWidth="1.16667"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                {errors.state && <span className="text-red-500 text-xs mt-1">{errors.state}</span>}
              </div>

              <div className="col-span-1">
                <input
                  className={getInputCls(!!errors.zip)}
                  placeholder="Zip Code"
                  value={formData.zip}
                  onChange={(e) => handleInputChange('zip', e.target.value)}
                />
                {errors.zip && <span className="text-red-500 text-xs mt-1">{errors.zip}</span>}
              </div>
            </div>


            {/* Row 4: Types */}
            <div className="mt-3 grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 w-full">
              <div>
                <label className={labelCls}>Type of Business/Industry</label>
                <div className="relative">
                  <select
                    className={getSelectCls(!!errors.businessType)}
                    value={formData.businessType}
                    onChange={(e) => handleInputChange('businessType', e.target.value)}
                  >
                    <option value="" disabled hidden>
                      Select Business Type
                    </option>
                    {[
                      "Retail",
                      "Restaurant",
                      "Contractor/Trades",
                      "Professional Services",
                      "Tech/Software",
                      "Manufacturer",

                    ].map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <svg
                    className="pointer-events-none absolute right-[11.5px] top-1/2 h-[14px] w-[14px] -translate-y-1/2 text-[#717182] opacity-50"
                    viewBox="0 0 15 15"
                    fill="none"
                  >
                    <path
                      d="M4 5.75L7.5 9.25L11 5.75"
                      stroke="currentColor"
                      strokeWidth="1.16667"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                {errors.businessType && <span className="text-red-500 text-xs mt-1">{errors.businessType}</span>}
              </div>

              <div>
                <div className="flex items-center gap-2 w-full">
                  <label className={labelCls}>Business Entity Type</label>
                  <span className="font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px] text-[#99A1AF]">
                    (Optional)
                  </span>

                </div>
                <div className="relative">
                  <select
                    className={getSelectCls(false)}
                    value={formData.entityType}
                    onChange={(e) => handleInputChange('entityType', e.target.value)}
                  >
                    <option value="" disabled hidden>
                      Select Business Type
                    </option>
                    {["LLC", "S-Corp", "C-Corp", "Sole Proprietor", "Partnership"].map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <svg
                    className="pointer-events-none absolute right-[11.5px] top-1/2 h-[14px] w-[14px] -translate-y-1/2 text-[#717182] opacity-50"
                    viewBox="0 0 15 15"
                    fill="none"
                  >
                    <path
                      d="M4 5.75L7.5 9.25L11 5.75"
                      stroke="currentColor"
                      strokeWidth="1.16667"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            </div>

            {/* Row 5 */}
            <div className="mt-3 grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 w-full">
              <div>
                <label className={labelCls}>Federal Tax ID(EIN)</label>
                <input
                  className={getInputCls(!!errors.ein)}
                  placeholder="XX-XXXXXXX"
                  value={formData.ein}
                  onChange={(e) => handleInputChange('ein', e.target.value)}
                />
                {errors.ein && <span className="text-red-500 text-xs mt-1">{errors.ein}</span>}
              </div>
              <div>
                <label className={labelCls}>Years in Business</label>
                <input
                  className={getInputCls(!!errors.yearsInBusiness)}
                  placeholder="Enter Years"
                  value={formData.yearsInBusiness}
                  onChange={(e) => handleInputChange('yearsInBusiness', e.target.value)}
                />
                {errors.yearsInBusiness && <span className="text-red-500 text-xs mt-1">{errors.yearsInBusiness}</span>}
              </div>
            </div>

            {/* Row 6 */}
            <div className="mt-3 grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 w-full">
              <div>
                <label className={labelCls}>Number of Employees</label>
                <div className="relative">
                  <select
                    className={getSelectCls(!!errors.employees)}
                    value={formData.employees}
                    onChange={(e) => handleInputChange('employees', e.target.value)}
                  >
                    <option value="" disabled hidden>
                      Select Employes
                    </option>
                    {["1-9 Employees", "10-50 Employees", "51-200 Employees", "200+ Employees"].map(
                      (b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      )
                    )}
                  </select>
                  <svg
                    className="pointer-events-none absolute right-[11.5px] top-1/2 h-[14px] w-[14px] -translate-y-1/2 text-[#717182] opacity-50"
                    viewBox="0 0 15 15"
                    fill="none"
                  >
                    <path
                      d="M4 5.75L7.5 9.25L11 5.75"
                      stroke="currentColor"
                      strokeWidth="1.16667"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                {errors.employees && <span className="text-red-500 text-xs mt-1">{errors.employees}</span>}
              </div>

              <div>
                <label className={labelCls}>Annual Revenue</label>
                <div className="flex h-[33px] overflow-hidden rounded-[6.75px] border border-[#E5E7EB] bg-white">
                  <span className="flex w-[32px] items-center justify-center border-r border-gray-200 bg-[#F9FAFB] font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#99A1AF]">
                    $
                  </span>
                  <input
                    className="h-full flex-1 border-0 bg-transparent px-3 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] outline-none"
                    placeholder="250,000"
                    value={formData.annualRevenue}
                    onChange={(e) => handleInputChange('annualRevenue', e.target.value)}
                  />
                </div>
                {errors.annualRevenue && <span className="text-red-500 text-xs mt-1">{errors.annualRevenue}</span>}
              </div>
            </div>

            {/* CTA */}
            <button
              type="button"
              onClick={handleSubmit}
              className="mt-4 flex h-[41px] w-full items-center justify-center gap-[1px] self-stretch
                         px-4 sm:px-8 lg:px-[194px] py-[10px]
                         rounded-[6.75px] bg-[#3D5FD1] text-white
                         font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] leading-[19px] sm:leading-[21px] font-[400]
                         transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-blue-100   
             "
            >
              Get Started <ArrowRight className="ml-2 h-3 w-3 sm:h-4 sm:w-4" />
            </button>

            <p className="mt-2 w-full flex items-center justify-center gap-1 text-center font-normal font-['Segoe UI Symbol'] text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px] text-[#009689]">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 16 16"
                fill="none"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path
                  d="M10.3178 8.59375L11.3278 14.2778C11.3391 14.3447 11.3298 14.4135 11.3009 14.4749C11.2721 14.5364 11.2252 14.5875 11.1665 14.6216C11.1077 14.6557 11.04 14.671 10.9724 14.6656C10.9047 14.6601 10.8403 14.6341 10.7878 14.5911L8.40117 12.7997C8.28595 12.7137 8.14599 12.6672 8.00217 12.6672C7.85835 12.6672 7.71838 12.7137 7.60317 12.7997L5.2125 14.5904C5.16005 14.6334 5.09574 14.6593 5.02816 14.6648C4.96059 14.6702 4.89295 14.655 4.83428 14.621C4.7756 14.587 4.72868 14.536 4.69978 14.4746C4.67088 14.4133 4.66136 14.3446 4.6725 14.2778L5.68183 8.59375"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M8 9.33398C10.2091 9.33398 12 7.54312 12 5.33398C12 3.12485 10.2091 1.33398 8 1.33398C5.79086 1.33398 4 3.12485 4 5.33398C4 7.54312 5.79086 9.33398 8 9.33398Z"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Only certified expert will assist you
            </p>

          </div>

          {/* Legal */}
          <p className="mx-auto mt-4 max-w-[720px] px-4 text-center font-normal font-['Segoe UI Symbol'] text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px] text-[#009689]">
            By clicking, you agree to our{" "}
            <a href="#" className="text-[#3D5FD1] underline">
              Privacy Policy
            </a>
            ,{" "}
            <a href="#" className="text-[#3D5FD1] underline">
              Terms of Use
            </a>{" "}
            &amp;{" "}
            <a href="#" className="text-[#3D5FD1] underline">
              Disclaimers
            </a>
            .
          </p>


        </main>
        {step === 0 && <StatsSatisfaction />}
      </div>
    </>
  );
});

export default BopIntake;
