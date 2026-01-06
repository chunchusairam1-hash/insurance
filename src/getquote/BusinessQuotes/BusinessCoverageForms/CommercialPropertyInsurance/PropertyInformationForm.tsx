import React, { memo, useState } from "react";
import { Info, ArrowRight } from "lucide-react";
import StepBar from "../../../../components/StepBar";
import HeaderBar from "../../../../components/HeadersBar";

/* ─────────────────────────────
   Style tokens (BOP-aligned)
   ───────────────────────────── */
const cardBase =
  "w-full self-stretch flex flex-col items-start gap-[6px] rounded-[12.75px] border border-[#E7E9F2] bg-white px-4 sm:px-6 lg:px-[28px] pt-4 sm:pt-6 lg:pt-[27px] pb-4 sm:pb-6 lg:pb-[28px] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]";

const inputBase =
  "h-[40px] sm:h-[36px] lg:h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white px-3 text-[14px] sm:text-[13px] leading-[20px] text-[#717182] placeholder:text-[#99A1AF] focus:outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20";

export const selectBase1 =
  "h-[40px] sm:h-[36px] lg:h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white " +
  "px-3 sm:px-[11.5px] py-2 sm:py-[8px] text-left " +
  "text-[#717182] font-['Segoe_UI_Symbol'] text-[13px] sm:text-[12.3px] leading-[18px] sm:leading-[17.5px] font-normal " +
  "appearance-none";

const textareaBase =
  "flex h-[80px] sm:h-[70px] lg:h-[60px] self-stretch items-start rounded-[6.75px] border border-[#E5E7EB] bg-white text-[#717182] font-['Segoe_UI_Symbol'] text-[13px] sm:text-[12.3px] leading-[18px] sm:leading-[17.5px] font-normal pt-3 sm:pt-[6px] pr-3 sm:pr-[167px] pb-3 sm:pb-[36px] pl-3 sm:pl-[10px] placeholder:text-[#99A1AF] focus:outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20 resize-none";

const labelBase =
  "mb-1.5 block text-[15px] sm:text-[14px] leading-[18px] sm:leading-[17.5px] text-[#364153] font-normal font-['Segoe_UI_Symbol'] w-full whitespace-nowrap";

const fieldContainer = "flex flex-col w-full";
const selectContainer = "relative w-full ";
const row = "grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-2 w-full";
const row3 =
  "grid grid-cols-1 gap-3 sm:gap-2 sm:grid-cols-2 lg:grid-cols-3 mt-3 w-full gap-y-3 sm:gap-y-3 sm:gap-x-[10px]";
const buttonPrimary =
  "self-stretch flex h-[44px] sm:h-[41px] w-full items-center justify-center gap-[1px] rounded-[6.75px] bg-[#3D5FD1] px-4 sm:px-[194px] py-[10px] text-white font-['Segoe_UI_Symbol'] text-[15px] sm:text-[14px] leading-[22px] sm:leading-[21px] font-normal transition-colors hover:bg-[#2F4FB6] active:bg-[#2948A8]";

const backButtonCls =
  "mt-2 inline-flex w-full items-center justify-center gap-[1px] text-center whitespace-nowrap font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal text-[#3D5FD1] hover:underline underline-offset-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3D5FD1]/20";

/* ─────────────────────────────
   Tooltip helper
   ───────────────────────────── */
const InfoTip: React.FC<{ text: string; ariaLabel?: string }> = ({
  text,
  ariaLabel = "More info",
}) => (
  <span
    className="relative inline-flex items-center group outline-none ml-1"
    tabIndex={0}
    aria-label={ariaLabel}
  >
    <Info className="h-3 w-3 mb-1 text-gray-400" aria-hidden="true" />
    {/* tooltip: top-right of icon */}
    <span
      role="tooltip"
      className="h-[28px] w-40 pointer-events-none absolute bottom-full right-0 z-20 mb-2
                 origin-bottom-right rounded-md bg-gray-900 px-2 py-1
                 text-[11px] leading-[14px] text-white shadow-lg
                 opacity-0 scale-95 transition
                 group-hover:opacity-100 group-hover:scale-100
                 group-focus-visible:opacity-100 group-focus-visible:scale-100
                 after:content-[''] after:absolute after:top-full after:right-2
                 after:border-[6px] after:border-transparent after:border-t-gray-900"
    >
      {text}
    </span>
  </span>
);

/* helpers */
const SelectChevron = () => (
  <svg
    className="pointer-events-none absolute right-[11.5px] top-1/2 -translate-y-1/2 opacity-50"
    width="14"
    height="14"
    viewBox="0 0 14 15"
    fill="none"
    aria-hidden
  >
    <path
      d="M3.5 5.75L7 9.25L10.5 5.75"
      stroke="#717182"
      strokeWidth="1.16667"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const CurrencyInput = (props: React.InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) => {
  const { invalid, ...inputProps } = props;
  return (
    <div className={`flex h-[40px] sm:h-[36px] lg:h-[33px] overflow-hidden rounded-[6.75px] border bg-white ${invalid ? 'border-red-500 ring-1 ring-red-200' : 'border-[#E5E7EB]'}`}>
      {/* left prefix cell */}
      <span className="flex w-[36px] sm:w-[32px] items-center justify-center border-r border-[#E5E7EB] bg-[#F9FAFB] font-['Segoe_UI_Symbol'] text-[15px] sm:text-[14px] leading-[18px] sm:leading-[17.5px] text-[#99A1AF]">
        $
      </span>
      {/* input */}
      <input
        {...inputProps}
        inputMode="decimal"
        className="h-full flex-1 border-0 bg-transparent px-3 font-['Segoe_UI_Symbol'] text-[14px] sm:text-[13px] leading-[20px] text-[#717182] placeholder:text-[#99A1AF] outline-none"
        placeholder="Enter amount"
      />
    </div>
  );
};

/* ─────────────────────────────
   Component
   ───────────────────────────── */
type PropertyData = {
  address: string;
  ownershipStatus: string;
  buildingUse: string;
  constructionType: string;
  yearBuilt: string;
  squareFootage: string;
  buildingValue: string;
  contentsValue: string;
};

type ValidationErrors = {
  address?: string;
  ownershipStatus?: string;
  buildingUse?: string;
  constructionType?: string;
  yearBuilt?: string;
  squareFootage?: string;
  buildingValue?: string;
  contentsValue?: string;
};

export type PropertyInformationFormProps = {
  className?: string;
  onBack?: () => void;
  onNext?: (data: PropertyData) => void;
};

const validateForm = (data: PropertyData): ValidationErrors => {
  const errors: ValidationErrors = { /* Empty block */ };
  
  if (!data.address.trim()) {
    errors.address = "Property address is required";
  }
  
  if (!data.ownershipStatus) {
    errors.ownershipStatus = "Ownership status is required";
  }
  
  if (!data.buildingUse) {
    errors.buildingUse = "Building use is required";
  }
  
  if (!data.constructionType) {
    errors.constructionType = "Construction type is required";
  }
  
  if (!data.yearBuilt.trim()) {
    errors.yearBuilt = "Year built is required";
  } else if (!/^\d{4}$/.test(data.yearBuilt)) {
    errors.yearBuilt = "Please enter a valid 4-digit year";
  } else {
    const year = parseInt(data.yearBuilt);
    const currentYear = new Date().getFullYear();
    if (year < 1800 || year > currentYear) {
      errors.yearBuilt = `Year must be between 1800 and ${currentYear}`;
    }
  }
  
  if (!data.squareFootage.trim()) {
    errors.squareFootage = "Square footage is required";
  } else if (!/^\d+$/.test(data.squareFootage.replace(/,/g, '')) || parseInt(data.squareFootage.replace(/,/g, '')) <= 0) {
    errors.squareFootage = "Please enter a valid square footage";
  }
  
  if (!data.buildingValue.trim()) {
    errors.buildingValue = "Building replacement value is required";
  } else if (!/^\d+(\.\d{1,2})?$/.test(data.buildingValue.replace(/[,$]/g, '')) || parseFloat(data.buildingValue.replace(/[,$]/g, '')) <= 0) {
    errors.buildingValue = "Please enter a valid building value";
  }
  
  if (!data.contentsValue.trim()) {
    errors.contentsValue = "Contents/inventory value is required";
  } else if (!/^\d+(\.\d{1,2})?$/.test(data.contentsValue.replace(/[,$]/g, '')) || parseFloat(data.contentsValue.replace(/[,$]/g, '')) <= 0) {
    errors.contentsValue = "Please enter a valid contents value";
  }
  
  return errors;
};

const ErrorMessage = memo(function ErrorMessage({ message }: { message: string }) {
  return (
    <div className="mt-1 text-xs sm:text-xs text-red-600 font-medium">
      {message}
    </div>
  );
});

const PropertyInformationForm: React.FC<PropertyInformationFormProps> = ({
  onBack,
  onNext,
}) => {
  const [formData, setFormData] = useState<PropertyData>({
    address: "",
    ownershipStatus: "",
    buildingUse: "",
    constructionType: "",
    yearBuilt: "",
    squareFootage: "",
    buildingValue: "",
    contentsValue: "",
  });
  
  const [errors, setErrors] = useState<ValidationErrors>({ /* Empty block */ });

  const ALL_STEPS = [
    "Business Info",
    "Insurance History",
    "Select Coverages",
    "Commercial Property Insurance",
    "Risk & Asset Details",
    "Coverage Preferences",
    "Additional Info",
    "Review & Submit",
  ];

  const updateField = (field: keyof PropertyData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = () => {
    const validationErrors = validateForm(formData);
    
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    
    onNext?.(formData);
  };

  return (
    <>
      <HeaderBar />
      <section className="w-full bg-[#F6F8FB] min-h-screen">
        <div className="mx-auto max-w-[1200px] px-2 sm:px-4 lg:px-6 xl:px-8 pb-8 sm:pb-16 pt-6 sm:pt-10">
          <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-[280px_1fr]">
            <div className="lg:sticky lg:top-10 lg:h-fit">
              <StepBar
                steps={ALL_STEPS}
                active={3}
                progressLabel="Application 40% completed"
              />
            </div>

            <div className="w-full">
              <h1 className="text-center text-xl sm:text-2xl lg:text-3xl text-[#101828] mb-4 sm:mb-6 px-4">
                Property Information
              </h1>

              <div className="mx-auto max-w-[588px] px-2 sm:px-0">
        <div className={cardBase}>
          {/* Property Address(es) */}
          <div className={fieldContainer}>
            <label className={labelBase}>
              Property Address(es)
              <InfoTip text="to Send quotes &amp; Documents" />
            </label>
            <textarea
              className={`${textareaBase} ${errors.address ? 'border-red-500 ring-1 ring-red-200' : ''}`}
              placeholder="Enter property address(es) - if multiple locations, list all addresses"
              value={formData.address}
              onChange={(e) => updateField('address', e.target.value)}
            />
            {errors.address && <ErrorMessage message={errors.address} />}
          </div>

          {/* Ownership Status / Building Use */}
          <div className={row + " mt-3 sm:mt-1"}>
            <div className={fieldContainer}>
              <label className={labelBase}>
                Ownership Status
                <InfoTip text="to Send quotes &amp; Documents" />
              </label>
              <div className={selectContainer + ""}>
                <select
                  className={`${selectBase1} ${errors.ownershipStatus ? 'border-red-500 ring-1 ring-red-200' : ''}`}
                  value={formData.ownershipStatus}
                  onChange={(e) => updateField('ownershipStatus', e.target.value)}
                >
                  <option value="" disabled>
                    Owner
                  </option>
                  <option value="Owner">Owner</option>
                  <option value="Tenant">Tenant</option>
                  <option value="Landlord">Landlord</option>
                </select>
                <SelectChevron />
              </div>
              {errors.ownershipStatus && <ErrorMessage message={errors.ownershipStatus} />}
            </div>

            <div className={fieldContainer}>
              <label className={labelBase}>Building Use</label>
              <div className={selectContainer}>
                <select
                  className={`${selectBase1} ${errors.buildingUse ? 'border-red-500 ring-1 ring-red-200' : ''}`}
                  value={formData.buildingUse}
                  onChange={(e) => updateField('buildingUse', e.target.value)}
                >
                  <option value="" disabled>
                    Office
                  </option>
                  <option value="Office">Office</option>
                  <option value="Retail">Retail</option>
                  <option value="Restaurant">Restaurant</option>
                  <option value="Warehouse">Warehouse</option>
                  <option value="Manufacturing">Manufacturing</option>
                </select>
                <SelectChevron />
              </div>
              {errors.buildingUse && <ErrorMessage message={errors.buildingUse} />}
            </div>
          </div>

          {/* Construction / Year / Sq Ft */}
          <div className={row3}>
            <div className={fieldContainer}>
              <label className={labelBase}>
                Construction Type
                <InfoTip text="to Send quotes &amp; Documents" />
              </label>
              <div className={selectContainer}>
                <select
                  className={`${selectBase1} ${errors.constructionType ? 'border-red-500 ring-1 ring-red-200' : ''}`}
                  value={formData.constructionType}
                  onChange={(e) => updateField('constructionType', e.target.value)}
                >
                  <option value="" disabled>
                    Joisted Masonry
                  </option>
                  <option value="Frame">Frame</option>
                  <option value="Joisted Masonry">Joisted Masonry</option>
                  <option value="Non-Combustible">Non-Combustible</option>
                  <option value="Masonry Non-Combustible">Masonry Non-Combustible</option>
                  <option value="Modified Fire Resistive">Modified Fire Resistive</option>
                  <option value="Fire Resistive">Fire Resistive</option>
                </select>
                <SelectChevron />
              </div>
              {errors.constructionType && <ErrorMessage message={errors.constructionType} />}
            </div>

            <div className={fieldContainer}>
              <label className={labelBase}>Year Built</label>
              <input
                className={`${inputBase} ${errors.yearBuilt ? 'border-red-500 ring-1 ring-red-200' : ''}`}
                placeholder="e.g. 2020"
                inputMode="numeric"
                maxLength={4}
                value={formData.yearBuilt}
                onChange={(e) => updateField('yearBuilt', e.target.value)}
              />
              {errors.yearBuilt && <ErrorMessage message={errors.yearBuilt} />}
            </div>

            <div className={fieldContainer}>
              <label className={labelBase}>Square Footage</label>
              <input
                className={`${inputBase} ${errors.squareFootage ? 'border-red-500 ring-1 ring-red-200' : ''}`}
                placeholder="Enter Footage"
                inputMode="numeric"
                value={formData.squareFootage}
                onChange={(e) => updateField('squareFootage', e.target.value)}
              />
              {errors.squareFootage && <ErrorMessage message={errors.squareFootage} />}
            </div>
          </div>

          {/* Values */}
          <div className={row + " mt-3 sm:mt-1 w-full"}>
            <div className={fieldContainer}>
              <label className={labelBase}>Building Replacement Value</label>
              <CurrencyInput
                placeholder="Enter amount"
                value={formData.buildingValue}
                onChange={(e) => updateField('buildingValue', e.target.value)}
                invalid={!!errors.buildingValue}
              />
              {errors.buildingValue && <ErrorMessage message={errors.buildingValue} />}
            </div>
            <div className={fieldContainer}>
              <label className={labelBase}>Contents/Inventory Value</label>
              <CurrencyInput
                placeholder="Enter amount"
                value={formData.contentsValue}
                onChange={(e) => updateField('contentsValue', e.target.value)}
                invalid={!!errors.contentsValue}
              />
              {errors.contentsValue && <ErrorMessage message={errors.contentsValue} />}
            </div>
          </div>

          {/* CTA */}
          <div className="mt-4 sm:mt-2 w-full">
            <button type="button" onClick={handleSubmit} className={buttonPrimary}>
              <span className="font-normal whitespace-nowrap">
                Save &amp; Continue
              </span>
              <ArrowRight size={16} />
            </button>

            <button type="button" onClick={onBack} className={backButtonCls}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 18"
                className="w-[19px] h-[18px] aspect-[19/18] fill-[#3D5FD1]"
                aria-hidden="true"
              >
                <path d="M8.97747 8.99955L12.6191 5.54955L12.0586 5.01855L7.85647 8.99955L12.0586 12.9806L12.6191 12.4496L8.97747 8.99955Z" />
              </svg>
              Back
            </button>
          </div>
        </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default memo(PropertyInformationForm);
