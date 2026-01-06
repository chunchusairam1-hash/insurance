import React, { memo, useCallback, useMemo, useReducer, useState } from "react";
import { ArrowRight, Info, Ship } from "lucide-react";
import HeaderBar from "../../../../components/HeadersBar";
import StepBar from "../../../../components/StepBar";
import { useNavigate } from "react-router-dom";

/* ─────────────────────────────────────────────────────────
   tiny cx util
   ───────────────────────────────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/* ─────────────────────────────────────────────────────────
   Shared Tailwind tokens (consistent with your other screens)
   ───────────────────────────────────────────────────────── */
const labelCls =
  "mb-1 block font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] leading-[16px] sm:leading-[17.5px] font-normal text-[#364153]";

const hintCls =
  "font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px] text-[#99A1AF]";



/* Select: hide native arrow but reserve caret space; caret added separately */
const caretCls =
  "pointer-events-none absolute right-[11.5px] top-[40px] -translate-y-1/2 h-[14px] w-[14px] text-[#717182] opacity-50 ";

/* Pills (Yes/No) — aligned to your previous Chip styles */
const chipBtnBase =
  "flex h-[33px] w-full items-center justify-between rounded-[6.75px] border px-[12px] \
   bg-[#F9FAFB] text-[#717182] transition-colors \
   font-normal text-[13px] leading-[17.5px] font-['Segoe_UI_Symbol']";
const chipOn =
  "border-[#96A3F1] bg-[#F5F7FF] text-[#3D5FD1] shadow-[0_2px_6px_rgba(61,95,209,0.20)]";
const chipOff = "border-[#F3F3F5] text-[#717182] bg-[#F9FAFB]";

/* ─────────────────────────────────────────────────────────
   Small building blocks (memoized)
   ───────────────────────────────────────────────────────── */
const ErrorMessage = memo(function ErrorMessage({ message }: { message: string }) {
  return (
    <div className="mt-1 text-xs text-red-600 font-medium">
      {message}
    </div>
  );
});

const CurrencyField = memo(function CurrencyField({
  label,
  placeholder,
  value,
  onChange,
  hasError,
}: {
  label: string;
  placeholder?: string;
  value: string;
  onChange: (v: string) => void;
  hasError?: boolean;
}) {
  const handle = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value),
    [onChange]
  );
  return (
    <div>
      <label className={labelCls}>{label}</label>
      <div className={cx(
        "flex h-[33px] overflow-hidden rounded-[6.75px] border bg-white",
        hasError ? "border-red-500" : "border-[#E5E7EB]"
      )}>
        <span className="flex w-[32px] items-center justify-center border-r border-gray-200 bg-[#F9FAFB] font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] leading-[16px] sm:leading-[17.5px] text-[#99A1AF]">
          $
        </span>
        <input
          className="h-full flex-1 border-0 bg-transparent px-2 sm:px-3 font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] leading-[16px] sm:leading-[17.5px] text-[#101828] outline-none placeholder:text-[#99A1AF]"
          placeholder={placeholder}
          value={value}
          onChange={handle}
          inputMode="decimal"
        />
      </div>
    </div>
  );
});

const TextField = memo(function TextField({
  label,
  placeholder,
  value,
  onChange,
  type = "text",
  hasError,
}: {
  label: string | React.ReactNode;
  placeholder?: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  hasError?: boolean;
}) {
  const handle = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value),
    [onChange]
  );
  return (
    <div>
      <label className={labelCls}>{label}</label>
      <input
        type={type}
        className={cx(
          "h-[33px] w-full rounded-[6.75px] border bg-white px-2 sm:px-3 font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] leading-[16px] sm:leading-[17.5px] text-[#101828] outline-none placeholder:text-[#99A1AF] focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100",
          hasError ? "border-red-500" : "border-[#E5E7EB]"
        )}
        placeholder={placeholder}
        value={value}
        onChange={handle}
      />
    </div>
  );
});

/* ✅ Fixed SelectBox with correct Tailwind + caret and empty state color */
const SelectBox = memo(function SelectBox({
  label,
  placeholder,
  value,
  onChange,
  options,
  optionalHint,
  hasError,
}: {
  label: string;
  placeholder?: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  optionalHint?: boolean;
  hasError?: boolean;
}) {
  const handle = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => onChange(e.target.value),
    [onChange]
  );
  const empty = value.length === 0;
  return (
    <div className="relative w-full">
      <div className="flex items-center gap-2 w-full ">
        <label className={labelCls}>{label}</label>
        {optionalHint && <span className={hintCls}>(Optional)</span>}
      </div>

      <select
        className={cx(
          "h-[33px] w-full appearance-none [-moz-appearance:none] bg-white bg-none rounded-[6.75px] border px-[11.5px] pr-[36px] text-left font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#364153] outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100",
          hasError ? "border-red-500" : "border-[#E5E7EB]",
          empty && "text-[#99A1AF] w-full"
        )}
        value={value}
        onChange={handle}
      >
        <option value="" disabled hidden>
          {placeholder ?? "Select"}
        </option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>

      <svg className={caretCls} viewBox="0 0 15 15" fill="none">
        <path
          d="M4 5.75L7.5 9.25L11 5.75"
          stroke="currentColor"
          strokeWidth="1.16667"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
});

/* Chip-style checkbox (reuses your visual system) */
const ChipCheckbox = memo(function ChipCheckbox({
  label,
  checked,
  onToggle,
}: {
  label: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={cx(chipBtnBase, checked ? chipOn : chipOff, "justify-start")}
      aria-pressed={checked}
    >
      {/* square checkbox indicator */}
      <span
        className={cx(
          "inline-flex items-center justify-center w-[16px] h-[16px] sm:w-[14px] sm:h-[14px] rounded-[2px] border",
          checked ? "border-[#3D5FD1] bg-[#3D5FD1]" : "border-gray-300 bg-white"
        )}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 16 16"
          className={cx("w-[18px] h-[18px]", checked ? "opacity-100" : "opacity-0")}
          fill="none"
        >
          <path
            d="M3.5 8.5l2.5 2.5 6-6"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="ml-2 whitespace-nowrap">{label}</span>
    </button>
  );
});

/* RadioDot used in Yes/No pills */
const RadioDot = memo(function RadioDot({ active }: { active: boolean }) {
  return (
    <span
      className={cx(
        "relative ml-2 inline-flex items-center justify-center rounded-full border",
        "w-[16px] h-[16px] sm:w-[14px] sm:h-[14px]",
        active ? "border-[#3D5FD1]" : "border-gray-300"
      )}
      aria-hidden
    >
      <span
        className={cx(
          "block rounded-full",
          "w-[10px] h-[10px] sm:w-[8px] sm:h-[8px]",
          active ? "bg-[#3D5FD1]" : "bg-transparent"
        )}
      />
    </span>
  );
});

const YesNoGroup = memo(function YesNoGroup({
  label,
  value,
  onChange,
}: {
  label: string | React.ReactNode;
  value: boolean | null; // true=yes, false=no
  onChange: (v: boolean) => void;
}) {
  const yesActive = value === true;
  const noActive = value === false;
  const onYes = useCallback(() => onChange(true), [onChange]);
  const onNo = useCallback(() => onChange(false), [onChange]);

  return (
    <div className="w-full">
      <label className={labelCls}>{label}</label>
      <div className="grid grid-cols-2 gap-3 w-full">
        <button
          type="button"
          onClick={onYes}
          className={cx(chipBtnBase, yesActive ? chipOn : chipOff)}
          aria-pressed={yesActive}
        >
          <span>Yes</span>
          <RadioDot active={yesActive} />
        </button>
        <button
          type="button"
          onClick={onNo}
          className={cx(chipBtnBase, noActive ? chipOn : chipOff)}
          aria-pressed={noActive}
        >
          <span>No</span>
          <RadioDot active={noActive} />
        </button>
      </div>
    </div>
  );
});

/* ─────────────────────────────────────────────────────────
   Form state
   ───────────────────────────────────────────────────────── */
type FormState = {
  valuePerShipment: string;
  annualCargoValue: string;
  maxSingleShipment: string;
  shipmentsPerYear: string;

  shippingMethods: Record<string, boolean>;

  countriesOrigin: string; // CSV entry
  countriesDestination: string;
  packagingType: string;

  vesselInfo: string;
  ownVessel: boolean | null;

  goodsDescription: string;
};

type ValidationErrors = {
  valuePerShipment?: string;
  annualCargoValue?: string;
  maxSingleShipment?: string;
  shipmentsPerYear?: string;
  shippingMethods?: string;
  countriesOrigin?: string;
  countriesDestination?: string;
  packagingType?: string;
  ownVessel?: string;
  goodsDescription?: string;
};

type Action =
  | { type: "SET"; name: keyof FormState; value: unknown }
  | { type: "TOGGLE_METHOD"; method: string }
  | { type: "SET_ERRORS"; errors: ValidationErrors }
  | { type: "RESET" };

const METHOD_LIST = [
  "Ocean Vessel",
  "Inland Transit",
  "Air Freight",
  "Rail",
  "Truck/Road Transport",
  "Intermodal",
  "Barge",
  "Pipeline",
  "Courier Services",
] as const;

const initialState = {
  form: {
    valuePerShipment: "15",
    annualCargoValue: "250,000",
    maxSingleShipment: "90,000",
    shipmentsPerYear: "",

    shippingMethods: METHOD_LIST.reduce<Record<string, boolean>>(
      (acc, m) => ((acc[m] = false), acc),
      { /* Empty block */ }
    ),

    countriesOrigin: "USA, Canada, Mexico",
    countriesDestination: "",
    packagingType: "",

    vesselInfo: "",
    ownVessel: null,

    goodsDescription: "",
  } as FormState,
  errors: { /* Empty block */ } as ValidationErrors
};

function reducer(state: { form: FormState; errors: ValidationErrors }, action: Action): { form: FormState; errors: ValidationErrors } {
  switch (action.type) {
    case "SET": {
      const newErrors = { ...state.errors };
      if (action.name === "valuePerShipment") delete newErrors.valuePerShipment;
      if (action.name === "annualCargoValue") delete newErrors.annualCargoValue;
      if (action.name === "maxSingleShipment") delete newErrors.maxSingleShipment;
      if (action.name === "shipmentsPerYear") delete newErrors.shipmentsPerYear;
      if (action.name === "countriesOrigin") delete newErrors.countriesOrigin;
      if (action.name === "countriesDestination") delete newErrors.countriesDestination;
      if (action.name === "packagingType") delete newErrors.packagingType;
      if (action.name === "ownVessel") delete newErrors.ownVessel;
      if (action.name === "goodsDescription") delete newErrors.goodsDescription;
      return { form: { ...state.form, [action.name]: action.value }, errors: newErrors };
    }
    case "TOGGLE_METHOD": {
      const newErrors = { ...state.errors };
      delete newErrors.shippingMethods;
      const next = {
        ...state.form.shippingMethods,
        [action.method]: !state.form.shippingMethods[action.method],
      };
      return { form: { ...state.form, shippingMethods: next }, errors: newErrors };
    }
    case "SET_ERRORS":
      return { ...state, errors: action.errors };
    case "RESET":
      return initialState;
    default:
      return state;
  }
}

/* ─────────────────────────────────────────────────────────
   Main Component
   ───────────────────────────────────────────────────────── */
export type CargoShippingProps = {
  className?: string;
  selectedCoverages?: string[];
  currentCoverageIndex?: number;
  onBack?: () => void;
  onNext?: (data: FormState) => void; // optional callback (parent can capture)
};

const CargoShipping: React.FC<CargoShippingProps> = ({
  className,
  onBack,
  onNext,
}) => {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [step, setStep] = useState(0);
  const navigate = useNavigate();

  const validateForm = useCallback((form: FormState): ValidationErrors => {
    const errors: ValidationErrors = { /* Empty block */ };
    
    if (!form.valuePerShipment.trim()) {
      errors.valuePerShipment = "Value per shipment is required";
    } else if (parseFloat(form.valuePerShipment.replace(/,/g, '')) <= 0) {
      errors.valuePerShipment = "Value must be greater than 0";
    }
    
    if (!form.annualCargoValue.trim()) {
      errors.annualCargoValue = "Annual cargo value is required";
    } else if (parseFloat(form.annualCargoValue.replace(/,/g, '')) <= 0) {
      errors.annualCargoValue = "Value must be greater than 0";
    }
    
    if (!form.maxSingleShipment.trim()) {
      errors.maxSingleShipment = "Max single shipment value is required";
    } else if (parseFloat(form.maxSingleShipment.replace(/,/g, '')) <= 0) {
      errors.maxSingleShipment = "Value must be greater than 0";
    }
    
    if (!form.shipmentsPerYear.trim()) {
      errors.shipmentsPerYear = "Number of shipments per year is required";
    } else if (parseInt(form.shipmentsPerYear) <= 0) {
      errors.shipmentsPerYear = "Number must be greater than 0";
    }
    
    const selectedMethods = Object.values(form.shippingMethods).some(Boolean);
    if (!selectedMethods) {
      errors.shippingMethods = "At least one shipping method must be selected";
    }
    
    if (!form.countriesOrigin.trim()) {
      errors.countriesOrigin = "Countries of origin is required";
    }
    
    if (!form.countriesDestination.trim()) {
      errors.countriesDestination = "Countries of destination is required";
    }
    
    if (!form.packagingType.trim()) {
      errors.packagingType = "Packaging type is required";
    }
    
    if (form.ownVessel === null) {
      errors.ownVessel = "Please specify if you own the vessel";
    }
    
    if (!form.goodsDescription.trim()) {
      errors.goodsDescription = "Description of goods is required";
    }
    
    return errors;
  }, []);

  const ALL_STEPS = useMemo(
    () => [
      "Business Info",
      "Insurance History",
      "Select Coverages",
      "Ocean Marine Insurance",
      "Risk & Asset Details",
      "Coverage Preferences",
      "Additional Info",
      "Review & Submit",
    ],
    []
  );

  const setStr = useCallback(
    (name: keyof FormState) => (v: string) =>
      dispatch({ type: "SET", name, value: v }),
    []
  );
  const setBool = useCallback(
    (name: keyof FormState) => (v: boolean) =>
      dispatch({ type: "SET", name, value: v }),
    []
  );
  const toggleMethod = useCallback(
    (method: string) => () => dispatch({ type: "TOGGLE_METHOD", method }),
    []
  );

  const destinationOptions = useMemo(
    () => [
      "Russia, Ukraine, Belarus",
      "EU Countries",
      "Middle East",
      "South America",
      "Asia Pacific",
    ],
    []
  );
  const packagingOptions = useMemo(
    () => ["Cartons", "Crates", "Drums", "Pallets", "Bulk", "Containers"],
    []
  );

  // Continue from form → review
  const handleContinueToReview = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const errors = validateForm(state.form);
      
      if (Object.keys(errors).length > 0) {
        dispatch({ type: "SET_ERRORS", errors });
        return;
      }
      
      onNext?.(state.form); // allow parent to capture form state at this checkpoint (optional)
      setStep(1);
    },
    [onNext, state.form, validateForm]
  );

  // Final submit → navigate
  const handleSubmit = useCallback(() => {
    // you could post `state` here
    navigate("/cargoshipping-submitted");
  }, [navigate]);

  /* ── Step 1: Review & Submit ─────────────────────────── */
  if (step === 1) {
    return (
      <>
        <HeaderBar />
        <section className={cx("w-full bg-[#F6F8FB] min-h-screen", className)}>
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 pb-16 pt-10">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
              <div className="lg:sticky lg:top-10 lg:h-fit">
                <StepBar
                  steps={ALL_STEPS}
                  active={7}
                  progressLabel="Review your cargo details"
                />
              </div>

              <div className="w-full">
                <h1 className="mb-6 text-center text-2xl sm:text-3xl text-[#101828]">
                  Review &amp; Submit
                </h1>

                <div className="mx-auto w-full max-w-[588px] border border-[#E6EAF2] bg-white p-6 flex flex-col gap-4 rounded-[12.75px] shadow-[0_8px_10px_-6px_rgba(0,0,0,0.1)]">
                  <pre className="bg-[#F9FAFB] rounded-md p-3 text-[12px] overflow-x-auto">
                    {JSON.stringify(state.form, null, 2)}
                  </pre>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                    <button
                      type="button"
                      onClick={() => setStep(0)}
                      className="w-full h-[41px] border border-[#DDE3F1] rounded-[6.75px] text-[#3D5FD1] hover:bg-[#F7F9FF]"
                    >
                      ← Back to Edit
                    </button>
                    <button
                      type="button"
                      onClick={handleSubmit}
                      className="w-full h-[41px] rounded-[6.75px] bg-[#3D5FD1] text-white hover:bg-[#3453bf] active:bg-[#2d49ab] flex items-center justify-center gap-2"
                    >
                      Submit Application
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </>
    );
  }

  /* ── Step 0: Form ────────────────────────────────────── */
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
                Cargo &amp; Shipping
              </h1>

              <form
                onSubmit={handleContinueToReview}
                className="mx-auto w-full max-w-[588px] border border-[#E6EAF2] bg-white p-6 flex flex-col gap-4 rounded-[12.75px] shadow-[0_8px_10px_-6px_rgba(0,0,0,0.1)]"
              >
                <div className="flex items-center gap-2 border-b border-dashed border-[#EEF1F6] pb-1">
                  <Ship className="h-4 w-4 text-[#3D5FD1]" />
                  <span className="text-[14px] text-[#0A0A0A] font-normal">
                    Cargo &amp; Shipping Information
                  </span>
                </div>

                {/* row 1 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 w-full">
                  <div>
                    <CurrencyField
                      label="Value per Shipment"
                      placeholder="15"
                      value={state.form.valuePerShipment}
                      onChange={setStr("valuePerShipment")}
                      hasError={!!state.errors.valuePerShipment}
                    />
                    {state.errors.valuePerShipment && <ErrorMessage message={state.errors.valuePerShipment} />}
                  </div>
                  <div>
                    <CurrencyField
                      label="Annual Cargo Value"
                      placeholder="250,000"
                      value={state.form.annualCargoValue}
                      onChange={setStr("annualCargoValue")}
                      hasError={!!state.errors.annualCargoValue}
                    />
                    {state.errors.annualCargoValue && <ErrorMessage message={state.errors.annualCargoValue} />}
                  </div>
                </div>

                {/* row 2 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-5 w-full">
                  <div>
                    <CurrencyField
                      label="Max Value Single Shipment"
                      placeholder="90,000"
                      value={state.form.maxSingleShipment}
                      onChange={setStr("maxSingleShipment")}
                      hasError={!!state.errors.maxSingleShipment}
                    />
                    {state.errors.maxSingleShipment && <ErrorMessage message={state.errors.maxSingleShipment} />}
                  </div>
                  <div>
                    <TextField
                      label="Number of Shipments per Year"
                      placeholder="Enter number of shipments"
                      value={state.form.shipmentsPerYear}
                      onChange={setStr("shipmentsPerYear")}
                      type="tel"
                      hasError={!!state.errors.shipmentsPerYear}
                    />
                    {state.errors.shipmentsPerYear && <ErrorMessage message={state.errors.shipmentsPerYear} />}
                  </div>
                </div>

                {/* shipping methods */}
                <div className="w-full">
                  <div className="flex items-center gap-[6px]">
                    <label className={labelCls}>Shipping Methods</label>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {METHOD_LIST.map((m) => (
                      <ChipCheckbox
                        key={m}
                        label={m}
                        checked={!!state.form.shippingMethods[m]}
                        onToggle={toggleMethod(m)}
                      />
                    ))}
                  </div>
                  {state.errors.shippingMethods && <ErrorMessage message={state.errors.shippingMethods} />}
                </div>

                {/* origins / destinations */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 w-full">
                  <div>
                    <TextField
                      label="Countries of Origin"
                      placeholder="USA, Canada, Mexico"
                      value={state.form.countriesOrigin}
                      onChange={setStr("countriesOrigin")}
                      hasError={!!state.errors.countriesOrigin}
                    />
                    {state.errors.countriesOrigin && <ErrorMessage message={state.errors.countriesOrigin} />}
                  </div>
                  <div>
                    <SelectBox
                      label="Countries of Destination"
                      placeholder="Select destination"
                      value={state.form.countriesDestination}
                      onChange={setStr("countriesDestination")}
                      options={destinationOptions}
                      hasError={!!state.errors.countriesDestination}
                    />
                    {state.errors.countriesDestination && <ErrorMessage message={state.errors.countriesDestination} />}
                  </div>
                </div>

                {/* packaging */}
                <div>
                  <SelectBox
                    label="Packaging Type"
                    placeholder="Select packing type"
                    value={state.form.packagingType}
                    onChange={setStr("packagingType")}
                    options={packagingOptions}
                    hasError={!!state.errors.packagingType}
                  />
                  {state.errors.packagingType && <ErrorMessage message={state.errors.packagingType} />}
                </div>

                {/* vessel info (optional) */}
                <div className="w-full">
                  <TextField
                    label={
                      <span className="inline-flex items-center gap-2">
                        Vessel Information <span className={hintCls}>(Optional)</span>
                      </span>
                    }
                    placeholder="Enter vessel names, shipping lines, or other vessel details"
                    value={state.form.vesselInfo}
                    onChange={setStr("vesselInfo")}
                  />
                </div>

                {/* own vessel? */}
                <div>
                  <YesNoGroup
                    label="Do you own the vessel?"
                    value={state.form.ownVessel}
                    onChange={setBool("ownVessel")}
                  />
                  {state.errors.ownVessel && <ErrorMessage message={state.errors.ownVessel} />}
                </div>

                {/* description */}
                <div className="w-full">
                  <div className="flex items-center gap-[6px]">
                    <label className={labelCls}>Description of Goods</label>
                    <Info className="h-3 w-3 mb-[1px] text-gray-400" aria-hidden="true" />
                  </div>
                  <textarea
                    className={cx(
                      "min-h-[90px] w-full rounded-[6.75px] border bg-white p-2 sm:p-3 font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] leading-[18px] sm:leading-[19px] text-[#101828] outline-none placeholder:text-[#99A1AF] focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100",
                      state.errors.goodsDescription ? "border-red-500" : "border-[#E5E7EB]"
                    )}
                    placeholder="Provide detailed description of the goods/cargo you ship (e.g., electronics, perishables, heavy machinery, chemicals, etc.)"
                    value={state.form.goodsDescription}
                    onChange={(e) => setStr("goodsDescription")(e.target.value)}
                  />
                  {state.errors.goodsDescription && <ErrorMessage message={state.errors.goodsDescription} />}
                </div>

                {/* Buttons */}
                {/* Actions */}
                <div className="mt-4 flex flex-col items-center gap-3 w-full">
                  {/* Full-width blue button */}
                  <button
                    type="submit"
                    className="w-full h-[41px] rounded-[6.75px] bg-[#3D5FD1] text-white font-['Segoe_UI_Symbol']
               text-[14px] leading-[19px] flex items-center justify-center gap-2
               hover:bg-[#3453bf] active:bg-[#2d49ab] transition-colors"
                  >
                    Save &amp; Continue
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  {/* Centered back link */}
                  <button
                    type="button"
                    onClick={onBack}
                    className="text-[#3D5FD1] text-[13px] leading-[18px] font-['Segoe_UI_Symbol']
               underline-offset-2 hover:underline flex items-center gap-1"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 18"
                      className="h-[14px] w-[14px]"
                      aria-hidden="true"
                    >
                      <path
                        d="M8.97699 9.00053L12.6187 5.55053L12.0582 5.01953L7.85599 9.00053L12.0582 12.9815L12.6187 12.4505L8.97699 9.00053Z"
                        fill="currentColor"
                      />
                    </svg>
                    Back
                  </button>
                

            </div>
          </form>
        </div>
      </div>
    </div >
      </section >
    </>
  );
};

export default memo(CargoShipping);
