import React, { memo, useCallback, useMemo, useReducer, useState } from "react";

/* =====================================
   Types
   ===================================== */
export type FarmAssetsForm = {
  barnsSheds: string; // numeric string
  equipmentValue: string; // numeric string
  storageUnits: string; // numeric string
  liability: boolean;
  businessInterruption: boolean;
  perils: string[]; // e.g. ["Hail", "Drought", ...]
  claimHistory: "yes" | "no" | "";

  // ⬇️ Added for the conditional "Claim History" fields
  previousCarrier: string;
  totalClaims: string;        // numeric string
  mostRecentYear: string;     // year string
  lossTypes: string[];        // e.g. ["Weather","Equipment",...]
};

export type FarmAssetsHistoryProps = {
  /** initial values for editing */
  defaultValues?: Partial<FarmAssetsForm>;
  /** called on successful continue */
  onContinue?: (data: FarmAssetsForm) => void;
  /** back nav */
  onBack?: () => void;
  className?: string;
};

/* =====================================
   State & Reducer (stable updates, fewer rerenders)
   ===================================== */
const initialState: FarmAssetsForm = {
  barnsSheds: "",
  equipmentValue: "",
  storageUnits: "",
  liability: false,
  businessInterruption: false,
  perils: [],
  claimHistory: "",

  // ⬇️ Added defaults
  previousCarrier: "",
  totalClaims: "",
  mostRecentYear: "",
  lossTypes: [],
};

type Action =
  | { type: "SET"; name: keyof FarmAssetsForm; value: string | boolean | string[] }
  | { type: "TOGGLE_PERIL"; value: string };

function reducer(state: FarmAssetsForm, action: Action): FarmAssetsForm {
  switch (action.type) {
    case "SET":
      return { ...state, [action.name]: action.value } as FarmAssetsForm;
    case "TOGGLE_PERIL": {
      const exists = state.perils.includes(action.value);
      return {
        ...state,
        perils: exists ? state.perils.filter((p) => p !== action.value) : [...state.perils, action.value],
      };
    }
    default:
      return state;
  }
}

const cx = (...cls: (string | false | null | undefined)[]) => cls.filter(Boolean).join(" ");

// Error text component
const ErrorText = memo(function ErrorText({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[11px] text-red-500 mt-1">
      {children}
    </div>
  );
});

const Label = memo(function Label({ children }: { children: React.ReactNode }) {
  return (
    <label className="mb-1 block text-[#364153] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal self-stretch">
      {children}
    </label>
  );
});

const Line = memo(() => <div className="h-px w-full border-t border-dashed border-[#E5E7EB]" />);
Line.displayName = "Line";

/** UPDATED: TextInput renders a real left prefix CELL when `prefix` is passed */
const TextInput = memo(function TextInput({
  value,
  onChange,
  placeholder,
  prefix,
  prefixWidthClass,
  type = "text",
  hasError,
}: {
  value?: string;
  onChange?: (v: string) => void;
  placeholder?: string;
  prefix?: string;
  /** e.g. "w-12" for 'lbs'; default "w-9" good for '$' */
  prefixWidthClass?: string;
  type?: React.HTMLInputTypeAttribute;
  hasError?: boolean;
}) {
  if (prefix) {
    return (
      <div className={cx(
        "flex h-[33px] w-full overflow-hidden rounded-[6.75px] border bg-white",
        hasError ? "border-red-500" : "border-[#E5E7EB]"
      )}>
        <span
          className={cx(
            "grid place-items-center border-r border-[#E5E7EB] bg-[#F9FAFB] text-[#717182] text-[12.3px] w-9 ",
            prefixWidthClass ?? "w-9"
          )}
        >
          {prefix}
        </span>
        <input
          type={type}
          value={value || ""}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
          className="flex-1 h-full px-3 leading-[17.5px] placeholder-[#717182] outline-none border-0 appearance-none bg-transparent text-[#101828] text-[12.3px]"
        />
      </div>
    );
  }

  // No prefix: simple input
  return (
    <input
      type={type}
      value={value || ""}
      onChange={(e) => onChange?.(e.target.value)}
      placeholder={placeholder}
      className={cx(
        "rounded-[6.75px] border bg-white h-[33px] w-full px-[11px] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#101828] outline-none transition-colors placeholder:text-[#717182]",
        hasError
          ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
          : "border-[#E5E7EB] focus:border-[#3D5FD1] focus:bg-white focus:ring-2 focus:ring-[#3D5FD1]/20"
      )}
    />
  );
});

/** ⬇️ Small select styled like inputs, used for Year */
const SelectInput = memo(function SelectInput({
  value,
  onChange,
  options,
  placeholder = "Select",
  hasError,
}: {
  value?: string;
  onChange?: (v: string) => void;
  options: string[];
  placeholder?: string;
  hasError?: boolean;
}) {
  return (
    <div className="relative">
      <select
        value={value || ""}
        onChange={(e) => onChange?.(e.target.value)}
        className={cx(
          "appearance-none rounded-[6.75px] border bg-white h-[33px] w-full px-[11px] pr-8",
          "font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#101828] outline-none",
          hasError
            ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
            : "border-[#E5E7EB] focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20"
        )}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      <svg
        className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2"
        width="16"
        height="16"
        viewBox="0 0 20 20"
        fill="none"
      >
        <path d="M6 8l4 4 4-4" stroke="#9CA3AF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
});

const CheckPill = memo(function CheckPill({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked?: boolean;
  onChange?: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center">
      <input
        type="checkbox"
        checked={!!checked}
        onChange={(e) => onChange?.(e.target.checked)}
        className="mr-2 h-[16px] w-[16px] accent-[#3D5FD1]"
      />
      <span className="font-[Segoe_UI_Symbol] text-[12px] sm:text-[13px] leading-[16px] sm:leading-[18px] text-[#364153]">
        {label}
      </span>
    </div>
  );
});

const RadioPill = memo(function RadioPill({
  label,
  name,
  value,
  checked,
  onChange,
}: {
  label: string;
  name: string;
  value: string;
  checked?: boolean;
  onChange?: (v: string) => void;
}) {
  return (
    <label className="flex h-[33px] flex-1 items-center justify-between rounded-[6.75px] border border-[#F3F3F5] bg-[#F9FAFB] px-2 sm:px-[11px] py-[6px] font-[Segoe_UI_Symbol] text-[12px] sm:text-[13px] leading-[16px] sm:leading-[18px] text-[#364153]">
      <span>{label}</span>
      <input
        type="radio"
        name={name}
        value={value}
        checked={!!checked}
        onChange={(e) => e.target.checked && onChange?.(value)}
        className="h-[16px] w-[16px] accent-[#3D5FD1]"
      />
    </label>
  );
});

/* =====================================
   Main Component
   ===================================== */
const perilOptions = ["Hail", "Drought", "Flood", "Fire", "Wind", "Frost", "Disease", "Theft"] as const;

// ⬇️ Options for "Type of Loss"
const lossTypeOptions = ["Weather", "Equipment", "Livestock", "Crop", "Fire", "Theft", "Liability", "Other"] as const;

export const FarmAssetsHistory: React.FC<FarmAssetsHistoryProps> = memo(({ defaultValues, onContinue, onBack }) => {
  const [state, dispatch] = useReducer(reducer, { ...initialState, ...defaultValues });
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({ /* Empty block */ });

  const set = useCallback(
    (name: keyof FarmAssetsForm, value: string | boolean | string[]) => {
      dispatch({ type: "SET", name, value });
      // Clear error when user starts typing
      if (errors[name]) {
        setErrors(prev => ({ ...prev, [name]: "" }));
      }
      // Clear conditional errors when claim history changes
      if (name === 'claimHistory' && value === 'no') {
        setErrors(prev => {
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          const { previousCarrier, totalClaims, mostRecentYear, ...rest } = prev;
          return rest;
        });
      }
    },
    [errors]
  );

  // Last 20 years for the select
  const yearOptions = useMemo(() => {
    const y: string[] = [];
    const current = new Date().getFullYear();
    for (let i = 0; i < 20; i++) y.push(String(current - i));
    return y;
  }, []);

  // Enhanced validation with field-specific errors
  const validateForm = useCallback(() => {
    const newErrors: Record<string, string> = { /* Empty block */ };

    // Barns & Sheds validation
    if (!state.barnsSheds.trim()) {
      newErrors.barnsSheds = "Barns & Sheds Count is required";
    } else {
      const count = Number(state.barnsSheds);
      if (isNaN(count) || count < 0 || !Number.isInteger(count)) {
        newErrors.barnsSheds = "Must be a valid whole number (0 or greater)";
      } else if (count > 1000) {
        newErrors.barnsSheds = "Count cannot exceed 1,000";
      }
    }

    // Equipment Value validation
    if (!state.equipmentValue.trim()) {
      newErrors.equipmentValue = "Equipment Value is required";
    } else {
      const cleanValue = state.equipmentValue.replace(/[,$]/g, "");
      const value = Number(cleanValue);
      if (isNaN(value) || value < 0) {
        newErrors.equipmentValue = "Must be a valid positive amount";
      } else if (value > 50000000) {
        newErrors.equipmentValue = "Value cannot exceed $50,000,000";
      }
    }

    // Storage Units validation
    if (!state.storageUnits.trim()) {
      newErrors.storageUnits = "Storage Units is required";
    } else {
      const count = Number(state.storageUnits);
      if (isNaN(count) || count < 0 || !Number.isInteger(count)) {
        newErrors.storageUnits = "Must be a valid whole number (0 or greater)";
      } else if (count > 1000) {
        newErrors.storageUnits = "Count cannot exceed 1,000";
      }
    }

    // Claim History validation
    if (!state.claimHistory) {
      newErrors.claimHistory = "Claim History selection is required";
    }

    // Conditional validation for claim history fields
    if (state.claimHistory === "yes") {
      // Previous Carrier validation
      if (!state.previousCarrier.trim()) {
        newErrors.previousCarrier = "Previous Insurance Carrier is required";
      } else if (state.previousCarrier.trim().length < 2) {
        newErrors.previousCarrier = "Carrier name must be at least 2 characters";
      } else if (state.previousCarrier.trim().length > 100) {
        newErrors.previousCarrier = "Carrier name cannot exceed 100 characters";
      }

      // Total Claims validation
      if (!state.totalClaims.trim()) {
        newErrors.totalClaims = "Total Number of Claims is required";
      } else {
        const claims = Number(state.totalClaims);
        if (isNaN(claims) || claims <= 0 || !Number.isInteger(claims)) {
          newErrors.totalClaims = "Must be a valid positive whole number";
        } else if (claims > 100) {
          newErrors.totalClaims = "Number of claims cannot exceed 100";
        }
      }

      // Most Recent Year validation
      if (!state.mostRecentYear.trim()) {
        newErrors.mostRecentYear = "Year of Most Recent Claim is required";
      } else {
        const year = Number(state.mostRecentYear);
        const currentYear = new Date().getFullYear();
        if (year > currentYear) {
          newErrors.mostRecentYear = "Year cannot be in the future";
        } else if (year < currentYear - 20) {
          newErrors.mostRecentYear = "Year must be within the last 20 years";
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [state]);

  const allValid = useMemo(() => Object.keys(errors).length === 0, [errors]);

  const handleContinue = useCallback(() => {
    setSubmitted(true);
    if (validateForm() && onContinue) {
      onContinue(state);
    }
  }, [validateForm, onContinue, state]);

  return (
    <div className="min-h-screen bg-[#F6F8FB]">
      <div className="mx-auto max-w-[1316px] px-4 sm:px-6">
        <div className="pt-6 sm:pt-2" />

        {/* Title */}
        <h1 className="mt-1 text-center font-['Segoe_UI_Symbol'] text-[24px] sm:text-[31.5px] font-normal leading-[28px] sm:leading-[35px] text-[#101828]">
          Farm Assets & Claims History
        </h1>
        <p className="text-[#4A5565] text-center font-[Segoe_UI_Symbol] text-[12px] sm:text-[13.891px] font-normal leading-[18px] sm:leading-[21px] mt-1">
          Asset coverage and previous claims information
        </p>

        <div className="mt-3 md:mt-8 flex justify-center">
          <div className="w-full max-w-[760px]">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleContinue();
              }}
              className="px-4"
            >
              {/* Single Card containing both sections */}
              <div className="mt-1 flex justify-center">
                <div className="rounded-[12.75px] w-full max-w-[588px] border border-[#E5E7EB] bg-white shadow-[0_8px_10px_-6px_rgba(0,0,0,0.10)] p-4 sm:p-[28px] space-y-6 sm:space-y-[28px]">
                  {/* Farm Asset Coverage Section */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="17" viewBox="0 0 16 17" fill="none">
                        <path
                          d="M5.5 7.09766L5.64551 7.24414L8.78418 10.3818L8.78516 10.3828C8.80832 10.406 8.82364 10.4357 8.83008 10.4678C8.8365 10.4999 8.83373 10.5332 8.82129 10.5635C8.8087 10.5939 8.78714 10.6204 8.75977 10.6387C8.73241 10.6569 8.69986 10.6661 8.66699 10.666L8.16602 10.665V14.333H13.166V2.66602H5.5V7.09766ZM2.5 10.666H2C1.96716 10.666 1.93456 10.6569 1.90723 10.6387C1.87983 10.6204 1.85832 10.5939 1.8457 10.5635C1.83309 10.533 1.82951 10.4991 1.83594 10.4668C1.8424 10.4346 1.85861 10.4051 1.88184 10.3818L5.16602 7.09766V3.16602C5.16619 2.70697 5.54092 2.33301 6 2.33301H12.666C13.1251 2.33301 13.4998 2.70697 13.5 3.16602V14.5C13.4999 14.5439 13.4821 14.586 13.4512 14.6172C13.4199 14.6484 13.3772 14.666 13.333 14.666H2.66602C2.62191 14.666 2.58003 14.6484 2.54883 14.6172C2.51765 14.586 2.50009 14.5441 2.5 14.5V10.666ZM7.83301 9.90234L5.33301 7.40234L2.83301 9.90234V14.333H7.83301V9.90234Z"
                          stroke="#3D5FD1"
                        />
                        <path
                          d="M7.33366 4.5H8.66699V5.83333H7.33366V4.5ZM10.0003 4.5H11.3337V5.83333H10.0003V4.5ZM10.0003 7.18733H11.3337V8.5H10.0003V7.18733ZM10.0003 9.83333H11.3337V11.1667H10.0003V9.83333ZM4.66699 10.5H6.00033V11.8333H4.66699V10.5Z"
                          fill="#757575"
                        />
                      </svg>
                      <h3 className="font-[Segoe_UI_Symbol] text-[13px] sm:text-[14px] leading-[19px] sm:leading-[21px] font-semibold text-[#364153]">
                        Farm Asset Coverage
                      </h3>
                    </div>
                    <Line />
                    <div className="space-y-[13px] mt-2">
                      {/* Asset Details */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <Label>Barns & Sheds Count</Label>
                          <TextInput
                            value={typeof state.barnsSheds === "string" ? state.barnsSheds : ""}
                            onChange={(v) => {
                              // Only allow whole numbers
                              if (/^\d*$/.test(v) || v === '') {
                                set("barnsSheds", v);
                              }
                            }}
                            placeholder="3"
                            hasError={!!errors.barnsSheds}
                          />
                          {errors.barnsSheds && <ErrorText>{errors.barnsSheds}</ErrorText>}
                        </div>

                        <div>
                          <Label>Equipment Value</Label>
                          <TextInput
                            value={typeof state.equipmentValue === "string" ? state.equipmentValue : ""}
                            onChange={(v) => {
                              // Remove any non-numeric characters except commas and periods
                              const cleaned = v.replace(/[^\d.,]/g, '');
                              // Format with commas for display
                              const formatted = cleaned.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
                              set("equipmentValue", formatted);
                            }}
                            placeholder="270,000"
                            prefix="$"
                            hasError={!!errors.equipmentValue}
                          />
                          {errors.equipmentValue && <ErrorText>{errors.equipmentValue}</ErrorText>}
                        </div>

                        <div>
                          <Label>Storage Units</Label>
                          <TextInput
                            value={typeof state.storageUnits === "string" ? state.storageUnits : ""}
                            onChange={(v) => {
                              // Only allow whole numbers
                              if (/^\d*$/.test(v) || v === '') {
                                set("storageUnits", v);
                              }
                            }}
                            placeholder="4"
                            hasError={!!errors.storageUnits}
                          />
                          {errors.storageUnits && <ErrorText>{errors.storageUnits}</ErrorText>}
                        </div>
                      </div>

                      {/* Coverage Options */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="h-[33px] px-2 sm:px-3 flex flex-col items-start gap-2.5 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] py-[6px] pr-[10px] pl-2 flex-1 basis-0 shrink-0">
                          <CheckPill
                            label="Liability Coverage Needed"
                            checked={state.liability}
                            onChange={(v) => set("liability", v)}
                          />
                        </div>
                        <div className="h-[33px] px-2 sm:px-3 flex flex-col items-start gap-2.5 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] py-[6px] pr-[10px] pl-2 flex-1 basis-0 shrink-0">
                          <CheckPill
                            label="Business Interruption Insurance"
                            checked={state.businessInterruption}
                            onChange={(v) => set("businessInterruption", v)}
                          />
                        </div>
                      </div>

                      {/* Perils */}
                      <div>
                        <Label>Select Perils to Cover</Label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          {perilOptions.map((peril) => (
                            <div
                              key={peril}
                              className="h-[33px] px-2 sm:px-3 flex flex-col items-start gap-2.5 rounded-lg border border-[#E5E7EB] bg-white py-[6px] pr-[10px] pl-2 flex-1 basis-0 shrink-0"
                            >
                              <CheckPill
                                label={peril}
                                checked={state.perils.includes(peril)}
                                onChange={(v) => {
                                  if (v) {
                                    set("perils", [...state.perils, peril]);
                                  } else {
                                    set("perils", state.perils.filter((p) => p !== peril));
                                  }
                                }}
                              />
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Claim History */}
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="14" viewBox="0 0 12 14" fill="none">
                            <path
                              d="M2.5 3.49935C2.5 3.34464 2.56146 3.19627 2.67085 3.08687C2.78025 2.97747 2.92862 2.91602 3.08333 2.91602H8.91667C9.07138 2.91602 9.21975 2.97747 9.32915 3.08687C9.43854 3.19627 9.5 3.34464 9.5 3.49935C9.5 3.65406 9.43854 3.80243 9.32915 3.91183C9.21975 4.02122 9.07138 4.08268 8.91667 4.08268H3.08333C2.92862 4.08268 2.78025 4.02122 2.67085 3.91183C2.56146 3.80243 2.5 3.65406 2.5 3.49935ZM2.5 5.83268C2.5 5.67797 2.56146 5.5296 2.67085 5.4202C2.78025 5.31081 2.92862 5.24935 3.08333 5.24935H8.91667C9.07138 5.24935 9.21975 5.31081 9.32915 5.4202C9.43854 5.5296 9.5 5.67797 9.5 5.83268C9.5 5.98739 9.43854 6.13576 9.32915 6.24516C9.21975 6.35456 9.07138 6.41602 8.91667 6.41602H3.08333C2.92862 6.41602 2.78025 6.35456 2.67085 6.24516C2.56146 6.13576 2.5 5.98739 2.5 5.83268ZM3.08333 7.58268C2.92862 7.58268 2.78025 7.64414 2.67085 7.75354C2.56146 7.86293 2.5 8.01131 2.5 8.16602C2.5 8.32072 2.56146 8.4691 2.67085 8.57849C2.78025 8.68789 2.92862 8.74935 3.08333 8.74935H8.91667C9.07138 8.74935 9.21975 8.68789 9.32915 8.57849C9.43854 8.4691 9.5 8.32072 9.5 8.16602C9.5 8.01131 9.43854 7.86293 9.32915 7.75354C9.21975 7.64414 9.07138 7.58268 8.91667 7.58268H3.08333ZM2.5 10.4993C2.5 10.3446 2.56146 10.1963 2.67085 10.0869C2.78025 9.97747 2.92862 9.91602 3.08333 9.91602H5.41667C5.57138 9.91602 5.71975 9.97747 5.82915 10.0869C5.93854 10.1963 6 10.3446 6 10.4993C6 10.6541 5.93854 10.8024 5.82915 10.9118C5.71975 11.0212 5.57138 11.0827 5.41667 11.0827H3.08333C2.92862 11.0827 2.78025 11.0212 2.67085 10.9118C2.56146 10.8024 2.5 10.6541 2.5 10.4993Z"
                              fill="#3D5FD1"
                            />
                            <path
                              fillRule="evenodd"
                              clipRule="evenodd"
                              d="M0.166992 2.33301C0.166992 1.86888 0.351367 1.42376 0.679555 1.09557C1.00774 0.767382 1.45286 0.583008 1.91699 0.583008H10.0837C10.5478 0.583008 10.9929 0.767382 11.3211 1.09557C11.6493 1.42376 11.8337 1.86888 11.8337 2.33301V11.6663C11.8337 12.1305 11.6493 12.5756 11.3211 12.9038C10.9929 13.232 10.5478 13.4163 10.0837 13.4163H1.91699C1.45286 13.4163 1.00774 13.232 0.679555 12.9038C0.351367 12.5756 0.166992 12.1305 0.166992 11.6663V2.33301ZM1.91699 1.74967H10.0837C10.2384 1.74967 10.3867 1.81113 10.4961 1.92053C10.6055 2.02992 10.667 2.1783 10.667 2.33301V11.6663C10.667 11.8211 10.6055 11.9694 10.4961 12.0788C10.3867 12.1882 10.2384 12.2497 10.0837 12.2497H1.91699C1.76228 12.2497 1.61391 12.1882 1.50451 12.0788C1.39512 11.9694 1.33366 11.8211 1.33366 11.6663V2.33301C1.33366 2.1783 1.39512 2.02992 1.50451 1.92053C1.61391 1.81113 1.76228 1.74967 1.91699 1.74967Z"
                              fill="#3D5FD1"
                            />
                          </svg>
                          <span className="text-[#364153] font-[Segoe_UI_Symbol] text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px] font-normal">
                            Claim History on this Farm? (Last 5 years)
                          </span>
                        </div>
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-4">
                          <RadioPill
                            name="claimHistory"
                            value="yes"
                            label="Yes"
                            checked={state.claimHistory === "yes"}
                            onChange={(v) => set("claimHistory", v)}
                          />
                          <RadioPill
                            name="claimHistory"
                            value="no"
                            label="No"
                            checked={state.claimHistory === "no"}
                            onChange={(v) => set("claimHistory", v)}
                          />
                        </div>
                        {errors.claimHistory && <ErrorText>{errors.claimHistory}</ErrorText>}
                      </div>

                      {/* ⬇️ Conditional section appears ONLY when 'Yes' */}
                      {state.claimHistory === "yes" ? (
                        <>
                          <Line />
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-2">
                            <div>
                              <Label>Previous Insurance Carrier</Label>
                              <TextInput
                                value={state.previousCarrier}
                                onChange={(v) => {
                                  // Allow letters, numbers, spaces, and common punctuation
                                  if (/^[a-zA-Z0-9\s&.,'-]*$/.test(v) || v === '') {
                                    set("previousCarrier", v);
                                  }
                                }}
                                placeholder="AgreSecure Insurance"
                                hasError={!!errors.previousCarrier}
                              />
                              {errors.previousCarrier && <ErrorText>{errors.previousCarrier}</ErrorText>}
                            </div>
                            <div>
                              <Label>Total Number of Claims</Label>
                              <TextInput
                                value={state.totalClaims}
                                onChange={(v) => {
                                  // Only allow whole numbers
                                  if (/^\d*$/.test(v) || v === '') {
                                    set("totalClaims", v);
                                  }
                                }}
                                placeholder="2"
                                hasError={!!errors.totalClaims}
                              />
                              {errors.totalClaims && <ErrorText>{errors.totalClaims}</ErrorText>}
                            </div>
                            <div>
                              <Label>Year of Most Recent Claim</Label>
                              <SelectInput
                                value={state.mostRecentYear}
                                onChange={(v) => set("mostRecentYear", v)}
                                options={yearOptions}
                                placeholder="Select Year"
                                hasError={!!errors.mostRecentYear}
                              />
                              {errors.mostRecentYear && <ErrorText>{errors.mostRecentYear}</ErrorText>}
                            </div>
                          </div>

                          <div className="mt-2">
                            <Label>Type of Loss</Label>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                              {lossTypeOptions.map((lt) => {
                                const isChecked = state.lossTypes.includes(lt);
                                return (
                                  <div
                                    key={lt}
                                    className="h-[33px] px-2 sm:px-3 flex flex-col items-start gap-2.5 rounded-lg border border-[#E5E7EB] bg-white py-[6px] pr-[10px] pl-2 flex-1 basis-0 shrink-0"
                                  >
                                    <CheckPill
                                      label={lt}
                                      checked={isChecked}
                                      onChange={(v) =>
                                        set(
                                          "lossTypes",
                                          v
                                            ? [...state.lossTypes, lt]
                                            : state.lossTypes.filter((x) => x !== lt)
                                        )
                                      }
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </>
                      ) : null}
                    </div>
                  </div>

                  {/* CTA area with exact spacing */}
                  <div className="space-y-[13px]">
                    {!allValid && submitted && Object.keys(errors).length > 0 && (
                      <div className="text-center text-[12px] text-red-500">
                        Please fix the errors above to continue
                      </div>
                    )}
                    <button
                      type="submit"
                      className={cx(
                        "flex h-[41px] py-[10px] px-4 sm:px-[194px] justify-center items-center gap-[1px] self-stretch rounded-[6.75px] w-full font-[Segoe_UI_Symbol] text-[13px] sm:text-[14px] font-normal leading-[19px] sm:leading-[21px] text-white transition-colors",
                        "bg-[#3D5FD1] hover:bg-[#3453bf] active:bg-[#2d49ab]"
                      )}
                    >
                      Save & Continue
                      <svg xmlns="http://www.w3.org/2000/svg" width="17" height="16" viewBox="0 0 17 16" fill="none">
                        <path
                          d="M3.8335 8H13.1668M13.1668 8L9.16683 12M13.1668 8L9.16683 4"
                          stroke="white"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                    <div className="text-center">
                      <button
                        type="button"
                        onClick={() => (onBack ? onBack() : window.history.back())}
                        className="text-[#3D5FD1] text-center font-[Segoe_UI_Symbol] text-[12.3px] font-normal leading-[17.5px] inline-flex items-center gap-1.5 hover:text-[#3D5FD1]"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="18" viewBox="0 0 20 18" fill="none">
                          <path
                            d="M8.97699 8.99955L12.6187 5.54955L12.0582 5.01855L7.85599 8.99955L12.0582 12.9806L12.6187 12.4496L8.97699 8.99955Z"
                            fill="#3D5FD1"
                          />
                        </svg>
                        Back
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom global gutter: 106px */}
              <div className="pb-[106px]" />
            </form>
          </div>
        </div>
      </div>
    </div>
  );
});

export default FarmAssetsHistory;
