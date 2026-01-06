import React, { memo, useState } from "react";
import { Info, ArrowRight } from "lucide-react";
import {
  validateRequired,
  validateMinLength
} from "../../components/shared/ValidationUtils";

/* ─────────────────────────────
   Style tokens (BOP-aligned)
   ───────────────────────────── */
const cardBase =
  "w-full self-stretch flex flex-col items-start gap-[6px] rounded-[12.75px] border border-[#E7E9F2] bg-white px-[28px] pt-[27px] pb-[28px] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]";

const inputBase =
  "h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white px-3 text-[13px] leading-[20px] text-[#717182] placeholder:text-[#99A1AF] focus:outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20";

export const selectBase1 =
  "h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white " +
  "px-[11.5px] py-[8px] text-left " +
  "text-[#717182] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal " +
  "appearance-none";

const textareaBase =
  "flex h-[60px] self-stretch items-center rounded-[6.75px] border border-[#E5E7EB] bg-white text-[#717182] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal pt-[6px] pr-[167px] pb-[36px] pl-[10px] placeholder:text-[#99A1AF] focus:outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20 resize-none truncate";

const labelBase =
  "mb-1.5  block text-[14px] leading-[17.5px] text-[#364153] font-normal font-['Segoe_UI_Symbol'] w-full  whitespace-nowrap";

const fieldContainer = "flex flex-col w-full";
const selectContainer = "relative w-full ";
const row = "grid grid-cols-1 sm:grid-cols-2 gap-2 w-full";
const row3 =
  "grid grid-cols-1 gap-2 sm:grid-cols-3 mt-3 w-full grid w-full grid-cols-1 sm:grid-cols-3 gap-y-3 sm:gap-y-3 sm:gap-x-[10px]";
const buttonPrimary =
  "self-stretch flex h-[41px] items-center justify-center gap-[1px] rounded-[6.75px] bg-[#3D5FD1] px-[16px] sm:px-[194px] py-[10px] text-white font-['Segoe_UI_Symbol'] text-[12px] sm:text-[14px] leading-[18px] sm:leading-[21px] font-normal transition-colors hover:bg-[#2F4FB6] active:bg-[#2948A8]";

const backButtonCls =
  "mt-2 inline-flex w-full items-center justify-center gap-[1px] text-center whitespace-nowrap font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[16px] sm:leading-[17.5px] font-normal text-[#3D5FD1] hover:underline underline-offset-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3D5FD1]/20";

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

const CurrencyInput = ({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { className?: string }) => {
  const borderClass = className?.includes('border-red-500') ? 'border-red-500' : 'border-[#E5E7EB]';

  return (
    <div className={`flex h-[33px] overflow-hidden rounded-[6.75px] border ${borderClass} bg-white`}>
      {/* left prefix cell */}
      <span className="flex w-[32px] items-center justify-center border-r border-[#E5E7EB] bg-[#F9FAFB] font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#99A1AF]">
        $
      </span>
      {/* input */}
      <input
        {...props}
        inputMode="decimal"
        className="h-full flex-1 border-0 bg-transparent px-3 font-['Segoe_UI_Symbol'] text-[13px] leading-[20px] text-[#717182] placeholder:text-[#99A1AF] outline-none"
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

export type PropertyInformationFormProps = {
  className?: string;
  onBack?: () => void;
  onContinue?: (data: PropertyData) => void;
};

const PropertyInformationForm: React.FC<PropertyInformationFormProps> = ({
  className,
  onBack,
  onContinue,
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
  const [errors, setErrors] = useState<Record<string, string>>({ /* Empty block */ });

  const validateForm = () => {
    const newErrors: Record<string, string> = { /* Empty block */ };
    const currentYear = new Date().getFullYear();

    // Address validation
    const addressError = validateRequired(formData.address, "Property address")
      || validateMinLength(formData.address, 10, "Property address");
    if (addressError) {
      newErrors.address = addressError === "Property address is required"
        ? addressError
        : "Please enter a complete address";
    }

    // Ownership status validation
    const ownershipError = validateRequired(formData.ownershipStatus, "Ownership status");
    if (ownershipError) newErrors.ownershipStatus = ownershipError;

    // Building use validation
    const buildingUseError = validateRequired(formData.buildingUse, "Building use");
    if (buildingUseError) newErrors.buildingUse = buildingUseError;

    // Construction type validation
    const constructionError = validateRequired(formData.constructionType, "Construction type");
    if (constructionError) newErrors.constructionType = constructionError;

    // Year built validation
    if (!formData.yearBuilt.trim()) {
      newErrors.yearBuilt = "Year built is required";
    } else {
      const year = parseInt(formData.yearBuilt);
      if (isNaN(year) || year < 1800 || year > currentYear) {
        newErrors.yearBuilt = `Please enter a valid year between 1800 and ${currentYear} `;
      }
    }

    // Square footage validation
    if (!formData.squareFootage.trim()) {
      newErrors.squareFootage = "Square footage is required";
    } else {
      const sqft = parseFloat(formData.squareFootage.replace(/[,]/g, ''));
      if (isNaN(sqft) || sqft <= 0) {
        newErrors.squareFootage = "Please enter a valid square footage";
      } else if (sqft > 10000000) {
        newErrors.squareFootage = "Square footage seems too large";
      }
    }

    // Building value validation
    if (!formData.buildingValue.trim()) {
      newErrors.buildingValue = "Building value is required";
    } else {
      const value = parseFloat(formData.buildingValue.replace(/[,$]/g, ''));
      if (isNaN(value) || value <= 0) {
        newErrors.buildingValue = "Please enter a valid building value";
      } else if (value < 1000) {
        newErrors.buildingValue = "Building value must be at least $1,000";
      }
    }

    // Contents value validation
    if (!formData.contentsValue.trim()) {
      newErrors.contentsValue = "Contents value is required";
    } else {
      const value = parseFloat(formData.contentsValue.replace(/[,$]/g, ''));
      if (isNaN(value) || value < 0) {
        newErrors.contentsValue = "Please enter a valid contents value";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: keyof PropertyData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    let value = e.target.value;

    // Input filtering for specific fields
    if (field === 'yearBuilt') {
      // Only allow digits for year
      value = value.replace(/[^0-9]/g, '');
      if (value.length > 4) value = value.slice(0, 4);
    } else if (field === 'squareFootage') {
      // Only allow digits and commas for square footage
      value = value.replace(/[^0-9,]/g, '');
      // Format with commas
      const num = value.replace(/,/g, '');
      if (num && !isNaN(Number(num))) {
        value = Number(num).toLocaleString('en-US');
      }
    } else if (field === 'buildingValue' || field === 'contentsValue') {
      // Only allow digits, commas, and decimal points for currency
      value = value.replace(/[^0-9,.]/g, '');
      // Format with commas (basic formatting)
      const parts = value.split('.');
      if (parts[0]) {
        parts[0] = parts[0].replace(/,/g, '');
        if (!isNaN(Number(parts[0]))) {
          parts[0] = Number(parts[0]).toLocaleString('en-US');
        }
      }
      value = parts.join('.');
    }

    setFormData(prev => ({ ...prev, [field]: value }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }));
    }
  };

  const handleSubmit = () => {
    if (validateForm()) {
      onContinue?.(formData);
    }
  };

  const getInputClass = (fieldName: string) => {
    return errors[fieldName] ? inputBase.replace("border-[#E5E7EB]", "border-red-500") : inputBase;
  };

  const getSelectClass = (fieldName: string) => {
    return errors[fieldName] ? selectBase1.replace("border-[#E5E7EB]", "border-red-500") : selectBase1;
  };

  const getTextareaClass = (fieldName: string) => {
    return errors[fieldName] ? textareaBase.replace("border-[#E5E7EB]", "border-red-500") : textareaBase;
  };

  return (
    <div className={["bg-[#F7F9FC]", className].filter(Boolean).join(" ")}>
      {/* Title + Subtitle */}
      <div className="mx-auto max-w-[760px] px-4 pt-8 text-center">
        <h1 className="self-stretch text-center font-normal font-['Segoe UI Symbol'] text-[20px] leading-[24px] sm:text-[24px] sm:leading-[28px] lg:text-[31.5px] lg:leading-[35px] text-[#101828]">
          Property Information
        </h1>
        <p className="mt-2 flex items-center justify-center gap-1 text-center font-normal font-['Segoe UI Symbol'] text-[11px] sm:text-[12.3px] leading-[16px] sm:leading-[17.5px] text-[#009689]">
          Property details and construction information
        </p>
      </div>

      {/* Card */}
      <div className="mx-auto mt-1 max-w-[588px] px-4 pb-10">
        <div className={cardBase + " px-4 sm:px-[28px] pt-[16px] sm:pt-[22px] pb-[14px] sm:pb-[18px]"}>
          {/* Property Address(es) */}
          <div className={fieldContainer}>
            <label className={labelBase}>
              Property Address(es)
              <InfoTip text="to Send quotes &amp; Documents" />
            </label>
            <textarea
              className={getTextareaClass("address")}
              placeholder="Enter property address(es) - if multiple locations, list all addresses"
              value={formData.address}
              onChange={handleInputChange("address")}
            />
            {errors.address && <p className="mt-1 text-[11px] text-red-500">{errors.address}</p>}
          </div>

          {/* Ownership Status / Building Use */}
          <div className={row + " mt-1"}>
            <div className={fieldContainer}>
              <label className={labelBase}>
                Ownership Status
                <InfoTip text="to Send quotes &amp; Documents" />
              </label>
              <div className={selectContainer + ""}>
                <select
                  className={getSelectClass("ownershipStatus")}
                  value={formData.ownershipStatus}
                  onChange={handleInputChange("ownershipStatus")}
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
              {errors.ownershipStatus && <p className="mt-1 text-[11px] text-red-500">{errors.ownershipStatus}</p>}
            </div>

            <div className={fieldContainer}>
              <label className={labelBase}>Building Use</label>
              <div className={selectContainer}>
                <select
                  className={getSelectClass("buildingUse")}
                  value={formData.buildingUse}
                  onChange={handleInputChange("buildingUse")}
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
              {errors.buildingUse && <p className="mt-1 text-[11px] text-red-500">{errors.buildingUse}</p>}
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
                  className={getSelectClass("constructionType")}
                  value={formData.constructionType}
                  onChange={handleInputChange("constructionType")}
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
              {errors.constructionType && <p className="mt-1 text-[11px] text-red-500">{errors.constructionType}</p>}
            </div>

            <div className={fieldContainer}>
              <label className={labelBase}>Year Built</label>
              <input
                className={getInputClass("yearBuilt")}
                placeholder="e.g. 2020"
                value={formData.yearBuilt}
                onChange={handleInputChange("yearBuilt")}
              />
              {errors.yearBuilt && <p className="mt-1 text-[11px] text-red-500">{errors.yearBuilt}</p>}
            </div>

            <div className={fieldContainer}>
              <label className={labelBase}>Square Footage</label>
              <input
                className={getInputClass("squareFootage")}
                placeholder="Enter Footage"
                value={formData.squareFootage}
                onChange={handleInputChange("squareFootage")}
              />
              {errors.squareFootage && <p className="mt-1 text-[11px] text-red-500">{errors.squareFootage}</p>}
            </div>
          </div>

          {/* Values */}
          <div className={row + " mt-1 w-full"}>
            <div className={fieldContainer}>
              <label className={labelBase}>Building Replacement Value</label>
              <CurrencyInput
                placeholder="Enter amount"
                value={formData.buildingValue}
                onChange={handleInputChange("buildingValue")}
                className={errors.buildingValue ? "border-red-500" : ""}
              />
              {errors.buildingValue && <p className="mt-1 text-[11px] text-red-500">{errors.buildingValue}</p>}
            </div>
            <div className={fieldContainer}>
              <label className={labelBase}>Contents/Inventory Value</label>
              <CurrencyInput
                placeholder="Enter amount"
                value={formData.contentsValue}
                onChange={handleInputChange("contentsValue")}
                className={errors.contentsValue ? "border-red-500" : ""}
              />
              {errors.contentsValue && <p className="mt-1 text-[11px] text-red-500">{errors.contentsValue}</p>}
            </div>
          </div>

          {/* CTA */}
          <div className="mt-2 w-full">
            <button type="button" onClick={handleSubmit} className={buttonPrimary}>
              <span className="font-normal whitespace-nowrap">
                <span className="hidden sm:inline">Save & Continue</span>
                <span className="sm:hidden">Continue</span>
              </span>
              <ArrowRight size={16} />
            </button>

            <button type="button" onClick={onBack} className={backButtonCls}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 18"
                className="w-[17px] sm:w-[19px] h-[16px] sm:h-[18px] aspect-[19/18] fill-[#3D5FD1]"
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
  );
};

export default memo(PropertyInformationForm);
