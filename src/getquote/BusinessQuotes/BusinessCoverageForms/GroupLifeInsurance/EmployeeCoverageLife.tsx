import React, {
  memo,
  useCallback,
  useMemo,
  useState,
  type ChangeEvent,
} from "react";
import { ArrowRight, X } from "lucide-react";
import HeaderBar from "../../../../components/HeadersBar";
import StepBar from "../../../../components/StepBar";

/* util */
const cx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/* types */
export type EmployeeCoverageLifeForm = {
  numEligible: string;
  numInsured: string;
  locations: string[];
  effectiveDate: string;
  waitingPeriod: string;
  coverages: string[];
};

type ValidationErrors = {
  [K in keyof EmployeeCoverageLifeForm]?: string;
};

type Props = {
  onBack?: () => void;
  onContinue?: (data: EmployeeCoverageLifeForm) => void;
};

/* tokens */

const labelCls =
  "mb-1 block font-['Segoe_UI_Symbol'] text-[15px] sm:text-[14px] leading-[18px] sm:leading-[17.5px] text-[#364153]";
const inputCls =
  "h-[40px] sm:h-[36px] lg:h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white px-3 sm:px-[11.5px] text-[#101828] placeholder-[#99A1AF] font-['Segoe_UI_Symbol'] text-[13px] sm:text-[12.3px] leading-[18px] sm:leading-[17.5px] outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20";
const inputErrorCls =
  "h-[40px] sm:h-[36px] lg:h-[33px] w-full rounded-[6.75px] border border-red-500 bg-white px-3 sm:px-[11.5px] text-[#101828] placeholder-[#99A1AF] font-['Segoe_UI_Symbol'] text-[13px] sm:text-[12.3px] leading-[18px] sm:leading-[17.5px] outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100";
const selectCls =
  "h-[40px] sm:h-[36px] lg:h-[33px] w-full appearance-none bg-white rounded-[6.75px] border border-[#E5E7EB] px-3 sm:px-[11.5px] pr-[36px] text-left font-['Segoe_UI_Symbol'] text-[13px] sm:text-[12.3px] leading-[18px] sm:leading-[17.5px] text-[#364153] outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20";
const caretSvg =
  "pointer-events-none absolute right-[11.5px] top-1/2 -translate-y-1/2 opacity-50";

/* checkbox chips */
const chipBtnBase =
  "flex h-[40px] sm:h-[36px] lg:h-[33px] w-full items-center justify-start rounded-[6.75px] border px-3 sm:px-[12px] bg-white font-['Segoe_UI_Symbol'] text-[13px] sm:text-[12.3px] leading-[18px] sm:leading-[17.5px] transition-colors";
const chipOn =
  "border-[#96A3F1] bg-[#F5F7FF] text-[#3D5FD1] shadow-[0_2px_6px_rgba(61,95,209,0.20)]";
const chipOff = "border-[#F3F3F5] text-[#717182] hover:border-[#3D5FD1]";
const gridBoxCls = "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-[10px] mt-2 w-full";

/* field */
const Field = memo(function Field({
  id,
  label,
  error,
  children,
}: {
  id?: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="w-full">
      <label id={id ? `${id}-label` : undefined} htmlFor={id} className={cx(labelCls, "cursor-pointer")}>{label}</label>
      <div className="mt-1">{children}</div>
      {error && (
        <div className="mt-1 text-xs sm:text-xs text-red-600">{error}</div>
      )}
    </div>
  );
});

/* chips */
const ChipCheckbox = memo(function ChipCheckbox({
  id,
  label,
  checked,
  onToggle,
}: {
  id?: string;
  label: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      id={id}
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
  id,
  options,
  selected,
  onToggle,
}: {
  id?: string;
  options: string[];
  selected: string[];
  onToggle: (option: string) => void;
}) {
  return (
    <div id={id} className={gridBoxCls} role="group" aria-labelledby={`${id}-label`}>
      {options.map((opt) => (
        <ChipCheckbox
          key={opt}
          id={`chip-${opt.replace(/\s+/g, '-').toLowerCase()}`}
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
  id,
  value,
  options,
  onAdd,
  onRemove,
  placeholder = "Select state(s)",
  hasError,
}: {
  id?: string;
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
      <div className={cx("min-h-[40px] sm:min-h-[36px] lg:min-h-[33px] w-full rounded-[6.75px] border bg-white pl-3 sm:pl-[11.5px] pr-[36px] flex items-center gap-2 flex-wrap py-1", hasError ? "border-red-500" : "border-[#E5E7EB]")}>
        {value.length === 0 && (
          <span className="text-[#99A1AF] font-['Segoe_UI_Symbol'] text-[13px] sm:text-[12.3px]">
            {placeholder}
          </span>
        )}
        {value.map((st) => (
          <span
            key={st}
            className="inline-flex items-center gap-1 rounded-full border border-[#E5E7EB] bg-[#F6F7FA] px-2 py-[2px] text-[13px] sm:text-[12] text-[#364153]"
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
          id={id}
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

  const formatDate = (value: string): string => {
    const digits = value.replace(/\D/g, '').slice(0, 8);
    if (digits.length <= 2) return digits;
    if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
  };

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
      let formattedValue = value;

      if (name === 'numEligible' || name === 'numInsured') {
        formattedValue = value.replace(/\D/g, '');
      } else if (name === 'effectiveDate') {
        formattedValue = formatDate(value);
      }

      setField(name as keyof EmployeeCoverageLifeForm, formattedValue);
    },
    [setField]
  );

  const addLocation = useCallback(
    (st: string) => {
      setForm((p) =>
        p.locations.includes(st) ? p : { ...p, locations: [...p.locations, st] }
      );
      if (errors.locations) {
        setErrors(prev => ({ ...prev, locations: undefined }));
      }
    },
    [errors.locations]
  );

  const removeLocation = useCallback(
    (st: string) =>
      setForm((p) => ({ ...p, locations: p.locations.filter((x) => x !== st) })),
    []
  );

  const toggleCoverage = useCallback((option: string) => {
    setForm((prev) => {
      const exists = prev.coverages.includes(option);
      return {
        ...prev,
        coverages: exists
          ? prev.coverages.filter((o) => o !== option)
          : [...prev.coverages, option],
      };
    });
    if (errors.coverages) {
      setErrors(prev => ({ ...prev, coverages: undefined }));
    }
  }, [errors.coverages]);

  const states = useMemo(
    () => [
      "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA", "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA",
      "ME", "MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ", "NM", "NY", "NC", "ND", "OH", "OK",
      "OR", "PA", "RI", "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY",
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

  const validateForm = useCallback((): boolean => {
    const newErrors: ValidationErrors = { /* Empty block */ };

    if (!form.numEligible.trim()) {
      newErrors.numEligible = "Number of eligible employees is required";
    } else if (parseInt(form.numEligible) < 1) {
      newErrors.numEligible = "Must be at least 1 employee";
    }

    if (!form.numInsured.trim()) {
      newErrors.numInsured = "Number to be insured is required";
    } else if (parseInt(form.numInsured) < 1) {
      newErrors.numInsured = "Must be at least 1 employee";
    } else if (parseInt(form.numInsured) > parseInt(form.numEligible || '0')) {
      newErrors.numInsured = "Cannot exceed eligible employees";
    }

    if (form.locations.length === 0) {
      newErrors.locations = "At least one location is required";
    }

    if (!form.effectiveDate.trim()) {
      newErrors.effectiveDate = "Effective date is required";
    } else if (!/^\d{2}\/\d{2}\/\d{4}$/.test(form.effectiveDate)) {
      newErrors.effectiveDate = "Invalid date format (DD/MM/YYYY)";
    }

    if (!form.waitingPeriod) {
      newErrors.waitingPeriod = "Waiting period is required";
    }

    if (form.coverages.length === 0) {
      newErrors.coverages = "At least one coverage type is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [form]);

  const submit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }
    onContinue?.(form);
  }, [form, onContinue, validateForm]);

  const ALL_STEPS = useMemo(
    () => [
      "Business Info",
      "Insurance History",
      "Select Coverages",
      "Group Life Insurance",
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
      <section className="w-full bg-[#F6F8FB] min-h-screen">
        <div className="mx-auto max-w-[1200px] px-2 sm:px-4 lg:px-6 xl:px-8 pb-8 sm:pb-16 pt-6 sm:pt-10">
          <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-[280px_1fr]">
            <div className="lg:sticky lg:top-10 lg:h-fit">
              <StepBar
                steps={ALL_STEPS}
                active={3}
                progressLabel="Application 35% completed"
              />
            </div>

            <div className="w-full">
              <h1 className="mb-4 sm:mb-6 text-center text-xl sm:text-2xl lg:text-3xl text-[#101828] px-4">
                Employee & Coverage Details
              </h1>
              <form onSubmit={submit} className="mx-auto w-full max-w-[588px] border border-[#E6EAF2] bg-white p-4 sm:p-6 flex flex-col gap-4 sm:gap-4 rounded-[12.75px] shadow-[0_8px_10px_-6px_rgba(0,0,0,0.1)]">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Field id="numEligible" label="Number of Eligible Employees" error={errors.numEligible}>
                    <input
                      id="numEligible"
                      name="numEligible"
                      value={form.numEligible}
                      onChange={onText}
                      placeholder="# of employees"
                      inputMode="numeric"
                      className={errors.numEligible ? inputErrorCls : inputCls}
                    />
                  </Field>

                  <Field id="numInsured" label="Number of Employees to be Insured" error={errors.numInsured}>
                    <input
                      id="numInsured"
                      name="numInsured"
                      value={form.numInsured}
                      onChange={onText}
                      placeholder="Enter number to be insured"
                      inputMode="numeric"
                      className={errors.numInsured ? inputErrorCls : inputCls}
                    />
                  </Field>
                </div>

                <Field id="locations" label="Employee Location(s)" error={errors.locations}>
                  <StateMultiSelect
                    id="locations"
                    value={form.locations}
                    options={states}
                    onAdd={addLocation}
                    onRemove={removeLocation}
                    hasError={!!errors.locations}
                  />
                </Field>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Field id="effectiveDate" label="Requested Effective Date" error={errors.effectiveDate}>
                    <input
                      id="effectiveDate"
                      name="effectiveDate"
                      value={form.effectiveDate}
                      onChange={onText}
                      placeholder="DD/MM/YYYY"
                      className={errors.effectiveDate ? inputErrorCls : inputCls}
                      maxLength={10}
                    />
                  </Field>

                  <Field id="waitingPeriod" label="Waiting Period for Eligibility" error={errors.waitingPeriod}>
                    <div className="relative">
                      <select
                        id="waitingPeriod"
                        name="waitingPeriod"
                        value={form.waitingPeriod}
                        onChange={(e) => setField("waitingPeriod", e.target.value)}
                        className={cx(selectCls, errors.waitingPeriod && "border-red-500")}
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

                <Field id="coverages" label="Coverage Type Requested" error={errors.coverages}>
                  <CheckboxGrid
                    id="coverages"
                    options={coverageOptions}
                    selected={form.coverages}
                    onToggle={toggleCoverage}
                  />
                </Field>

                <div className="w-full">
                  <button
                    type="submit"
                    className="flex h-[44px] sm:h-[41px] w-full items-center justify-center gap-[6px] rounded-[6.75px] bg-[#3D5FD1] px-4 sm:px-6 py-[12px] font-['Segoe_UI_Symbol'] text-[14px] sm:text-[13px] md:text-[14px] leading-[20px] sm:leading-[19px] md:leading-[21px] font-[400] text-white transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-blue-100"
                  >
                    Save & Continue <ArrowRight className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onBack?.()}
                    className="mt-3 mx-auto inline-flex w-full items-center justify-center text-center font-['Segoe_UI_Symbol'] text-[13px] sm:text-[12.3px] leading-[18px] sm:leading-[17.5px] font-normal text-[#3D5FD1] underline-offset-2 hover:underline focus:outline-none"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 18" className="h-[18px] w-[20px]" aria-hidden>
                      <path d="M8.977 9.001 12.619 5.55l-.561-.53L7.856 9l4.202 3.982.56-.531L8.977 9Z" fill="currentColor" />
                    </svg>
                    Back
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
});

export default EmployeeCoverageLife;
