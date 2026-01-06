import React, { memo, useCallback, useMemo, useState } from "react";
import { Plus, Pencil, ArrowRight } from "lucide-react";

/* =====================================
   Types
   ===================================== */
type Usage = "Personal" | "Commute" | "Business";
type History = "Clean" | "Accidents" | "Violations";
type Level = "Basic" | "Standard" | "Full Coverage";
type Addon = "Roadside Assist" | "Rental Car" | "Gap Coverage";

type FormErrors = {
  usage?: string;
  history?: string;
  level?: string;
};

type CarData = {
  make?: string;
  model?: string;
  trim?: string;
  fuelType?: string;
  year?: string;
  licensePlate?: string;
  state?: string;
};

type Props = {
  onBack?: () => void;
  onContinue?: (data: {
    usage: Usage;
    history: History;
    level: Level;
    addons: Addon[];
  }) => void;
  carData?: CarData;
  onEditVehicle?: () => void;
};

/* =====================================
   Shared UI atoms (memoized)
   ===================================== */

const CarFoundCard = memo(({ carData, onEdit }: { carData?: CarData; onEdit?: () => void }) => {
  const carName = carData?.make && carData?.model ? `${carData.make} ${carData.model}` : 'Toyota Camry';
  const carDetails = [
    carData?.trim,
    carData?.fuelType,
    carData?.year,
    carData?.licensePlate,
    carData?.state
  ].filter(Boolean).join(' · ') || 'XSE · Petrol · 2022 · 6TRJ244 · California';

  return (
    <div className="shadow-[0_8px_10px_-6px_rgba(0,0,0,0.10)] flex w-full sm:w-[360px] p-4 sm:p-5 flex-col items-start rounded-[12.75px] border border-[#E5E7EB] bg-white">
      <div className="flex items-start justify-between gap-4 w-full">
        <div className="flex p-[5px] items-center gap-[10px] rounded-[50px]">
          <div>
            <div className="flex items-center gap-2">
              <svg
                viewBox="0 0 18 17"
                aria-hidden="true"
                className="w-[16.159px] h-[15.31px] shrink-0 text-[#009689]"
                fill="none"
              >
                <path
                  d="M2.57725 4.77C2.5915 5.4522 2.19915 6.3765 1.689 6.8589C1.21591 7.30776 0.950195 7.91614 0.950195 8.55045C0.950195 9.18476 1.21591 9.79314 1.689 10.242C2.1925 10.7181 2.563 11.5425 2.57725 12.2148C2.59055 12.8106 2.8366 13.4028 3.31635 13.8573C3.75897 14.2775 4.35108 14.5262 4.97695 14.5548C5.7284 14.5908 6.7126 15.0039 7.2446 15.5088C7.7184 15.957 8.36058 16.2087 9.03013 16.2087C9.69968 16.2087 10.3419 15.957 10.8157 15.5088C11.3477 15.0039 12.3319 14.5908 13.0833 14.5548C13.7092 14.5262 14.3013 14.2775 14.7439 13.8573C15.2051 13.421 15.4697 12.8322 15.4821 12.2148C15.4973 11.5425 15.8678 10.7181 16.3703 10.242C16.8434 9.79314 17.1091 9.18476 17.1091 8.55045C17.1091 7.91614 16.8434 7.30776 16.3703 6.8589C15.8611 6.3765 15.4678 5.4522 15.483 4.7709C15.4903 4.44865 15.4285 4.12835 15.3015 3.82934C15.1745 3.53033 14.9848 3.25882 14.7439 3.0312C14.4944 2.79418 14.195 2.60957 13.8652 2.4894C13.5353 2.36923 13.1825 2.31618 12.8297 2.3337C12.1514 2.3661 11.2954 2.0547 10.8157 1.5993C10.3418 1.15083 9.69944 0.898926 9.02965 0.898926C8.35987 0.898926 7.71749 1.15083 7.24365 1.5993C6.76485 2.0547 5.90795 2.3661 5.22965 2.3337C4.87693 2.3163 4.5243 2.36942 4.19467 2.48959C3.86503 2.60976 3.56578 2.79429 3.31635 3.0312C3.07558 3.25871 2.88596 3.53008 2.75893 3.82893C2.6319 4.12777 2.5701 4.4479 2.57725 4.77Z"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M5.2 8.7L8.0 10.6L11.5 5.9"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <p className="text-[#009689] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px]">
                We have found your car
              </p>
            </div>
            <h3 className="text-[#101828] text-left font-[Segoe_UI_Symbol] text-[17.227px] leading-[24.5px] ml-[20px]">
              {carName}
            </h3>
            <p className="text-[#717182] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] mt-1 ml-[20px]">
              {carDetails}
            </p>
          </div>
        </div>
        <button onClick={onEdit} className="p-1 text-[#3D5FD1] hover:text-[#2b49a8] flex-shrink-0">
          <Pencil className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
});

/* ----
   Choice controls
   ---- */
const RadioPill = memo(
  ({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) => (
    <button
      type="button"
      onClick={onChange}
      className={`flex h-[33px] w-full items-center justify-between px-[11px] py-[6px] rounded-[6.75px] border ${
        checked ? "border-[#3D5FD1] ring-2 ring-[#3D5FD1]/20 bg-white" : "border-[#F3F3F5] bg-[#F9FAFB]"
      }`}
    >
      <span
        className={`font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] ${
          checked ? "text-[#3D5FD1]" : "text-[#717182]"
        }`}
      >
        {label}
      </span>
      <span
        className={`w-4 h-4 rounded-full border flex items-center justify-center ${
          checked ? "border-[#3D5FD1]" : "border-[#CBD5E1]"
        }`}
        aria-hidden
      >
        <span className={`w-2.5 h-2.5 rounded-full ${checked ? "bg-[#3D5FD1]" : "bg-transparent"}`} />
      </span>
    </button>
  )
);

const CoverageRow = memo(
  ({
    title,
    subtitle,
    // price,
    checked,
    onChange,
  }: {
    title: string;
    subtitle: string;
    // price: string;
    checked: boolean;
    onChange: () => void;
  }) => (
    <div
      role="button"
      tabIndex={0}
      onClick={onChange}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onChange();
        }
      }}
      className={`flex w-full max-w-[532px] items-center gap-[10px] py-[8px] px-[18px] rounded-[10px] border bg-white text-left ${
        checked ? "border-[#3D5FD1] ring-2 ring-[#3D5FD1]/20" : "border-[#E5E7EB]"
      }`}
    >
      <div className="flex items-start gap-3 flex-1">
        <span
          aria-hidden
          className={`mt-1 w-4 h-4 rounded-full border flex items-center justify-center ${
            checked ? "border-[#3D5FD1]" : "border-[#CBD5E1]"
          }`}
        >
          <span className={`w-2.5 h-2.5 rounded-full ${checked ? "bg-[#3D5FD1]" : "bg-transparent"}`} />
        </span>

        <div>
          <div className="text-[#0A0A0A] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px]">
            {title}
          </div>
          <div className="text-[#717182] font-[Segoe_UI_Symbol] text-[11.723px] leading-[17.5px]">
            {subtitle}
          </div>
        </div>
      </div>

      {/* Price chip turns blue when checked */}
      {/* <span
        className={`inline-flex h-[19px] pt-[2px] pr-[8px] pb-[3px] pl-[8px] items-start gap-[9px] rounded-[20px] border text-center font-[Segoe_UI_Symbol] text-[10.5px] leading-[14px] transition-colors ${
          checked ? "bg-[#3D5FD1] text-white border-[#3D5FD1]" : "bg-white text-[#101828] border-[#E5E7EB]"
        }`}
      >
        {price}
      </span> */}
    </div>
  )
);

/* ----
   Add-on tile — 58px tall card (matches reference)
   ---- */
const AddonTile = memo(
  ({
    label,
    caption,
    // price,
    checked,
    onToggle,
  }: {
    label: string;
    caption: string;
    price: string;
    checked: boolean;
    onToggle: () => void;
  }) => (
    <button
  type="button"
  onClick={onToggle}
  className={`flex h-[58px] w-full items-start rounded-[12px] border bg-white
              pl-[8px] pr-[10px] py-[6px] transition-all
              ${checked ? "border-[#3D5FD1] ring-2 ring-[#3D5FD1]/20"
                        : "border-[#E5E7EB] hover:border-[#3D5FD1] hover:ring-1 hover:ring-[#3D5FD1]/20"}`}
>
  {/* Checkbox */}
  <span className="shrink-0 mr-[10px] mt-[1px]">
    <span
      className={`grid place-items-center w-[18px] h-[18px] rounded-[3px] border
                  ${checked ? "border-[#3D5FD1] bg-[#3D5FD1]"
                            : "border-[#CBD5E1] bg-white"}`}
      aria-hidden
    >
      {checked && (
        <svg viewBox="0 0 16 16" className="w-[12px] h-[12px] text-white" fill="none">
          <path d="M3.5 8.5l2.5 2.5 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </span>
  </span>

  {/* Text block */}
  <div className="flex-1 text-left leading-none">
    <div className="text-[#101828] font-[Segoe_UI_Symbol] text-[11.723px] font-normal leading-[17.5px]">
      {label}
    </div>
    <div className="text-[#717182] font-[Segoe_UI_Symbol] text-[10.5px] font-normal leading-[17.06px] -mt-[2px]">
      {caption}
    </div>
    {/* <div className="text-[#3D5FD1] font-[Segoe_UI_Symbol] text-[10.5px] font-normal leading-[17.06px] -mt-[2px]">
      {price}
    </div> */}
  </div>
</button>

  )
);

/* =====================================
   Page Component
   ===================================== */
const CoveragePreferences: React.FC<Props> = ({ onBack, onContinue, carData, onEditVehicle }) => {
  const usageOptions: Usage[] = useMemo(() => ["Personal", "Commute", "Business"], []);
  const historyOptions: History[] = useMemo(() => ["Clean", "Accidents", "Violations"], []);

  const [usage, setUsage] = useState<Usage>("Personal");
  const [history, setHistory] = useState<History>("Clean");
  const [level, setLevel] = useState<Level>("Standard");
  const [addons, setAddons] = useState<Record<Addon, boolean>>({
    "Roadside Assist": true,
    "Rental Car": false,
    "Gap Coverage": false,
  });
  const [errors, setErrors] = useState<FormErrors>({ /* Empty block */ });
  const [touched, setTouched] = useState<Record<string, boolean>>({ /* Empty block */ });

  const toggleAddon = useCallback((key: Addon) => {
    setAddons((s) => ({ ...s, [key]: !s[key] }));
  }, []);

  const validateForm = useCallback((): FormErrors => {
    const newErrors: FormErrors = { /* Empty block */ };
    
    if (!usage) newErrors.usage = "Please select how you use your car";
    if (!history) newErrors.history = "Please select your driving history";
    if (!level) newErrors.level = "Please select a coverage level";
    
    return newErrors;
  }, [usage, history, level]);

  const handleFieldTouch = useCallback((field: string) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    const newErrors = validateForm();
    setErrors(newErrors);
  }, [validateForm]);

  const handleContinue = useCallback(() => {
    const newErrors = validateForm();
    setErrors(newErrors);
    setTouched({ usage: true, history: true, level: true });
    
    if (Object.keys(newErrors).length === 0) {
      const selectedAddons = (Object.keys(addons) as Addon[]).filter((k) => addons[k]);
      onContinue?.({ usage, history, level, addons: selectedAddons });
    }
  }, [addons, history, level, onContinue, usage, validateForm]);

  const isFormValid = useMemo(() => {
    const formErrors = validateForm();
    return Object.keys(formErrors).length === 0;
  }, [validateForm]);

  return (
    <div className="max-w-[1316px] mx-auto px-4 sm:px-6">
      <div className="pt-6 sm:pt-2 " />
      <h1 className="mt-1 ml-[110px]  text-center text-[#101828] font-['Segoe_UI_Symbol'] text-[24px] sm:text-[28px] lg:text-[31.5px] leading-[28px] sm:leading-[32px] lg:leading-[35px] font-normal">
        Choose your coverage preferences
      </h1>

      <div className="mt-6 md:mt-8 flex flex-col lg:flex-row gap-6 lg:gap-8">
        {/* Left Rail */}
        <div className="lg:w-[300px] xl:w-[350px] flex-shrink-0">
          <CarFoundCard carData={carData} onEdit={onEditVehicle} />
        </div>

        {/* Main Content */}
        <div className="flex-1 max-w-[600px] lg:max-w-none">
          <div className="w-full max-w-[588px] rounded-[12.75px] border border-[#E5E7EB] bg-white shadow-[0_8px_10px_-6px_rgba(0,0,0,0.10)] p-4 sm:p-[28px]">
            {/* Usage */}
            <div className="space-y-2">
              <div className="text-[#364153] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] self-stretch">
                How do you primarily use your car?
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {usageOptions.map((u) => (
                  <RadioPill 
                    key={u} 
                    label={u} 
                    checked={usage === u} 
                    onChange={() => {
                      setUsage(u);
                      handleFieldTouch('usage');
                    }} 
                  />
                ))}
              </div>
              {touched.usage && errors.usage && (
                <div className="text-[#DC2626] font-[Segoe_UI_Symbol] text-[11px] leading-[15px] mt-1">
                  {errors.usage}
                </div>
              )}
            </div>

            {/* History */}
            <div className="mt-5 space-y-2">
              <div className="text-[#364153] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] self-stretch">
                Driving History
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {historyOptions.map((h) => (
                  <RadioPill 
                    key={h} 
                    label={h} 
                    checked={history === h} 
                    onChange={() => {
                      setHistory(h);
                      handleFieldTouch('history');
                    }} 
                  />
                ))}
              </div>
              {touched.history && errors.history && (
                <div className="text-[#DC2626] font-[Segoe_UI_Symbol] text-[11px] leading-[15px] mt-1">
                  {errors.history}
                </div>
              )}
            </div>

            {/* Coverage Level */}
            <div className="mt-5 space-y-3">
              <div className="text-[#364153] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] self-stretch">
                Coverage Level
              </div>
              <CoverageRow
                title="Basic"
                subtitle="State minimum"
                // price="+ $15/mo"
                checked={level === "Basic"}
                onChange={() => {
                  setLevel("Basic");
                  handleFieldTouch('level');
                }}
              />
              <CoverageRow
                title="Standard"
                subtitle="Recommended coverage amounts"
                // price="+ $25/mo"
                checked={level === "Standard"}
                onChange={() => {
                  setLevel("Standard");
                  handleFieldTouch('level');
                }}
              />
              <CoverageRow
                title="Full Coverage"
                subtitle="Maximum protection"
                // price="+ $55/mo"
                checked={level === "Full Coverage"}
                onChange={() => {
                  setLevel("Full Coverage");
                  handleFieldTouch('level');
                }}
              />
              {touched.level && errors.level && (
                <div className="text-[#DC2626] font-[Segoe_UI_Symbol] text-[11px] leading-[15px] mt-1">
                  {errors.level}
                </div>
              )}
            </div>

            {/* Add-ons */}
            <div className="mt-5 space-y-2">
              <div className="flex items-center gap-2 text-[#3D5FD1]">
                <Plus className="w-5 h-5 aspect-square" />
                <span className="text-[#101828] font-[Segoe_UI_Symbol] text-[12.3px] leading-normal self-stretch">
                  Optional Add-ons
                </span>
              </div>

              {/* Three 58px cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <AddonTile
                  label="Roadside Assist"
                  caption="24/7 towing"
                  price="+ $8/mo"
                  checked={!!addons["Roadside Assist"]}
                  onToggle={() => toggleAddon("Roadside Assist")}
                />
                <AddonTile
                  label="Rental Car"
                  caption="Coverage"
                  price="+ $6/mo"
                  checked={!!addons["Rental Car"]}
                  onToggle={() => toggleAddon("Rental Car")}
                />
                <AddonTile
                  label="Gap Coverage"
                  caption="Loan protection"
                  price="+ $12/mo"
                  checked={!!addons["Gap Coverage"]}
                  onToggle={() => toggleAddon("Gap Coverage")}
                />
              </div>
            </div>

            {/* Actions */}
            <div className="mt-[13px]">
              <button
                type="button"
                onClick={handleContinue}
                disabled={!isFormValid}
                className={`text-white font-[Segoe_UI_Symbol] text-[14px] font-normal leading-[21px] flex h-[41px] px-4 sm:px-[194px] py-[10px] justify-center items-center gap-[3px] self-stretch rounded-[6.75px] w-full transition ${
                  isFormValid 
                    ? "bg-[#3D5FD1] hover:bg-[#3453bf] active:bg-[#2d49ab]" 
                    : "bg-[#9CA3AF] cursor-not-allowed"
                }`}
              >
                Continue  <ArrowRight className="w-[16px] h-[16px] mt-0.7" strokeWidth={3.5} />
              </button>
              <div className="text-center">
                <button
                  type="button"
                  onClick={onBack}
                  className="mt-2 inline-flex items-center gap-1.5  hover:text-[#3D5FD1]  text-[#3D5FD1] text-center font-[Segoe_UI_Symbol] text-[12.3px] font-normal leading-[17.5px]"
                >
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
  );
};

export default memo(CoveragePreferences);
