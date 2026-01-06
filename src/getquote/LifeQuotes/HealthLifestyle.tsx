/* eslint-disable @typescript-eslint/no-unused-vars */
import { ArrowRight } from 'lucide-react';
import React, { useMemo, useState } from 'react';

const healthOptions = ['Diabetes', 'Heart Disease', 'High Blood Pressure', 'Stroke', 'None'];
const familyOptions = ['Diabetes', 'Heart Disease', 'Cancer', 'Stroke', 'Alzheimer’s', 'None'];

type Errors = {
  height?: string;
  weight?: string;
  tobaccoUse?: string;
  health?: string;
  family?: string;
  occupation?: string;
  foreignTravel?: string;
};

type HealthData = {
  height: string;
  weight: string;
  tobaccoUse: string;
  healthConditions: string;
  lifestyle: string;
};

const HealthLifestyle: React.FC<{ onBack: () => void; onNext: (data?: HealthData) => void }> = ({ onBack, onNext }) => {
  const [tobaccoUse, setTobaccoUse] = useState('');
  const [foreignTravel, setForeignTravel] = useState('');
  const [selectedHealth, setSelectedHealth] = useState<string[]>([]);
  const [selectedFamily, setSelectedFamily] = useState<string[]>([]);

  // local inputs
  const [heightFeet, setHeightFeet] = useState<string>('0 ft');
  const [heightInches, setHeightInches] = useState<string>('0 Inches');
  const [weightValue, setWeightValue] = useState<string>('0');
  const [weightUnit, setWeightUnit] = useState<string>('Lbs');
  const [medications, setMedications] = useState<string>('');
  const [occupation, setOccupation] = useState<string>('');
  const [errors, setErrors] = useState<Errors>({ /* Empty block */ });

  const toggleSelect = (option: string, setFn: React.Dispatch<React.SetStateAction<string[]>>, _selected: string[]) => {
    setFn((prev) => (prev.includes(option) ? prev.filter((item) => item !== option) : [...prev, option]));
  };

  const feetValue = useMemo(() => {
    const n = parseInt((heightFeet || '0').toString(), 10);
    return Number.isFinite(n) ? n : 0;
  }, [heightFeet]);

  const inchValue = useMemo(() => {
    const n = parseInt((heightInches || '0').toString(), 10);
    return Number.isFinite(n) ? n : 0;
  }, [heightInches]);

  const numericWeight = useMemo(() => {
    const n = parseFloat(weightValue);
    return Number.isFinite(n) ? n : 0;
  }, [weightValue]);

  const validate = (): boolean => {
    const nextErrors: Errors = { /* Empty block */ };
    
    // Height validation
    if (feetValue === 0 && inchValue === 0) {
      nextErrors.height = 'Please select your height.';
    } else {
      const totalInches = feetValue * 12 + inchValue;
      if (totalInches < 36) nextErrors.height = 'Height must be at least 3 feet.';
      if (totalInches > 96) nextErrors.height = 'Height cannot exceed 8 feet.';
    }
    
    // Weight validation
    if (numericWeight <= 0) {
      nextErrors.weight = 'Please enter a valid weight.';
    } else {
      const minWeight = weightUnit === 'Kgs' ? 20 : 45;
      const maxWeight = weightUnit === 'Kgs' ? 300 : 660;
      if (numericWeight < minWeight) {
        nextErrors.weight = `Weight must be at least ${minWeight} ${weightUnit}.`;
      }
      if (numericWeight > maxWeight) {
        nextErrors.weight = `Weight cannot exceed ${maxWeight} ${weightUnit}.`;
      }
    }
    
    // Tobacco use validation
    if (!tobaccoUse) nextErrors.tobaccoUse = 'Please select an option.';
    
    // Health conditions validation
    if (selectedHealth.length === 0) {
      nextErrors.health = 'Select at least one option (choose "None" if none apply).';
    } else if (selectedHealth.includes('None') && selectedHealth.length > 1) {
      nextErrors.health = 'You selected "None" along with other conditions. Please choose either "None" or specific conditions.';
    }
    
    // Family history validation
    if (selectedFamily.includes('None') && selectedFamily.length > 1) {
      nextErrors.family = 'You selected "None" along with other conditions. Please choose either "None" or specific conditions.';
    }
    
    // Occupation validation
    if (!occupation.trim()) {
      nextErrors.occupation = 'Please enter your occupation.';
    } else if (occupation.trim().length < 2) {
      nextErrors.occupation = 'Occupation must be at least 2 characters.';
    } else if (!/^[a-zA-Z\s\-/&]+$/.test(occupation.trim())) {
      nextErrors.occupation = 'Occupation can only contain letters, spaces, hyphens, slashes, and ampersands.';
    }
    
    // Foreign travel validation
    if (!foreignTravel) nextErrors.foreignTravel = 'Please select an option.';
    
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  // Live validation helpers
  const clearError = (field: keyof Errors) => {
    if (errors[field]) {
      setErrors(prev => {
        const { [field]: _, ...rest } = prev;
        return rest;
      });
    }
  };

  const handleContinue = () => {
    if (validate()) {
      const healthData: HealthData = {
        height: `${feetValue}'${inchValue}"`,
        weight: `${numericWeight} ${weightUnit}`,
        tobaccoUse: tobaccoUse,
        healthConditions: selectedHealth.join(', '),
        lifestyle: selectedFamily.join(', ')
      };
      onNext(healthData);
    } else {
      const firstErrorKey = Object.keys(errors)[0];
      if (firstErrorKey) {
        const idMap: Record<string, string> = {
          height: 'height-feet',
          weight: 'weight-value',
          tobaccoUse: '',
          health: '',
          family: '',
          occupation: '',
          foreignTravel: '',
        };
        const elId = idMap[firstErrorKey];
        if (elId) {
          const el = document.getElementById(elId);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    }
  };

  return (
    <div className="bg-[#F9FAFB] min-h-screen py-3 sm:py-4">
      {/* Title */}
      <div className="text-center mb-3 sm:mb-2 px-3">
        <h2 className="text-[#101828] text-center font-[Segoe_UI_Symbol] text-[22px] leading-[28px] sm:text-[28px] sm:leading-[32px] lg:text-[31.5px] lg:leading-[35px] font-normal self-stretch">
          Health & lifestyle
        </h2>
        <p className="text-[#4A5565] text-center font-[Segoe_UI_Symbol] text-[12.5px] leading-[18px] sm:text-[13.891px] sm:leading-[21px] font-normal mt-1">
          Your health and lifestyle information helps us provide accurate quotes.
        </p>
      </div>

      {/* Form Card */}
      <div className="mx-3 sm:mx-auto max-w-xl">
        <div className="flex p-4 sm:p-[28px] pt-[27px] flex-col items-start gap-[11px] self-stretch rounded-[12.75px] bg-white shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),_0_8px_10px_-6px_rgba(0,0,0,0.10)]">
          {/* Height + Weight (desktop-polished) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
            {/* HEIGHT */}
            <div className="w-full">
              <label
                htmlFor="height-feet"
                className="block text-[#364153] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal mb-1"
              >
                Height
              </label>

              {/* Inline feet + inches on desktop with matched control heights */}
              <div className="flex gap-2">
                {/* Feet */}
                <div className="relative flex-1">
                  <select
                    id="height-feet"
                    className={`w-full text-sm text-gray-700 h-[40px] sm:h-[33px] px-[11.5px] pr-[32px] rounded-[6.75px] border
                    ${errors.height ? 'border-red-500' : 'border-[#E5E7EB]'} bg-white appearance-none`}
                    value={heightFeet}
                    onChange={(e) => {
                      setHeightFeet(e.target.value);
                      clearError('height');
                    }}
                    aria-invalid={!!errors.height}
                  >
                    {Array.from({ length: 8 }, (_, i) => (
                      <option key={i}>{i} ft</option>
                    ))}
                  </select>
                  <svg
                    className="pointer-events-none absolute right-[11.5px] top-1/2 -translate-y-1/2 text-[#717182]"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
                  </svg>
                </div>

                {/* Inches */}
                <div className="relative flex-1">
                  <select
                    id="height-inches"
                    className={`w-full text-sm text-gray-700 h-[40px] sm:h-[33px] px-[11.5px] pr-[32px] rounded-[6.75px] border
                    ${errors.height ? 'border-red-500' : 'border-[#E5E7EB]'} bg-white appearance-none`}
                    value={heightInches}
                    onChange={(e) => {
                      setHeightInches(e.target.value);
                      clearError('height');
                    }}
                    aria-invalid={!!errors.height}
                  >
                    {Array.from({ length: 12 }, (_, i) => (
                      <option key={i}>{i} Inches</option>
                    ))}
                  </select>
                  <svg
                    className="pointer-events-none absolute right-[11.5px] top-1/2 -translate-y-1/2 text-[#717182]"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
                  </svg>
                </div>
              </div>

              {errors.height && <p className="mt-1 text-[12px] text-red-600">{errors.height}</p>}
            </div>

            {/* WEIGHT */}
            <div className="w-full">
              <label
                htmlFor="weight-value"
                className="block text-[#364153] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal mb-1"
              >
                Weight
              </label>

              {/* Single-row input + unit select with identical heights */}
              <div
                className={`w-full inline-flex items-stretch rounded-[6.75px] border bg-white
                ${errors.weight ? 'border-red-500' : 'border-[#E5E7EB]'}`}
              >
                <input
                  id="weight-value"
                  type="number"
                  value={weightValue}
                  onChange={(e) => {
                    setWeightValue(e.target.value);
                    clearError('weight');
                  }}
                  className="flex-1 min-w-0 px-3 text-sm text-gray-700 outline-none h-[40px] sm:h-[33px]
                    appearance-none
                    [&::-webkit-outer-spin-button]:appearance-none
                    [&::-webkit-inner-spin-button]:appearance-none
                    [-moz-appearance:textfield]"
                  aria-invalid={!!errors.weight}
                />

                <div className="relative">
                  <select
                    id="weight-unit"
                    className="h-[40px] sm:h-[33px] pl-3 pr-[32px] text-sm text-gray-700 bg-white outline-none rounded-r-[6.75px] appearance-none"
                    value={weightUnit}
                    onChange={(e) => {
                      setWeightUnit(e.target.value);
                      clearError('weight');
                    }}
                  >
                    <option>Lbs</option>
                    <option>Kgs</option>
                  </select>
                  <svg
                    className="pointer-events-none absolute right-[11.5px] top-1/2 -translate-y-1/2 text-[#717182]"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
                  </svg>
                </div>
              </div>

              {errors.weight && <p className="mt-1 text-[12px] text-red-600">{errors.weight}</p>}
            </div>
          </div>

          {/* ---- everything below stays the same as your version ---- */}

          {/* Tobacco Use */}
          <div className="w-full">
            <label className="block self-stretch text-[#364153] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal mb-1">
              Tobacco Use{' '}
              <span className="text-[#99A1AF] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal">
                (last 12 months)
              </span>
            </label>

            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mt-1">
              {['No', 'Yes'].map((opt) => (
                <label
                  key={opt}
                  className={`flex w-full sm:w-[255.5px] h-[40px] sm:h-[33px] px-[11px] pt-[6px] pb-[8px] pr-[10.5px] justify-between items-center rounded-[6.75px] border border-[#F3F3F5] bg-[#F9FAFB] cursor-pointer
                  ${tobaccoUse === opt ? 'text-white border-blue-600' : 'text-[#717182] hover:border-blue-400'}`}
                >
                  <input
                    type="radio"
                    name="tobacco"
                    className="hidden"
                    checked={tobaccoUse === opt}
                    onChange={() => {
                      setTobaccoUse(opt);
                      clearError('tobaccoUse');
                    }}
                  />
                  <span
                    className={`font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal
                  ${tobaccoUse === opt ? 'text-blue-700' : 'text-[#717182]'}`}
                  >
                    {opt}
                  </span>

                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-[22px] h-[22px] sm:w-[19px] sm:h-[19px] shrink-0">
                    <circle
                      cx="12"
                      cy="12"
                      r="9"
                      className={tobaccoUse === opt ? 'stroke-blue-600 fill-none' : 'stroke-[#717182] fill-none'}
                      strokeWidth="2"
                    />
                    {tobaccoUse === opt && <circle cx="12" cy="12" r="5" className="fill-blue-600" />}
                  </svg>
                </label>
              ))}
            </div>
            {errors.tobaccoUse && <p className="mt-1 text-[12px] text-red-600">{errors.tobaccoUse}</p>}
          </div>

          {/* Major Health Conditions */}
          <div className="w-full">
            <label className="block text-[#364153] font-[Segoe_UI_Symbol] text-[12.3px] not-italic font-normal leading-[17.5px] self-stretch mb-2">
              Major Health Conditions
            </label>
            <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 gap-3">
              {healthOptions.map((cond) => {
                const checked = selectedHealth.includes(cond);
                const id = `health-${cond.replace(/\s+/g, '-').toLowerCase()}`;

                return (
                  <label
                    key={cond}
                    htmlFor={id}
                    className={`flex w-full md:w-[174px] h-[40px] sm:h-[33px] items-center rounded-[6.75px] border bg-white px-3 gap-2 cursor-pointer
                    ${checked
                        ? cond === 'None'
                          ? 'border-teal-500 text-teal-600'
                          : 'border-blue-500 text-blue-600'
                        : 'border-[#E5E7EB]  hover:border-blue-400 text-[var(--InsuranceBorder-River-Bed,#4A5565)] font-[var(--font-family-Font-1,"Segoe UI Symbol")] text-[13.891px] not-italic font-[var(--font-weight-400,400)] leading-[21px]'}
                    focus-within:ring-2 focus-within:ring-blue-300`}
                  >
                    <input
                      id={id}
                      type="checkbox"
                      className="sr-only"
                      checked={checked}
                      onChange={() => {
                        toggleSelect(cond, setSelectedHealth, selectedHealth);
                        clearError('health');
                      }}
                    />
                    <span
                      className={`inline-flex items-center justify-center w-[16px] h-[16px] sm:w-[14px] sm:h-[14px] rounded-[2px] border
                      ${checked ? (cond === 'None' ? 'border-teal-500 bg-teal-500' : 'border-blue-600 bg-blue-600') : 'border-gray-300 bg-white'}`}
                    >
                      <svg
                        viewBox="0 0 16 16"
                        className={`w-[18px] h-[18px] ${checked ? 'opacity-100' : 'opacity-0'}`}
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path d="M3.5 8.5l2.5 2.5 6-6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                    <span className="text-[12.3px] leading-[17.5px] font-[Segoe_UI_Symbol]">{cond}</span>
                  </label>
                );
              })}
            </div>
            {errors.health && <p className="mt-1 text-[12px] text-red-600">{errors.health}</p>}
          </div>

          {/* Family History */}
          <div className="w-full">
            <label className="block text-[#364153] font-[Segoe_UI_Symbol] text-[12.3px] not-italic font-normal leading-[17.5px] self-stretch mb-2">
              Family History
            </label>

            <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 gap-3">
              {familyOptions.map((cond) => {
                const checked = selectedFamily.includes(cond);
                const id = `family-${cond.replace(/\s+/g, '-').toLowerCase()}`;

                return (
                  <label
                    key={cond}
                    htmlFor={id}
                    className={`flex w-full md:w-[174px] h-[33px] sm:h-[33px] items-center rounded-[6.75px] border bg-white px-3 gap-2 cursor-pointer
                    ${checked
                        ? cond === 'None'
                          ? 'border-teal-500 text-teal-600'
                          : 'border-blue-500 text-blue-600'
                        : 'border-[#E5E7EB] hover:border-blue-400 text-[var(--InsuranceBorder-River-Bed,#4A5565)] font-[var(--font-family-Font-1,"Segoe UI Symbol")] text-[13.891px] not-italic font-[var(--font-weight-400,400)] leading-[21px]'}
                    focus-within:ring-2 focus-within:ring-blue-300`}
                  >
                    <input
                      id={id}
                      type="checkbox"
                      className="sr-only"
                      checked={checked}
                      onChange={() => {
                        toggleSelect(cond, setSelectedFamily, selectedFamily);
                        clearError('family');
                      }}
                    />
                    <span
                      className={`inline-flex items-center justify-center w-[16px] h-[16px] sm:w-[14px] sm:h-[14px] rounded-[2px] border
                      ${checked ? (cond === 'None' ? 'border-teal-500 bg-teal-500' : 'border-blue-600 bg-blue-600') : 'border-gray-300 bg-white'}`}
                    >
                      <svg
                        viewBox="0 0 16 16"
                        className={`w-[18px] h-[18px] ${checked ? 'opacity-100' : 'opacity-0'}`}
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path d="M3.5 8.5l2.5 2.5 6-6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                    <span className="text-[12.3px] leading-[17.5px] font-[Segoe_UI_Symbol]">{cond}</span>
                  </label>
                );
              })}
            </div>
            {errors.family && <p className="mt-1 text-[12px] text-red-600">{errors.family}</p>}
          </div>

          {/* Medications */}
          <div className="w-full col-span-full">
            <label className="block self-stretch [color:var(--InsuranceBorder-Oxford-Blue,var(--color-azure-27,_#364153))] [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')] text-[12.3px] font-normal leading-[17.5px] mb-1">
              Medications Taken <span className="[color:var(--InsuranceBorder-Gray-Chateau,var(--color-azure-64,_#99A1AF))]">(Optional)</span>
            </label>
            <input
              type="text"
              placeholder="Multivitamin, Prescription medications."
              value={medications}
              onChange={(e) => setMedications(e.target.value)}
              className="block w-full flex-1 min-w-0 placeholder:[color:var(--InsuranceBorder-Gray-Chateau,var(--color-azure-64,_#99A1AF))] text-[12.3px] font-normal leading-[17.5px] [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')] text-gray-700 pt-[9px] pb-[9px] pl-[11px] pr-4 sm:pr-8 lg:pr-16 xl:pr-[288px] rounded-[6.75px] border [border-color:var(--color-grey-91,_#E5E7EB)] [background:var(--color-white-solid,_#FFF)]"
            />
          </div>

          {/* Occupation & Travel */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
            <div>
              <label className="block [color:var(--InsuranceBorder-Oxford-Blue,var(--color-azure-27,_#364153))] [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')] text-[12.3px] not-italic font-normal leading-[17.5px] self-stretch mb-1">
                Occupation
              </label>
              <input
                type="text"
                placeholder="Software Developer/Marketing"
                value={occupation}
                onChange={(e) => {
                  setOccupation(e.target.value);
                  clearError('occupation');
                }}
                className="w-full text-left px-1 flex h-[40px] sm:h-[33px] items-center self-stretch py-[7.75px] pr-[59.75px] pl-[11.75px] rounded-[6.75px] border [border-color:var(--color-grey-91,_#E5E7EB)] [background:var(--color-white-solid,_#FFF)] placeholder:[color:var(--InsuranceBorder-Storm-Gray,var(--color-grey-48,_#717182))] placeholder:text-center placeholder:[font-family:var(--font-family-Font-1,_'Segoe UI Symbol')] placeholder:text-[12.3px] placeholder:font-normal"
              />
              {errors.occupation && <p className="mt-1 text-[12px] text-red-600">{errors.occupation}</p>}
            </div>

            <div>
              <label className="block [color:var(--InsuranceBorder-Oxford-Blue,var(--color-azure-27,_#364153))] [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')] text-[12.3px] not-italic font-normal leading-[17.5px] self-stretch mb-1">
                Foreign Travel Plans
              </label>

              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                {['No', 'Yes'].map((opt) => (
                  <label
                    key={opt}
                    className={`w-full cursor-pointer flex items-center justify-between h-[40px] sm:h-[33px] pt-[6px] pr-[10.75px] pb-[8px] pl-[11px] rounded-[6.75px] border [background:var(--color-grey-98,_#F9FAFB)] ${foreignTravel === opt ? 'border-blue-600 bg-blue-50' : '[border-color:var(--color-grey-96,_#F3F3F5)]'}`}
                  >
                    <input
                      type="radio"
                      name="travel"
                      className="sr-only"
                      checked={foreignTravel === opt}
                      onChange={() => {
                        setForeignTravel(opt);
                        clearError('foreignTravel');
                      }}
                    />
                    <span
                      className={`[font-family:var(--font-family-Font-1,_'Segoe UI Symbol')] text-[12.3px] not-italic font-normal leading-[17.5px] ${foreignTravel === opt ? 'text-blue-700' : '[color:var(--InsuranceBorder-Storm-Gray,var(--color-grey-48,_#717182))]'}`}
                    >
                      {opt}
                    </span>
                    <span
                      className={`inline-flex items-center justify-center rounded-full w-[22px] h-[22px] sm:w-[19px] sm:h-[18px] aspect-[19/18] border ${foreignTravel === opt ? 'border-[#3D5FD1]' : 'border-[#99A1AF]'}`}
                      aria-hidden
                    >
                      <span className={`rounded-full w-[10px] h-[10px] sm:w-[9px] sm:h-[9px] ${foreignTravel === opt ? 'bg-[#3D5FD1]' : 'bg-transparent'}`} />
                    </span>
                  </label>
                ))}
              </div>
              {errors.foreignTravel && <p className="mt-1 text-[12px] text-red-600">{errors.foreignTravel}</p>}
            </div>
          </div>

          {/* Buttons */}
          <div className="mt-4 w-full col-span-full">
            <div className="flex flex-col gap-3 w-full">
              <button
                type="button"
                onClick={handleContinue}
                className="w-full h-[46px] sm:h-[42px] rounded-[6.75px] [background:var(--color-azure-54,_#3D5FD1)] text-white flex items-center justify-center gap-1 px-6 hover:bg-blue-700 transition focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#3D5FD1]"
              >
                <span className="[font-family:var(--font-family-Font-1,_'Segoe UI Symbol')] text-[14px] leading-[21px] font-normal">
                  Continue
                </span>
                <ArrowRight className="w-5 h-4 text-white" strokeWidth={3.5} />
              </button>

              <button
                type="button"
                onClick={onBack}
                className="block w-full text-center sm:w-auto sm:self-center [color:var(--InsuranceBorder-Storm-Gray,var(--color-grey-48,_#717182))] [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')] text-[12.3px] not-italic font-normal leading-[17.5px] underline"
              >
                Back
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HealthLifestyle;
