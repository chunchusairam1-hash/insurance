// BusinessUmbrellaStart.tsx
import React, { memo, useCallback, useState } from "react";
import { ArrowRight, Info } from "lucide-react";

import UmbrellaRiskAssessment, { type UmbrellaRiskForm } from "./UmbrellaRiskAssessment";
import UmbrellaClaimsHistory, { type ClaimsHistoryForm } from "./UmbrellaClaimsHistory";
import PolicyDetails, { type PolicyDetailsForm } from "./PolicyDetails";
import UmbrellaReviewSubmit from "./UmbrellaReviewSubmit";
import HeaderBar from "../../../../components/HeadersBar";
import { UmbrellaStepBar } from "../../../../components/StepProgressBarLiability";
import StatsSatisfaction from "../../../../components/StatsSatisfaction";


/* ─────────────────────────────
   Tokens (matches your other screens)
   ───────────────────────────── */
const inputCls =
  "h-[33px] w-full self-stretch rounded-[6.75px] border border-[#E5E7EB] bg-white px-3 " +
  "font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] placeholder:text-[#99A1AF] " +
  "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

const selectCls =
  "h-[33px] w-full appearance-none rounded-[6.75px] border bg-[var(--color-white-solid,#FFF)] border-[var(--color-grey-91,#E5E7EB)] " +
  "px-[11.5px] pr-[36px] text-left font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#717182] " +
  "outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";

const labelCls =
  "mb-1 block self-stretch font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#364153]";

/* Small currency input with left prefix — same look as other screens */
const CurrencyInput = memo(function CurrencyInput({
  id,
  name,
  value,
  onChange,
  placeholder,
}: {
  id?: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
}) {
  return (
    <div className="flex h-[33px] overflow-hidden rounded-[6.75px] border border-[#E5E7EB] bg-white">
      <span className="flex w-[32px] items-center justify-center border-r border-gray-200 bg-[#F9FAFB] font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#99A1AF]">
        $
      </span>
      <input
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        className="h-full flex-1 border-0 bg-transparent px-3 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] outline-none"
        placeholder={placeholder}
        inputMode="numeric"
      />
    </div>
  );
});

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
  yearsInOperation: string; // from screenshot (not "Years in Business")
  annualRevenue: string;
  annualPayroll: string;    // Optional
  totalAssets: string;      // Optional
  fein?: string;            // kept for downstream use, not shown here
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
  const onText = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.currentTarget;
      setForm((p) => ({ ...p, [name]: value }));
    },
    [setForm]
  );

  return (
    <div className="bg-[#F9FAFB] min-h-screen">
      <UmbrellaStepBar step={0} />

      {/* Title + ETA */}
      <div className="mx-auto max-w-[1080px] px-4 sm:px-6 lg:px-8">
        <h1 className="self-stretch text-center font-['Segoe_UI_Symbol'] text-[31.5px] leading-[35px] text-[#101828]">
          Who needs <span className="text-[#3D5FD1]">Business Umbrella Insurance?</span>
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
                <label htmlFor="businessName" className={labelCls}>Business Name</label>
                <input id="businessName" name="businessName" value={form.businessName} onChange={onText} className={inputCls} />
              </div>
              <div>
                <label htmlFor="contactName" className={labelCls}>Contact Name</label>
                <input id="contactName" name="contactName" value={form.contactName} onChange={onText} className={inputCls} />
              </div>
            </div>

            {/* Row 2 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center gap-[6px]">
                  <label htmlFor="contactEmail" className={labelCls}>Contact Email</label>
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
                <input id="contactEmail" name="contactEmail" value={form.contactEmail} onChange={onText} type="email" className={inputCls} />
              </div>

              <div>
                <label htmlFor="contactPhone" className={labelCls}>Contact Phone</label>
                <div className="flex h-[33px] overflow-hidden rounded-[6.75px] border border-[#E5E7EB] bg-white">
                  <span className="flex w-[32px] items-center justify-center border-r border-gray-200 bg-[#F9FAFB] font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#99A1AF]">+1</span>
                  <input
                    id="contactPhone"
                    name="contactPhone"
                    value={form.contactPhone}
                    onChange={onText}
                    type="tel"
                    className="h-full flex-1 border-0 bg-transparent px-3 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] outline-none"
                    placeholder="(555) 123-6565"
                  />
                </div>
              </div>
            </div>

            {/* Address */}
            <div>
              <label htmlFor="street" className={labelCls}>Business Address</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
                <input id="street" name="street" value={form.street} onChange={onText} className={inputCls} placeholder="Street Address" aria-label="Street Address" />
                <input id="city" name="city" value={form.city} onChange={onText} className={inputCls} placeholder="City" aria-label="City" />
                <div className="relative">
                  <select
                    id="state"
                    name="state"
                    value={form.state}
                    onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))}
                    className={selectCls}
                    aria-label="State"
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
                </div>
                <input id="zip" name="zip" value={form.zip} onChange={onText} className={inputCls} placeholder="Zip Code" aria-label="Zip Code" />
              </div>
            </div>

            {/* Types (left) + Entity Type (right, optional) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label htmlFor="businessType" className={labelCls}>Type of Business/Industry</label>
                <div className="relative">
                  <select
                    id="businessType"
                    name="businessType"
                    value={form.businessType}
                    onChange={(e) => setForm((p) => ({ ...p, businessType: e.target.value }))}
                    className={selectCls}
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
              </div>

              <div>
                <div className="flex items-center gap-1">
                  <label htmlFor="entityType" className={labelCls}>Business Entity Type</label>
                  <span className="text-[#99A1AF] text-[12px] leading-[16px] font-['Segoe_UI_Symbol']">(Optional)</span>
                </div>
                <div className="relative">
                  <select
                    id="entityType"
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
                <label htmlFor="yearsInOperation" className={labelCls}>Years in Operation</label>
                <input id="yearsInOperation" name="yearsInOperation" value={form.yearsInOperation} onChange={onText} className={inputCls} placeholder="Enter Years" />
              </div>
              <div>
                <label htmlFor="employees" className={labelCls}>Number of Employees</label>
                <div className="relative">
                  <select
                    id="employees"
                    name="employees"
                    value={form.employees}
                    onChange={(e) => setForm((p) => ({ ...p, employees: e.target.value }))}
                    className={selectCls}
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
              </div>
            </div>

            {/* Annual Revenue & Annual Payroll (Optional) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label htmlFor="annualRevenue" className={labelCls}>Annual Revenue</label>
                <CurrencyInput
                  id="annualRevenue"
                  name="annualRevenue"
                  value={form.annualRevenue}
                  onChange={onText}
                  placeholder="250,000"
                />
              </div>
              <div>
                <div className="flex items-center gap-1">
                  <label htmlFor="annualPayroll" className={labelCls}>Annual Payroll</label>
                  <span className="text-[#99A1AF] text-[12px] leading-[16px] font-['Segoe_UI_Symbol']">(Optional)</span>
                </div>
                <CurrencyInput
                  id="annualPayroll"
                  name="annualPayroll"
                  value={form.annualPayroll}
                  onChange={onText}
                  placeholder="250,000"
                />
              </div>
            </div>

            {/* Total Assets (Optional) */}
            <div>
              <div className="flex items-center gap-1">
                <label htmlFor="totalAssets" className={labelCls}>Total Assets</label>
                <span className="text-[#99A1AF] text-[12px] leading-[16px] font-['Segoe_UI_Symbol']">(Optional)</span>
              </div>
              <CurrencyInput
                id="totalAssets"
                name="totalAssets"
                value={form.totalAssets}
                onChange={onText}
                placeholder="Enter total asset value"
              />
            </div>
          </div>

          {/* CTA */}
          <button
            type="button"
            onClick={onContinue}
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
const BusinessUmbrellaStart = memo(function BusinessUmbrellaStart() {
  const [step, setStep] = useState<0 | 1 | 2 | 3 | 4>(0);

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
    yearsInOperation: "",
    annualRevenue: "250,000",
    annualPayroll: "250,000",
    totalAssets: "",
    fein: "", // retained for downstream compatibility; not shown on screen
  });



  const [riskForm, setRiskForm] = useState<UmbrellaRiskForm>({
    existingPolicies: "",
    totalLimits: "",
    desiredLimit: "",
    highRiskOps: "Yes",
    highRiskDetails: "",
    locations: "",
    vehiclesOwned: "",
    thirdPartyContracts: "Yes",
  });

  const [claimsForm, setClaimsForm] = useState<ClaimsHistoryForm>({
    priorUmbrella: "Yes",
    hadClaims5y: "Yes",
    pastClaimsDesc: "",
    lawsuitsPending: "Yes",
  });

  const [policyForm, setPolicyForm] = useState<PolicyDetailsForm>({
    startDate: "",
    brokerName: "",
    additionalInsured: "",
    specialNotes: "",
  });

  if (step === 1) {
    return (
      <>
        <HeaderBar />
        <div className="bg-[#F9FAFB] min-h-screen">
          <UmbrellaStepBar step={1} />
          <UmbrellaRiskAssessment
            onBack={() => setStep(0)}
            onContinue={(data) => {
              setRiskForm(data);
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
          <UmbrellaStepBar step={2} />
          <UmbrellaClaimsHistory
            onBack={() => setStep(1)}
            onNext={(data) => {
              setClaimsForm(data);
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
          <UmbrellaStepBar step={3} />
          <PolicyDetails
            onBack={() => setStep(2)}
            onNext={(data) => {
              setPolicyForm(data);
              setStep(4);
            }}
          />
        </div>
      </>
    );
  }

  if (step === 4) {
    return (
      <>
        <HeaderBar />
        <div className="bg-[#F9FAFB] min-h-screen">
          <UmbrellaStepBar step={4} />
          <UmbrellaReviewSubmit
            business={form0}
            coverageRisk={riskForm}
            claims={{
              priorUmbrella: claimsForm.priorUmbrella,
              pastClaims5yr: claimsForm.hadClaims5y,
              claimsDescription: claimsForm.pastClaimsDesc,
              lawsuitsPending: claimsForm.lawsuitsPending,
            }}
            policy={policyForm}
            onBack={() => setStep(3)}
            onEditBusiness={() => setStep(0)}
            onEditCoverageRisk={() => setStep(1)}
            onEditClaims={() => setStep(2)}
            onEditPolicy={() => setStep(3)}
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

export default BusinessUmbrellaStart;
