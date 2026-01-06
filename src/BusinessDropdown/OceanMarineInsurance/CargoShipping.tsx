import React, { memo, useCallback, useMemo, useReducer, useState } from "react";
import { ArrowRight, Info } from "lucide-react";
import { formatNumberWithCommas } from "../../components/shared/ReviewUtils";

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

const inputCls =
  "h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white px-2 sm:px-3 " +
  "font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] leading-[16px] sm:leading-[17.5px] text-[#101828] " +
  "outline-none placeholder:text-[#99A1AF] focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

const getInputCls = (hasError?: boolean) => cx(
  inputCls,
  hasError ? "border-red-500" : ""
);

const textareaCls =
  "min-h-[90px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white p-2 sm:p-3 " +
  "font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] leading-[18px] sm:leading-[19px] text-[#101828] outline-none " +
  "placeholder:text-[#99A1AF] focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

const getTextareaCls = (hasError?: boolean) => cx(
  textareaCls,
  hasError ? "border-red-500" : ""
);

/* Select: hide native arrow but reserve caret space; caret added separately */
const selectCls =
  "h-[33px] w-full appearance-none [-moz-appearance:none] bg-white bg-none " +
  "rounded-[6.75px] border border-[#E5E7EB] " +
  "px-[11.5px] pr-[36px] text-left font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#364153] " +
  "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

const getSelectCls = (hasError?: boolean) => cx(
  selectCls,
  hasError ? "border-red-500" : ""
);
const caretCls =
  "pointer-events-none absolute right-[11.5px] top-[40px] -translate-y-1/2 h-[14px] w-[14px] text-[#717182] opacity-50 ";

/* Pills (Yes/No) — aligned to your previous Chip styles */
const chipBtnBase =
  "flex h-[33px] w-full items-center justify-between rounded-[6.75px] border px-[12px] \
   bg-[#F9FAFB] text-[#717182] transition-colors \
   font-normal text-[13px] leading-[17.5px] font-['Segoe_UI_Symbol']";
const chipOn = "border-[#96A3F1] bg-[#F5F7FF] text-[#3D5FD1] shadow-[0_2px_6px_rgba(61,95,209,0.20)]";
const chipOff =
  "border-[#F3F3F5] text-[#717182] bg-[#F9FAFB]";

/* Card container (exact spec) */
const cardCls =
  "mx-auto w-full max-w-[588px] flex p-4 sm:p-[28px] sm:pt-[27px] lg:p-7 " +
  "flex-col items-start gap-[10px] sm:gap-[13px] rounded-[12.75px] bg-white " +
  "shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]";

/* ─────────────────────────────────────────────────────────
   Small building blocks (memoized)
   ───────────────────────────────────────────────────────── */
const CurrencyField = memo(function CurrencyField({
  label,
  placeholder,
  value,
  onChange,
  error,
  required,
}: {
  label: string;
  placeholder?: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  required?: boolean;
}) {
  const handle = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => onChange(formatNumberWithCommas(e.target.value)),
    [onChange]
  );
  return (
    <div>
      <label className={labelCls}>{label}{required && " *"}</label>
      <div className={cx("flex h-[33px] overflow-hidden rounded-[6.75px] border bg-white", error ? "border-red-500" : "border-[#E5E7EB]")}>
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
      {error && (
        <p className="mt-1 text-[12px] text-red-500">{error}</p>
      )}
    </div>
  );
});

const TextField = memo(function TextField({
  label,
  placeholder,
  value,
  onChange,
  type = "text",
  error,
  required,
}: {
  label: string | React.ReactNode;
  placeholder?: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  error?: string;
  required?: boolean;
}) {
  const handle = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value),
    [onChange]
  );
  return (
    <div>
      <label className={labelCls}>{label}{required && " *"}</label>
      <input
        type={type}
        className={getInputCls(!!error)}
        placeholder={placeholder}
        value={value}
        onChange={handle}
      />
      {error && (
        <p className="mt-1 text-[12px] text-red-500">{error}</p>
      )}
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
  error,
  required,
}: {
  label: string;
  placeholder?: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  optionalHint?: boolean;
  error?: string;
  required?: boolean;
}) {
  const handle = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => onChange(e.target.value),
    [onChange]
  );
  const empty = value.length === 0;
  return (
    <div className="relative w-full">
      <div className="flex items-center gap-2 w-full ">
        <label className={labelCls}>{label}{required && " *"}</label>
        {optionalHint && <span className={hintCls}>(Optional)</span>}
      </div>

      <select
        className={cx(getSelectCls(!!error), empty && "text-[#99A1AF] w-full")}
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
        <path d="M4 5.75L7.5 9.25L11 5.75" stroke="currentColor" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {error && (
        <p className="mt-1 text-[12px] text-red-500">{error}</p>
      )}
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
  goodsDescription?: string;
};

type Action =
  | { type: "SET"; name: keyof FormState; value: unknown }
  | { type: "TOGGLE_METHOD"; method: string }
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

const initialForm: FormState = {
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
};

function reducer(state: FormState, action: Action): FormState {
  switch (action.type) {
    case "SET":
      return { ...state, [action.name]: action.value };
    case "TOGGLE_METHOD": {
      const next = { ...state.shippingMethods, [action.method]: !state.shippingMethods[action.method] };
      return { ...state, shippingMethods: next };
    }
    case "RESET":
      return initialForm;
    default:
      return state;
  }
}

/* ─────────────────────────────────────────────────────────
   Main Component
   ───────────────────────────────────────────────────────── */
const CargoShipping = memo(function CargoShipping({
  onBack,
  onContinue,
}: {
  onBack?: () => void;
  onContinue?: (data: FormState) => void;
}) {
  const [state, dispatch] = useReducer(reducer, initialForm);
  const [errors, setErrors] = useState<ValidationErrors>({ /* Empty block */ });

  const setStr = useCallback(
    (name: keyof FormState) => (v: string) => {
      dispatch({ type: "SET", name, value: v });
      if (errors[name as keyof ValidationErrors]) {
        setErrors(prev => ({ ...prev, [name]: undefined }));
      }
    },
    [errors]
  );
  const setBool = useCallback(
    (name: keyof FormState) => (v: boolean) => dispatch({ type: "SET", name, value: v }),
    []
  );
  const toggleMethod = useCallback(
    (method: string) => () => {
      dispatch({ type: "TOGGLE_METHOD", method });
      if (errors.shippingMethods) {
        setErrors(prev => ({ ...prev, shippingMethods: undefined }));
      }
    },
    [errors.shippingMethods]
  );

  const validateForm = useCallback((): boolean => {
    const newErrors: ValidationErrors = { /* Empty block */ };

    // Value per shipment validation
    if (!state.valuePerShipment.trim()) {
      newErrors.valuePerShipment = "Value per shipment is required";
    } else {
      const cleanValue = state.valuePerShipment.replace(/[^\d.]/g, "");
      const numValue = parseFloat(cleanValue);
      if (isNaN(numValue) || numValue <= 0) {
        newErrors.valuePerShipment = "Please enter a valid amount greater than 0";
      } else if (numValue > 10000000) {
        newErrors.valuePerShipment = "Amount seems too large, please verify";
      }
    }

    // Annual cargo value validation
    if (!state.annualCargoValue.trim()) {
      newErrors.annualCargoValue = "Annual cargo value is required";
    } else {
      const cleanValue = state.annualCargoValue.replace(/[^\d.]/g, "");
      const numValue = parseFloat(cleanValue);
      if (isNaN(numValue) || numValue <= 0) {
        newErrors.annualCargoValue = "Please enter a valid amount greater than 0";
      } else if (numValue > 1000000000) {
        newErrors.annualCargoValue = "Amount seems too large, please verify";
      }
    }

    // Max single shipment validation
    if (!state.maxSingleShipment.trim()) {
      newErrors.maxSingleShipment = "Max single shipment value is required";
    } else {
      const cleanValue = state.maxSingleShipment.replace(/[^\d.]/g, "");
      const numValue = parseFloat(cleanValue);
      if (isNaN(numValue) || numValue <= 0) {
        newErrors.maxSingleShipment = "Please enter a valid amount greater than 0";
      } else if (numValue > 50000000) {
        newErrors.maxSingleShipment = "Amount seems too large, please verify";
      }
    }

    // Shipments per year validation
    if (!state.shipmentsPerYear.trim()) {
      newErrors.shipmentsPerYear = "Number of shipments per year is required";
    } else {
      const numValue = parseInt(state.shipmentsPerYear);
      if (isNaN(numValue) || numValue <= 0) {
        newErrors.shipmentsPerYear = "Please enter a valid number greater than 0";
      } else if (numValue > 10000) {
        newErrors.shipmentsPerYear = "Number seems too large, please verify";
      }
    }

    // Shipping methods validation
    const selectedMethods = Object.values(state.shippingMethods).some(Boolean);
    if (!selectedMethods) {
      newErrors.shippingMethods = "Please select at least one shipping method";
    }

    // Countries of origin validation
    if (!state.countriesOrigin.trim()) {
      newErrors.countriesOrigin = "Countries of origin is required";
    } else if (state.countriesOrigin.length < 2) {
      newErrors.countriesOrigin = "Please provide valid country names";
    }

    // Countries of destination validation
    if (!state.countriesDestination.trim()) {
      newErrors.countriesDestination = "Countries of destination is required";
    }

    // Packaging type validation
    if (!state.packagingType.trim()) {
      newErrors.packagingType = "Packaging type selection is required";
    }

    // Goods description validation
    if (!state.goodsDescription.trim()) {
      newErrors.goodsDescription = "Description of goods is required";
    } else if (state.goodsDescription.length < 10) {
      newErrors.goodsDescription = "Please provide a more detailed description (minimum 10 characters)";
    } else if (state.goodsDescription.length > 1000) {
      newErrors.goodsDescription = "Description is too long (maximum 1000 characters)";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [state]);

  const handleContinue = useCallback(() => {
    if (validateForm()) {
      onContinue?.(state);
    }
  }, [validateForm, onContinue, state]);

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

  return (
    <div className="bg-[#F9FAFB] min-h-screen">
      {/* Title */}
      <div className="mx-auto max-w-[1080px] px-4 sm:px-6 lg:px-8">
        <h1 className="text-center font-['Segoe UI Symbol'] text-[20px] leading-[24px] sm:text-[24px] sm:leading-[28px] lg:text-[31.5px] lg:leading-[35px] font-normal text-[#101828]">
          Cargo & <span className="text-[#3D5FD1]">Shipping</span>
        </h1>
        <p className="mt-1 text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#009689]">
          Goods, vessels, and shipping information
        </p>
      </div>

      {/* Card */}
      <main className="mx-auto w-full max-w-[1080px] px-4 sm:px-6 lg:px-8 pb-10 pt-3">
        <div className={cardCls}>
          {/* row 1 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 w-full">
            <CurrencyField
              label="Value per Shipment"
              placeholder="15"
              value={state.valuePerShipment}
              onChange={setStr("valuePerShipment")}
              error={errors.valuePerShipment}
              required
            />
            <CurrencyField
              label="Annual Cargo Value"
              placeholder="250,000"
              value={state.annualCargoValue}
              onChange={setStr("annualCargoValue")}
              error={errors.annualCargoValue}
              required
            />
          </div>

          {/* row 2 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-5 w-full">
            <CurrencyField
              label="Max Value Single Shipment"
              placeholder="90,000"
              value={state.maxSingleShipment}
              onChange={setStr("maxSingleShipment")}
              error={errors.maxSingleShipment}
              required
            />
            <TextField
              label="Number of Shipments per Year"
              placeholder="Enter number of shipments"
              value={state.shipmentsPerYear}
              onChange={setStr("shipmentsPerYear")}
              type="tel"
              error={errors.shipmentsPerYear}
              required
            />
          </div>

          {/* shipping methods */}
          <div className="w-full">
            <div className="flex items-center gap-[6px]">
              <label className={labelCls}>Shipping Methods *</label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {METHOD_LIST.map((m) => (
                <ChipCheckbox
                  key={m}
                  label={m}
                  checked={!!state.shippingMethods[m]}
                  onToggle={toggleMethod(m)}
                />
              ))}
            </div>
            {errors.shippingMethods && (
              <p className="mt-1 text-[12px] text-red-500">{errors.shippingMethods}</p>
            )}
          </div>

          {/* origins / destinations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 w-full">
            <TextField
              label="Countries of Origin"
              placeholder="USA, Canada, Mexico"
              value={state.countriesOrigin}
              onChange={setStr("countriesOrigin")}
              error={errors.countriesOrigin}
              required
            />
            <SelectBox
              label="Countries of Destination"
              placeholder="Select destination"
              value={state.countriesDestination}
              onChange={setStr("countriesDestination")}
              options={destinationOptions}
              error={errors.countriesDestination}
              required
            />
          </div>

          {/* packaging */}
          <SelectBox
            label="Packaging Type"
            placeholder="Select packing type"
            value={state.packagingType}
            onChange={setStr("packagingType")}
            options={packagingOptions}
            error={errors.packagingType}
            required
          />

          {/* vessel info (optional) */}
          <div className="w-full">
            <TextField
              label={
                <span className="inline-flex items-center gap-2">
                  Vessel Information <span className={hintCls}>(Optional)</span>
                </span>
              }
              placeholder="Enter vessel names, shipping lines, or other vessel details"
              value={state.vesselInfo}
              onChange={setStr("vesselInfo")}
            />
          </div>

          {/* own vessel? */}
          <YesNoGroup
            label="Do you own the vessel?"
            value={state.ownVessel}
            onChange={setBool("ownVessel")}
          />

          {/* description */}
          <div className="w-full">
            <div className="flex items-center gap-[6px]">
              <label className={labelCls}>Description of Goods *</label>
              <Info className="h-3 w-3 mb-[1px] text-gray-400" aria-hidden="true" />
            </div>
            <textarea
              className={getTextareaCls(!!errors.goodsDescription)}
              placeholder="Provide detailed description of the goods/cargo you ship (e.g., electronics, perishables, heavy machinery, chemicals, etc.)"
              value={state.goodsDescription}
              onChange={(e) => setStr("goodsDescription")(e.target.value)}
            />
            {errors.goodsDescription && (
              <p className="mt-1 text-[12px] text-red-500">{errors.goodsDescription}</p>
            )}
          </div>

          {/* actions */}
          <button
            type="button"
            onClick={handleContinue}
            className="mt-1 flex h-[41px] w-full items-center justify-center gap-[6px] rounded-[6.75px] bg-[#3D5FD1] px-4 sm:px-8 lg:px-[194px] py-[10px] font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] leading-[19px] sm:leading-[21px] font-[400] text-white transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-blue-100"
          >
            Save & Continue <ArrowRight className="h-4 w-4" />
          </button>

          <div className="mt-2 text-center w-full">
            <button
              type="button"
              onClick={onBack}
              className="mx-auto  inline-flex w-full items-center justify-center  text-center
                                 font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal text-[#3D5FD1]
                                 underline-offset-2 hover:underline focus:outline-none"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 18"
                className="h-[18px] w-[20px]"
                aria-hidden="true"
              >
                <path d="M8.97699 9.00053L12.6187 5.55053L12.0582 5.01953L7.85599 9.00053L12.0582 12.9815L12.6187 12.4505L8.97699 9.00053Z" fill="currentColor" />
              </svg>
              Back
            </button>
          </div>
        </div>
      </main>
    </div>
  );
});

export default CargoShipping;
