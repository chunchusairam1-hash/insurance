import React, { memo, useReducer, useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { StepProgressBarCompact } from "../../components/StepProgressBar";
import HeaderBar from "../../components/HeadersBar";
import AboutYouFormPage from "./AboutYouFormPage";
import CoveragePreferences from "./CoveragePreferences";
import ReviewSubmit from "./ReviewSubmit";

/* =====================================
   Types
   ===================================== */
export type VehicleLookupPayload = { state: string; plate: string };
export type VehicleDetails = {
  make: string;
  model: string;
  year: string;
  vin: string;
  state: string;
  license: string;
};

type AboutYouFormData = {
  firstName: string;
  lastName: string;
  dob: string;
  zip: string;
  phone: string;
  email: string;
};

type CoverageFormData = {
  usage: string;
  history: string;
  level: string;
  addons: string[];
};

export type AutoVehicleStartProps = {
  onLookup?: (payload: VehicleLookupPayload) => void;
  onManualContinue?: (data: VehicleDetails) => void;
  className?: string;
};

/* =====================================
   UI atoms (memoized)
   ===================================== */
const Label = memo(({ children, htmlFor }: React.PropsWithChildren<{ htmlFor?: string }>) => (
  <label htmlFor={htmlFor} className="block mb-1  text-[#364153] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px]">
    {children}
  </label>
));

const SelectBasic = memo(
  ({
    value,
    onChange,
    options,
    id,
  }: {
    value: string;
    onChange: (v: string) => void;
    options: { value: string; label: string }[];
    id?: string;
  }) => (
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full h-[33px] rounded-[6.75px] border border-[#E5E7EB] px-[11px] text-[12.3px] leading-[17.5px] text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#3D5FD1]"
    >
      <option value="">Select State</option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  )
);

const Input = memo(
  ({
    value,
    onChange,
    placeholder,
    name,
    id,
  }: {
    value: string;
    onChange: (v: string) => void;
    placeholder?: string;
    name?: string;
    id?: string;
  }) => (
    <input
      id={id}
      name={name}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full h-[33px] rounded-[6.75px] border border-[#E5E7EB] px-[11px] text-[12.3px] leading-[17.5px] text-[#101828] placeholder-[#98A2B3] focus:outline-none focus:ring-2 focus:ring-[#3D5FD1]"
    />
  )
);


/* =====================================
   Constants
   ===================================== */
const US_STATES: { abbr: string; name: string }[] = [
  { abbr: "AL", name: "Alabama" }, { abbr: "AK", name: "Alaska" }, { abbr: "AZ", name: "Arizona" },
  { abbr: "AR", name: "Arkansas" }, { abbr: "CA", name: "California" }, { abbr: "CO", name: "Colorado" },
  { abbr: "CT", name: "Connecticut" }, { abbr: "DE", name: "Delaware" }, { abbr: "DC", name: "District of Columbia" },
  { abbr: "FL", name: "Florida" }, { abbr: "GA", name: "Georgia" }, { abbr: "HI", name: "Hawaii" },
  { abbr: "ID", name: "Idaho" }, { abbr: "IL", name: "Illinois" }, { abbr: "IN", name: "Indiana" },
  { abbr: "IA", name: "Iowa" }, { abbr: "KS", name: "Kansas" }, { abbr: "KY", name: "Kentucky" },
  { abbr: "LA", name: "Louisiana" }, { abbr: "ME", name: "Maine" }, { abbr: "MD", name: "Maryland" },
  { abbr: "MA", name: "Massachusetts" }, { abbr: "MI", name: "Michigan" }, { abbr: "MN", name: "Minnesota" },
  { abbr: "MS", name: "Mississippi" }, { abbr: "MO", name: "Missouri" }, { abbr: "MT", name: "Montana" },
  { abbr: "NE", name: "Nebraska" }, { abbr: "NV", name: "Nevada" }, { abbr: "NH", name: "New Hampshire" },
  { abbr: "NJ", name: "New Jersey" }, { abbr: "NM", name: "New Mexico" }, { abbr: "NY", name: "New York" },
  { abbr: "NC", name: "North Carolina" }, { abbr: "ND", name: "North Dakota" }, { abbr: "OH", name: "Ohio" },
  { abbr: "OK", name: "Oklahoma" }, { abbr: "OR", name: "Oregon" }, { abbr: "PA", name: "Pennsylvania" },
  { abbr: "RI", name: "Rhode Island" }, { abbr: "SC", name: "South Carolina" }, { abbr: "SD", name: "South Dakota" },
  { abbr: "TN", name: "Tennessee" }, { abbr: "TX", name: "Texas" }, { abbr: "UT", name: "Utah" },
  { abbr: "VT", name: "Vermont" }, { abbr: "VA", name: "Virginia" }, { abbr: "WA", name: "Washington" },
  { abbr: "WV", name: "West Virginia" }, { abbr: "WI", name: "Wisconsin" }, { abbr: "WY", name: "Wyoming" },
];
const STATE_OPTIONS_LONG = US_STATES.map((s) => ({ value: s.abbr, label: s.name }));

/* =====================================
   Manual details form
   ===================================== */
const VehicleDetailsForm = memo(function VehicleDetailsForm({
  onBack,
  onContinue,
  initial,
}: {
  onBack?: () => void;
  onContinue?: (data: VehicleDetails) => void;
  initial?: Partial<VehicleDetails>;
}) {
  type S = VehicleDetails & { errors: Record<string, string> };
  type A =
    | { type: "SET"; name: keyof VehicleDetails; value: string }
    | { type: "SET_ERROR"; field: string; error: string }
    | { type: "CLEAR_ERROR"; field: string }
    | { type: "RESET"; payload?: Partial<VehicleDetails> };

  const validateField = (name: keyof VehicleDetails, value: string): string => {
    switch (name) {
      case "make":
        if (!value.trim()) return "Make is required";
        if (value.length < 2) return "Make must be at least 2 characters";
        if (!/^[a-zA-Z\s-]+$/.test(value)) return "Make can only contain letters, spaces, and hyphens";
        return "";
      case "model":
        if (!value.trim()) return "Model is required";
        if (value.length < 1) return "Model is required";
        if (!/^[a-zA-Z0-9\s-]+$/.test(value)) return "Model can only contain letters, numbers, spaces, and hyphens";
        return "";
      case "year": {
        if (!value.trim()) return "Year is required";
        const yearNum = parseInt(value);
        const currentYear = new Date().getFullYear();
        if (!/^\d{4}$/.test(value)) return "Year must be 4 digits";
        if (yearNum < 1900 || yearNum > currentYear + 1) return `Year must be between 1900 and ${currentYear + 1}`;
        return "";
      }
      case "vin":
        if (value && value.length > 0) {
          if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(value.toUpperCase())) return "VIN must be 17 characters (letters and numbers, no I, O, Q)";
        }
        return "";
      case "state":
        if (!value.trim()) return "State is required";
        return "";
      case "license":
        if (value && value.length > 0) {
          if (value.length < 2 || value.length > 8) return "License plate must be 2-8 characters";
          if (!/^[A-Z0-9\s-]+$/i.test(value)) return "License plate can only contain letters, numbers, spaces, and hyphens";
        }
        return "";
      default:
        return "";
    }
  };

  const reducer = (s: S, a: A): S => {
    switch (a.type) {
      case "SET": {
        if (s[a.name] === a.value) return s;
        const error = validateField(a.name, a.value);
        return { 
          ...s, 
          [a.name]: a.value,
          errors: { ...s.errors, [a.name]: error }
        } as S;
      }
      case "SET_ERROR":
        return { ...s, errors: { ...s.errors, [a.field]: a.error } };
      case "CLEAR_ERROR": {
        const { [a.field]: _, ...restErrors } = s.errors;
        void _; // Explicitly mark as intentionally unused
        return { ...s, errors: restErrors };
      }
      case "RESET":
        return { 
          make: "", model: "", year: "", vin: "", state: "", license: "", 
          errors: { /* Empty block */ },
          ...(a.payload || { /* Empty block */ }) 
        };
      default:
        return s;
    }
  };

  const [state, dispatch] = useReducer(reducer, {
    make: "", model: "", year: "", vin: "", state: "", license: "", 
    errors: { /* Empty block */ },
    ...(initial || { /* Empty block */ }),
  });

  const hasErrors = Object.values(state.errors).some(error => error !== "");
  const continueDisabled = useMemo(
    () => !state.make || !state.model || !state.year || !state.state || hasErrors,
    [state.make, state.model, state.year, state.state, hasErrors]
  );

  return (
    <div className="max-w-[1128px] mx-auto px-4 sm:px-6">
      <div className="mx-auto max-w-[588px]">
        <form
          className="mt-6 mb-10 rounded-[12.75px]  border border-[#EAECEF] bg-white shadow-[0_24px_48px_rgba(16,24,40,0.06),0_8px_16px_rgba(16,24,40,0.06)] p-[28px]"
          onSubmit={(e) => {
            e.preventDefault();
            if (!continueDisabled) {
              onContinue?.(state);
            }
          }}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-[13px]">
            <div>
              <Label htmlFor="make-input">Make *</Label>
              <Input 
                id="make-input"
                name="make" 
                value={state.make} 
                onChange={(v) => dispatch({ type: "SET", name: "make", value: v.replace(/[^a-zA-Z\s-]/g, '') })} 
                placeholder="e.g., Toyota" 
              />
              {state.errors.make && <p className="mt-1 text-xs text-red-600">{state.errors.make}</p>}
            </div>
            <div>
              <Label htmlFor="model-input">Model *</Label>
              <Input 
                id="model-input"
                name="model" 
                value={state.model} 
                onChange={(v) => dispatch({ type: "SET", name: "model", value: v.replace(/[^a-zA-Z0-9\s-]/g, '') })} 
                placeholder="e.g., Camry" 
              />
              {state.errors.model && <p className="mt-1 text-xs text-red-600">{state.errors.model}</p>}
            </div>
            <div>
              <Label htmlFor="year-input">Year *</Label>
              <Input 
                id="year-input"
                name="year" 
                value={state.year} 
                onChange={(v) => dispatch({ type: "SET", name: "year", value: v.replace(/[^0-9]/g, '').slice(0, 4) })} 
                placeholder="YYYY" 
              />
              {state.errors.year && <p className="mt-1 text-xs text-red-600">{state.errors.year}</p>}
            </div>
            <div>
              <Label htmlFor="vin-input">Vehicle Identification Number (VIN)</Label>
              <Input 
                id="vin-input"
                name="vin" 
                value={state.vin} 
                onChange={(v) => dispatch({ type: "SET", name: "vin", value: v.toUpperCase().replace(/[^A-HJ-NPR-Z0-9]/g, '').slice(0, 17) })} 
                placeholder="Enter VIN (optional)" 
              />
              {state.errors.vin && <p className="mt-1 text-xs text-red-600">{state.errors.vin}</p>}
            </div>
            <div>
              <Label htmlFor="state-select">State *</Label>
              <SelectBasic 
                id="state-select"
                value={state.state} 
                onChange={(v) => dispatch({ type: "SET", name: "state", value: v })} 
                options={STATE_OPTIONS_LONG} 
              />
              {state.errors.state && <p className="mt-1 text-xs text-red-600">{state.errors.state}</p>}
            </div>
            <div>
              <Label htmlFor="license-input">License Plate</Label>
              <Input 
                id="license-input"
                name="license" 
                value={state.license} 
                onChange={(v) => dispatch({ type: "SET", name: "license", value: v.toUpperCase().replace(/[^A-Z0-9\s-]/g, '').slice(0, 8) })} 
                placeholder="ABC-1234 (optional)" 
              />
              {state.errors.license && <p className="mt-1 text-xs text-red-600">{state.errors.license}</p>}
            </div>
          </div>

          <div className="mt-[13px]">
            <button
              type="submit"
              disabled={continueDisabled}
              className="flex h-[41px] w-full justify-center items-center gap-2 rounded-[6.75px] bg-[#3D5FD1] text-white text-[14px] leading-[21px] transition hover:bg-[#3453bf] active:bg-[#2d49ab] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              Continue
              <ArrowRight className="w-[16px] h-[16px] mt-0.7" strokeWidth={3.5} />
            </button>

            <button
              type="button"
              onClick={() => (onBack ? onBack() : window.history.back())}
              className="mt-3 inline-flex items-center justify-center gap-1.5 text-[12.3px] leading-[17.5px] text-[#667085] hover:text-[#3D5FD1] w-full"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 18" className="w-[19px] h-[18px] aspect-[19/18] fill-[#3D5FD1]" aria-hidden="true">
                <path d="M8.97747 8.99955L12.6191 5.54955L12.0586 5.01855L7.85647 8.99955L12.0586 12.9806L12.6191 12.4496L8.97747 8.99955Z" />
              </svg>
              Back
            </button>
          </div>
        </form>
      </div>
    </div>
  );
});

/* =====================================
   Main (flex layout fix)
   ===================================== */
const AutoVehicleStart: React.FC<AutoVehicleStartProps> = memo(
  ({ onManualContinue, className = "" }) => {
    const [currentStep, setCurrentStep] = useState(0);
    const [vehicleData, setVehicleData] = useState<VehicleDetails | null>(null);
    const [aboutYouData, setAboutYouData] = useState<AboutYouFormData | null>(null);
    const [coverageData, setCoverageData] = useState<CoverageFormData | null>(null);



    // Step 1: About You Form
    if (currentStep === 1) {
      return (
        <>
          <HeaderBar />
          <div className={"bg-[#F7F8FA] min-h-screen " + className}>
            <div className="w-full py-4 sm:py-6">
              <StepProgressBarCompact current={1} />
            </div>
            <AboutYouFormPage
              carData={{
                make: vehicleData?.make,
                model: vehicleData?.model,
                year: vehicleData?.year,
                licensePlate: vehicleData?.license,
                state: vehicleData?.state,
              }}
              onBack={() => setCurrentStep(0)}
              onContinue={(formData) => {
                
                setAboutYouData(formData);
                setCurrentStep(2); // Move to coverage preferences
              }}
              onEditVehicle={() => {
                setCurrentStep(0);
              }}
            />
          </div>
        </>
      );
    }

    // Step 2: Coverage Preferences
    if (currentStep === 2) {
      return (
        <>
          <HeaderBar />
          <div className={"bg-[#F7F8FA] min-h-screen " + className}>
            <div className="w-full py-4 sm:py-6">
              <StepProgressBarCompact current={2} />
            </div>
            <CoveragePreferences
              carData={{
                make: vehicleData?.make,
                model: vehicleData?.model,
                year: vehicleData?.year,
                licensePlate: vehicleData?.license,
                state: vehicleData?.state,
              }}
              onBack={() => setCurrentStep(1)}
              onContinue={(coverageFormData) => {
                
                setCoverageData(coverageFormData);
                setCurrentStep(3); // Move to review/submit
              }}
              onEditVehicle={() => {
                setCurrentStep(0);
              }}
            />
          </div>
        </>
      );
    }

    // Step 3: Review & Submit
    if (currentStep === 3) {
      const mockSummary = {
        vehicle: `${vehicleData?.make || 'Toyota'} ${vehicleData?.model || 'Camry'} ${vehicleData?.year || '2022'}`,
        licensePlate: vehicleData?.license || 'ABC-1234',
        make: vehicleData?.make || 'Toyota',
        model: vehicleData?.model || 'Camry',
        year: vehicleData?.year || '2022',
        vin: vehicleData?.vin || '1HGBH41JXMN109186',
        state: vehicleData?.state || 'CA',
        primaryUse: coverageData?.usage || 'Personal',
        drivingHistory: coverageData?.history || 'Clean',
        ownerName: aboutYouData ? `${aboutYouData.firstName} ${aboutYouData.lastName}` : 'John Doe',
        dateOfBirth: aboutYouData?.dob || '01/01/1990',
        location: `${aboutYouData?.zip || '90001'}, ${vehicleData?.state || 'CA'}`,
        phone: aboutYouData?.phone || '(555) 123-4567',
        email: aboutYouData?.email || 'john@example.com',
        coverageType: coverageData?.level || 'Standard',
        addons: coverageData?.addons?.join(', ') || 'Roadside Assist'
      };

      const mockPremium = {
        baseLabel: `${coverageData?.level || 'Standard'} Coverage`,
        baseAmount: '$85/mo',
        addons: coverageData?.addons?.map((addon: string) => ({
          label: addon,
          amount: addon === 'Roadside Assist' ? '+$8/mo' : addon === 'Rental Car' ? '+$6/mo' : '+$12/mo'
        })) || [{ label: 'Roadside Assist', amount: '+$8/mo' }],
        total: '$93/mo'
      };

      return (
        <>
          <HeaderBar />
          <div className={"bg-[#F7F8FA] min-h-screen " + className}>
            <div className="w-full py-4 sm:py-6">
              <StepProgressBarCompact current={3} />
            </div>
            <ReviewSubmit
              summary={mockSummary}
              premium={mockPremium}
              onBack={() => setCurrentStep(2)}
              onEditSummary={() => setCurrentStep(1)}
              onEditPremium={() => setCurrentStep(2)}
              onSubmit={() => {
                
                // Handle final submission
              }}
            />
          </div>
        </>
      );
    }

    // Default: Show manual form directly
    return (
      <>
        <HeaderBar />
        <div className={"bg-[#F7F8FA] min-h-screen " + className}>
          <div className="w-full py-4 sm:py-6">
            <StepProgressBarCompact current={0} />
          </div>
          <div className="text-center px-4 sm:px-6">
            <h1 className="text-[31.5px] leading-[35px] font-normal text-[#101828] font-['Segoe_UI_Symbol']">
              Enter Your Vehicle Details
            </h1>
          </div>
          <VehicleDetailsForm 
            onContinue={(data) => {
              if (onManualContinue) {
                onManualContinue(data);
              } else {
                setVehicleData(data);
                setCurrentStep(1);
              }
            }} 
            onBack={() => window.history.back()}
          />
        </div>
      </>
    );
  }
);

export default AutoVehicleStart;
