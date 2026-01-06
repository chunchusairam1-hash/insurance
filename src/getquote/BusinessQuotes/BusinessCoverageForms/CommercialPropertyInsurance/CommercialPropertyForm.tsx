import { memo, useState } from "react";
import { ArrowRight, Info } from "lucide-react";
import { useNavigate } from "react-router-dom";

import PropertyInformationForm from "./PropertyInformationForm";
import RiskAssessment from "./RiskAssessment";
import CoveragePreferencesCard from "./CoverageOption";
import ConsentReview from "./SummaryCard";
import HeaderBar from "../../../../components/HeadersBar";
import { CommercialPropertyStepProgressBar } from "../../../../components/StepProgressBar";
import StatsSatisfaction from "../../../../components/StatsSatisfaction";



type BusinessData = {
  businessName?: string;
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
  businessAddress?: string;
  businessType?: string;
  yearsInBusiness?: string;
  annualRevenue?: string;
  numberOfEmployees?: string;
};

type PropertyData = {
  propertyType?: string;
  squareFootage?: string;
  buildingConstruction?: string;
  yearBuilt?: string;
  occupancyType?: string;
};

type RiskData = {
  interruption?: string;
  securityFeatures?: string;
  hydrantDistance?: string;
  stationDistance?: string;
};

type CoverageData = {
  hasExisting?: string;
  currentCarrier?: string;
  coverageStart?: string;
  coverageLimit?: string;
  deductible?: string;
  hasClaims5Y?: string;
};

type FormData = {
  business: BusinessData;
  property: PropertyData;
  risk: RiskData;
  coverage: CoverageData;
};

const CommercialPropertyForm = memo(function CommercialPropertyForm() {
  const [step, setStep] = useState(0);
  const navigate = useNavigate();
  const [formData, setFormData] = useState<FormData>({
    business: { /* Empty block */ },
    property: { /* Empty block */ },
    risk: { /* Empty block */ },
    coverage: { /* Empty block */ }
  });

  // Handle step navigation
  if (step === 1) {
    return (
      <>
        <HeaderBar />
        <div className="bg-[#F9FAFB] min-h-screen">
          <CommercialPropertyStepProgressBar step={step} />
          <PropertyInformationForm
            onBack={() => setStep(0)}
            onNext={(data) => {
              setFormData(prev => ({ ...prev, property: data }));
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
          <CommercialPropertyStepProgressBar step={step} />
          <RiskAssessment
            onBack={() => setStep(1)}
            onContinue={(data) => {
              setFormData(prev => ({ ...prev, risk: data }));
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
          <CommercialPropertyStepProgressBar step={step} />
          <CoveragePreferencesCard
            onBack={() => setStep(2)}
            onContinue={(data) => {
              setFormData(prev => ({ ...prev, coverage: data }));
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
          <CommercialPropertyStepProgressBar step={step} />
          <ConsentReview
            business={{
              title: "Business Information",
              icon: "business",
              onEdit: () => setStep(0),
              fields: [
                ["Business Name", formData.business.businessName || "Not provided"],
                ["Contact Name", formData.business.contactName || "Not provided"],
                ["Contact Email", formData.business.contactEmail || "Not provided"],
                ["Contact Phone", formData.business.contactPhone || "Not provided"],
                ["Business Address", formData.business.businessAddress || "Not provided"],
                ["Business Type", formData.business.businessType || "Not provided"],
                ["Years in Business", formData.business.yearsInBusiness || "Not provided"],
                ["Annual Revenue", formData.business.annualRevenue || "Not provided"],
                ["Number of Employees", formData.business.numberOfEmployees || "Not provided"]
              ]
            }}
            property={{
              title: "Property Information",
              icon: "property",
              onEdit: () => setStep(1),
              fields: [
                ["Property Type", formData.property.propertyType || "Not provided"],
                ["Square Footage", formData.property.squareFootage || "Not provided"],
                ["Building Construction", formData.property.buildingConstruction || "Not provided"],
                ["Year Built", formData.property.yearBuilt || "Not provided"],
                ["Occupancy Type", formData.property.occupancyType || "Not provided"]
              ]
            }}
            risk={{
              title: "Risk Assessment",
              icon: "risk",
              onEdit: () => setStep(2),
              fields: [
                ["Business Interruption", formData.risk.interruption || "Not provided"],
                ["Security Features", formData.risk.securityFeatures || "Not provided"],
                ["Fire Hydrant Distance", formData.risk.hydrantDistance || "Not provided"],
                ["Fire Station Distance", formData.risk.stationDistance || "Not provided"]
              ]
            }}
            coverage={{
              title: "Coverage Preferences",
              icon: "coverage",
              onEdit: () => setStep(3),
              fields: [
                ["Existing Insurance", formData.coverage.hasExisting || "Not provided"],
                ["Current Carrier", formData.coverage.currentCarrier || "Not provided"],
                ["Coverage Start Date", formData.coverage.coverageStart || "Not provided"],
                ["Coverage Limit", formData.coverage.coverageLimit || "Not provided"],
                ["Deductible", formData.coverage.deductible || "Not provided"],
                ["Prior Claims", formData.coverage.hasClaims5Y || "Not provided"]
              ]
            }}
            onBack={() => setStep(3)}
            onContinue={async () => {
              try {
                const response = await fetch('/api/v1/commercial-property/', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'accept': 'application/json'
                  },
                  body: JSON.stringify(formData)
                });
                const result = await response.json();
                const transactionNo = result?.transaction_no || result?.transactionNo || result?.quote_reference_id || `PROP-${Date.now()}`;
                const recordId = result?.id || result?.record_id || null;
                navigate(`/insurance/property-quote-submitted?type=commercial-property&ref=${transactionNo}${recordId ? `&id=${recordId}` : ''}`);
              } catch {
                const fallbackRef = `PROP-${Date.now()}`;
                navigate(`/insurance/property-quote-submitted?type=commercial-property&ref=${fallbackRef}`);
              }
            }}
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
    "block font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#364153] mb-1 self-stretch font-normal font-['Segoe UI Symbol'] text-[14px] leading-[17.5px] text-[#364153]";

  return (
    <>
      <HeaderBar />

      <div className="min-h-[1248px] bg-[#F9FAFB]">
        {/* Step bar (separate) */}
        <CommercialPropertyStepProgressBar step={step} />

        {/* Title */}
        <div className="mx-auto max-w-[1080px] px-4">
          <h1 className="self-stretch text-center font-normal font-['Segoe UI Symbol'] text-[24px] leading-[28px] sm:text-[31.5px] sm:leading-[35px] text-[#101828]">
            Who needs{" "}
            <span className="text-[#3D5FD1]">Commercial Property Insurance?</span>
          </h1>

          <p className="mt-1 flex items-center justify-center gap-1 text-center font-normal font-['Segoe UI Symbol'] text-[12.3px] leading-[17.5px] text-[#009689]">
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
        <main className="mx-auto w-full max-w-[1080px] px-4 pb-12 pt-3">
          <div className="mx-auto w-full max-w-[588px] flex p-4 sm:p-[28px] pt-4 sm:pt-[27px] flex-col items-start gap-[5px] self-stretch rounded-[12.75px] bg-white shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]">
            {/* Row 1 */}
            <div className="grid grid-cols-1 gap-3 sm:gap-4 sm:grid-cols-2 w-full">
              <div>
                <label className={labelCls}>Business Name</label>
                <input className={inputCls} placeholder="" />
              </div>
              <div>
                <label className={labelCls}>Contact Name</label>
                <input className={inputCls} placeholder="" />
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
                <input type="email" className={inputCls} placeholder="" />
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
                  />
                </div>
              </div>
            </div>

            {/* Row 3: Address */}
            <div className=" grid w-full grid-cols-1 gap-2 sm:grid-cols-4">
              {/* label across the full row */}
              <label className={`col-span-1 sm:col-span-4 ${labelCls}`}>Business Address</label>

              <div className="col-span-1">
                <input className={inputCls} placeholder="Street Address" />
              </div>

              <div className="col-span-1">
                <input className={inputCls} placeholder="City" />
              </div>

              <div className="relative col-span-1">
                <select className={`${selectCls} w-full appearance-none pr-8`} defaultValue="">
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
              </div>

              <div className="col-span-1">
                <input className={inputCls} placeholder="Zip Code" />
              </div>
            </div>


            {/* Row 4: Types */}
            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 w-full">
              <div>
                <label className={labelCls}>Type of Business/Industry</label>
                <div className="relative">
                  <select className={selectCls} defaultValue="">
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
              </div>

              <div>
                <div className="flex items-center gap-2 w-full">
                  <label className={labelCls}>Business Entity Type</label>
                  <span className="font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#99A1AF]">
                    (Optional)
                  </span>

                </div>
                <div className="relative">
                  <select className={selectCls} defaultValue="">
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
            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 w-full">
              <div>
                <label className={labelCls}>Years in Business</label>
                <input className={inputCls} placeholder="Enter Years" />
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
                  />
                </div>
              </div>
            </div>

            {/* Row 6 */}
            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 w-full">
              <div>
                <label className={labelCls}>Number of Employees</label>
                <div className="relative">
                  <select className={selectCls} defaultValue="">
                    <option value="" disabled hidden>
                      Select Employees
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
              </div>

              <div>
                <label className={labelCls}>Number of Locations</label>
                <div className="relative">
                  <select className={selectCls} defaultValue="">
                    <option value="" disabled hidden>
                      Business Locations
                    </option>
                    {["1", "2–5", "6–10", "10+"].map((t) => (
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

            {/* CTA */}
            <button
              type="button"
              onClick={() => setStep(1)}
              className="mt-4 flex h-[41px] w-full items-center justify-center gap-[1px] self-stretch
                         px-4 sm:px-[194px] py-[10px]
                         rounded-[6.75px] bg-[#3D5FD1] text-white
                         font-['Segoe_UI_Symbol'] text-[14px] leading-[21px] font-[400]
                         transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-blue-100   
             "
            >
              Get Started <ArrowRight className="ml-2 h-4 w-4" />
            </button>

            <p className="mt-2 w-full flex items-center justify-center gap-1 text-center font-normal font-['Segoe UI Symbol'] text-[12.3px] leading-[17.5px] text-[#009689]">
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
          <p className="mx-auto mt-4 max-w-[720px] text-center font-normal font-['Segoe UI Symbol'] text-[12.3px] leading-[17.5px] text-[#009689]">
            By clicking, you agree to our{" "}
            <a href="#" className="text-[#3D5FD1] underline">
              Privacy Policy
            </a>
            ,{" "}
            <a href="#" className="text-[#3D5FD1] underline">
              Terms of Use
            </a>{" "}
            &{" "}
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

export default CommercialPropertyForm;
