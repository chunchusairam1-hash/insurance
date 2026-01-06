import { memo, useCallback, useReducer, useState } from "react";
import { formatPhoneNumber, formatZip } from "../../components/shared/ReviewUtils";
import { ArrowRight, Info } from "lucide-react";
import { useNavigate } from "react-router-dom";
import HeaderBar from "../../components/HeadersBar";
import StatsSatisfaction from "../../components/StatsSatisfaction";
import { MarineStepProgressBar } from "../../components/StepProgressBarLiability";
import CargoShipping from "./CargoShipping";
import CoverageClaims from "./CoverageClaims";
import ConfirmAndSubmit from "./ConfirmAndSubmit";

/* util */
const cx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/* form state (only fields shown on screen) */
type FormState = {
  businessName: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  streetAddress: string;
  city: string;
  state: string;
  zipCode: string;
  operationType: string;
};

type ValidationErrors = {
  businessName?: string;
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
  streetAddress?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  operationType?: string;
};

type CargoData = {
  valuePerShipment?: string;
  annualCargoValue?: string;
  maxSingleShipment?: string;
  shipmentsPerYear?: string;
  shippingMethods?: Record<string, boolean>;
  countriesOrigin?: string;
  countriesDestination?: string;
  packagingType?: string;
  vesselInfo?: string;
  ownVessel?: boolean | null;
  goodsDescription?: string;
};

type CoverageData = {
  startDate?: string;
  selectedCoverage?: string[] | string;
  deductible?: string;
  certificateNeeded?: string;
  ownVessel?: string;
  claimsHistory?: string;
  additionalParties?: string;
  specialRequirements?: string;
};

type Action =
  | { type: "SET"; name: keyof FormState; value: string }
  | { type: "RESET" };

const initialForm: FormState = {
  businessName: "",
  contactName: "",
  contactEmail: "",
  contactPhone: "",
  streetAddress: "",
  city: "",
  state: "",
  zipCode: "",
  operationType: "",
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

/* tokens */
const labelCls =
  "mb-1 block font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#364153]";

const inputCls =
  "h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white px-3 " +
  "font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] " +
  "outline-none placeholder:text-[#99A1AF] focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

const getInputCls = (hasError?: boolean) => cx(
  inputCls,
  hasError ? "border-red-500" : ""
);

const selectCls =
  "h-[33px] w-full appearance-none [-moz-appearance:none] bg-white bg-none " +
  "rounded-[6.75px] border border-[#E5E7EB] " +
  "px-[11.5px] pr-[36px] text-left font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#364153] " +
  "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

const getSelectCls = (hasError?: boolean) => cx(
  selectCls,
  hasError ? "border-red-500" : ""
);

const caretBase =
  "pointer-events-none absolute right-[11.5px] top-1/2 -translate-y-1/2 h-[14px] w-[14px] text-[#717182] opacity-50";

const cardCls =
  "mx-auto w-full max-w-[588px] flex p-4 sm:p-[28px] sm:pt-[27px] lg:p-7 " +
  "flex-col items-start gap-[8px] rounded-[12.75px] bg-white " +
  "shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]";

const OceanMarineIntake = memo(function OceanMarineIntake() {
  const [step, setStep] = useState(0);
  const [state, dispatch] = useReducer(reducer, initialForm);
  const [errors, setErrors] = useState<ValidationErrors>({ /* Empty block */ });

  // Store form data from each step
  const [cargoData, setCargoData] = useState<CargoData | null>(null);
  const [coverageData, setCoverageData] = useState<CoverageData | null>(null);

  const navigate = useNavigate();

  const handleSubmit = useCallback((transactionNo?: string, recordId?: string | number | null) => {

    const params = new URLSearchParams({ type: "marine" });
    if (transactionNo) {
      params.set("ref", transactionNo);
    }
    if (recordId) {
      params.set("id", String(recordId));
    }
    const finalUrl = `/insurance/marine-quote-submitted?${params.toString()}`;

    navigate(finalUrl);
  }, [navigate]);

  const setField = useCallback(
    (name: keyof FormState, value: string) => {
      let formattedValue = value;
      if (name === "contactPhone") {
        formattedValue = formatPhoneNumber(value);
      } else if (name === "zipCode") {
        formattedValue = formatZip(value);
      }
      dispatch({ type: "SET", name, value: formattedValue });
      if (errors[name]) {
        setErrors(prev => ({ ...prev, [name]: undefined }));
      }
    },
    [errors]
  );


  const onChange = useCallback(
    (name: keyof FormState) =>
      (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        let value = e.target.value;
        if (name === "contactPhone") {
          value = formatPhoneNumber(value);
        }
        setField(name, value);
      },
    [setField]
  );

  const validateForm = useCallback((): boolean => {
    const newErrors: ValidationErrors = { /* Empty block */ };

    // Business name validation
    if (!state.businessName.trim()) {
      newErrors.businessName = "Business name is required";
    } else if (state.businessName.length < 2) {
      newErrors.businessName = "Business name must be at least 2 characters";
    } else if (state.businessName.length > 100) {
      newErrors.businessName = "Business name must be less than 100 characters";
    }

    // Contact name validation
    if (!state.contactName.trim()) {
      newErrors.contactName = "Contact name is required";
    } else if (state.contactName.length < 2) {
      newErrors.contactName = "Contact name must be at least 2 characters";
    } else if (!/^[a-zA-Z\s.'-]+$/.test(state.contactName)) {
      newErrors.contactName = "Contact name can only contain letters, spaces, periods, apostrophes, and hyphens";
    }

    // Email validation
    if (!state.contactEmail.trim()) {
      newErrors.contactEmail = "Contact email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.contactEmail)) {
      newErrors.contactEmail = "Please enter a valid email address";
    } else if (state.contactEmail.length > 100) {
      newErrors.contactEmail = "Email address must be less than 100 characters";
    }

    // Phone validation
    if (!state.contactPhone.trim()) {
      newErrors.contactPhone = "Contact phone is required";
    } else {
      const phoneDigits = state.contactPhone.replace(/\D/g, "");
      if (phoneDigits.length !== 10) {
        newErrors.contactPhone = "Phone number must be 10 digits";
      }
    }

    // Street address validation
    if (!state.streetAddress.trim()) {
      newErrors.streetAddress = "Street address is required";
    } else if (state.streetAddress.length < 5) {
      newErrors.streetAddress = "Please provide a complete street address";
    }

    // City validation
    if (!state.city.trim()) {
      newErrors.city = "City is required";
    } else if (state.city.length < 2) {
      newErrors.city = "Please provide a valid city name";
    } else if (!/^[a-zA-Z\s.'-]+$/.test(state.city)) {
      newErrors.city = "City name can only contain letters, spaces, periods, apostrophes, and hyphens";
    }

    // State validation
    if (!state.state) {
      newErrors.state = "State selection is required";
    }

    // ZIP code validation
    if (!state.zipCode.trim()) {
      newErrors.zipCode = "ZIP code is required";
    } else if (!/^\d{5}(-\d{4})?$/.test(state.zipCode)) {
      newErrors.zipCode = "ZIP code must be 5 digits or 5+4 format (12345 or 12345-6789)";
    }

    // Operation type validation
    if (!state.operationType) {
      newErrors.operationType = "Operation type selection is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [state]);

  const handleContinue = useCallback(() => {
    if (validateForm()) {
      setStep(1);
    }
  }, [validateForm]);

  // Step 1: CargoShipping
  if (step === 1) {
    return (
      <>
        <HeaderBar />
        <div className="min-h-[1248px] bg-[#F9FAFB]">
          <MarineStepProgressBar step={step} />
          <CargoShipping
            onBack={() => setStep(0)}
            onContinue={(data) => {
              // Save cargo data and move to step 2
              setCargoData(data);
              setStep(2);
            }}
          />
        </div>
      </>
    );
  }

  // Step 2: CoverageClaims
  if (step === 2) {
    return (
      <>
        <HeaderBar />
        <div className="min-h-[1248px] bg-[#F9FAFB]">
          <MarineStepProgressBar step={step} />
          <CoverageClaims
            onBack={() => setStep(1)}
            onContinue={(data) => {
              // Save coverage data and move to step 3
              setCoverageData(data);
              setStep(3);
            }}
          />
        </div>
      </>
    );
  }

  // Step 3: ConfirmAndSubmit
  if (step === 3) {
    return (
      <>
        <HeaderBar />
        <div className="min-h-[1248px] bg-[#F9FAFB]">
          <MarineStepProgressBar step={step} />
          <ConfirmAndSubmit
            onBack={() => setStep(2)}
            onSubmit={handleSubmit}
            business={{
              businessName: state.businessName,
              contactName: state.contactName,
              contactEmail: state.contactEmail,
              contactMobile: state.contactPhone,
              operationType: state.operationType,
              street: state.streetAddress,
              city: state.city,
              state: state.state,
              zip: state.zipCode,
            }}
            cargo={cargoData ? {
              valuePerShipment: cargoData.valuePerShipment || 'Not specified',
              annualCargoValue: cargoData.annualCargoValue || 'Not specified',
              maxSingleShipment: cargoData.maxSingleShipment || 'Not specified',
              shipmentsPerYear: cargoData.shipmentsPerYear || 'Not specified',
              packagingType: cargoData.packagingType || 'Not specified',
              ownsVessel: cargoData.ownVessel === true ? 'Yes' : cargoData.ownVessel === false ? 'No' : 'Not specified',
              shippingMethods: cargoData.shippingMethods ? Object.keys(cargoData.shippingMethods).filter(key => cargoData.shippingMethods![key]).join(', ') || 'Not specified' : 'Not specified',
              origin: cargoData.countriesOrigin || 'Not specified',
              destination: cargoData.countriesDestination || 'Not specified',
              vesselInfo: cargoData.vesselInfo || 'Not specified',
              goodsDescription: cargoData.goodsDescription || 'Not specified',
            } : undefined}
            coverage={coverageData ? {
              policyStartDate: coverageData.startDate || 'Not specified',
              desiredCoverage: Array.isArray(coverageData.selectedCoverage) ? coverageData.selectedCoverage.join(', ') : (coverageData.selectedCoverage || 'Not specified'),
              deductible: coverageData.deductible || 'Not specified',
              certificateNeeded: coverageData.certificateNeeded || 'Not specified',
              ownVessel: coverageData.ownVessel || 'Not specified',
              claimsHistory: 'None reported',
              pastClaimsHistory: coverageData.claimsHistory || 'None reported',
              additionalParties: coverageData.additionalParties || 'None specified',
              specialRequirements: coverageData.specialRequirements || 'None specified',
            } : undefined}
            onEditBusiness={() => setStep(0)}
            onEditCargo={() => setStep(1)}
            onEditCoverage={() => setStep(2)}
          />
        </div>
      </>
    );
  }

  return (
    <>
      <HeaderBar />

      <div className="min-h-[1248px] bg-[#F9FAFB]">
        <MarineStepProgressBar step={step} />

        {/* Title */}
        <div className="mx-auto max-w-[1080px] px-4 sm:px-6 lg:px-8">
          <h1 className="text-center font-['Segoe UI Symbol'] text-[20px] leading-[24px] sm:text-[24px] sm:leading-[28px] lg:text-[31.5px] lg:leading-[35px] font-normal text-[#101828]">
            Who needs <span className="text-[#3D5FD1]">Ocean Marine Insurance?</span>
          </h1>
          <p className="mt-1 flex items-center justify-center gap-1 text-center font-['Segoe UI Symbol'] font-normal text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px] text-[#009689]">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12" className="h-3 w-3" fill="none" aria-hidden="true">
              <g clipPath="url(#clip0)">
                <path d="M6 3V6L8 7M11 6C11 8.761 8.761 11 6 11S1 8.761 1 6 3.239 1 6 1s5 2.239 5 5Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
              </g>
              <defs>
                <clipPath id="clip0"><rect width="12" height="12" /></clipPath>
              </defs>
            </svg>
            Est. 2 minutes
          </p>
        </div>

        {/* Form Card */}
        <main className="mx-auto w-full max-w-[1080px] px-4 sm:px-6 lg:px-8 pb-8 sm:pb-12 pt-3">
          <div className={cardCls}>
            {/* Row 1 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 w-full">
              <div>
                <label className={labelCls}>Business Name *</label>
                <input
                  className={getInputCls(!!errors.businessName)}
                  value={state.businessName}
                  onChange={onChange("businessName")}
                  placeholder="Enter business name"
                />
                {errors.businessName && (
                  <p className="mt-1 text-[12px] text-red-500">{errors.businessName}</p>
                )}
              </div>
              <div>
                <label className={labelCls}>Contact Name *</label>
                <input
                  className={getInputCls(!!errors.contactName)}
                  value={state.contactName}
                  onChange={onChange("contactName")}
                  placeholder="Enter contact name"
                />
                {errors.contactName && (
                  <p className="mt-1 text-[12px] text-red-500">{errors.contactName}</p>
                )}
              </div>
            </div>

            {/* Row 2 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 w-full">
              <div className="w-full">
                <div className="flex items-center gap-[6px]">
                  <label className={labelCls}>Contact Email *</label>
                  <span className="relative inline-flex items-center group outline-none" tabIndex={0} aria-label="Send quotes">
                    <Info className="h-3 w-3 mb-[2px] text-gray-400" />
                    <span
                      role="tooltip"
                      className="pointer-events-none absolute bottom-full right-0 z-20 mb-2 h-[28px] w-44 origin-bottom-right rounded-md bg-gray-900 px-2 py-1 text-[11px] leading-[14px] text-white shadow-lg opacity-0 scale-95 transition group-hover:opacity-100 group-hover:scale-100 group-focus-visible:opacity-100 group-focus-visible:scale-100 after:content-[''] after:absolute after:top-full after:right-2 after:border-[6px] after:border-transparent after:border-t-gray-900"
                    >
                      to send quotes & documents
                    </span>
                  </span>
                </div>
                <input
                  type="email"
                  className={getInputCls(!!errors.contactEmail)}
                  value={state.contactEmail}
                  onChange={onChange("contactEmail")}
                  placeholder="Enter email address"
                />
                {errors.contactEmail && (
                  <p className="mt-1 text-[12px] text-red-500">{errors.contactEmail}</p>
                )}
              </div>

              <div>
                <label className={labelCls}>Contact Phone *</label>
                <div className={cx("flex h-[33px] overflow-hidden rounded-[6.75px] border bg-white", errors.contactPhone ? "border-red-500" : "border-[#E5E7EB]")}>
                  <span className="flex w-[32px] items-center justify-center border-r border-gray-200 bg-[#F9FAFB] font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#99A1AF]">+1</span>
                  <input
                    type="tel"
                    className="h-full flex-1 border-0 bg-transparent px-3 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] outline-none placeholder:text-[#99A1AF]"
                    placeholder="(555) 123-6565"
                    value={state.contactPhone}
                    onChange={onChange("contactPhone")}
                  />
                </div>
                {errors.contactPhone && (
                  <p className="mt-1 text-[12px] text-red-500">{errors.contactPhone}</p>
                )}
              </div>
            </div>

            {/* Address */}
            <div className="grid w-full grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
              <label className={cx(labelCls, "col-span-1 sm:col-span-2 md:col-span-4")}>Business Address *</label>

              <div className="col-span-1 sm:col-span-2 md:col-span-1">
                <input
                  className={getInputCls(!!errors.streetAddress)}
                  placeholder="Street Address"
                  value={state.streetAddress}
                  onChange={onChange("streetAddress")}
                />
                {errors.streetAddress && (
                  <p className="mt-1 text-[12px] text-red-500">{errors.streetAddress}</p>
                )}
              </div>
              <div className="col-span-1">
                <input
                  className={getInputCls(!!errors.city)}
                  placeholder="City"
                  value={state.city}
                  onChange={onChange("city")}
                />
                {errors.city && (
                  <p className="mt-1 text-[12px] text-red-500">{errors.city}</p>
                )}
              </div>
              <div className="relative col-span-1">
                <select className={cx(getSelectCls(!!errors.state), "pr-8")} value={state.state} onChange={onChange("state")}>
                  <option value="" disabled hidden>Select State</option>
                  {[
                    "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA", "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA",
                    "ME", "MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ", "NM", "NY", "NC", "ND", "OH", "OK",
                    "OR", "PA", "RI", "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY",
                  ].map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
                <svg className={caretBase} viewBox="0 0 15 15" fill="none">
                  <path d="M4 5.75L7.5 9.25L11 5.75" stroke="currentColor" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {errors.state && (
                  <p className="mt-1 text-[12px] text-red-500">{errors.state}</p>
                )}
              </div>
              <div className="col-span-1">
                <input
                  className={getInputCls(!!errors.zipCode)}
                  placeholder="Zip Code"
                  value={state.zipCode}
                  onChange={onChange("zipCode")}
                />
                {errors.zipCode && (
                  <p className="mt-1 text-[12px] text-red-500">{errors.zipCode}</p>
                )}
              </div>
            </div>

            {/* Type of Operation */}
            <div className="w-full">
              <label className={labelCls}>Type of Operation *</label>
              <div className="relative">
                <select className={getSelectCls(!!errors.operationType)} value={state.operationType} onChange={onChange("operationType")}>
                  <option value="" disabled hidden>Select Operation Type</option>
                  {[
                    "Marine Surveyor",
                    "Cargo Owner/Shipper",
                    "Freight Forwarder",
                    "Ship Repair / Yard",
                    "Marina / Boat Dealer",
                    "Customs Broker",
                    "Other",
                  ].map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
                <svg className={caretBase} viewBox="0 0 15 15" fill="none">
                  <path d="M4 5.75L7.5 9.25L11 5.75" stroke="currentColor" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              {errors.operationType && (
                <p className="mt-1 text-[12px] text-red-500">{errors.operationType}</p>
              )}
            </div>

            {/* CTA */}
            <button
              type="button"
              onClick={handleContinue}
              className="mt-4 flex h-[41px] w-full items-center justify-center gap-[6px] rounded-[6.75px] bg-[#3D5FD1] px-4 sm:px-8 lg:px-[194px] py-[10px] font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] leading-[19px] sm:leading-[21px] font-[400] text-white transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              Get Started <ArrowRight className="h-4 w-4" />
            </button>

            <p className="mt-2 w-full flex items-center justify-center gap-1 text-center font-['Segoe UI Symbol'] font-normal text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px] text-[#009689]">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" className="h-4 w-4" aria-hidden="true">
                <path d="M10.3178 8.59375L11.3278 14.2778C11.3391 14.3447 11.3298 14.4135 11.3009 14.4749C11.2721 14.5364 11.2252 14.5875 11.1665 14.6216C11.1077 14.6557 11.04 14.671 10.9724 14.6656C10.9047 14.6601 10.8403 14.6341 10.7878 14.5911L8.40117 12.7997C8.28595 12.7137 8.14599 12.6672 8.00217 12.6672C7.85835 12.6672 7.71838 12.7137 7.60317 12.7997L5.2125 14.5904C5.16005 14.6334 5.09574 14.6593 5.02816 14.6648C4.96059 14.6702 4.89295 14.655 4.83428 14.621C4.7756 14.587 4.72868 14.536 4.69978 14.4746C4.67088 14.4133 4.66136 14.3446 4.6725 14.2778L5.68183 8.59375" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M8 9.33398C10.2091 9.33398 12 7.54312 12 5.33398C12 3.12485 10.2091 1.33398 8 1.33398C5.79086 1.33398 4 3.12485 4 5.33398C4 7.54312 5.79086 9.33398 8 9.33398Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Only certified expert will assist you
            </p>
          </div>

          {/* Legal */}
          <p className="mx-auto mt-4 max-w-[720px] px-4 text-center font-['Segoe UI Symbol'] font-normal text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px] text-[#009689]">
            By clicking, you agree to our{" "}
            <a href="#" className="text-[#3D5FD1] underline">Privacy Policy</a>,{" "}
            <a href="#" className="text-[#3D5FD1] underline">Terms of Use</a> &amp;{" "}
            <a href="#" className="text-[#3D5FD1] underline">Disclaimers</a>.
          </p>
        </main>

        {step === 0 && <StatsSatisfaction />}
      </div>
    </>
  );
});

export default OceanMarineIntake;
