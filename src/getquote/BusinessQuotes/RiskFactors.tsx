import React, { memo, useReducer, useCallback, useMemo } from "react";
import HeaderBar from "../../components/HeadersBar";
import StepBar from "../../components/StepBar";
import { AlertTriangle, PawPrint, User, ShieldCheck, ArrowRight } from "lucide-react";

/* ───────────── Helper ───────────── */
const cx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/* ───────────── Types ───────────── */
type RiskForm = {
  teenDrivers: "" | "Yes" | "No";
  highRiskPets: "" | "Yes" | "No";
  pastClaims: "" | "Yes" | "No";
};

type ValidationErrors = {
  teenDrivers?: string;
  highRiskPets?: string;
  pastClaims?: string;
};

type Action =
  | { type: "SET_TEENS"; value: "Yes" | "No" }
  | { type: "SET_PETS"; value: "Yes" | "No" }
  | { type: "SET_CLAIMS"; value: "Yes" | "No" }
  | { type: "SET_ERRORS"; errors: ValidationErrors }
  | { type: "CLEAR_ERROR"; field: keyof ValidationErrors };

const initial = { form: { teenDrivers: "", highRiskPets: "", pastClaims: "" } as RiskForm, errors: { /* Empty block */ } as ValidationErrors };

function reducer(state: { form: RiskForm; errors: ValidationErrors }, action: Action): { form: RiskForm; errors: ValidationErrors } {
  switch (action.type) {
    case "SET_TEENS": {
      const newErrors = { ...state.errors };
      delete newErrors.teenDrivers;
      return { form: { ...state.form, teenDrivers: action.value }, errors: newErrors };
    }
    case "SET_PETS": {
      const newErrors = { ...state.errors };
      delete newErrors.highRiskPets;
      return { form: { ...state.form, highRiskPets: action.value }, errors: newErrors };
    }
    case "SET_CLAIMS": {
      const newErrors = { ...state.errors };
      delete newErrors.pastClaims;
      return { form: { ...state.form, pastClaims: action.value }, errors: newErrors };
    }
    case "SET_ERRORS":
      return { ...state, errors: action.errors };
    case "CLEAR_ERROR": {
      const newErrors = { ...state.errors };
      delete newErrors[action.field];
      return { ...state, errors: newErrors };
    }
    default:
      return state;
  }
}

/* ───────────── Label ───────────── */
const validateForm = (form: RiskForm): ValidationErrors => {
  const errors: ValidationErrors = { /* Empty block */ };
  
  if (!form.teenDrivers) {
    errors.teenDrivers = "Please select whether there are teen drivers in your home";
  }
  
  if (!form.highRiskPets) {
    errors.highRiskPets = "Please select whether you have high-risk pets";
  }
  
  if (!form.pastClaims) {
    errors.pastClaims = "Please select whether you have had liability claims";
  }
  
  return errors;
};

const ErrorMessage = memo(function ErrorMessage({ message }: { message: string }) {
  return (
    <div className="mt-1 text-xs sm:text-xs text-red-600 font-medium">
      {message}
    </div>
  );
});

const Label = memo(function Label({
  children,
  optional,
}: {
  children: React.ReactNode;
  optional?: boolean;
}) {
  return (
    <label
      className="self-stretch font-['Segoe_UI_Symbol'] text-[15px] sm:text-[14px] leading-[18px] sm:leading-[17.5px] font-normal
             text-[var(--InsuranceBorder-Oxford-Blue,_var(--color-azure-27,_#364153))]"
    >
      {children}{" "}
      {optional && (
        <span
          className="font-['Segoe_UI_Symbol'] text-[13px] sm:text-[12px] font-normal
                 text-[var(--InsuranceBorder-Gray-Chateau,_var(--color-azure-64,_#99A1AF))]"
        >
          (Optional)
        </span>
      )}
    </label>

  );
});

/* ───────────── Radio Style Button ───────────── */
const RadioCard = memo(function RadioCard({
  name,
  label,
  sub,
  value,
  selected,
  onChange,
}: {
  name: string;
  label: "Yes" | "No";
  sub: string;
  value: "Yes" | "No";
  selected: string;
  onChange: (v: "Yes" | "No") => void;
}) {
  const active = selected === value;
  return (
    <label
  className={cx(
    // base from your CSS
    "flex flex-row items-start gap-[5px] px-[10px] py-[8px] rounded-[10px] cursor-pointer",
    "border border-[var(--color-grey-91,_#E5E7EB)] bg-[var(--color-white-solid,_#FFF)]",
    "flex-[1_0_0%] transition-colors duration-150 ease-in-out",
    // active/hover states
    active ? "border-[#3D5FD1] bg-[#F5F8FF]" : "hover:bg-[#F9FAFB]"
  )}
>
  <input
    type="radio"
    name={name}
    value={value}
    checked={active}
    onChange={() => onChange(value)}
    className="mt-[2px] h-[16px] w-[16px] shrink-0 accent-[#3D5FD1] cursor-pointer"
  />

  <div className="flex flex-col leading-tight">
    {/* Label (Cod Gray) */}
    <span className="font-['Segoe_UI_Symbol'] font-normal text-[13px] sm:text-[12.3px] leading-[18px] sm:leading-[17.5px]
                     text-[var(--InsuranceBorder-Cod-Gray,_var(--color-grey-4,_#0A0A0A))]">
      {label}
    </span>

    {/* Subtext (Storm Gray) */}
    <span className="font-['Segoe_UI_Symbol'] font-normal text-[12px] sm:text-[11.723px] leading-[18px] sm:leading-[17.5px]
                     text-[var(--InsuranceBorder-Storm-Gray,_var(--color-grey-48,_#717182))]">
      {sub}
    </span>
  </div>
</label>

  );
});

/* ───────────── Risk Profile ───────────── */
const RiskProfile = memo(function RiskProfile({ form }: { form: RiskForm }) {
  const getRiskColor = (value: "Yes" | "No" | "") => {
    if (value === "Yes") return "text-[#E53935]";
    if (value === "No") return "text-[#16A34A]";
    return "text-[#98A2B3]";
  };

  const getRiskText = (value: "Yes" | "No" | "", yesText: string, noText: string) => {
    if (value === "Yes") return yesText;
    if (value === "No") return noText;
    return "Not specified";
  };

  return (
    <div className="rounded-[12.75px] bg-white p-4 shadow-sm border border-[#E6EAF2] w-full max-w-[300px] h-fit lg:sticky lg:top-6">
      <div className="flex items-center gap-2 mb-3 text-[#3D5FD1]">
        <AlertTriangle className="w-4 h-4" />
        <span className="font-semibold text-[#1F2A44] text-[15px] sm:text-[14px]">
          Your Risk Profile
        </span>
      </div>

      <ul className="space-y-2 text-[14px] sm:text-[13px] font-['Segoe_UI_Symbol']">
        <li className="flex items-center gap-2">
          <User className="h-4 w-4 text-[#3D5FD1]" />
          <span>
            Teen Drivers:{" "}
            <span className={cx("font-medium", getRiskColor(form.teenDrivers))}>
              {getRiskText(form.teenDrivers, "Higher Risk", "Lower Risk")}
            </span>
          </span>
        </li>
        <li className="flex items-center gap-2">
          <PawPrint className="h-4 w-4 text-[#3D5FD1]" />
          <span>
            Pets:{" "}
            <span className={cx("font-medium", getRiskColor(form.highRiskPets))}>
              {getRiskText(form.highRiskPets, "Higher Risk", "Lower Risk")}
            </span>
          </span>
        </li>
        <li className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[#3D5FD1]" />
          <span>
            Claims History:{" "}
            <span className={cx("font-medium", getRiskColor(form.pastClaims))}>
              {getRiskText(form.pastClaims, "Higher Risk", "Lower Risk")}
            </span>
          </span>
        </li>
      </ul>
    </div>
  );
});

/* ───────────── Main Component ───────────── */
export type RiskFactorsProps = {
  onBack?: () => void;
  onNext?: (data: RiskForm) => void;
};

const RiskFactors: React.FC<RiskFactorsProps> = memo(function RiskFactors({
  onBack,
  onNext,
}) {
  const [state, dispatch] = useReducer(reducer, initial);

  const steps = useMemo(
    () => [
      "Business Info",
      "Insurance History",
      "Select Coverages",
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
      const errors = validateForm(state.form);
      
      if (Object.keys(errors).length > 0) {
        dispatch({ type: "SET_ERRORS", errors });
        return;
      }
      
      onNext?.(state.form);
    },
    [onNext, state.form]
  );

  return (
    <>
      <HeaderBar />
      <section className="w-full bg-[#F6F8FB] min-h-screen">
        <div className="mx-auto max-w-[1200px] px-2 sm:px-4 lg:px-6 xl:px-8 pb-8 sm:pb-16 pt-6 sm:pt-10">
          <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-[280px_1fr]">
            {/* Step Bar */}
            <div className="lg:sticky lg:top-10 lg:h-fit">
              <StepBar
                steps={steps}
                active={3}
                progressLabel="Application 50% completed"
              />
            </div>

            {/* Main Area */}
            <div className="flex flex-col">
              <h2 className="text-center font-['Segoe_UI_Symbol'] text-[20px] sm:text-[24px] md:text-[28px] lg:text-[31.5px] leading-[24px] sm:leading-[28px] md:leading-[32px] lg:leading-[35px] font-[400] lg:ml-[-280px] text-[#101828] mb-4 sm:mb-6 lg:mb-[20px] px-4">
                Risk Factors
              </h2>

              <div className="flex flex-col lg:flex-row justify-between gap-4 sm:gap-6">
                {/* Form */}
                <form
                  onSubmit={submit}
                  className="flex flex-col gap-3 sm:gap-2 rounded-[12.75px] bg-white p-4 sm:p-6 shadow-[0_8px_10px_-6px_rgba(0,0,0,0.10)] w-full max-w-[588px] border border-[#E6EAF2]"
                >
                  {/* Teen Drivers */}
                  <div className="flex flex-col gap-[13px]">
                    <Label>Are there any teen drivers in your home?</Label>
                    <div className="grid grid-cols-2 gap-3">
                      <RadioCard
                        name="teenDrivers"
                        label="Yes"
                        sub="Teen drivers (under 20)"
                        value="Yes"
                        selected={state.form.teenDrivers}
                        onChange={(v) => dispatch({ type: "SET_TEENS", value: v })}
                      />
                      <RadioCard
                        name="teenDrivers"
                        label="No"
                        sub="No teen drivers"
                        value="No"
                        selected={state.form.teenDrivers}
                        onChange={(v) => dispatch({ type: "SET_TEENS", value: v })}
                      />
                    </div>
                    {state.errors.teenDrivers && <ErrorMessage message={state.errors.teenDrivers} />}
                  </div>

                  {/* Pets */}
                  <div className="flex flex-col gap-[13px]">
                    <Label>Any pets that could be considered high risk?</Label>
                    <div className="grid grid-cols-2 gap-3">
                      <RadioCard
                        name="highRiskPets"
                        label="Yes"
                        sub="Certain dog breeds, exotic animals"
                        value="Yes"
                        selected={state.form.highRiskPets}
                        onChange={(v) => dispatch({ type: "SET_PETS", value: v })}
                      />
                      <RadioCard
                        name="highRiskPets"
                        label="No"
                        sub="No high-risk pets"
                        value="No"
                        selected={state.form.highRiskPets}
                        onChange={(v) => dispatch({ type: "SET_PETS", value: v })}
                      />
                    </div>
                    {state.errors.highRiskPets && <ErrorMessage message={state.errors.highRiskPets} />}
                  </div>

                  {/* Claims */}
                  <div className="flex flex-col gap-[13px]">
                    <Label>
                      Have you had any liability claims in the last 5 years?
                    </Label>
                    <div className="grid grid-cols-2 gap-3">
                      <RadioCard
                        name="pastClaims"
                        label="Yes"
                        sub="Previous liability claims"
                        value="Yes"
                        selected={state.form.pastClaims}
                        onChange={(v) => dispatch({ type: "SET_CLAIMS", value: v })}
                      />
                      <RadioCard
                        name="pastClaims"
                        label="No"
                        sub="Clean claims history"
                        value="No"
                        selected={state.form.pastClaims}
                        onChange={(v) => dispatch({ type: "SET_CLAIMS", value: v })}
                      />
                    </div>
                    {state.errors.pastClaims && <ErrorMessage message={state.errors.pastClaims} />}
                  </div>

                  {/* Buttons */}
                  <div className="mt-2 sm:mt-1 flex flex-col items-center gap-[8px] w-full">
                    <button
                      type="submit"
                      className="w-full h-[44px] sm:h-[41px] rounded-[6.75px] bg-[#3D5FD1] 
                                 text-white font-['Segoe_UI_Symbol'] text-[15px] sm:text-[14px] 
                                 leading-[20px] sm:leading-[19px] flex items-center justify-center gap-2 
                                 hover:bg-[#3553B8] active:bg-[#2E48A5] transition-colors"
                    >
                      Save &amp; Continue
                      <ArrowRight className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={onBack}
                      className="text-[#3D5FD1] text-[14px] sm:text-[13px] leading-[19px] sm:leading-[18px] font-['Segoe_UI_Symbol'] 
                                 underline-offset-2 hover:underline flex items-center gap-1"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 18"
                        className="h-[14px] w-[14px]"
                      >
                        <path
                          d="M8.977 9.001 12.619 5.55l-.561-.53L7.856 9l4.202 3.982.56-.531L8.977 9Z"
                          fill="currentColor"
                        />
                      </svg>
                      Back
                    </button>
                  </div>
                </form>

                {/* Risk Profile */}
                <RiskProfile form={state.form} />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
});

export default RiskFactors;
