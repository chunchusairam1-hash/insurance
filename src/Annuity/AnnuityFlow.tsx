import { memo, useMemo, useState, useReducer, useCallback } from "react";
import {
  UserRound, PiggyBank, DollarSign, Wallet, Users, Target, Shield, Waves, FileText, ClipboardCheck,
} from "lucide-react";

import type { Step } from "../components/StepProgressBarAnnuity";
import HeaderBar from "../components/HeadersBar";
import StepProgressBarAnnuity from "../components/StepProgressBarAnnuity";
import StatsSatisfaction from "../components/StatsSatisfaction";

import AnnuityPersonalInfoStep from "./AnnuityPersonalInfoStep";
import AnnuityType from "./AnnuityType";
import FinancialDetails from "./FinancialDetails";
import AnnuityPayoutPreferences from "./AnnuityPayoutPreferences";
import ReviewSubmitAnnuity from "./AnnuityReviewSubmit";

/* Form State Management */
type FormState = {
  // Personal Info (Step 0)
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  streetAddress: string;
  city: string;
  state: string;
  zipCode: string;
  gender: string;
  ssn: string;
  // Annuity Type (Step 1)
  annuityType: string;
  annuityTypeNote: string;
  // Financial Details (Step 2)
  investmentAmount: string;
  incomeStartDate: string;
  age: string;
  duration: string;
  frequency: string;
  // Payout Preferences (Step 3)
  payoutAmount: string;
  payoutOption: string;
  payoutNote: string;
};

type Action = { type: "SET"; name: keyof FormState; value: string } | { type: "RESET" };

const initialForm: FormState = {
  // Personal Info
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  dateOfBirth: "",
  streetAddress: "",
  city: "",
  state: "",
  zipCode: "",
  gender: "",
  ssn: "",
  // Annuity Type
  annuityType: "",
  annuityTypeNote: "",
  // Financial Details
  investmentAmount: "",
  incomeStartDate: "",
  age: "",
  duration: "",
  frequency: "",
  // Payout Preferences
  payoutAmount: "",
  payoutOption: "",
  payoutNote: "",
};

function reducer(state: FormState, action: Action): FormState {
  switch (action.type) {
    case "SET":
      return { ...state, [action.name]: action.value };
    case "RESET":
      return initialForm;
    default:
      return state;
  }
}

const AnnuityFlow = memo(function AnnuityFlow() {
  const [step, setStep] = useState(0);
  const [state, dispatch] = useReducer(reducer, initialForm);

  const setField = useCallback((name: keyof FormState, value: string) => {
    dispatch({ type: "SET", name, value });
  }, []);

  // Handle step navigation from review page


  const steps = useMemo<Step[]>(
    () => [
      { label: "Personal Info", icon: UserRound },
      { label: "Annuity Type", icon: PiggyBank },
      { label: "Finance Details", icon: DollarSign },
      { label: "Payout Preferences", icon: Wallet },
      { label: "Beneficiary Info", icon: Users },
      { label: "Retirement & Financial Goals", icon: Target },
      { label: "Risk Tolerance", icon: Shield },
      { label: "Existing Insurance & Investment Info", icon: Waves },
      { label: "Additional Details & Preferences", icon: FileText },
      { label: "Review & Submit", icon: ClipboardCheck },
    ],
    []
  );

  // Handle step navigation from progress bar
  const handleProgressBarStepClick = useCallback((newStep: number) => {
    if (newStep <= step) {
      setStep(newStep);
    }
  }, [step]);

  // Handle step navigation
  if (step === 1) {
    return (
      <>
        <HeaderBar />
        <div className="bg-[#F6F8FB] min-h-screen">
          <StepProgressBarAnnuity steps={steps} current={step} onStepClick={setStep} />
          <div className="mt-1">
            <h1 className="text-center text-[#101828] font-['Segoe_UI_Symbol'] text-[31.5px] leading-[35px] font-[400] self-stretch">
              Annuity Type
            </h1>

          </div>
          <AnnuityType
            onBack={() => setStep(0)}
            onContinue={(selectedType) => {
              // Map the type ID to display label and note
              const typeMap: Record<string, { label: string, note: string }> = {
                "deferred": { label: "Deferred Annuity", note: "Earns interest now; payout starts at a later date" },
                "immediate": { label: "Immediate Annuity", note: "Provides payouts right after you make an initial investment" },
                "fixed": { label: "Fixed Annuity", note: "Offers a guaranteed interest rate over a set period" },
                "variable": { label: "Variable Annuity", note: "Returns vary based on the performance of underlying investments" },
                "indexed": { label: "Indexed Annuity", note: "Returns linked to the performance of a specific market index" },
              };
              const typeInfo = typeMap[selectedType] || { label: selectedType, note: "" };
              setField("annuityType", typeInfo.label);
              setField("annuityTypeNote", typeInfo.note);
              setStep(2);
            }}
          />
          <div className="mt-8">

          </div>
        </div>
      </>
    );
  }

  if (step === 2) {
    return (
      <>
        <HeaderBar />
        <div className="bg-[#F6F8FB] min-h-screen">
          <StepProgressBarAnnuity steps={steps} current={step} onStepClick={setStep} />
          <div className="mt-1">
            <h1 className="text-center font-['Segoe_UI_Symbol'] text-[24px] leading-[30px] sm:text-[28px] sm:leading-[34px] md:text-[34px] md:leading-[40px] font-[400] text-[#101828]">
              <span className="text-[#3164F4]">Finance</span> Details
            </h1>
          </div>
          <FinancialDetails
            onBack={() => setStep(1)}
            onContinue={(data) => {
              setField("investmentAmount", data.amount);
              setField("incomeStartDate", data.startDate);
              setField("age", data.age);
              setField("duration", data.duration === "single" ? "Single Premium" : "Recurring Payments");
              let freqLabel = "";
              if (data.frequency === "monthly") freqLabel = "Monthly";
              else if (data.frequency === "quarterly") freqLabel = "Quarterly";
              else if (data.frequency === "yearly") freqLabel = "Yearly";

              setField("frequency", freqLabel);
              setStep(3);
            }}
          />
          <div className="mt-8">
            <StatsSatisfaction />
          </div>
        </div>
      </>
    );
  }

  if (step === 3) {
    return (
      <>
        <HeaderBar />
        <div className="bg-[#F6F8FB] min-h-screen">
          <StepProgressBarAnnuity steps={steps} current={step} onStepClick={setStep} />
          <div className="mt-1">
            <h1 className="text-center font-['Segoe_UI_Symbol'] text-[24px] leading-[30px] sm:text-[28px] sm:leading-[34px] md:text-[34px] md:leading-[40px] font-[400] text-[#101828]">
              <span className="text-[#3164F4]">Payout</span> Preferences
            </h1>
          </div>
          <AnnuityPayoutPreferences
            onBack={() => setStep(2)}
            onContinue={(data) => {
              setField("payoutAmount", data.payoutAmount || "");
              setField("payoutOption", data.payoutOption);
              setField("payoutNote", data.payoutNote || "");
              setStep(4);
            }}
          />
          <div className="mt-8">
            <StatsSatisfaction />
          </div>
        </div>
      </>
    );
  }

  if (step === 4) {
    return (
      <>
        <HeaderBar />
        <div className="bg-[#F6F8FB] min-h-screen">
          <StepProgressBarAnnuity steps={steps} current={step} onStepClick={setStep} />
          <div className="mt-1">
            <h1 className="text-center font-['Segoe_UI_Symbol'] text-[24px] leading-[30px] sm:text-[28px] sm:leading-[34px] md:text-[34px] md:leading-[40px] font-[400] text-[#101828]">
              <span className="text-[#3164F4]">Beneficiary</span> Information
            </h1>
          </div>
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <p className="text-gray-600 mb-6">Beneficiary Information step coming soon!</p>
              <div className="flex gap-4 justify-center">
                <button onClick={() => setStep(3)} className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300">Back</button>
                <button onClick={() => setStep(5)} className="px-6 py-2 bg-[#3D5FD1] text-white rounded-lg hover:bg-[#2D4CD0]">Continue</button>
              </div>
            </div>
          </div>
          <div className="mt-8">
            <StatsSatisfaction />
          </div>
        </div>
      </>
    );
  }

  if (step === 5) {
    return (
      <>
        <HeaderBar />
        <div className="bg-[#F6F8FB] min-h-screen">
          <StepProgressBarAnnuity steps={steps} current={step} onStepClick={setStep} />
          <div className="mt-1">
            <h1 className="text-center font-['Segoe_UI_Symbol'] text-[24px] leading-[30px] sm:text-[28px] sm:leading-[34px] md:text-[34px] md:leading-[40px] font-[400] text-[#101828]">
              <span className="text-[#3164F4]">Retirement</span> & Financial Goals
            </h1>
          </div>
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <p className="text-gray-600 mb-6">Retirement & Financial Goals step coming soon!</p>
              <div className="flex gap-4 justify-center">
                <button onClick={() => setStep(4)} className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300">Back</button>
                <button onClick={() => setStep(6)} className="px-6 py-2 bg-[#3D5FD1] text-white rounded-lg hover:bg-[#2D4CD0]">Continue</button>
              </div>
            </div>
          </div>
          <div className="mt-8">
            <StatsSatisfaction />
          </div>
        </div>
      </>
    );
  }

  if (step === 6) {
    return (
      <>
        <HeaderBar />
        <div className="bg-[#F6F8FB] min-h-screen">
          <StepProgressBarAnnuity steps={steps} current={step} onStepClick={setStep} />
          <div className="mt-1">
            <h1 className="text-center font-['Segoe_UI_Symbol'] text-[24px] leading-[30px] sm:text-[28px] sm:leading-[34px] md:text-[34px] md:leading-[40px] font-[400] text-[#101828]">
              <span className="text-[#3164F4]">Risk</span> Tolerance
            </h1>
          </div>
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <p className="text-gray-600 mb-6">Risk Tolerance step coming soon!</p>
              <div className="flex gap-4 justify-center">
                <button onClick={() => setStep(5)} className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300">Back</button>
                <button onClick={() => setStep(7)} className="px-6 py-2 bg-[#3D5FD1] text-white rounded-lg hover:bg-[#2D4CD0]">Continue</button>
              </div>
            </div>
          </div>
          <div className="mt-8">
            <StatsSatisfaction />
          </div>
        </div>
      </>
    );
  }

  if (step === 7) {
    return (
      <>
        <HeaderBar />
        <div className="bg-[#F6F8FB] min-h-screen">
          <StepProgressBarAnnuity steps={steps} current={step} />
          <div className="mt-1">
            <h1 className="text-center font-['Segoe_UI_Symbol'] text-[24px] leading-[30px] sm:text-[28px] sm:leading-[34px] md:text-[34px] md:leading-[40px] font-[400] text-[#101828]">
              Existing <span className="text-[#3164F4]">Insurance</span> & Investment Info
            </h1>
          </div>
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <p className="text-gray-600 mb-6">Existing Insurance & Investment Info step coming soon!</p>
              <div className="flex gap-4 justify-center">
                <button onClick={() => setStep(6)} className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300">Back</button>
                <button onClick={() => setStep(8)} className="px-6 py-2 bg-[#3D5FD1] text-white rounded-lg hover:bg-[#2D4CD0]">Continue</button>
              </div>
            </div>
          </div>
          <div className="mt-8">
            <StatsSatisfaction />
          </div>
        </div>
      </>
    );
  }

  if (step === 8) {
    return (
      <>
        <HeaderBar />
        <div className="bg-[#F6F8FB] min-h-screen">
          <StepProgressBarAnnuity steps={steps} current={step} />
          <div className="mt-1">
            <h1 className="text-center font-['Segoe_UI_Symbol'] text-[24px] leading-[30px] sm:text-[28px] sm:leading-[34px] md:text-[34px] md:leading-[40px] font-[400] text-[#101828]">
              Additional <span className="text-[#3164F4]">Details</span> & Preferences
            </h1>
          </div>
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <p className="text-gray-600 mb-6">Additional Details & Preferences step coming soon!</p>
              <div className="flex gap-4 justify-center">
                <button onClick={() => setStep(7)} className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300">Back</button>
                <button onClick={() => setStep(9)} className="px-6 py-2 bg-[#3D5FD1] text-white rounded-lg hover:bg-[#2D4CD0]">Continue</button>
              </div>
            </div>
          </div>
          <div className="mt-8">
            <StatsSatisfaction />
          </div>
        </div>
      </>
    );
  }

  if (step === 9) {
    return (
      <>
        <HeaderBar />
        <div className="bg-[#F6F8FB] min-h-screen">
          <StepProgressBarAnnuity steps={steps} current={step} onStepClick={handleProgressBarStepClick} />
          <div className="mt-1">
            <h1 className="text-center font-['Segoe_UI_Symbol'] text-[24px] leading-[30px] sm:text-[28px] sm:leading-[34px] md:text-[34px] md:leading-[40px] font-[400] text-[#101828]">
              <span className="text-[#3164F4]">Review</span> & Submit
            </h1>
          </div>
          <ReviewSubmitAnnuity
            onBack={() => setStep(8)}
            onStepChange={setStep}
            personal={{
              firstName: state.firstName,
              lastName: state.lastName,
              gender: state.gender,
              dob: state.dateOfBirth,
              ssn: state.ssn,
              maritalStatus: "Single",
              phone: state.phone,
              email: state.email,
              street: state.streetAddress,
              city: state.city,
              state: state.state,
              zip: state.zipCode,
            }}
            typeData={{
              selectedLabel: state.annuityType,
              note: state.annuityTypeNote,
            }}
            finance={{
              amountRange: state.investmentAmount,
              incomeStartDate: state.incomeStartDate,
              age: state.age,
              duration: state.duration as "Recurring Payments" | "Single Premium" | "NA",
              frequency: state.frequency as "Monthly" | "Quarterly" | "Yearly" | "NA",
            }}
            payout={{
              payoutPrefAmount: state.payoutAmount,
              payoutOption: state.payoutOption,
              payoutNote: state.payoutNote,
            }}
            beneficiary={{
              primaryName: "John Doe",
              primaryRelationship: "Spouse",
              primaryPercentage: "100%",
              contingentName: "Jane Doe",
              contingentRelationship: "Child",
              contingentPercentage: "100%",
            }}
            retirement={{
              retirementAge: "65",
              currentSavings: "$50,000",
              monthlyExpenses: "$3,000",
              retirementGoals: "Comfortable retirement",
              otherIncome: "$1,500/month",
            }}
            risk={{
              riskTolerance: "Moderate",
              investmentExperience: "5-10 years",
              timeHorizon: "10-15 years",
              liquidityNeeds: "Low",
            }}
            insurance={{
              hasLifeInsurance: "Yes",
              lifeInsuranceAmount: "$100,000",
              hasDisabilityInsurance: "No",
              hasExistingAnnuities: "No",
              currentInvestments: "401k, IRA",
              investmentAmount: "$75,000",
            }}
            additional={{
              preferredContact: "Email",
              contactTime: "Business hours",
              specialRequests: "Please contact after 2 PM",
              marketingConsent: true,
            }}
          />
          <div className="mt-8">
            <StatsSatisfaction />
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <HeaderBar />
      <div className="bg-[#F6F8FB] min-h-screen">
        <StepProgressBarAnnuity steps={steps} current={step} onStepClick={handleProgressBarStepClick} />
        <div className="mt-1">
          <h1 className="text-center font-['Segoe_UI_Symbol'] text-[24px] leading-[30px] sm:text-[28px] sm:leading-[34px] md:text-[34px] md:leading-[40px] font-[400] text-[#101828]">
            Who needs <span className="text-[#3164F4]">Annuity</span> coverage?
          </h1>
        </div>
        <AnnuityPersonalInfoStep
          onNext={(data) => {
            setField("firstName", data.firstName);
            setField("lastName", data.lastName);
            setField("email", data.email);
            setField("phone", data.phone);
            setField("dateOfBirth", data.dob);
            setField("streetAddress", data.street);
            setField("city", data.city);
            setField("state", data.state);
            setField("zipCode", data.zip);
            let genderLabel = "";
            if (data.gender === "male") genderLabel = "Male";
            else if (data.gender === "female") genderLabel = "Female";

            setField("gender", genderLabel);
            setField("ssn", data.ssn);
            setStep(1);
          }}
        />
        <div className="mt-8">
          <StatsSatisfaction />
        </div>
      </div>
    </>
  );
});

export default AnnuityFlow;