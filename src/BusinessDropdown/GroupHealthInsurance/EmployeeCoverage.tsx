// EmployeeCoverage.tsx
import { ArrowRight } from "lucide-react";
import React, {
  memo,
  useCallback,
  useMemo,
  useState,
  type ChangeEvent,
} from "react";

/* ────────────────────────────── tiny util ────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/* ────────────────────────────── types ────────────────────────────── */
export type EmployeeCoverageForm = {
  numEmployees: string;
  numInsured: string;
  coverages: string[];
  startDate: string;
  currentCarrier: string;
  planType: string;
};

type ValidationErrors = {
  numEmployees?: string;
  numInsured?: string;
  coverages?: string;
  startDate?: string;
  planType?: string;
};

type Props = {
  onBack?: () => void;
  onContinue?: (data: EmployeeCoverageForm) => void;
};

/* ────────────────────────────── tokens ────────────────────────────── */
const pageWrap = "min-h-screen bg-[#F9FAFB] px-4 sm:px-6 lg:px-8";

const titleCls =
  "text-center font-['Segoe_UI_Symbol'] text-[31.5px] leading-[35px] font-[400] text-[#101828]";
const subtitleCls =
  "mt-1 text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-[400] text-[#009689]";

const cardCls =
  "mx-auto mt-4 w-full max-w-[588px] flex flex-col items-start gap-5 " +
  "rounded-[12.75px] bg-white p-6 sm:p-7 lg:p-[28px] " +
  "shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]";

const labelCls =
  "font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] font-[400] text-[#364153] flex items-center";
const optionalCls =
  "ml-1 text-[12.3px] leading-[17.5px] font-[400] text-[#99A1AF] italic";

const inputCls =
  "h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white " +
  "px-[11.5px] text-[#101828] placeholder-[#99A1AF] font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] " +
  "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20";

const getInputCls = (hasError?: boolean) => cx(
  inputCls,
  hasError ? "border-red-500" : ""
);

const selectBox =
  "flex h-[33px] w-full items-center justify-between rounded-[6.75px] border border-[#E5E7EB] bg-white " +
  "px-[11.5px] text-[#717182] text-[13px] leading-[17.5px] font-['Segoe_UI_Symbol'] font-[500] " +
  "opacity-50 cursor-pointer appearance-none outline-none";

const getSelectCls = (hasError?: boolean) => cx(
  selectBox,
  hasError ? "border-red-500" : ""
);

const gridBoxCls = "grid grid-cols-2 sm:grid-cols-3 gap-[10px] mt-2 w-full";

const chipBtnBase =
  "flex h-[33px] w-full items-center justify-start rounded-[6.75px] border px-[12px] " +
  "bg-[#F9FAFB] font-['Segoe_UI_Symbol'] text-[11px] leading-[17.5px] transition-colors";
const chipOn =
  "border-[#96A3F1] bg-[#F5F7FF] text-[#3D5FD1] shadow-[0_2px_6px_rgba(61,95,209,0.20)]";
const chipOff =
  "border-[#F3F3F5] text-[#717182] hover:border-[#3D5FD1] bg-white";

/* ────────────────────────────── small components ────────────────────────────── */
const FieldGroup = memo(function FieldGroup({
  label,
  optional,
  children,
  error,
  required,
}: {
  label: string;
  optional?: boolean;
  children: React.ReactNode;
  error?: string;
  required?: boolean;
}) {
  return (
    <div className="w-full">
      <label className={labelCls}>
        {label}{required && " *"}
        {optional && <span className={optionalCls}>(Optional)</span>}
      </label>
      <div className="mt-[10px]">{children}</div>
      {error && (
        <p className="mt-1 text-[12px] text-red-500">{error}</p>
      )}
    </div>
  );
});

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

/* ────────────────────────────── main component ────────────────────────────── */
const EmployeeCoverage = memo(function EmployeeCoverage({
  onBack,
  onContinue,
}: Props) {
  const [form, setForm] = useState<EmployeeCoverageForm>({
    numEmployees: "",
    numInsured: "",
    coverages: [],
    startDate: "",
    currentCarrier: "",
    planType: "",
  });
  const [errors, setErrors] = useState<ValidationErrors>({ /* Empty block */ });

  const handleChange = useCallback(
    (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const { name, value } = e.target;
      setForm((prev) => ({ ...prev, [name]: value }));
      if (errors[name as keyof ValidationErrors]) {
        setErrors(prev => ({ ...prev, [name]: undefined }));
      }
    },
    [errors]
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

  const coverageOptions = useMemo(
    () => [
      "Medical",
      "Dental",
      "Vision",
      "Life",
      "Short-Term Disability",
      "Long-Term Disability",
      "Critical Illness",
      "Hospital Indemnity",
      "Cancer Insurance",
      "Accident Insurance",
      "Other",
    ],
    []
  );

  const planTypes = useMemo(
    () => ["HMO", "PPO", "EPO", "POS", "HDHP/HSA", "HRA", "Self-Funded"],
    []
  );

  const validateForm = useCallback((): boolean => {
    const newErrors: ValidationErrors = { /* Empty block */ };

    if (!form.numEmployees.trim()) {
      newErrors.numEmployees = "Number of employees is required";
    } else if (isNaN(Number(form.numEmployees)) || Number(form.numEmployees) <= 0) {
      newErrors.numEmployees = "Please enter a valid number greater than 0";
    }

    if (!form.numInsured.trim()) {
      newErrors.numInsured = "Number of employees to be insured is required";
    } else if (isNaN(Number(form.numInsured)) || Number(form.numInsured) <= 0) {
      newErrors.numInsured = "Please enter a valid number greater than 0";
    } else if (Number(form.numInsured) > Number(form.numEmployees)) {
      newErrors.numInsured = "Cannot exceed total number of employees";
    }

    if (form.coverages.length === 0) {
      newErrors.coverages = "Please select at least one coverage type";
    }

    if (!form.startDate.trim()) {
      newErrors.startDate = "Coverage start date is required";
    } else if (!/^\d{2}\/\d{2}\/\d{4}$/.test(form.startDate)) {
      newErrors.startDate = "Please enter date in DD/MM/YYYY format";
    }

    if (!form.planType) {
      newErrors.planType = "Please select a plan type";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [form]);

  const handleSubmit = useCallback(() => {
    if (validateForm()) {
      onContinue?.(form);
    }
  }, [validateForm, form, onContinue]);

  return (
    <div className={pageWrap}>
      <h1 className={titleCls}>Employee &amp; Coverage Details</h1>
      <p className={subtitleCls}>Employee details and coverage requirements</p>

      <section className={cardCls}>
        {/* Counts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
          <FieldGroup label="Number of Employees" required error={errors.numEmployees}>
            <input
              type="number"
              name="numEmployees"
              value={form.numEmployees}
              onChange={handleChange}
              placeholder="# of employees"
              className={getInputCls(!!errors.numEmployees)}
            />
          </FieldGroup>

          <FieldGroup label="Number of Employees to be Insured" required error={errors.numInsured}>
            <input
              type="number"
              name="numInsured"
              value={form.numInsured}
              onChange={handleChange}
              placeholder="Enter number to be insured"
              className={getInputCls(!!errors.numInsured)}
            />
          </FieldGroup>
        </div>

        {/* Coverages */}
        <FieldGroup label="Type of Coverage Requested" required error={errors.coverages}>
          <CheckboxGrid
            options={coverageOptions}
            selected={form.coverages}
            onToggle={toggleCoverage}
          />
        </FieldGroup>

        {/* Start date */}
        <FieldGroup label="Desired Coverage Start Date" required error={errors.startDate}>
          <input
            type="text"
            name="startDate"
            value={form.startDate}
            onChange={handleChange}
            placeholder="DD/MM/YYYY"
            className={getInputCls(!!errors.startDate)}
          />
        </FieldGroup>

        {/* Carrier + Plan type */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
          <FieldGroup label="Current Insurance Carrier" optional>
            <input
              type="text"
              name="currentCarrier"
              value={form.currentCarrier}
              onChange={handleChange}
              placeholder="Enter current carrier name"
              className={inputCls}
            />
          </FieldGroup>

          <FieldGroup label="Current Plan Type" required error={errors.planType}>
            <div className="relative w-full">
              <select
                name="planType"
                value={form.planType}
                onChange={handleChange}
                className={getSelectCls(!!errors.planType)}
              >
                <option value="" disabled hidden>
                  Select plan type
                </option>
                {planTypes.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>

              {/* caret */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="15"
                viewBox="0 0 14 15"
                fill="none"
                className="pointer-events-none absolute right-[11.5px] top-1/2 -translate-y-1/2 opacity-50"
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
          </FieldGroup>
        </div>

        {/* Actions */}
        <div className="w-full mt-2">
          <button
            type="button"
            onClick={handleSubmit}
            className="flex h-[41px] w-full items-center justify-center gap-[6px] rounded-[6.75px] bg-[#3D5FD1] px-6 py-[12px] font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] leading-[19px] sm:leading-[21px] font-[400] text-white transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-blue-100"
          >
            Save &amp; Continue <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => onBack?.()}
            className="mt-3 mx-auto inline-flex w-full items-center justify-center  text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal text-[#3D5FD1] underline-offset-2 hover:underline focus:outline-none"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 18"
              className="h-[18px] w-[20px]"
              aria-hidden="true"
            >
              <path
                d="M8.977 9.001 12.619 5.55l-.561-.53L7.856 9l4.202 3.982.56-.531L8.977 9Z"
                fill="currentColor"
              />
            </svg>
            Back
          </button>
        </div>
      </section>
    </div>
  );
});

export default EmployeeCoverage;