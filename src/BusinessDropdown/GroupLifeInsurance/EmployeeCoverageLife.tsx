import React, {
  memo,
  useCallback,
  useMemo,
  useState,
  type ChangeEvent,
} from "react";
import { ArrowRight, X } from "lucide-react";

/* util */
const cx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/* helper functions */
const formatDate = (value: string): string => {
  const digits = value.replace(/\D/g, "");
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4, 8)}`;
};

const isValidDate = (dateStr: string): boolean => {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) return false;
  const [day, month, year] = dateStr.split("/").map(Number);
  const date = new Date(year, month - 1, day);
  return date.getDate() === day && date.getMonth() === month - 1 && date.getFullYear() === year;
};

type ValidationErrors = {
  [K in keyof EmployeeCoverageLifeForm]?: string;
};

/* types */
export type EmployeeCoverageLifeForm = {
  numEligible: string;
  numInsured: string;
  locations: string[];
  effectiveDate: string;
  waitingPeriod: string;
  coverages: string[];
};

type Props = {
  onBack?: () => void;
  onContinue?: (data: EmployeeCoverageLifeForm) => void;
};

/* tokens */
const pageWrap = "min-h-screen bg-[#F9FAFB]";
const titleCls =
  "text-center font-['Segoe_UI_Symbol'] text-[22px] sm:text-[26px] lg:text-[31.5px] " +
  "leading-[26px] sm:leading-[30px] lg:leading-[35px] font-[400] text-[#101828]";
const subtitleCls =
  "mt-1 text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-[400] text-[#009689]";
const cardCls =
  "mx-auto w-full max-w-[588px] flex flex-col gap-3 rounded-[12.75px] bg-white " +
  "p-4 sm:p-[28px] sm:pt-[27px] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]";
const labelCls =
  "mb-1 block font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#364153]";

const getInputCls = (hasError: boolean) =>
  "h-[33px] w-full rounded-[6.75px] border bg-white px-[11.5px] text-[#101828] " +
  "placeholder-[#99A1AF] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] " +
  "outline-none focus:ring-2 focus:ring-[#3D5FD1]/20 " +
  (hasError
    ? "border-red-500 focus:border-red-500"
    : "border-[#E5E7EB] focus:border-[#3D5FD1]");

const getSelectCls = (hasError: boolean) =>
  "h-[33px] w-full appearance-none border bg-white rounded-[6.75px] px-[11.5px] pr-[36px] " +
  "text-left font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#364153] " +
  "outline-none focus:ring-2 focus:ring-[#3D5FD1]/20 " +
  (hasError
    ? "border-red-500 focus:border-red-500"
    : "border-[#E5E7EB] focus:border-[#3D5FD1]");

const getMultiSelectCls = (hasError: boolean) =>
  "min-h-[33px] w-full rounded-[6.75px] bg-white pl-[11.5px] pr-[36px] " +
  "flex items-center gap-2 flex-wrap " +
  (hasError ? "border border-red-500" : "border border-[#E5E7EB]");
const caretSvg =
  "pointer-events-none absolute right-[11.5px] top-1/2 -translate-y-1/2 opacity-50";

/* checkbox chips */
const chipBtnBase =
  "flex h-[33px] w-full items-center justify-start rounded-[6.75px] border px-[12px] bg-white font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] transition-colors";
const chipOn =
  "border-[#96A3F1] bg-[#F5F7FF] text-[#3D5FD1] shadow-[0_2px_6px_rgba(61,95,209,0.20)]";
const chipOff = "border-[#F3F3F5] text-[#717182] hover:border-[#3D5FD1]";
const gridBoxCls = "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[10px] mt-2 w-full";

/* field */
const Field = memo(function Field({
  label,
  children,
  error,
}: {
  label: string;
  children: React.ReactNode;
  error?: string;
}) {
  return (
    <div className="w-full">
      <label className={labelCls}>{label}</label>
      <div className="mt-1">{children}</div>
      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
});

/* chips */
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
      className={cx(chipBtnBase, checked ? chipOn : chipOff)}
      aria-pressed={checked}
    >
      <span
        className={cx(
          "inline-flex items-center justify-center w-[16px] h-[16px] rounded-[2px] border",
          checked ? "border-[#3D5FD1] bg-[#3D5FD1]" : "border-gray-300 bg-white"
        )}
        aria-hidden
      >
        <svg
          viewBox="0 0 16 16"
          className={cx("w-[10px] h-[10px]", checked ? "opacity-100" : "opacity-0")}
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

const CheckboxGrid = memo(function CheckboxGrid({
  options,
  selected,
  onToggle,
}: {
  options: string[];
  selected: string[];
  onToggle: (option: string) => void;
}) {
  return (
    <div className={gridBoxCls}>
      {options.map((opt) => (
        <ChipCheckbox
          key={opt}
          label={opt}
          checked={selected.includes(opt)}
          onToggle={() => onToggle(opt)}
        />
      ))}
    </div>
  );
});

/* multiselect with pills — FIXED: select only in caret zone, stopPropagation on × */
const StateMultiSelect = memo(function StateMultiSelect({
  value,
  options,
  onAdd,
  onRemove,
  placeholder = "Select state(s)",
  hasError,
}: {
  value: string[];
  options: string[];
  onAdd: (state: string) => void;
  onRemove: (state: string) => void;
  placeholder?: string;
  hasError?: boolean;
}) {
  return (
    <div className="relative">
      {/* pill area */}
      <div className={getMultiSelectCls(hasError || false)}>
        {value.length === 0 && (
          <span className="text-[#99A1AF] font-['Segoe_UI_Symbol'] text-[12.3px]">
            {placeholder}
          </span>
        )}
        {value.map((st) => (
          <span
            key={st}
            className="inline-flex items-center gap-1 rounded-full border border-[#E5E7EB] bg-[#F6F7FA] px-2 py-[2px] text-[12px] text-[#364153]"
          >
            {st}
            <button
              type="button"
              onMouseDown={(e) => {
                // prevent focus change to the caret-select behind
                e.preventDefault();
                e.stopPropagation();
              }}
              onClick={(e) => {
                e.stopPropagation();
                onRemove(st);
              }}
              className="text-[#8F95A3] hover:text-[#3D5FD1]"
              aria-label={`Remove ${st}`}
            >
              <X className="w-[12px] h-[12px]" />
            </button>
          </span>
        ))}
      </div>

      {/* caret zone only (so clicks on chips don't trigger select) */}
      <div className="absolute right-0 top-0 h-full w-9">
        <select
          className="absolute inset-0 opacity-0 cursor-pointer"
          onChange={(e) => {
            const st = e.target.value;
            if (st) onAdd(st);
            e.currentTarget.selectedIndex = 0;
          }}
        >
          <option value="">__</option>
          {options
            .filter((o) => !value.includes(o))
            .map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
        </select>
      </div>

      {/* visible caret */}
      <svg
        className={caretSvg}
        xmlns="http://www.w3.org/2000/svg"
        width="14"
        height="15"
        viewBox="0 0 14 15"
        fill="none"
      >
        <path
          d="M3.5 5.75L7 9.25L10.5 5.75"
          stroke="#717182"
          strokeWidth="1.16667"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
});

/* main */
const EmployeeCoverageLife = memo(function EmployeeCoverageLife({
  onBack,
  onContinue,
}: Props) {
  const [form, setForm] = useState<EmployeeCoverageLifeForm>({
    numEligible: "",
    numInsured: "",
    locations: ["AL", "NY", "LA"],
    effectiveDate: "",
    waitingPeriod: "",
    coverages: [],
  });
  const [errors, setErrors] = useState<ValidationErrors>({ /* Empty block */ });

  const setField = useCallback(
    (name: keyof EmployeeCoverageLifeForm, value: string | string[]) => {
      setForm((p) => ({ ...p, [name]: value } as EmployeeCoverageLifeForm));
      if (errors[name]) {
        setErrors(prev => ({ ...prev, [name]: undefined }));
      }
    },
    [errors]
  );

  const onText = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      if (name === "effectiveDate") {
        setField(name as keyof EmployeeCoverageLifeForm, formatDate(value));
      } else {
        setField(name as keyof EmployeeCoverageLifeForm, value);
      }
    },
    [setField]
  );

  const addLocation = useCallback(
    (st: string) => {
      setForm((p) => {
        if (p.locations.includes(st)) return p;
        const newLocations = [...p.locations, st];
        // Clear location error if at least one is selected
        if (newLocations.length > 0 && errors.locations) {
          setErrors(prevErrors => ({ ...prevErrors, locations: undefined }));
        }
        return { ...p, locations: newLocations };
      });
    },
    [errors.locations]
  );

  const removeLocation = useCallback(
    (st: string) => {
      setForm((p) => {
        const newLocations = p.locations.filter((x) => x !== st);
        return { ...p, locations: newLocations };
      });
    },
    []
  );

  const toggleCoverage = useCallback((option: string) => {
    setForm((prev) => {
      const exists = prev.coverages.includes(option);
      const newCoverages = exists
        ? prev.coverages.filter((o) => o !== option)
        : [...prev.coverages, option];
      
      // Clear coverage error if at least one is selected
      if (newCoverages.length > 0 && errors.coverages) {
        setErrors(prevErrors => ({ ...prevErrors, coverages: undefined }));
      }
      
      return {
        ...prev,
        coverages: newCoverages,
      };
    });
  }, [errors.coverages]);

  const validateForm = useCallback(() => {
    const newErrors: ValidationErrors = { /* Empty block */ };
    
    // Number of eligible employees validation
    if (!form.numEligible.trim()) {
      newErrors.numEligible = "Number of eligible employees is required";
    } else if (!/^\d+$/.test(form.numEligible)) {
      newErrors.numEligible = "Must be a valid number";
    } else {
      const eligible = parseInt(form.numEligible);
      if (eligible < 1) {
        newErrors.numEligible = "Must be at least 1 employee";
      } else if (eligible > 10000) {
        newErrors.numEligible = "Number seems too large, please verify";
      }
    }
    
    // Number of employees to be insured validation
    if (!form.numInsured.trim()) {
      newErrors.numInsured = "Number of employees to be insured is required";
    } else if (!/^\d+$/.test(form.numInsured)) {
      newErrors.numInsured = "Must be a valid number";
    } else {
      const insured = parseInt(form.numInsured);
      const eligible = parseInt(form.numEligible);
      if (insured < 1) {
        newErrors.numInsured = "Must be at least 1 employee";
      } else if (form.numEligible && insured > eligible) {
        newErrors.numInsured = "Cannot exceed number of eligible employees";
      } else if (insured > 10000) {
        newErrors.numInsured = "Number seems too large, please verify";
      }
    }
    
    // Employee locations validation
    if (form.locations.length === 0) {
      newErrors.locations = "At least one employee location is required";
    } else if (form.locations.length > 20) {
      newErrors.locations = "Too many locations selected, please limit to 20";
    }
    
    // Effective date validation
    if (!form.effectiveDate.trim()) {
      newErrors.effectiveDate = "Effective date is required";
    } else if (!isValidDate(form.effectiveDate)) {
      newErrors.effectiveDate = "Enter a valid date in DD/MM/YYYY format";
    } else {
      const [day, month, year] = form.effectiveDate.split("/").map(Number);
      const selectedDate = new Date(year, month - 1, day);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const maxDate = new Date();
      maxDate.setFullYear(maxDate.getFullYear() + 2);
      
      if (selectedDate < today) {
        newErrors.effectiveDate = "Effective date cannot be in the past";
      } else if (selectedDate > maxDate) {
        newErrors.effectiveDate = "Effective date cannot be more than 2 years in the future";
      }
    }
    
    // Waiting period validation
    if (!form.waitingPeriod) {
      newErrors.waitingPeriod = "Waiting period is required";
    }
    
    // Coverage types validation
    if (form.coverages.length === 0) {
      newErrors.coverages = "At least one coverage type is required";
    } else if (form.coverages.length > 8) {
      newErrors.coverages = "Too many coverage types selected, please limit to 8";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [form]);

  const states = useMemo(
    () => [
      "AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA",
      "ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK",
      "OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY",
    ],
    []
  );

  const waitingOptions = useMemo(
    () => [
      "Immediate",
      "First of month after 30 days",
      "30 days",
      "60 days",
      "90 days",
    ],
    []
  );

  const coverageOptions = useMemo(
    () => [
      "Basic Life Insurance",
      "Voluntary Life Insurance",
      "Accidental Death",
      "Dependent Life Insurance",
      "Short-Term Disability",
      "Long-Term Disability",
      "Critical Illness",
      "Hospital Indemnity",
      "Cancer Insurance",
      "Dental Insurance",
      "Vision Insurance",
      "Other Voluntary Benefits",
    ],
    []
  );

  const submit = useCallback(() => {
    if (validateForm()) {
      onContinue?.(form);
    }
  }, [form, onContinue, validateForm]);

  return (
    <div className={pageWrap}>
      {/* Title */}
      <div className="mx-auto max-w-[1080px] px-4 sm:px-6 lg:px-8">
        <h1 className={titleCls}>Employee &amp; Coverage Details</h1>
        <p className={subtitleCls}>Employee details and coverage requirements</p>
      </div>

      {/* Card */}
      <main className="mx-auto w-full max-w-[1080px] px-4 sm:px-6 lg:px-8 pb-10 pt-3">
        <section className={cardCls}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Field label="Number of Eligible Employees" error={errors.numEligible}>
            <input
              name="numEligible"
              value={form.numEligible}
              onChange={onText}
              placeholder="# of employees"
              inputMode="numeric"
              className={getInputCls(!!errors.numEligible)}
            />
          </Field>

          <Field label="Number of Employees to be Insured" error={errors.numInsured}>
            <input
              name="numInsured"
              value={form.numInsured}
              onChange={onText}
              placeholder="Enter number to be insured"
              inputMode="numeric"
              className={getInputCls(!!errors.numInsured)}
            />
          </Field>
        </div>

        <Field label="Employee Location(s)" error={errors.locations}>
          <StateMultiSelect
            value={form.locations}
            options={states}
            onAdd={addLocation}
            onRemove={removeLocation}
            hasError={!!errors.locations}
          />
        </Field>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Field label="Requested Effective Date" error={errors.effectiveDate}>
            <input
              name="effectiveDate"
              value={form.effectiveDate}
              onChange={onText}
              placeholder="DD/MM/YYYY"
              className={getInputCls(!!errors.effectiveDate)}
            />
          </Field>

          <Field label="Waiting Period for Eligibility" error={errors.waitingPeriod}>
            <div className="relative">
              <select
                name="waitingPeriod"
                value={form.waitingPeriod}
                onChange={(e) => setField("waitingPeriod", e.target.value)}
                className={getSelectCls(!!errors.waitingPeriod)}
              >
                <option value="" disabled hidden>
                  Select waiting period
                </option>
                {waitingOptions.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
              <svg
                className={caretSvg}
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="15"
                viewBox="0 0 14 15"
                fill="none"
              >
                <path
                  d="M3.5 5.75L7 9.25L10.5 5.75"
                  stroke="#717182"
                  strokeWidth="1.16667"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </Field>
        </div>

        <Field label="Coverage Type Requested" error={errors.coverages}>
          <CheckboxGrid
            options={coverageOptions}
            selected={form.coverages}
            onToggle={toggleCoverage}
          />
        </Field>

        <div className="w-full">
          <button
            type="button"
            onClick={submit}
            className="flex h-[41px] w-full items-center justify-center gap-[6px] rounded-[6.75px] bg-[#3D5FD1] px-6 py-[12px] font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] leading-[19px] sm:leading-[21px] font-[400] text-white transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-blue-100"
          >
            Save &amp; Continue <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => onBack?.()}
            className="mt-3 mx-auto inline-flex w-full items-center justify-center text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal text-[#3D5FD1] underline-offset-2 hover:underline focus:outline-none"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 18" className="h-[18px] w-[20px]" aria-hidden>
              <path d="M8.977 9.001 12.619 5.55l-.561-.53L7.856 9l4.202 3.982.56-.531L8.977 9Z" fill="currentColor" />
            </svg>
            Back
          </button>
        </div>
        </section>
      </main>
    </div>
  );
});

export default EmployeeCoverageLife;
