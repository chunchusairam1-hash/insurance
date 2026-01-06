import React, { memo, useCallback, useMemo, useState } from "react";
import { FileText } from "lucide-react";
import HeaderBar from "../../../../components/HeadersBar";
import StepBar from "../../../../components/StepBar";

/* =========================
   Types
   ========================= */
type YesNo = "yes" | "no";

interface ClaimsInsuranceFormValues {
  mvrViolations: YesNo | null;
  violationDescription: string;
  accidentsClaims: YesNo | null;
  accidentsDescription: string;
  hasCurrentAutoInsurance: YesNo | null;
  currentCarrier: string;
  policyExpiry: string;
}

interface ValidationErrors {
  violationDescription?: string;
  accidentsDescription?: string;
  currentCarrier?: string;
  policyExpiry?: string;
}

/* =========================
   Shared UI
   ========================= */
const cx = (...cls: Array<string | false | null | undefined>) =>
  cls.filter(Boolean).join(" ");

const Label = memo<{ children: React.ReactNode }>(function Label({ children }) {
  return (
    <label className=" block text-[12.3px] leading-[17.5px] text-[#364153] [font-family:'Segoe_UI_Symbol']">
      {children}
    </label>
  );
});

const validateForm = (values: ClaimsInsuranceFormValues): ValidationErrors => {
  const errors: ValidationErrors = { /* Empty block */ };
  
  if (values.mvrViolations === "yes" && !values.violationDescription.trim()) {
    errors.violationDescription = "Please describe the MVR violations";
  }
  
  if (values.accidentsClaims === "yes" && !values.accidentsDescription.trim()) {
    errors.accidentsDescription = "Please describe the accidents or claims";
  }
  
  if (values.hasCurrentAutoInsurance === "yes" && !values.currentCarrier.trim()) {
    errors.currentCarrier = "Current carrier is required when you have insurance";
  }
  
  if (values.hasCurrentAutoInsurance === "yes" && !values.policyExpiry.trim()) {
    errors.policyExpiry = "Policy expiry date is required when you have insurance";
  } else if (values.policyExpiry.trim()) {
    const datePattern = /^\d{2}\/\d{2}\/\d{4}$/;
    if (!datePattern.test(values.policyExpiry)) {
      errors.policyExpiry = "Please enter date in DD/MM/YYYY format";
    } else {
      const [day, month, year] = values.policyExpiry.split('/').map(Number);
      const date = new Date(year, month - 1, day);
      const today = new Date();
      
      if (date.getDate() !== day || date.getMonth() !== month - 1 || date.getFullYear() !== year) {
        errors.policyExpiry = "Please enter a valid date";
      } else if (day < 1 || day > 31 || month < 1 || month > 12 || year < 1900 || year > 2100) {
        errors.policyExpiry = "Please enter a valid date (DD: 01-31, MM: 01-12, YYYY: 1900-2100)";
      } else if (date < today) {
        errors.policyExpiry = "Policy expiry date must be in the future";
      }
    }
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
        "h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white px-3 text-[12.3px] leading-[17.5px] text-[#717182] placeholder:text-[#99A1AF] focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20 outline-none",
        invalid && "border-red-500 ring-1 ring-red-200",
        className
      )}
    />
  );
});

const TextArea = memo<
  React.TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }
>(function TextArea({ className, invalid, ...props }) {
  return (
    <textarea
      {...props}
      rows={2}
      className={cx(
        "w-full rounded-[6.75px] border bg-white px-3 py-2 text-[12.3px] leading-[17.5px] text-[#717182] placeholder:text-[#99A1AF] focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20 outline-none resize-none",
        invalid ? "border-red-500 ring-1 ring-red-200" : "border-[#E5E7EB]",
        className
      )}
    />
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
    "flex w-full h-[33px] items-center justify-between rounded-[6.75px] border bg-[#F9FAFB] px-[11px] pt-[6px] pb-[8px] text-[12.3px] leading-[17.5px] transition";
  return (
    <button
      type="button"
      onClick={onChange}
      aria-pressed={checked}
      className={cx(
        base,
        checked
          ? "border-[#8EC5FF] text-[#3D5FD1] bg-white"
          : "border-[#E5E7EB] text-[#717182]"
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
export type ClaimsInsuranceHistoryProps = {
  className?: string;
  selectedCoverages?: string[];
  currentCoverageIndex?: number;
  onBack?: () => void;
  onNext?: (data: ClaimsInsuranceFormValues) => void;
};

const ClaimsInsuranceHistory: React.FC<ClaimsInsuranceHistoryProps> = ({
  className,
  onBack,
  onNext,
}) => {
  const [values, setValues] = useState<ClaimsInsuranceFormValues>({
    mvrViolations: "no",
    violationDescription: "",
    accidentsClaims: "no",
    accidentsDescription: "",
    hasCurrentAutoInsurance: "yes",
    currentCarrier: "",
    policyExpiry: "",
  });
  
  const [errors, setErrors] = useState<ValidationErrors>({ /* Empty block */ });

  const formatDate = (value: string): string => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 2) return numbers;
    if (numbers.length <= 4) return `${numbers.slice(0, 2)}/${numbers.slice(2)}`;
    return `${numbers.slice(0, 2)}/${numbers.slice(2, 4)}/${numbers.slice(4, 8)}`;
  };

  const update = <K extends keyof ClaimsInsuranceFormValues>(
    key: K,
    val: ClaimsInsuranceFormValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [key]: val }));
    if (errors[key as keyof ValidationErrors]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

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

  const submit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const validationErrors = validateForm(values);
      
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        return;
      }
      
      onNext?.(values);
    },
    [onNext, values]
  );

  return (
    <>
      <HeaderBar />
      <section className={cx("w-full bg-[#F6F8FB] min-h-screen", className)}>
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 pb-16 pt-10">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
            <div className="lg:sticky lg:top-10 lg:h-fit">
              <StepBar steps={ALL_STEPS} active={3} progressLabel="Application 40% completed" />
            </div>

            <div className="w-full">
              <h1 className="mb-6 text-center text-2xl sm:text-3xl text-[#101828]">
                Claims & Insurance History
              </h1>

              <form
                onSubmit={submit}
                className="mx-auto w-full max-w-[588px] border border-[#E6EAF2] bg-white p-6 flex flex-col gap-2 rounded-[12.75px] shadow-[0_8px_10px_-6px_rgba(0,0,0,0.1)]"
              >
                <div className="flex items-center gap-2 border-b border-dashed border-[#EEF1F6] pb-1">
                  <FileText className="h-4 w-4 text-[#3D5FD1]" />
                  <span className="text-[14px] text-[#0A0A0A] font-normal">
                    Claims & Insurance History
                  </span>
                </div>

                {/* Violations */}
                <Label>MVR Violations (Past 3 Years)?</Label>
                <div className="flex gap-3  w-full">
                  <RadioPill
                    label="Yes"
                    checked={values.mvrViolations === "yes"}
                    onChange={() => update("mvrViolations", "yes")}
                  />
                  <RadioPill
                    label="No"
                    checked={values.mvrViolations === "no"}
                    onChange={() => update("mvrViolations", "no")}
                  />
                </div>
                <Label>Description (if any)</Label>
                <TextArea
                  placeholder="Type, date, driver name, etc."
                  value={values.violationDescription}
                  onChange={(e) =>
                    update("violationDescription", (e.target as HTMLTextAreaElement).value)
                  }
                  invalid={!!errors.violationDescription}
                />
                {errors.violationDescription && <ErrorMessage message={errors.violationDescription} />}

                {/* Accidents */}
                <Label>Any Accidents or Claims (Past 5 Years)?</Label>
                <div className="flex gap-3 ">
                  <RadioPill
                    label="Yes"
                    checked={values.accidentsClaims === "yes"}
                    onChange={() => update("accidentsClaims", "yes")}
                  />
                  <RadioPill
                    label="No"
                    checked={values.accidentsClaims === "no"}
                    onChange={() => update("accidentsClaims", "no")}
                  />
                </div>
                <Label>Description</Label>
                <TextArea
                  placeholder="Describe accidents or claims"
                  value={values.accidentsDescription}
                  onChange={(e) =>
                    update("accidentsDescription", (e.target as HTMLTextAreaElement).value)
                  }
                  invalid={!!errors.accidentsDescription}
                />
                {errors.accidentsDescription && <ErrorMessage message={errors.accidentsDescription} />}

                {/* Current Insurance */}
                <Label>Do You Currently Have Auto Insurance?</Label>
                <div className="flex gap-3 ">
                  <RadioPill
                    label="Yes"
                    checked={values.hasCurrentAutoInsurance === "yes"}
                    onChange={() => update("hasCurrentAutoInsurance", "yes")}
                  />
                  <RadioPill
                    label="No"
                    checked={values.hasCurrentAutoInsurance === "no"}
                    onChange={() => update("hasCurrentAutoInsurance", "no")}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label>Current Carrier</Label>
                    <BaseInput
                      placeholder={values.hasCurrentAutoInsurance === "yes" ? "Enter carrier name" : "Optional"}
                      value={values.currentCarrier}
                      onChange={(e) =>
                        update("currentCarrier", (e.target as HTMLInputElement).value)
                      }
                      invalid={!!errors.currentCarrier}
                    />
                    {errors.currentCarrier && <ErrorMessage message={errors.currentCarrier} />}
                  </div>
                  <div>
                    <Label>Policy Expiry (DD/MM/YYYY)</Label>
                    <BaseInput
                      placeholder="DD/MM/YYYY"
                      inputMode="numeric"
                      value={values.policyExpiry}
                      onChange={(e) => {
                        const formatted = formatDate(e.target.value);
                        update("policyExpiry", formatted);
                      }}
                      invalid={!!errors.policyExpiry}
                      maxLength={10}
                    />
                    {errors.policyExpiry && <ErrorMessage message={errors.policyExpiry} />}
                  </div>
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

export default memo(ClaimsInsuranceHistory);
