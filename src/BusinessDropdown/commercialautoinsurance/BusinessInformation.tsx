import { memo, useState, useReducer, useCallback } from "react";
import { formatPhoneNumber, formatNumberWithCommas } from "../../components/shared/ReviewUtils";
import {
  validateBusinessName,
  validateContactName,
  validateEmail,
  validatePhone,
  validateRequired,
  validateZipCode,
  validateYearsInBusiness,
  validateAnnualRevenue,
  validateLettersOnly
} from "../../components/shared/ValidationUtils";
import { ArrowRight, Info } from "lucide-react";
import HeaderBar from "../../components/HeadersBar";
import { CommercialAutoStepProgressBar } from "../../components/StepProgressBar";
import StatsSatisfaction from "../../components/StatsSatisfaction";

import VehicleInformation from "./VehicleInformation";
import DriverInformation from "./DriverInformation";
import ClaimsInsuranceHistory from "./Claims&InsuranceHistory";
import CoveragePreferences from "./CoveragePreferences";
import Review from "./Review";

/* Form State Management */
type FormState = {
  // Business Info (Step 0)
  businessName: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  streetAddress: string;
  city: string;
  state: string;
  zipCode: string;
  businessType: string;
  entityType: string;
  yearsInBusiness: string;
  annualRevenue: string;
  // Vehicle Info (Step 1)
  numberOfVehicles: string;
  vehicleUseType: string;
  radiusOfOperation: string;
  crossStateLines: string;
  garagingZipCodes: string;
  vehicles: Record<string, unknown>[];
  // Driver Info (Step 2)
  totalDrivers: string;
  primaryDriver: string;
  driverExperience: string;
  licenseState: string;
  driversUnder25: string;
  drivers: Record<string, unknown>[];
  // Claims Info (Step 3)
  claimsInfo: Record<string, unknown>;
  // Coverage Info (Step 4)
  liabilityCoverage: string;
  comprehensiveDeductible: string;
  collisionDeductible: string;
  coverageStartDate: string;
  previousClaims: string;
  currentProvider: string;
  // Additional coverage fields
  coverageTypes: Record<string, unknown>;
  coverageLimit: string;
  compDeductible: string;
  collDeductible: string;
  hiredNonOwned: string;
  specialEquipment: string;
  equipmentDescription: string;
  policyStartDate: string;
  brokerName: string;
  notes: string;
};

type Action = { type: "SET"; name: keyof FormState; value: string | Record<string, unknown>[] | Record<string, unknown> } | { type: "RESET" };

const initialForm: FormState = {
  // Business Info
  businessName: "",
  contactName: "",
  contactEmail: "",
  contactPhone: "",
  streetAddress: "",
  city: "",
  state: "",
  zipCode: "",
  businessType: "",
  entityType: "",
  yearsInBusiness: "",
  annualRevenue: "",
  // Vehicle Info
  numberOfVehicles: "",
  vehicleUseType: "",
  radiusOfOperation: "",
  crossStateLines: "",
  garagingZipCodes: "",
  vehicles: [],
  // Driver Info
  totalDrivers: "",
  primaryDriver: "",
  driverExperience: "",
  licenseState: "",
  driversUnder25: "",
  drivers: [],
  // Claims Info
  claimsInfo: { /* Empty block */ },
  // Coverage Info
  liabilityCoverage: "",
  comprehensiveDeductible: "",
  collisionDeductible: "",
  coverageStartDate: "",
  previousClaims: "",
  currentProvider: "",
  // Additional coverage fields
  coverageTypes: { /* Empty block */ },
  coverageLimit: "",
  compDeductible: "",
  collDeductible: "",
  hiredNonOwned: "",
  specialEquipment: "",
  equipmentDescription: "",
  policyStartDate: "",
  brokerName: "",
  notes: "",
};

function reducer(state: FormState, action: Action): FormState {
  switch (action.type) {
    case "SET":
      return { ...state, [action.name]: action.value };
    case "RESET":
      return initialForm;
    default:
      return state;
  }
}

const BusinessInformation = memo(function BusinessInformation() {
  const [step, setStep] = useState(0);
  const [state, dispatch] = useReducer(reducer, initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({ /* Empty block */ });

  const setField = useCallback((name: keyof FormState, value: string | Record<string, unknown>[] | Record<string, unknown>) => {
    dispatch({ type: "SET", name, value });
  }, []);


  const onChange = useCallback(
    (name: keyof FormState) =>
      (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        let value = e.target.value;

        // Apply formatting based on field type
        if (name === 'contactPhone') {
          value = formatPhoneNumber(value);
        } else if (name === 'annualRevenue') {
          value = formatNumberWithCommas(value);
        } else if (name === 'yearsInBusiness') {
          value = value.replace(/\D/g, ''); // Only allow digits
        } else if (name === 'zipCode') {
          value = value.replace(/[^\d-]/g, ''); // Only allow digits and hyphens
        } else if (name === 'city') {
          value = value.replace(/[^a-zA-Z\s]/g, ''); // Only allow letters and spaces
        }

        setField(name, value);
        if (errors[name]) {
          setErrors(prev => ({ ...prev, [name]: "" }));
        }
      },
    [setField, errors]
  );

  const validateForm = () => {
    const newErrors: Record<string, string> = { /* Empty block */ };

    // Use shared validators for each field
    const businessNameError = validateBusinessName(state.businessName);
    if (businessNameError) newErrors.businessName = businessNameError;

    const contactNameError = validateContactName(state.contactName);
    if (contactNameError) newErrors.contactName = contactNameError;

    const emailError = validateEmail(state.contactEmail);
    if (emailError) newErrors.contactEmail = emailError === "Email is required" ? "Contact email is required" : "Please enter a valid email";

    const phoneError = validatePhone(state.contactPhone);
    if (phoneError) newErrors.contactPhone = phoneError === "Phone number is required" ? "Contact phone is required" : phoneError;

    // Address validations
    const streetError = validateRequired(state.streetAddress, "Street address");
    if (streetError) newErrors.streetAddress = streetError;

    const cityError = validateRequired(state.city, "City") || validateLettersOnly(state.city, "City");
    if (cityError) newErrors.city = cityError;

    const stateError = validateRequired(state.state, "State");
    if (stateError) newErrors.state = stateError;

    const zipError = validateZipCode(state.zipCode);
    if (zipError) newErrors.zipCode = zipError;

    // Business type validation
    const businessTypeError = validateRequired(state.businessType, "Business type");
    if (businessTypeError) newErrors.businessType = businessTypeError;

    // Years in business validation
    const yearsError = validateYearsInBusiness(state.yearsInBusiness);
    if (yearsError) newErrors.yearsInBusiness = yearsError;

    // Annual revenue validation
    const revenueError = validateAnnualRevenue(state.annualRevenue);
    if (revenueError) newErrors.annualRevenue = revenueError;

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      setStep(1);
    }
  };

  // Handle step navigation
  if (step === 1) {
    return (
      <>
        <HeaderBar />
        <div className="bg-[#F9FAFB] min-h-screen">
          <CommercialAutoStepProgressBar step={step} />
          <VehicleInformation
            onBack={() => setStep(0)}
            onContinue={(vehicleData) => {
              // Update state with vehicle data
              dispatch({ type: "SET", name: "numberOfVehicles", value: vehicleData.numberOfVehicles });
              dispatch({ type: "SET", name: "vehicleUseType", value: vehicleData.vehicleUseType });
              dispatch({ type: "SET", name: "radiusOfOperation", value: vehicleData.radius });
              dispatch({ type: "SET", name: "crossStateLines", value: vehicleData.crossState === "yes" ? "Yes" : "No" });
              dispatch({ type: "SET", name: "garagingZipCodes", value: vehicleData.garagingZips });
              // Store vehicles array for detailed vehicle info
              if (vehicleData.vehicles) {
                setField("vehicles", vehicleData.vehicles);
              }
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
          <CommercialAutoStepProgressBar step={step} />
          <DriverInformation
            onBack={() => setStep(1)}
            onContinue={(driverData) => {
              // Update state with driver data
              const primaryDriver = driverData.drivers?.[0];
              dispatch({ type: "SET", name: "totalDrivers", value: driverData.drivers?.length?.toString() || "" });
              dispatch({ type: "SET", name: "primaryDriver", value: primaryDriver?.fullName || "" });
              dispatch({ type: "SET", name: "driverExperience", value: primaryDriver?.experience || "" });
              dispatch({ type: "SET", name: "licenseState", value: primaryDriver?.licenseState || "" });
              dispatch({ type: "SET", name: "driversUnder25", value: driverData.under25 === "yes" ? "Yes" : "No" });
              // Store drivers array for detailed driver info
              if (driverData.drivers) {
                setField("drivers", driverData.drivers);
              }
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
          <CommercialAutoStepProgressBar step={step} />
          <ClaimsInsuranceHistory
            onBack={() => setStep(2)}
            onContinue={(claimsData) => {
              // Update state with claims data
              dispatch({ type: "SET", name: "previousClaims", value: claimsData.accidentsClaims === "yes" ? "Yes" : "No" });
              dispatch({ type: "SET", name: "currentProvider", value: claimsData.currentCarrier || "None" });
              // Store complete claims data
              setField("claimsInfo", claimsData as unknown as Record<string, unknown>);
              setStep(4);
            }}
          />
        </div>
      </>
    );
  }

  if (step === 4) {
    return (
      <>
        <HeaderBar />
        <div className="bg-[#F9FAFB] min-h-screen">
          <CommercialAutoStepProgressBar step={step} />
          <CoveragePreferences
            onBack={() => setStep(3)}
            onContinue={(coverageData) => {
              // Update state with coverage data
              dispatch({ type: "SET", name: "liabilityCoverage", value: coverageData.coverageLimit || "" });
              dispatch({ type: "SET", name: "comprehensiveDeductible", value: coverageData.compDeductible || "" });
              dispatch({ type: "SET", name: "collisionDeductible", value: coverageData.collDeductible || "" });
              dispatch({ type: "SET", name: "coverageStartDate", value: coverageData.policyStartDate || "" });
              // Store all additional coverage fields
              setField("coverageTypes", coverageData.coverageTypes || { /* Empty block */ });
              setField("coverageLimit", coverageData.coverageLimit || "");
              setField("compDeductible", coverageData.compDeductible || "");
              setField("collDeductible", coverageData.collDeductible || "");
              setField("hiredNonOwned", coverageData.hiredNonOwned || "");
              setField("specialEquipment", coverageData.specialEquipment || "");
              setField("equipmentDescription", coverageData.equipmentDescription || "");
              setField("policyStartDate", coverageData.policyStartDate || "");
              setField("brokerName", coverageData.brokerName || "");
              setField("notes", coverageData.notes || "");
              setStep(5);
            }}
          />
        </div>
      </>
    );
  }

  if (step === 5) {
    return (
      <>
        <HeaderBar />
        <div className="bg-[#F9FAFB] min-h-screen">
          <CommercialAutoStepProgressBar step={step} />
          <Review
            formData={{
              businessInfo: {
                businessName: state.businessName,
                yearsInBusiness: state.yearsInBusiness,
                businessType: state.businessType,
                contactName: state.contactName,
                contactEmail: state.contactEmail,
                contactPhone: state.contactPhone,
                streetAddress: state.streetAddress,
                city: state.city,
                state: state.state,
                zipCode: state.zipCode,
                annualRevenue: state.annualRevenue,
              },
              vehicleInfo: {
                numberOfVehicles: state.numberOfVehicles,
                vehicleUseType: state.vehicleUseType,
                radiusOfOperation: state.radiusOfOperation,
                crossStateLines: state.crossStateLines,
                garagingZipCodes: state.garagingZipCodes?.split(',').map(s => s.trim()).filter(Boolean) || [],
                vehicles: state.vehicles || [],
              },
              driverInfo: {
                totalDrivers: state.totalDrivers,
                primaryDriver: state.primaryDriver,
                driverExperience: state.driverExperience,
                licenseState: state.licenseState,
                driversUnder25: state.driversUnder25,
                drivers: state.drivers || [],
              },
              claimsInfo: state.claimsInfo || { /* Empty block */ },
              coverageInfo: {
                liabilityCoverage: state.liabilityCoverage,
                comprehensiveDeductible: state.comprehensiveDeductible,
                collisionDeductible: state.collisionDeductible,
                coverageStartDate: state.coverageStartDate,
                previousClaims: state.previousClaims,
                currentProvider: state.currentProvider,
                // Additional coverage fields
                coverageTypes: state.coverageTypes,
                coverageLimit: state.coverageLimit,
                compDeductible: state.compDeductible,
                collDeductible: state.collDeductible,
                hiredNonOwned: state.hiredNonOwned,
                specialEquipment: state.specialEquipment,
                equipmentDescription: state.equipmentDescription,
                policyStartDate: state.policyStartDate,
                brokerName: state.brokerName,
                notes: state.notes,
              }
            }}
            onBack={() => setStep(4)}
            onSubmit={() => alert('Commercial Auto Insurance application submitted successfully!')}
            onEditBusiness={() => setStep(0)}
            onEditVehicle={() => setStep(1)}
            onEditDriver={() => setStep(2)}
            onEditCoverage={() => setStep(4)}
            onSetStep={setStep}
          />
        </div>
      </>
    );
  }



  // Reusable classes
  const inputCls =
    "h-[33px] w-full self-stretch  rounded-[6.75px] border border-[#E5E7EB] bg-white px-3 " +
    " font-normal font-['Segoe UI Symbol'] text-[14px] leading-[17.5px] text-[#717182] " +
    "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

  const selectCls =
    "h-[33px] w-full appearance-none rounded-[6.75px] border border-[#E5E7EB] bg-white " +
    "px-[11.5px] pr-[36px] text-left font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#717182] " +
    "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

  const labelCls =
    "block font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] leading-[16px] sm:leading-[17.5px] text-[#364153] mb-1 self-stretch font-normal font-['Segoe UI Symbol'] text-[13px] sm:text-[14px] leading-[16px] sm:leading-[17.5px] text-[#364153]";

  const getInputClass = (fieldName: string) => {
    return errors[fieldName] ? inputCls.replace("border-[#E5E7EB]", "border-red-500") : inputCls;
  };

  const getSelectClass = (fieldName: string) => {
    return errors[fieldName] ? selectCls.replace("border-[#E5E7EB]", "border-red-500") : selectCls;
  };

  const getPhoneInputClass = (fieldName: string) => {
    const baseClass = "h-full flex-1 border-0 bg-transparent px-3 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] outline-none";
    return errors[fieldName] ? baseClass : baseClass;
  };

  const getPhoneContainerClass = (fieldName: string) => {
    const baseClass = "flex h-[33px] overflow-hidden rounded-[6.75px] border bg-white";
    return errors[fieldName] ? baseClass + " border-red-500" : baseClass + " border-[#E5E7EB]";
  };

  return (
    <>
      <HeaderBar />

      <div className="min-h-[1248px] bg-[#F9FAFB]">
        {/* Step bar (separate) */}
        <CommercialAutoStepProgressBar step={step} />

        {/* Title */}
        <div className="mx-auto max-w-[1080px] px-4 sm:px-6 lg:px-8">
          <h1 className="self-stretch text-center font-['Segoe UI Symbol'] text-[20px] leading-[24px] sm:text-[24px] sm:leading-[28px] lg:text-[31.5px] lg:leading-[35px] font-normal text-[#101828]">
            Who needs <span className="text-[#3D5FD1]">Commercial Auto Insurance?</span>
          </h1>

          <p className="mt-1 flex items-center justify-center gap-1 text-center font-normal font-['Segoe UI Symbol'] text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px] text-[#009689]">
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
                  type="text"
                  className={getInputClass("businessName")}
                  placeholder=""
                  value={state.businessName}
                  onChange={onChange("businessName")}
                />
                {errors.businessName && <p className="mt-1 text-[11px] text-red-500">{errors.businessName}</p>}
              </div>
              <div>
                <label className={labelCls}>Contact Name</label>
                <input
                  type="text"
                  className={getInputClass("contactName")}
                  placeholder=""
                  value={state.contactName}
                  onChange={onChange("contactName")}
                />
                {errors.contactName && <p className="mt-1 text-[11px] text-red-500">{errors.contactName}</p>}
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
                <input type="email" className={getInputClass("contactEmail")} placeholder="" value={state.contactEmail} onChange={onChange("contactEmail")} />
                {errors.contactEmail && <p className="mt-1 text-[11px] text-red-500">{errors.contactEmail}</p>}
              </div>
              <div>
                <label className={labelCls}>Contact Phone</label>
                <div className={getPhoneContainerClass("contactPhone")}>
                  <span className="flex w-[32px] items-center justify-center border-r border-gray-200 bg-[#F9FAFB] font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#99A1AF]">
                    +1
                  </span>
                  <input
                    type="tel"
                    className={getPhoneInputClass("contactPhone")}
                    placeholder="(555) 123-4567"
                    maxLength={14}
                    value={state.contactPhone}
                    onChange={onChange("contactPhone")}
                  />
                </div>
                {errors.contactPhone && <p className="mt-1 text-[11px] text-red-500">{errors.contactPhone}</p>}
              </div>
            </div>

            {/* Row 3: Address */}
            <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-4">
              {/* label across the full row */}
              <label className={`col-span-1 sm:col-span-2 md:col-span-4 ${labelCls}`}>Business Address</label>

              <div className="col-span-1 sm:col-span-2 md:col-span-1">
                <input
                  type="text"
                  className={getInputClass("streetAddress")}
                  placeholder="Street Address"
                  value={state.streetAddress}
                  onChange={onChange("streetAddress")}
                />
                {errors.streetAddress && <p className="mt-1 text-[11px] text-red-500">{errors.streetAddress}</p>}
              </div>

              <div className="col-span-1">
                <input
                  type="text"
                  className={getInputClass("city")}
                  placeholder="City"
                  value={state.city}
                  onChange={onChange("city")}
                />
                {errors.city && <p className="mt-1 text-[11px] text-red-500">{errors.city}</p>}
              </div>

              <div className="relative col-span-1">
                <select className={`${getSelectClass("state")} w-full appearance-none pr-8`} value={state.state} onChange={onChange("state")}>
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
                {errors.state && <p className="mt-1 text-[11px] text-red-500">{errors.state}</p>}
              </div>

              <div className="col-span-1">
                <input
                  type="text"
                  className={getInputClass("zipCode")}
                  placeholder="12345 or 12345-6789"
                  maxLength={10}
                  value={state.zipCode}
                  onChange={onChange("zipCode")}
                />
                {errors.zipCode && <p className="mt-1 text-[11px] text-red-500">{errors.zipCode}</p>}
              </div>
            </div>


            {/* Row 4: Types */}
            <div className="mt-3 grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 w-full">
              <div>
                <label className={labelCls}>Type of Business/Industry</label>
                <div className="relative">
                  <select className={getSelectClass("businessType")} value={state.businessType} onChange={onChange("businessType")}>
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
                      "Other",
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
                {errors.businessType && <p className="mt-1 text-[11px] text-red-500">{errors.businessType}</p>}
              </div>

              <div>
                <div className="flex items-center gap-2 w-full">
                  <label className={labelCls}>Business Entity Type</label>
                  <span className="font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px] text-[#99A1AF]">
                    (Optional)
                  </span>

                </div>
                <div className="relative">
                  <select className={selectCls} value={state.entityType} onChange={onChange("entityType")}>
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



            {/* Row 6 */}
            <div className="mt-3 grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 w-full">
              <div>
                <label className={labelCls}>Years in Business</label>
                <input
                  type="text"
                  className={getInputClass("yearsInBusiness")}
                  placeholder="Enter Years"
                  maxLength={3}
                  value={state.yearsInBusiness}
                  onChange={onChange("yearsInBusiness")}
                />
                {errors.yearsInBusiness && <p className="mt-1 text-[11px] text-red-500">{errors.yearsInBusiness}</p>}
              </div>

              <div>
                <label className={labelCls}>Annual Revenue</label>
                <div className={getPhoneContainerClass("annualRevenue")}>
                  <span className="flex w-[32px] items-center justify-center border-r border-gray-200 bg-[#F9FAFB] font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#99A1AF]">
                    $
                  </span>
                  <input
                    type="text"
                    className={getPhoneInputClass("annualRevenue")}
                    placeholder="250,000"
                    value={state.annualRevenue}
                    onChange={onChange("annualRevenue")}
                  />
                </div>
                {errors.annualRevenue && <p className="mt-1 text-[11px] text-red-500">{errors.annualRevenue}</p>}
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

export default BusinessInformation;
