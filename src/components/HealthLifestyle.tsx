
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

const HealthLifestyle: React.FC<{ onBack: () => void; onNext: () => void }> = ({ onBack, onNext }) => {
  const [tobaccoUse, setTobaccoUse] = useState('');
  const [foreignTravel, setForeignTravel] = useState('');
  const [selectedHealth, setSelectedHealth] = useState<string[]>([]);
  const [selectedFamily, setSelectedFamily] = useState<string[]>([]);

  // Added: local state for uncontrolled inputs (no visual/structural changes)
  const [heightFeet, setHeightFeet] = useState<string>('0 ft');
  const [heightInches, setHeightInches] = useState<string>('0 Inches');
  const [weightValue, setWeightValue] = useState<string>('0');
  const [weightUnit, setWeightUnit] = useState<string>('Lbs');
  const [medications, setMedications] = useState<string>('');
  const [occupation, setOccupation] = useState<string>('');
  const [errors, setErrors] = useState<Errors>({ /* Empty block */ });

  const toggleSelect = (option: string, setFn: React.Dispatch<React.SetStateAction<string[]>>, _selected: string[]) => {
    setFn((prev) =>
      prev.includes(option) ? prev.filter((item) => item !== option) : [...prev, option]
    );
  };

  // Helper: numeric parsers that work with existing option labels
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

  // Validation rules
  const validate = (): boolean => {
    const nextErrors: Errors = { /* Empty block */ };

    // Height: require at least a plausible height (not 0 ft 0 inches)
    if (feetValue === 0 && inchValue === 0) {
      nextErrors.height = 'Please select your height.';
    }

    // Weight: must be > 0
    if (numericWeight <= 0) {
      nextErrors.weight = 'Please enter a valid weight.';
    }

    // Tobacco required
    if (!tobaccoUse) {
      nextErrors.tobaccoUse = 'Please select an option.';
    }

    // Health: at least one; disallow "None" with others
    if (selectedHealth.length === 0) {
      nextErrors.health = 'Select at least one option (choose "None" if none apply).';
    } else if (selectedHealth.includes('None') && selectedHealth.length > 1) {
      nextErrors.health = 'You selected "None" along with other conditions. Please choose either "None" or specific conditions.';
    }

    // Family: optional, but disallow "None" with others
    if (selectedFamily.includes('None') && selectedFamily.length > 1) {
      nextErrors.family = 'You selected "None" along with other conditions. Please choose either "None" or specific conditions.';
    }

    // Occupation required
    if (!occupation.trim()) {
      nextErrors.occupation = 'Please enter your occupation.';
    }

    // Foreign travel required
    if (!foreignTravel) {
      nextErrors.foreignTravel = 'Please select an option.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleContinue = () => {
    if (validate()) {
      onNext();
    } else {
      // Optional: scroll to first error (no UI change, just behavior)
      const firstErrorKey = Object.keys(errors)[0];
      if (firstErrorKey) {
        // attempt to focus related element
        const idMap: Record<string, string> = {
          height: 'height-feet',
          weight: 'weight-value',
          tobaccoUse: '',
          health: '',
          family: '',
          occupation: '',
          foreignTravel: ''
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
    <div className="bg-[#F9FAFB] min-h-screen py-2">
      {/* Title */}
      <div className="text-center mb-2">
        <h2 className="text-[#101828] text-center font-[Segoe_UI_Symbol] text-[31.5px] leading-[35px] font-normal self-stretch">
          Health & lifestyle
        </h2>

        <p className="text-[#4A5565] text-center font-[Segoe_UI_Symbol] text-[13.891px] leading-[21px] font-normal mt-1">
          Your health and lifestyle information helps us provide accurate quotes.
        </p>
      </div>

      {/* Form Card */}
      <div className="flex p-[28px] pt-[27px] flex-col items-start gap-[11px] self-stretch rounded-[12.75px] bg-white shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),_0_8px_10px_-6px_rgba(0,0,0,0.10)] max-w-xl mx-auto px-2 py-2 space-y-2 pr-[28px] pb-[28px] pl-[28px]">
        {/* Height + Weight */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex gap-2 items-start">
            <div className="w-1/2">
              <label
                htmlFor="height-feet"
                className="text-[#364153] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal self-stretch mb-1"
              >
                Height
              </label>

              <div className="relative w-full">
                <select
                  id="height-feet"
                  className="w-full text-sm text-gray-700 flex h-[33px] px-[11.5px] pr-[32px] py-[6px] justify-between items-center flex-[1_0_0] rounded-[6.75px] border border-[#E5E7EB] bg-white appearance-none"
                  value={heightFeet}
                  onChange={(e) => setHeightFeet(e.target.value)}
                >
                  {Array.from({ length: 7 }, (_, i) => (
                    <option key={i}>{i} ft</option>
                  ))}
                </select>

                {/* Custom dropdown icon */}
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

            <div className="w-1/2 mt-6">
              <label htmlFor="height-inches" className="sr-only">
                Height (inches)
              </label>
              <div className="relative w-full">
                <select
                  id="height-inches"
                  className="w-full text-sm text-gray-700 flex h-[33px] px-[11.5px] pr-[32px] py-[6px] justify-between items-center flex-[1_0_0] rounded-[6.75px] border border-[#E5E7EB] bg-white appearance-none"
                  value={heightInches}
                  onChange={(e) => setHeightInches(e.target.value)}
                >
                  {Array.from({ length: 12 }, (_, i) => (
                    <option key={i}>{i} Inches</option> // 0..11
                  ))}
                </select>

                {/* Custom dropdown icon */}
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
          </div>

          <div className="w-full ">
            <label
              htmlFor="weight-value"
              className="text-[#364153] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal self-stretch"
            >
              Weight
            </label>

            <div className="w-full overflow-hidden flex h-[33px] px-[11.5px] py-[8px] justify-between items-center flex-[1_0_0] rounded-[6.75px] border border-[#E5E7EB] bg-white">
              {/* Number input without up/down arrows */}
              <input
                id="weight-value"
                type="number"
                value={weightValue}
                onChange={(e) => setWeightValue(e.target.value)}
                className="flex-1 px-3 py-2 text-sm text-gray-700 outline-none appearance-none
                 [&::-webkit-outer-spin-button]:appearance-none
                 [&::-webkit-inner-spin-button]:appearance-none
                 [-moz-appearance:textfield]"
              />

              {/* Custom dropdown with arrow */}
              <div className="relative">
                <label htmlFor="weight-unit" className="sr-only">
                  Weight Unit
                </label>
                <select
                  id="weight-unit"
                  className="px-3 pr-[32px] py-2 text-sm text-gray-700 border-gray-300 bg-white outline-none appearance-none"
                  value={weightUnit}
                  onChange={(e) => setWeightUnit(e.target.value)}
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
            {errors.weight && (
              <p className="mt-1 text-[12px] text-red-600">{errors.weight}</p>
            )}
          </div>
        </div>
        {errors.height && (
          <p className="mt-1 text-[12px] text-red-600">{errors.height}</p>
        )}

        {/* Tobacco Use */}
        <div>
          <label className="self-stretch text-[#364153] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal mb-1">
            Tobacco Use{' '}
            <span className="text-[#99A1AF] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal">
              (last 12 months)
            </span>
          </label>

          <div className="flex gap-4 mt-1">
            {['No', 'Yes'].map((opt) => (
              <label
                key={opt}
                className={`flex w-[255.5px] h-[33px] px-[11px] pt-[6px] pb-[8px] pr-[10.5px] justify-between items-center rounded-[6.75px] border border-[#F3F3F5] bg-[#F9FAFB] cursor-pointer
                  ${tobaccoUse === opt ? 'text-white border-blue-600' : 'text-[#717182] hover:border-blue-400'}`}
              >
                <input
                  type="radio"
                  name="tobacco"
                  className="hidden"
                  checked={tobaccoUse === opt}
                  onChange={() => setTobaccoUse(opt)}
                />
                <span
                  className={`font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal
                  ${tobaccoUse === opt ? 'text-blue-700' : 'text-[#717182]'}`}
                >
                  {opt}
                </span>

                {/* Circle Icon */}
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-[19px] h-[19px] shrink-0">
                  {/* Outer circle */}
                  <circle
                    cx="12"
                    cy="12"
                    r="9"
                    className={tobaccoUse === opt ? 'stroke-blue-600 fill-none' : 'stroke-[#717182] fill-none'}
                    strokeWidth="2"
                  />
                  {/* Inner dot */}
                  {tobaccoUse === opt && <circle cx="12" cy="12" r="5" className="fill-blue-600" />}
                </svg>
              </label>
            ))}
          </div>
          {errors.tobaccoUse && (
            <p className="mt-1 text-[12px] text-red-600">{errors.tobaccoUse}</p>
          )}
        </div>

        {/* Major Health Conditions */}
        <div>
          <label className="text-[#364153] font-[Segoe_UI_Symbol] text-[12.3px] not-italic font-normal leading-[17.5px] self-stretch mb-2">
            Major Health Conditions
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {healthOptions.map((cond) => {
              const checked = selectedHealth.includes(cond);
              const id = `health-${cond.replace(/\s+/g, '-').toLowerCase()}`;

              return (
                <label
                  key={cond}
                  htmlFor={id}
                  className={`flex w-[174px] h-[33px] items-center rounded-[6.75px] border bg-white px-3 gap-2 cursor-pointer
                    ${checked
                      ? cond === 'None'
                        ? 'border-teal-500 text-teal-600'
                        : 'border-blue-500 text-blue-600'
                      : 'border-[#E5E7EB]  hover:border-blue-400 text-[var(--InsuranceBorder-River-Bed,#4A5565)] font-[var(--font-family-Font-1,"Segoe UI Symbol")] text-[13.891px] not-italic font-[var(--font-weight-400,400)] leading-[21px]'
                    }
                    focus-within:ring-2 focus-within:ring-blue-300`}
                >
                  {/* Real checkbox for accessibility */}
                  <input
                    id={id}
                    type="checkbox"
                    className="sr-only"
                    checked={checked}
                    onChange={() => toggleSelect(cond, setSelectedHealth, selectedHealth)}
                  />

                  {/* Custom checkbox square */}
                  <span
                    className={`inline-flex items-center justify-center w-[14px] h-[14px] rounded-[2px] border
                      ${checked
                        ? cond === 'None'
                          ? 'border-teal-500 bg-teal-500'
                          : 'border-blue-600 bg-blue-600'
                        : 'border-gray-300 bg-white'
                      }`}
                  >
                    {/* Check icon (shows only when checked) */}
                    <svg
                      viewBox="0 0 16 16"
                      className={`w-[18px] h-[18px] ${checked ? 'opacity-100' : 'opacity-0'}`}
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path d="M3.5 8.5l2.5 2.5 6-6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>

                  {/* Label text */}
                  <span className="text-[12.3px] leading-[17.5px] font-[Segoe_UI_Symbol]">{cond}</span>
                </label>
              );
            })}
          </div>
          {errors.health && (
            <p className="mt-1 text-[12px] text-red-600">{errors.health}</p>
          )}
        </div>

        {/* Family History */}
        <div>
          <label className="text-[#364153] font-[Segoe_UI_Symbol] text-[12.3px] not-italic font-normal leading-[17.5px] self-stretch mb-2">
            Family History
          </label>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {familyOptions.map((cond) => {
              const checked = selectedFamily.includes(cond);
              const id = `family-${cond.replace(/\s+/g, '-').toLowerCase()}`;

              return (
                <label
                  key={cond}
                  htmlFor={id}
                  className={`flex w-[174px] h-[33px] items-center rounded-[6.75px] border bg-white px-3 gap-2 cursor-pointer
                    ${checked
                      ? cond === 'None'
                        ? 'border-teal-500 text-teal-600'
                        : 'border-blue-500 text-blue-600'
                      : 'border-[#E5E7EB] hover:border-blue-400 text-[var(--InsuranceBorder-River-Bed,#4A5565)] font-[var(--font-family-Font-1,"Segoe UI Symbol")] text-[13.891px] not-italic font-[var(--font-weight-400,400)] leading-[21px]'
                    }
                    focus-within:ring-2 focus-within:ring-blue-300`}
                >
                  {/* Hidden real checkbox for accessibility */}
                  <input
                    id={id}
                    type="checkbox"
                    className="sr-only"
                    checked={checked}
                    onChange={() => toggleSelect(cond, setSelectedFamily, selectedFamily)}
                  />

                  {/* Custom checkbox square */}
                  <span
                    className={`inline-flex items-center justify-center w-[14px] h-[14px] rounded-[2px] border
                      ${checked
                        ? cond === 'None'
                          ? 'border-teal-500 bg-teal-500'
                          : 'border-blue-600 bg-blue-600'
                        : 'border-gray-300 bg-white'
                      }`}
                  >
                    {/* Check icon (shows only when checked) */}
                    <svg
                      viewBox="0 0 16 16"
                      className={`w-[18px] h-[18px] ${checked ? 'opacity-100' : 'opacity-0'}`}
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path d="M3.5 8.5l2.5 2.5 6-6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>

                  {/* Label text */}
                  <span className="text-[12.3px] leading-[17.5px] font-[Segoe_UI_Symbol]">{cond}</span>
                </label>
              );
            })}
          </div>
          {errors.family && (
            <p className="mt-1 text-[12px] text-red-600">{errors.family}</p>
          )}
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
            className="block w-full flex-1 min-w-0
               placeholder:[color:var(--InsuranceBorder-Gray-Chateau,var(--color-azure-64,_#99A1AF))]
               text-[12.3px] font-normal leading-[17.5px]
               [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')]
               text-gray-700
               pt-[5px] pb-[17px] pl-[11px]
               pr-4 sm:pr-8 lg:pr-16 xl:pr-[288px]
               rounded-[6.75px] border [border-color:var(--color-grey-91,_#E5E7EB)]
               [background:var(--color-white-solid,_#FFF)]"
          />
        </div>

        {/* Occupation & Travel */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="[color:var(--InsuranceBorder-Oxford-Blue,var(--color-azure-27,_#364153))] [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')] text-[12.3px] not-italic font-normal leading-[17.5px] self-stretch mb-1">
              Occupation
            </label>
            <input
              type="text"
              placeholder="Software Developer/Marketing"
              value={occupation}
              onChange={(e) => setOccupation(e.target.value)}
              className="w-full text-left px-1
                flex h-[33px] items-center self-stretch 
                py-[7.75px] pr-[59.75px] pl-[11.75px]
                rounded-[6.75px] border [border-color:var(--color-grey-91,_#E5E7EB)]
                [background:var(--color-white-solid,_#FFF)]
                placeholder:[color:var(--InsuranceBorder-Storm-Gray,var(--color-grey-48,_#717182))]
                placeholder:text-center
                placeholder:[font-family:var(--font-family-Font-1,_'Segoe UI Symbol')]
                placeholder:text-[12.3px]
                placeholder:font-normal"
            />
            {errors.occupation && (
              <p className="mt-1 text-[12px] text-red-600">{errors.occupation}</p>
            )}
          </div>

          <div>
            <label className="[color:var(--InsuranceBorder-Oxford-Blue,var(--color-azure-27,_#364153))] [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')] text-[12.3px] not-italic font-normal leading-[17.5px] self-stretch mb-1">
              Foreign Travel Plans
            </label>

            <div className="flex gap-4">
              {['No', 'Yes'].map((opt) => (
                <label
                  key={opt}
                  className={`w-full cursor-pointer
                    flex items-center justify-between
                    h-[33px] pt-[6px] pr-[10.75px] pb-[8px] pl-[11px]
                    rounded-[6.75px] border
                    [background:var(--color-grey-98,_#F9FAFB)]
                    ${foreignTravel === opt ? 'border-blue-600 bg-blue-50' : '[border-color:var(--color-grey-96,_#F3F3F5)]'}`}
                >
                  <input
                    type="radio"
                    name="travel"
                    className="sr-only"
                    checked={foreignTravel === opt}
                    onChange={() => setForeignTravel(opt)}
                  />

                  {/* Text */}
                  <span
                    className={`[font-family:var(--font-family-Font-1,_'Segoe UI Symbol')] text-[12.3px] not-italic font-normal leading-[17.5px]
                      ${foreignTravel === opt ? 'text-blue-700' : '[color:var(--InsuranceBorder-Storm-Gray,var(--color-grey-48,_#717182))]'}`}
                  >
                    {opt}
                  </span>

                  {/* Right radio circle */}
                  <span
                    className={`inline-flex items-center justify-center rounded-full
                      w-[19px] h-[18px] aspect-[19/18]
                      border ${foreignTravel === opt ? 'border-[#3D5FD1]' : 'border-[#99A1AF]'}`}
                    aria-hidden
                  >
                    <span className={`rounded-full w-[9px] h-[9px] ${foreignTravel === opt ? 'bg-[#3D5FD1]' : 'bg-transparent'}`} />
                  </span>
                </label>
              ))}
            </div>
            {errors.foreignTravel && (
              <p className="mt-1 text-[12px] text-red-600">{errors.foreignTravel}</p>
            )}
          </div>
        </div>

        {/* Buttons */}
        <div className="mt-4 w-full col-span-full">
          <div className="flex flex-col gap-3 w-full">
            <button
              type="button"
              onClick={handleContinue}
              className="w-full h-[42px] rounded-[6.75px]
                [background:var(--color-azure-54,_#3D5FD1)] text-white
                flex items-center justify-center gap-0 px-6
                hover:bg-blue-700 transition
                focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#3D5FD1]"
            >
              <span className="[font-family:var(--font-family-Font-1,_'Segoe UI Symbol')] text-[14px] leading-[21px] font-normal">
                Continue
              </span>
              <ArrowRight className="w-5 h-3 text-white mt-1" strokeWidth={3.5} />
            </button>

            <button
              type="button"
              onClick={onBack}
              className="block w-full text-center sm:w-auto sm:self-center
                [color:var(--InsuranceBorder-Storm-Gray,var(--color-grey-48,_#717182))]
                [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')]
                text-[12.3px] not-italic font-normal leading-[17.5px]
                underline decoration-solid
                [text-decoration-skip-ink:auto]
                [text-decoration-thickness:auto]
                [text-underline-offset:auto]
                [text-underline-position:from-font]"
            >
              Back
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HealthLifestyle;
