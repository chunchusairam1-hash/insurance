import React, { memo, useCallback, useMemo, useReducer } from "react";
import { ArrowRight, Info } from "lucide-react";
import HeaderBar from "../../../../components/HeadersBar";
import StepBar from "../../../../components/StepBar";

/* ────────────────────────────── util ────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

const formatDate = (value: string): string => {
  const cleaned = value.replace(/\D/g, '');
  if (cleaned.length >= 8) {
    return `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}/${cleaned.slice(4, 8)}`;
  } else if (cleaned.length >= 4) {
    return `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}/${cleaned.slice(4)}`;
  } else if (cleaned.length >= 2) {
    return `${cleaned.slice(0, 2)}/${cleaned.slice(2)}`;
  }
  return cleaned;
};

/* ────────────────────────────── types ────────────────────────────── */
type State = {
  startDate: string;
  brokerName: string;
  additionalInsured: string;
  specialNotes: string;
};

export type PolicyDetailsForm = State;

type ValidationErrors = {
  startDate?: string;
  additionalInsured?: string;
  specialNotes?: string;
};

type Action =
  | { type: "SET"; name: keyof State; value: string }
  | { type: "RESET" }
  | { type: "SET_ERRORS"; errors: ValidationErrors };

type Props = {
  onBack?: () => void;
  onNext?: (data: State) => void;
};

/* ────────────────────────────── reducer ────────────────────────────── */
const initial = {
  form: {
    startDate: "",
    brokerName: "",
    additionalInsured: "",
    specialNotes: "",
  } as State,
  errors: { /* Empty block */ } as ValidationErrors
};

function reducer(state: { form: State; errors: ValidationErrors }, action: Action): { form: State; errors: ValidationErrors } {
  switch (action.type) {
    case "SET": {
      const newErrors = { ...state.errors };
      if (action.name === "startDate") {
        delete newErrors.startDate;
        const formatted = formatDate(action.value);
        return { form: { ...state.form, [action.name]: formatted }, errors: newErrors };
      }
      if (action.name === "additionalInsured") delete newErrors.additionalInsured;
      if (action.name === "specialNotes") delete newErrors.specialNotes;
      return { form: { ...state.form, [action.name]: action.value }, errors: newErrors };
    }
    case "RESET":
      return initial;
    case "SET_ERRORS":
      return { ...state, errors: action.errors };
    default:
      return state;
  }
}

const validateForm = (form: State): ValidationErrors => {
  const errors: ValidationErrors = { /* Empty block */ };

  if (!form.startDate.trim()) {
    errors.startDate = "Policy start date is required";
  } else {
    const dateRegex = /^\d{2}\/\d{2}\/\d{4}$/;
    if (!dateRegex.test(form.startDate)) {
      errors.startDate = "Please enter a valid date (DD/MM/YYYY)";
    } else {
      const [day, month, year] = form.startDate.split('/').map(Number);
      const date = new Date(year, month - 1, day);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (date < today) {
        errors.startDate = "Start date cannot be in the past";
      }
    }
  }

  if (!form.additionalInsured.trim()) {
    errors.additionalInsured = "Please specify additional insured parties or enter 'None'";
  }

  if (!form.specialNotes.trim()) {
    errors.specialNotes = "Please provide special coverage needs or enter 'None'";
  }

  return errors;
};

/* ────────────────────────────── shared UI ────────────────────────────── */
const ErrorMessage = memo(function ErrorMessage({ message }: { message: string }) {
  return (
    <div className="mt-1 text-xs text-red-600 font-medium">
      {message}
    </div>
  );
});

const Label = memo<{ children: React.ReactNode; htmlFor?: string }>(function Label({ children, htmlFor }) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-2 block text-[12.3px] leading-[17.5px] font-normal text-[#364153] [font-family:'Segoe_UI_Symbol'] cursor-pointer"
    >
      {children}
    </label>
  );
});

/* ────────────────────────────── main ────────────────────────────── */
const PolicyDetails: React.FC<Props> = ({ onBack, onNext }) => {
  const [state, dispatch] = useReducer(reducer, initial);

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

  const ALL_STEPS = useMemo(
    () => [
      "Business Info",
      "Insurance History",
      "Select Coverages",
      "Umbrella Insurance",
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
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 pb-16 pt-10">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
            <div className="lg:sticky lg:top-10 lg:h-fit">
              <StepBar
                steps={ALL_STEPS}
                active={3}
                progressLabel="Application 40% completed"
              />
            </div>

            <div className="w-full">
              <h1 className="mb-6 text-center text-2xl sm:text-3xl text-[#101828]">
                Policy Details
              </h1>

              <form
                onSubmit={submit}
                className="mx-auto w-full max-w-[588px] border border-[#E6EAF2] bg-white p-6 flex flex-col gap-2 rounded-[12.75px] shadow-[0_8px_10px_-6px_rgba(0,0,0,0.1)]"
              >
                {/* Start Date + Broker Name */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="startDate">Desired Policy Start Date</Label>
                    <input
                      id="startDate"
                      name="startDate"
                      value={state.form.startDate}
                      onChange={(e) =>
                        dispatch({
                          type: "SET",
                          name: "startDate",
                          value: e.target.value,
                        })
                      }
                      placeholder="DD/MM/YYYY"
                      maxLength={10}
                      className={cx(
                        "h-[33px] w-full rounded-[6.75px] border bg-white px-3 text-[12.3px] leading-[17.5px] text-[#101828] placeholder:text-[#99A1AF] outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20",
                        state.errors.startDate ? "border-red-500" : "border-[#E5E7EB]"
                      )}
                    />
                    {state.errors.startDate && <ErrorMessage message={state.errors.startDate} />}
                  </div>

                  <div>
                    <Label htmlFor="brokerName">
                      Broker/Agent Name{" "}
                      <span className="text-[#99A1AF] text-[11px]">(Optional)</span>
                    </Label>
                    <input
                      id="brokerName"
                      name="brokerName"
                      value={state.form.brokerName}
                      onChange={(e) =>
                        dispatch({
                          type: "SET",
                          name: "brokerName",
                          value: e.target.value,
                        })
                      }
                      placeholder="Enter broker/agent name"
                      className="h-[33px] w-full rounded-[6.75px] border border-[#E5E7EB] bg-white px-3 text-[12.3px] leading-[17.5px] text-[#101828] placeholder:text-[#99A1AF] outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20"
                    />
                  </div>
                </div>

                {/* Additional Insured Parties */}
                <div>
                  <Label htmlFor="additionalInsured">
                    Additional Insured Parties{" "}
                    <span title="List any additional insured parties (landlords, clients, etc.)">
                      <Info className="inline h-[14px] w-[14px] text-[#94A3B8] ml-1" />
                    </span>
                  </Label>
                  <textarea
                    id="additionalInsured"
                    name="additionalInsured"
                    value={state.form.additionalInsured}
                    onChange={(e) =>
                      dispatch({
                        type: "SET",
                        name: "additionalInsured",
                        value: e.target.value,
                      })
                    }
                    placeholder="List any additional insured parties or enter 'None'"
                    className={cx(
                      "min-h-[90px] w-full rounded-[6.75px] border bg-white p-[11.5px] text-[#101828] placeholder:text-[#99A1AF] text-[12.3px] leading-[18px] outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20",
                      state.errors.additionalInsured ? "border-red-500" : "border-[#E5E7EB]"
                    )}
                  />
                  {state.errors.additionalInsured && <ErrorMessage message={state.errors.additionalInsured} />}
                </div>

                {/* Special Notes */}
                <div>
                  <Label htmlFor="specialNotes">
                    Special Coverage Needs or Notes{" "}
                    <span title="Any special coverage needs, requirements, or additional notes">
                      <Info className="inline h-[14px] w-[14px] text-[#94A3B8] ml-1" />
                    </span>
                  </Label>
                  <textarea
                    id="specialNotes"
                    name="specialNotes"
                    value={state.form.specialNotes}
                    onChange={(e) =>
                      dispatch({
                        type: "SET",
                        name: "specialNotes",
                        value: e.target.value,
                      })
                    }
                    placeholder="Any special coverage needs, requirements, or additional notes or enter 'None'"
                    className={cx(
                      "min-h-[90px] w-full rounded-[6.75px] border bg-white p-[11.5px] text-[#101828] placeholder:text-[#99A1AF] text-[12.3px] leading-[18px] outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20",
                      state.errors.specialNotes ? "border-red-500" : "border-[#E5E7EB]"
                    )}
                  />
                  {state.errors.specialNotes && <ErrorMessage message={state.errors.specialNotes} />}
                </div>

                {/* Buttons */}
                <button
                  type="submit"
                  className="w-full mt-4 h-[41px] bg-[#3D5FD1] text-white rounded-[6.75px] hover:bg-[#3453bf] active:bg-[#2d49ab]"
                >
                  Save & Continue <ArrowRight className="inline h-4 w-4 ml-1" />
                </button>

                <button
                  type="button"
                  onClick={() => onBack?.()}
                  className="mt-2 mx-auto inline-flex w-full items-center justify-center text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#3D5FD1] underline-offset-2 hover:underline focus:outline-none"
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
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default memo(PolicyDetails);
