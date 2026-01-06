import React, { memo, useCallback, useMemo, useReducer } from "react";
import { Plus, Trash2, ChevronDown, Car } from "lucide-react";
import HeaderBar from "../../../../components/HeadersBar";
import StepBar from "../../../../components/StepBar";

/* =========================
   Utilities & Types
   ========================= */
const cx = (...cls: Array<string | false | null | undefined>) =>
  cls.filter(Boolean).join(" ");

function cryptoRandomId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto)
    return crypto.randomUUID();
  return Math.random().toString(36).slice(2, 10);
}

type Vehicle = {
  id: string;
  make: string;
  model: string;
  year: string;
  vin: string;
};

type ValidationErrors = {
  numberOfVehicles?: string;
  vehicles?: { [id: string]: { make?: string; model?: string; year?: string; vin?: string } };
  garagingZips?: string;
};

type State = {
  vehicles: Vehicle[];
  numberOfVehicles: string;
  vehicleUseType: string;
  radius: string;
  crossState: "yes" | "no";
  garagingZips: string;
  errors: ValidationErrors;
};

type Action =
  | { type: "SET"; name: keyof State; value: string }
  | { type: "ADD_VEHICLE" }
  | { type: "REMOVE_VEHICLE"; id: string }
  | { type: "SET_VEHICLE"; id: string; name: keyof Omit<Vehicle, 'id'>; value: string }
  | { type: "SET_ERRORS"; errors: ValidationErrors }
  | { type: "CLEAR_ERROR"; field: keyof ValidationErrors }
  | { type: "CLEAR_VEHICLE_ERROR"; id: string; field: keyof Omit<Vehicle, 'id'> };

const initial: State = {
  vehicles: [{ id: cryptoRandomId(), make: "", model: "", year: "", vin: "" }],
  numberOfVehicles: "",
  vehicleUseType: "transportation",
  radius: "regional",
  crossState: "yes",
  garagingZips: "",
  errors: { /* Empty block */ },
};

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "SET": {
      const newErrors = { ...s.errors };
      if (a.name === "numberOfVehicles" || a.name === "garagingZips") {
        delete newErrors[a.name];
      }
      return { ...s, [a.name]: a.value, errors: newErrors };
    }
    case "ADD_VEHICLE":
      return {
        ...s,
        vehicles: [
          ...s.vehicles,
          { id: cryptoRandomId(), make: "", model: "", year: "", vin: "" },
        ],
      };
    case "REMOVE_VEHICLE": {
      const newErrors = { ...s.errors };
      if (newErrors.vehicles?.[a.id]) {
        delete newErrors.vehicles[a.id];
      }
      return { ...s, vehicles: s.vehicles.filter((v) => v.id !== a.id), errors: newErrors };
    }
    case "SET_VEHICLE": {
      const newErrors = { ...s.errors };
      if (newErrors.vehicles?.[a.id]?.[a.name]) {
        delete newErrors.vehicles[a.id][a.name];
      }
      return {
        ...s,
        vehicles: s.vehicles.map((v) =>
          v.id === a.id ? { ...v, [a.name]: a.value } : v
        ),
        errors: newErrors,
      };
    }
    case "SET_ERRORS":
      return { ...s, errors: a.errors };
    case "CLEAR_ERROR": {
      const newErrors = { ...s.errors };
      delete newErrors[a.field];
      return { ...s, errors: newErrors };
    }
    case "CLEAR_VEHICLE_ERROR": {
      const newErrors = { ...s.errors };
      if (newErrors.vehicles?.[a.id]?.[a.field]) {
        delete newErrors.vehicles[a.id][a.field];
      }
      return { ...s, errors: newErrors };
    }
    default:
      return s;
  }
}

/* =========================
   Shared UI Components
   ========================= */
const Label = memo<{ children: React.ReactNode }>(function Label({ children }) {
  return (
    <label className="self-stretch mb-2 block text-[12.3px] leading-[17.5px] font-normal text-[#364153] [font-family:'Segoe_UI_Symbol']">
      {children}
    </label>
  );
});

const validateForm = (state: State): ValidationErrors => {
  const errors: ValidationErrors = { /* Empty block */ };
  
  if (!state.numberOfVehicles.trim()) {
    errors.numberOfVehicles = "Number of vehicles is required";
  } else if (!/^\d+$/.test(state.numberOfVehicles) || parseInt(state.numberOfVehicles) < 1) {
    errors.numberOfVehicles = "Please enter a valid number of vehicles (1 or more)";
  }
  
  const vehicleErrors: { [id: string]: { make?: string; model?: string; year?: string; vin?: string } } = { /* Empty block */ };
  state.vehicles.forEach((vehicle) => {
    const vErrors: { make?: string; model?: string; year?: string; vin?: string } = { /* Empty block */ };
    
    if (!vehicle.make.trim()) {
      vErrors.make = "Make is required";
    }
    
    if (!vehicle.model.trim()) {
      vErrors.model = "Model is required";
    }
    
    if (!vehicle.year.trim()) {
      vErrors.year = "Year is required";
    } else if (!/^\d{4}$/.test(vehicle.year)) {
      vErrors.year = "Please enter a valid 4-digit year";
    } else {
      const year = parseInt(vehicle.year);
      const currentYear = new Date().getFullYear();
      if (year < 1900 || year > currentYear + 1) {
        vErrors.year = `Year must be between 1900 and ${currentYear + 1}`;
      }
    }
    
    if (!vehicle.vin.trim()) {
      vErrors.vin = "VIN is required";
    } else if (!/^[A-HJ-NPR-Z0-9]{17}$/i.test(vehicle.vin)) {
      vErrors.vin = "VIN must be exactly 17 characters (letters and numbers, no I, O, or Q)";
    }
    
    if (Object.keys(vErrors).length > 0) {
      vehicleErrors[vehicle.id] = vErrors;
    }
  });
  
  if (Object.keys(vehicleErrors).length > 0) {
    errors.vehicles = vehicleErrors;
  }
  
  if (!state.garagingZips.trim()) {
    errors.garagingZips = "Garaging ZIP codes are required";
  } else if (!/^\d{5}(,\s*\d{5})*$/.test(state.garagingZips.trim())) {
    errors.garagingZips = "Please enter valid ZIP codes (5 digits each, separated by commas)";
  }
  
  return errors;
};

const ErrorMessage = memo(function ErrorMessage({ message }: { message: string }) {
  return (
    <div className="mt-1 text-xs text-red-600 font-medium">
      {message}
    </div>
  );
});

const BaseInput = memo<
  React.InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }
>(function BaseInput({ className, invalid, ...props }) {
  return (
    <input
      {...props}
      className={cx(
        "flex h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white px-3 text-[12.3px] leading-[17.5px] text-[#717182] placeholder:text-[#99A1AF] focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20 outline-none",
        invalid && "border-red-500 ring-1 ring-red-200",
        className
      )}
    />
  );
});

const BaseSelect = memo<
  React.SelectHTMLAttributes<HTMLSelectElement>
>(function BaseSelect({ className, children, ...props }) {
  return (
    <div className="relative">
      <select
        {...props}
        className={cx(
          "h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white px-[11.5px] pr-8 text-[12.3px] leading-[17.5px] text-[#717182] appearance-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20 outline-none",
          className
        )}
      >
        {children}
      </select>
      <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 text-[#98A2B3] h-4 w-3.5" />
    </div>
  );
});

const RadioPill = ({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) => {
  const base =
    "flex w-[120px] h-[33px] items-center justify-between rounded-[6.75px] border bg-[#F9FAFB] px-[11px] pt-[6px] pb-[8px] text-[12.3px] leading-[17.5px] transition";
  return (
    <button
      type="button"
      onClick={onChange}
      aria-pressed={checked}
      className={cx(
        base,
        checked ? "border-[#8EC5FF] text-[#3D5FD1] bg-white" : "border-[#E5E7EB] text-[#717182]"
      )}
    >
      <span>{label}</span>
      <span
        className={cx(
          "inline-flex h-[18px] w-[18px] items-center justify-center rounded-full border",
          checked ? "border-[#3D5FD1]" : "border-[#D1D5DB]"
        )}
      >
        <span
          className={cx(
            "h-[10px] w-[10px] rounded-full",
            checked ? "bg-[#3D5FD1]" : "bg-transparent"
          )}
        />
      </span>
    </button>
  );
};

/* =========================
   Main Component
   ========================= */
export type VehicleInformationProps = {
  className?: string;
  selectedCoverages?: string[];
  currentCoverageIndex?: number;
  onBack?: () => void;
  onNext?: (data: State) => void;
};

const VehicleInformation: React.FC<VehicleInformationProps> = ({
  className,
  onBack,
  onNext,
}) => {
  const [state, dispatch] = useReducer(reducer, initial);

  const vehicleUseOptions = useMemo(
    () => [
      { value: "transportation", label: "Transportation/Passenger" },
      { value: "delivery", label: "Delivery" },
      { value: "service", label: "Service/Trades" },
      { value: "sales", label: "Sales" },
      { value: "other", label: "Other" },
    ],
    []
  );

  const radiusOptions = useMemo(
    () => [
      { value: "local", label: "Local (0–50 miles)" },
      { value: "regional", label: "Regional (51–200 miles)" },
      { value: "long", label: "Long Haul (200+ miles)" },
    ],
    []
  );

  const set = useCallback(
    (name: keyof State) =>
      (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        dispatch({ type: "SET", name, value: e.target.value }),
    []
  );

  const setSelect = useCallback(
    (name: keyof State) => (e: React.ChangeEvent<HTMLSelectElement>) =>
      dispatch({ type: "SET", name, value: e.target.value }),
    []
  );

  const setVehicle = useCallback(
    (id: string, name: keyof Omit<Vehicle, 'id'>) =>
      (e: React.ChangeEvent<HTMLInputElement>) =>
        dispatch({ type: "SET_VEHICLE", id, name, value: e.target.value }),
    []
  );

  const submit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const errors = validateForm(state);
      
      if (Object.keys(errors).length > 0) {
        dispatch({ type: "SET_ERRORS", errors });
        return;
      }
      
      onNext?.(state);
    },
    [onNext, state]
  );

  const ALL_STEPS = useMemo(
    () => [
      "Business Info",
      "Insurance History",
      "Select Coverages",
      "Commercial Auto Insurance",
      "Risk & Asset Details",
      "Coverage Preferences",
      "Additional Info",
      "Review & Submit",
    ],
    []
  );

  return (
    <>
      <HeaderBar />
      <section className={cx("w-full bg-[#F6F8FB] min-h-screen", className)}>
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 pb-16 pt-10">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
            <div className="lg:sticky lg:top-10 lg:h-fit">
              <StepBar
                steps={ALL_STEPS}
                active={3}
                progressLabel="Application 40% completed"
              />
            </div>

            <div className="w-full">
              <h1 className="mb-6 text-center text-2xl sm:text-3xl text-[#101828]">
                Commercial Auto Insurance
              </h1>

              <form
                onSubmit={submit}
                className="mx-auto w-full max-w-[588px] border border-[#E6EAF2] bg-white p-6 flex flex-col gap-4 rounded-[12.75px] shadow-[0_8px_10px_-6px_rgba(0,0,0,0.1)]"
              >
                <div className="flex items-center gap-2 border-b border-dashed border-[#EEF1F6] pb-1">
                  <Car className="h-4 w-4 text-[#3D5FD1]" />
                  <span className="text-[14px] text-[#0A0A0A] font-normal">
                    Vehicle Information
                  </span>
                </div>

                {/* Number + Type */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label>Number of Vehicles</Label>
                    <BaseInput
                      inputMode="numeric"
                      value={state.numberOfVehicles}
                      onChange={set("numberOfVehicles")}
                      invalid={!!state.errors.numberOfVehicles}
                      placeholder="Enter number of vehicles"
                    />
                    {state.errors.numberOfVehicles && <ErrorMessage message={state.errors.numberOfVehicles} />}
                  </div>
                  <div>
                    <Label>Vehicle Use Type</Label>
                    <BaseSelect
                      value={state.vehicleUseType}
                      onChange={setSelect("vehicleUseType")}
                    >
                      {vehicleUseOptions.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </BaseSelect>
                  </div>
                </div>

                {/* Vehicles list */}
                <div className="mt-4">
                  <div className="flex justify-between items-center">
                    <Label>Vehicle Details</Label>
                    <button
                      type="button"
                      onClick={() => dispatch({ type: "ADD_VEHICLE" })}
                      className="flex items-center gap-2 px-3 py-[6px] border border-[#DDE3F1] rounded-[6.75px] text-[#3D5FD1] hover:bg-[#F7F9FF]"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add
                    </button>
                  </div>

                  {state.vehicles.map((v, i) => (
                    <fieldset
                      key={v.id}
                      className="relative mt-3 p-3 border border-[#E5E7EB] rounded-lg"
                    >
                      <legend className="ml-2 text-[12px] text-[#98A2B3]">
                        Vehicle {i + 1}
                      </legend>
                      <button
                        type="button"
                        onClick={() =>
                          dispatch({ type: "REMOVE_VEHICLE", id: v.id })
                        }
                        disabled={state.vehicles.length === 1}
                        className="absolute right-2 top-2 text-[#E46666] hover:text-[#D44848]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>

                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <div>
                          <Label>Make</Label>
                          <BaseInput
                            value={v.make}
                            onChange={setVehicle(v.id, "make")}
                            invalid={!!state.errors.vehicles?.[v.id]?.make}
                            placeholder="Enter make"
                          />
                          {state.errors.vehicles?.[v.id]?.make && <ErrorMessage message={state.errors.vehicles[v.id].make!} />}
                        </div>
                        <div>
                          <Label>Model</Label>
                          <BaseInput
                            value={v.model}
                            onChange={setVehicle(v.id, "model")}
                            invalid={!!state.errors.vehicles?.[v.id]?.model}
                            placeholder="Enter model"
                          />
                          {state.errors.vehicles?.[v.id]?.model && <ErrorMessage message={state.errors.vehicles[v.id].model!} />}
                        </div>
                        <div>
                          <Label>Year</Label>
                          <BaseInput
                            placeholder="YYYY"
                            value={v.year}
                            inputMode="numeric"
                            maxLength={4}
                            onChange={setVehicle(v.id, "year")}
                            invalid={!!state.errors.vehicles?.[v.id]?.year}
                          />
                          {state.errors.vehicles?.[v.id]?.year && <ErrorMessage message={state.errors.vehicles[v.id].year!} />}
                        </div>
                        <div>
                          <Label>VIN</Label>
                          <BaseInput
                            value={v.vin}
                            placeholder="1FTPW14V08FB12345"
                            onChange={setVehicle(v.id, "vin")}
                            invalid={!!state.errors.vehicles?.[v.id]?.vin}
                            maxLength={17}
                          />
                          {state.errors.vehicles?.[v.id]?.vin && <ErrorMessage message={state.errors.vehicles[v.id].vin!} />}
                        </div>
                      </div>
                    </fieldset>
                  ))}
                </div>

                {/* Radius / Cross-state */}
                <div className="grid sm:grid-cols-2 gap-4 mt-4">
                  <div>
                    <Label>Radius of Operation</Label>
                    <BaseSelect
                      value={state.radius}
                      onChange={setSelect("radius")}
                    >
                      {radiusOptions.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </BaseSelect>
                  </div>
                  <div>
                    <Label>Do Vehicles Cross State Lines?</Label>
                    <div className="flex gap-3">
                      <RadioPill
                        label="Yes"
                        checked={state.crossState === "yes"}
                        onChange={() =>
                          dispatch({
                            type: "SET",
                            name: "crossState",
                            value: "yes",
                          })
                        }
                      />
                      <RadioPill
                        label="No"
                        checked={state.crossState === "no"}
                        onChange={() =>
                          dispatch({
                            type: "SET",
                            name: "crossState",
                            value: "no",
                          })
                        }
                      />
                    </div>
                  </div>
                </div>

                {/* Garaging ZIPs */}
                <div>
                  <Label>Garaging ZIP Codes</Label>
                  <textarea
                    className={cx(
                      "h-[60px] w-full rounded-[6.75px] border bg-white px-3 py-2 text-[12.3px] text-[#717182] placeholder:text-[#99A1AF] outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20 resize-none",
                      state.errors.garagingZips ? "border-red-500 ring-1 ring-red-200" : "border-[#E5E7EB]"
                    )}
                    placeholder="Enter ZIP codes separated by commas (e.g., 12345, 67890)"
                    value={state.garagingZips}
                    onChange={set("garagingZips")}
                  />
                  {state.errors.garagingZips && <ErrorMessage message={state.errors.garagingZips} />}
                </div>

                {/* Buttons */}
                <button
                  type="submit"
                  className="w-full mt-4 h-[41px] bg-[#3D5FD1] text-white rounded-[6.75px] hover:bg-[#3453bf] active:bg-[#2d49ab]"
                >
                  Save & Continue
                </button>

                <button
                  type="button"
                  onClick={onBack}
                  className="flex items-center justify-center  mx-auto 
             text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] 
             font-normal text-[var(--InsuranceBorder-Blue-Ribbon,_var(--color-azure-54,_#3D5FD1))] 
             hover:underline"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 19 18"
                    className="w-[19px] h-[18px] aspect-[19/18]"
                    fill="none"
                  >
                    <path
                      d="M8.47747 9.00053L12.1191 5.55053L11.5586 5.01953L7.35647 9.00053L11.5586 12.9815L12.1191 12.4505L8.47747 9.00053Z"
                      fill="currentColor"
                    />
                  </svg>
                  Back
                </button>

              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default memo(VehicleInformation);
