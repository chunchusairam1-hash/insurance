// WorkersCompensationStart.tsx
import React, {
  memo,
  useCallback,
  useState,
} from "react";
import { formatPhoneNumber, formatFEIN, formatZip } from "../../components/shared/ReviewUtils";
import { ArrowRight, Info } from "lucide-react";
import HeaderBar from "../../components/HeadersBar";
import StatsSatisfaction from "../../components/StatsSatisfaction";

import { WorkersStepBar } from "../../components/StepProgressBarLiability";
import EmployeeClassifications from "./EmployeeClassifications";
import RiskAssessment from "./RiskAssessment";
import WorkersConsentSubmit from "./WorkersConsentSubmit";
import type { JobClass } from "./EmployeeClassifications";
import type { RiskAssessmentForm } from "./RiskAssessment";


/* ─────────────────────────────
   Validation Types
   ───────────────────────────── */
type ValidationErrors = {
  [K in keyof Form0]?: string;
};

/* ─────────────────────────────
   Tokens (matches your other screens)
   ───────────────────────────── */
const inputCls =
  "h-[33px] w-full self-stretch rounded-[6.75px] border border-[#E5E7EB] bg-white px-3 " +
  "font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] placeholder:text-[#99A1AF] " +
  "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

const selectCls =
  "h-[33px] w-full appearance-none rounded-[6.75px] border bg-[var(--color-white-solid,#FFF)] border-[var(--color-grey-91,#E5E7EB)] bg-white " +
  "px-[11.5px] pr-[36px] text-left font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#717182] " +
  "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

const labelCls =
  "mb-1 block self-stretch font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#364153]";

const errorText =
  "mt-1 text-[12px] leading-[16px] text-red-600 font-['Segoe_UI_Symbol']";

/* ─────────────────────────────
   Helper Functions
   ───────────────────────────── */
const getInputCls = (hasError: boolean) =>
  hasError
    ? inputCls.replace("border-[#E5E7EB]", "border-red-500").replace("focus:border-[#3D5FD1]", "focus:border-red-500").replace("focus:ring-blue-100", "focus:ring-red-100")
    : inputCls;

const getSelectCls = (hasError: boolean) =>
  hasError
    ? selectCls.replace("border-[var(--color-grey-91,#E5E7EB)]", "border-red-500").replace("focus:border-[#3D5FD1]", "focus:border-red-500").replace("focus:ring-blue-100", "focus:ring-red-100")
    : selectCls;


/* ─────────────────────────────
   Step 0 — Business Information (as shown)
   ───────────────────────────── */
type Form0 = {
  businessName: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  businessType: string;     // Type of Business/Industry
  entityType: string;       // Business Entity Type (Optional)
  employees: string;        // Number of Employees
  yearsInBusiness: string;
  fein: string;             // FEIN
};

const allStates = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA", "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD", "MA", "MI", "MN", "MS", "MO",
  "MT", "NE", "NV", "NH", "NJ", "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY",
];

/* ─────────────────────────────
   Step 0 screen
   ───────────────────────────── */
const BusinessScreen = memo(function BusinessScreen({
  form,
  setForm,
  onContinue,
}: {
  form: Form0;
  setForm: React.Dispatch<React.SetStateAction<Form0>>;
  onContinue: () => void;
}) {
  const [errors, setErrors] = useState<ValidationErrors>({ /* Empty block */ });
  const [touched, setTouched] = useState<{ [K in keyof Form0]?: boolean }>({ /* Empty block */ });

  const onText = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.currentTarget;
      let formattedValue = value;

      if (name === "contactPhone") {
        formattedValue = formatPhoneNumber(value);
      } else if (name === "fein") {
        formattedValue = formatFEIN(value);
      } else if (name === "zip") {
        formattedValue = formatZip(value);
      } else if (name === "yearsInBusiness") {
        // Only allow numbers for years in business
        formattedValue = value.replace(/\D/g, '');
      }

      setForm((p) => ({ ...p, [name]: formattedValue }));
      if (touched[name as keyof Form0] && errors[name as keyof Form0]) {
        setErrors((prev) => ({ ...prev, [name]: undefined }));
      }
    },
    [setForm, touched, errors]
  );

  const handleBlur = useCallback(
    (fieldName: keyof Form0) => {
      setTouched((prev) => ({ ...prev, [fieldName]: true }));
    },
    []
  );

  const validateForm = useCallback((): boolean => {
    const newErrors: ValidationErrors = { /* Empty block */ };

    // Required fields
    if (!form.businessName.trim()) {
      newErrors.businessName = "Business name is required";
    }
    if (!form.contactName.trim()) {
      newErrors.contactName = "Contact name is required";
    }
    if (!form.contactEmail.trim()) {
      newErrors.contactEmail = "Contact email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail)) {
      newErrors.contactEmail = "Please enter a valid email address";
    }
    if (!form.contactPhone.trim()) {
      newErrors.contactPhone = "Contact phone is required";
    } else if (!/^\(\d{3}\) \d{3}-\d{4}$/.test(form.contactPhone)) {
      newErrors.contactPhone = "Please enter a valid phone number";
    }
    if (!form.street.trim()) {
      newErrors.street = "Street address is required";
    }
    if (!form.city.trim()) {
      newErrors.city = "City is required";
    }
    if (!form.state.trim()) {
      newErrors.state = "State is required";
    }
    if (!form.zip.trim()) {
      newErrors.zip = "ZIP code is required";
    } else if (!/^\d{5}(-\d{4})?$/.test(form.zip)) {
      newErrors.zip = "Please enter a valid ZIP code";
    }
    if (!form.businessType.trim()) {
      newErrors.businessType = "Business type is required";
    }
    if (!form.employees.trim()) {
      newErrors.employees = "Number of employees is required";
    }
    if (!form.yearsInBusiness.trim()) {
      newErrors.yearsInBusiness = "Years in business is required";
    } else if (!/^\d+$/.test(form.yearsInBusiness) || parseInt(form.yearsInBusiness) < 0 || parseInt(form.yearsInBusiness) > 100) {
      newErrors.yearsInBusiness = "Please enter a valid number of years (0-100)";
    }
    if (!form.fein.trim()) {
      newErrors.fein = "FEIN is required";
    } else if (!/^\d{2}-\d{7}$/.test(form.fein)) {
      newErrors.fein = "Please enter a valid FEIN (XX-XXXXXXX)";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [form]);

  const handleContinue = useCallback(() => {
    const allFields: (keyof Form0)[] = [
      "businessName",
      "contactName",
      "contactEmail",
      "contactPhone",
      "street",
      "city",
      "state",
      "zip",
      "businessType",
      "entityType",
      "employees",
      "yearsInBusiness",
      "fein",
    ];
    setTouched(
      allFields.reduce((acc, field) => ({ ...acc, [field]: true }), { /* Empty block */ })
    );

    if (validateForm()) {
      onContinue();
    }
  }, [validateForm, onContinue]);

  return (
    <div className="bg-[#F9FAFB] min-h-screen">
      <WorkersStepBar step={0} />

      {/* Title + ETA */}
      <div className="mx-auto max-w-[1080px] px-4 sm:px-6 lg:px-8">
        <h1 className="self-stretch text-center font-['Segoe_UI_Symbol'] text-[31.5px] sm:text-[28px] md:text-[31.5px] leading-[35px] text-[#101828]">
          Who needs <span className="text-[#3D5FD1]">Workers Compensation Insurance?</span>
        </h1>
        <p className="mt-1 flex items-center justify-center gap-1 text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#009689]">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12" className="h-3 w-3" fill="none" aria-hidden>
            <path d="M6 3v3l2 1M11 6a5 5 0 11-10 0 5 5 0 0110 0Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Est. 2 minutes
        </p>
      </div>

      {/* Card */}
      <main className="mx-auto w-full max-w-[1080px] px-4 sm:px-6 lg:px-8 pb-10 pt-3">
        <div className="mx-auto w-full max-w-[588px] rounded-[12.75px] bg-white shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),_0_8px_10px_-6px_rgba(0,0,0,0.10)] p-4 sm:p-[28px] sm:pt-[27px]">
          <div className="flex flex-col gap-3">
            {/* Row 1 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Business Name</label>
                <input
                  name="businessName"
                  value={form.businessName}
                  onChange={onText}
                  onBlur={() => handleBlur('businessName')}
                  className={getInputCls(!!errors.businessName)}
                  placeholder="Enter business name"
                />
                {errors.businessName && <div className={errorText}>{errors.businessName}</div>}
              </div>
              <div>
                <label className={labelCls}>Contact Name</label>
                <input
                  name="contactName"
                  value={form.contactName}
                  onChange={onText}
                  onBlur={() => handleBlur('contactName')}
                  className={getInputCls(!!errors.contactName)}
                  placeholder="Enter contact name"
                />
                {errors.contactName && <div className={errorText}>{errors.contactName}</div>}
              </div>
            </div>

            {/* Row 2 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center gap-[6px]">
                  <label className={labelCls}>Contact Email</label>
                  <span className="relative inline-flex items-center group outline-none" tabIndex={0} aria-label="Send quotes">
                    <Info className="h-3 w-3 mb-1 text-gray-400" aria-hidden />
                    <span
                      role="tooltip"
                      className="pointer-events-none absolute bottom-full right-0 z-20 mb-2 h-[28px] w-40 origin-bottom-right rounded-md bg-gray-900 px-2 py-1 text-[11px] leading-[14px] text-white opacity-0 shadow-lg transition group-hover:opacity-100 group-focus-visible:opacity-100"
                    >
                      to Send quotes &amp; Documents
                    </span>
                  </span>
                </div>
                <input
                  name="contactEmail"
                  value={form.contactEmail}
                  onChange={onText}
                  onBlur={() => handleBlur('contactEmail')}
                  type="email"
                  className={getInputCls(!!errors.contactEmail)}
                  placeholder="Enter email address"
                />
                {errors.contactEmail && <div className={errorText}>{errors.contactEmail}</div>}
              </div>

              <div>
                <label className={labelCls}>Contact Phone</label>
                <div className={`flex h-[33px] overflow-hidden rounded-[6.75px] border bg-white ${errors.contactPhone ? "border-red-500" : "border-[#E5E7EB]"
                  }`}>
                  <span className="flex w-[32px] items-center justify-center border-r border-gray-200 bg-[#F9FAFB] font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#99A1AF]">+1</span>
                  <input
                    name="contactPhone"
                    value={form.contactPhone}
                    onChange={onText}
                    onBlur={() => handleBlur('contactPhone')}
                    type="tel"
                    maxLength={14}
                    className="h-full flex-1 border-0 bg-transparent px-3 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] outline-none"
                    placeholder="(555) 123-6565"
                  />
                </div>
                {errors.contactPhone && <div className={errorText}>{errors.contactPhone}</div>}
              </div>
            </div>

            {/* Address */}
            <div>
              <label className={labelCls}>Business Address</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
                <div>
                  <input
                    name="street"
                    value={form.street}
                    onChange={onText}
                    onBlur={() => handleBlur('street')}
                    className={getInputCls(!!errors.street)}
                    placeholder="Street Address"
                  />
                  {errors.street && <div className={errorText}>{errors.street}</div>}
                </div>
                <div>
                  <input
                    name="city"
                    value={form.city}
                    onChange={onText}
                    onBlur={() => handleBlur('city')}
                    className={getInputCls(!!errors.city)}
                    placeholder="City"
                  />
                  {errors.city && <div className={errorText}>{errors.city}</div>}
                </div>
                <div className="relative">
                  <select
                    name="state"
                    value={form.state}
                    onChange={(e) => {
                      setForm((p) => ({ ...p, state: e.target.value }));
                      setTouched((prev) => ({ ...prev, state: true }));
                      if (errors.state) {
                        setErrors((prev) => ({ ...prev, state: undefined }));
                      }
                    }}
                    className={getSelectCls(!!errors.state)}
                  >
                    <option value="" disabled hidden>
                      Select State
                    </option>
                    {allStates.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <svg className="pointer-events-none absolute right-[11.5px] top-1/2 h-[14px] w-[14px] -translate-y-1/2 text-[#717182] opacity-50" viewBox="0 0 15 15" fill="none">
                    <path d="M4 5.75L7.5 9.25L11 5.75" stroke="currentColor" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {errors.state && <div className={errorText}>{errors.state}</div>}
                </div>
                <div>
                  <input
                    name="zip"
                    value={form.zip}
                    onChange={onText}
                    onBlur={() => handleBlur('zip')}
                    className={getInputCls(!!errors.zip)}
                    placeholder="Zip Code"
                    maxLength={10}
                  />
                  {errors.zip && <div className={errorText}>{errors.zip}</div>}
                </div>
              </div>
            </div>

            {/* Types (left) + Entity Type (right, optional) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Type of Business/Industry</label>
                <div className="relative">
                  <select
                    name="businessType"
                    value={form.businessType}
                    onChange={(e) => {
                      setForm((p) => ({ ...p, businessType: e.target.value }));
                      setTouched((prev) => ({ ...prev, businessType: true }));
                      if (errors.businessType) {
                        setErrors((prev) => ({ ...prev, businessType: undefined }));
                      }
                    }}
                    className={getSelectCls(!!errors.businessType)}
                  >
                    <option value="" disabled hidden>
                      Select Business Type
                    </option>
                    {["Retail", "Restaurant", "Contractor/Trades", "Professional Services", "Tech/Software", "Manufacturer", "Other"].map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <svg className="pointer-events-none absolute right-[11.5px] top-1/2 h-[14px] w-[14px] -translate-y-1/2 text-[#717182] opacity-50" viewBox="0 0 15 15" fill="none">
                    <path d="M4 5.75L7.5 9.25L11 5.75" stroke="currentColor" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                {errors.businessType && <div className={errorText}>{errors.businessType}</div>}
              </div>

              <div>
                <div className="flex items-center gap-1">
                  <label className={labelCls}>Business Entity Type</label>
                  <span className="text-[#99A1AF] text-[12px] leading-[16px] font-['Segoe_UI_Symbol']">(Optional)</span>
                </div>
                <div className="relative">
                  <select
                    name="entityType"
                    value={form.entityType}
                    onChange={(e) => setForm((p) => ({ ...p, entityType: e.target.value }))}
                    className={selectCls}
                  >
                    <option value="" disabled hidden>
                      Select Business Type
                    </option>
                    {["Sole Proprietorship", "Partnership", "LLC", "S-Corp", "C-Corp", "Nonprofit", "Other"].map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <svg className="pointer-events-none absolute right-[11.5px] top-1/2 h-[14px] w-[14px] -translate-y-1/2 text-[#717182] opacity-50" viewBox="0 0 15 15" fill="none">
                    <path d="M4 5.75L7.5 9.25L11 5.75" stroke="currentColor" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Years & Employees */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Years in Business</label>
                <input
                  name="yearsInBusiness"
                  value={form.yearsInBusiness}
                  onChange={onText}
                  onBlur={() => handleBlur('yearsInBusiness')}
                  className={getInputCls(!!errors.yearsInBusiness)}
                  placeholder="Enter Years"
                  inputMode="numeric"
                  maxLength={3}
                />
                {errors.yearsInBusiness && <div className={errorText}>{errors.yearsInBusiness}</div>}
              </div>
              <div>
                <label className={labelCls}>Number of Employees</label>
                <div className="relative">
                  <select
                    name="employees"
                    value={form.employees}
                    onChange={(e) => {
                      setForm((p) => ({ ...p, employees: e.target.value }));
                      setTouched((prev) => ({ ...prev, employees: true }));
                      if (errors.employees) {
                        setErrors((prev) => ({ ...prev, employees: undefined }));
                      }
                    }}
                    className={getSelectCls(!!errors.employees)}
                  >
                    <option value="" disabled hidden>
                      10-50 Employees
                    </option>
                    {["1-9 Employees", "10-50 Employees", "51-200 Employees", "200+ Employees"].map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                  <svg className="pointer-events-none absolute right-[11.5px] top-1/2 h-[14px] w-[14px] -translate-y-1/2 text-[#717182] opacity-50" viewBox="0 0 15 15" fill="none">
                    <path d="M4 5.75L7.5 9.25L11 5.75" stroke="currentColor" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                {errors.employees && <div className={errorText}>{errors.employees}</div>}
              </div>
            </div>

            {/* FEIN */}
            <div>
              <label className={labelCls}>FEIN</label>
              <input
                name="fein"
                value={form.fein}
                onChange={onText}
                onBlur={() => handleBlur('fein')}
                className={getInputCls(!!errors.fein)}
                placeholder="XX-XXXXXXX"
                maxLength={10}
                inputMode="numeric"
              />
              {errors.fein && <div className={errorText}>{errors.fein}</div>}
            </div>
          </div>

          {/* CTA */}
          <button
            type="button"
            onClick={handleContinue}
            className="mt-6 flex h-[41px] w-full items-center justify-center gap-[1px] rounded-[6.75px] bg-[#3D5FD1] px-4 py-[10px] font-['Segoe_UI_Symbol'] text-[13px] sm:text-[14px] leading-[19px] sm:leading-[21px] text-white transition-colors hover:bg-[#3553B7] focus:outline-none focus:ring-2 focus:ring-blue-100"
          >
            Get Started <ArrowRight className="ml-2 h-3 w-3 sm:h-4 sm:w-4" />
          </button>

          <p className="mt-2 flex w-full items-center justify-center gap-1 text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#009689]">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" className="h-4 w-4" aria-hidden>
              <path d="M10.318 8.594L11.328 14.278c.011.067.002.136-.027.197a.37.37 0 01-.134.147.4.4 0 01-.194.044.36.36 0 01-.185-.075L8.401 12.8a.42.42 0 00-.399 0L5.213 14.59a.36.36 0 01-.185.075.4.4 0 01-.194-.044.37.37 0 01-.134-.147.39.39 0 01-.027-.197l1.01-5.684M8 9.334A4 4 0 108 1.334a4 4 0 000 8z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Only certified expert will assist you
          </p>
        </div>

        {/* Legal */}
        <p className="mx-auto mt-4 max-w-[720px] px-4 text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#009689]">
          By clicking, you agree to our <a href="#" className="text-[#3D5FD1] underline">Privacy Policy</a>,{" "}
          <a href="#" className="text-[#3D5FD1] underline">Terms of Use</a> &amp;{" "}
          <a href="#" className="text-[#3D5FD1] underline">Disclaimers</a>.
        </p>
      </main>

      <StatsSatisfaction />
    </div>
  );
});

/* ─────────────────────────────
   Orchestrator
   ───────────────────────────── */
const WorkersCompensationStart = memo(function WorkersCompensationStart() {
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);

  const [form0, setForm0] = useState<Form0>({
    businessName: "",
    contactName: "",
    contactEmail: "",
    contactPhone: "",
    street: "",
    city: "",
    state: "",
    zip: "",
    businessType: "",
    entityType: "",
    employees: "",
    yearsInBusiness: "",
    fein: "",
  });

  const [classificationsForm, setClassificationsForm] = useState<JobClass[]>([]);
  const [has1099, setHas1099] = useState<"Yes" | "No">("Yes");
  const [indepCount, setIndepCount] = useState("");
  const [seasonal, setSeasonal] = useState<"Yes" | "No">("Yes");

  const [riskForm, setRiskForm] = useState<RiskAssessmentForm>({
    hadPriorPolicy: "Yes",
    priorCarrier: "",
    policyExpiry: "",
    pastClaims: "Yes",
    priorClaimDesc: "",
    oshaViolations3yr: "Yes",
    safetyProgram: "Yes",
    desiredEffectiveDate: "",
    notes: "",
  });

  if (step === 1) {
    return (
      <>
        <HeaderBar />
        <div className="bg-[#F9FAFB] min-h-screen">
          <WorkersStepBar step={1} />
          <EmployeeClassifications
            onBack={() => setStep(0)}
            onContinue={(data, has1099Data, indepCountData, seasonalData) => {
              setClassificationsForm(data);
              setHas1099(has1099Data || "No");
              setIndepCount(indepCountData || "");
              setSeasonal(seasonalData || "No");
              setStep(2);
            }}
          />
        </div>
      </>
    );
  }

  if (step === 2) {
    return (
      <>
        <HeaderBar />
        <div className="bg-[#F9FAFB] min-h-screen">
          <WorkersStepBar step={2} />
          <RiskAssessment
            onBack={() => setStep(1)}
            onContinue={(data) => {
              setRiskForm(data);
              setStep(3);
            }}
          />
        </div>
      </>
    );
  }

  if (step === 3) {
    return (
      <>
        <HeaderBar />
        <div className="bg-[#F9FAFB] min-h-screen">
          <WorkersStepBar step={3} />
          <WorkersConsentSubmit
            business={form0}
            classifications={classificationsForm}
            risk={riskForm}
            has1099={has1099}
            indepCount={indepCount}
            seasonal={seasonal}
            onBack={() => setStep(2)}
            onEditBusiness={() => setStep(0)}
            onEditClassifications={() => setStep(1)}
            onEditRisk={() => setStep(2)}
            onSubmit={() => { /* Empty block */ }}
          />
        </div>
      </>
    );
  }

  // step 0
  return (
    <>
      <HeaderBar />
      <BusinessScreen form={form0} setForm={setForm0} onContinue={() => setStep(1)} />
    </>
  );
});

export default WorkersCompensationStart;
