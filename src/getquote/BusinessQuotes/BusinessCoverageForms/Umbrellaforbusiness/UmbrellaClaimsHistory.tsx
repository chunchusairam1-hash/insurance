import React, { memo, useCallback, useMemo, useReducer } from "react";
import { ArrowRight, Info } from "lucide-react";
import HeaderBar from "../../../../components/HeadersBar";
import StepBar from "../../../../components/StepBar";

/* ────────────────────────────── util ────────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/* ────────────────────────────── types ────────────────────────────── */
type State = {
  priorUmbrella: "Yes" | "No";
  hadClaims5y: "Yes" | "No";
  pastClaimsDesc: string;
  lawsuitsPending: "Yes" | "No";
};

export type ClaimsHistoryForm = State;

type ValidationErrors = {
  pastClaimsDesc?: string;
};

type Action =
  | { type: "SET"; name: keyof State; value: string }
  | { type: "TOGGLE"; name: keyof State; value: "Yes" | "No" }
  | { type: "SET_ERRORS"; errors: ValidationErrors };

type Props = {
  onBack?: () => void;
  onNext?: (data: State) => void;
};

/* ────────────────────────────── reducer ────────────────────────────── */
const initial = {
  form: {
    priorUmbrella: "Yes" as const,
    hadClaims5y: "Yes" as const,
    pastClaimsDesc: "",
    lawsuitsPending: "Yes" as const,
  } as State,
  errors: { /* Empty block */ } as ValidationErrors
};

function reducer(state: { form: State; errors: ValidationErrors }, action: Action): { form: State; errors: ValidationErrors } {
  switch (action.type) {
    case "SET": {
      const newErrors = { ...state.errors };
      if (action.name === "pastClaimsDesc") delete newErrors.pastClaimsDesc;
      return { form: { ...state.form, [action.name]: action.value }, errors: newErrors };
    }
    case "TOGGLE":
      return { form: { ...state.form, [action.name]: action.value }, errors: state.errors };
    case "SET_ERRORS":
      return { ...state, errors: action.errors };
    default:
      return state;
  }
}

/* ────────────────────────────── shared UI ────────────────────────────── */
const ErrorMessage = memo(function ErrorMessage({ message }: { message: string }) {
  return (
    <div className="mt-1 text-xs text-red-600 font-medium">
      {message}
    </div>
  );
});

const Label = memo<{ children: React.ReactNode; htmlFor?: string; id?: string }>(function Label({ children, htmlFor, id }) {
  return (
    <label
      id={id}
      htmlFor={htmlFor}
      className="mb-2 block text-[12.3px] leading-[17.5px] font-normal text-[#364153] [font-family:'Segoe_UI_Symbol'] cursor-pointer"
    >
      {children}
    </label>
  );
});

const RadioPill = ({
  label,
  checked,
  onChange,
}: {
  label: "Yes" | "No";
  checked: boolean;
  onChange: () => void;
}) => {
  return (
    <button
      type="button"
      onClick={onChange}
      aria-pressed={checked}
      aria-label={label}
      className={cx(
        "flex h-[33px] w-full items-center justify-between rounded-[6.75px] border bg-[#F9FAFB] px-[11px] pt-[6px] pb-[8px] text-[12.3px] leading-[17.5px] transition",
        checked ? "border-[#8EC5FF] text-[#3D5FD1] bg-white" : "border-[#E5E7EB] text-[#717182]"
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

const validateForm = (form: State): ValidationErrors => {
  const errors: ValidationErrors = { /* Empty block */ };

  if (form.hadClaims5y === "Yes" && !form.pastClaimsDesc.trim()) {
    errors.pastClaimsDesc = "Description of past claims is required";
  }

  return errors;
};

/* ────────────────────────────── main ────────────────────────────── */
const UmbrellaClaimsHistory: React.FC<Props> = ({ onBack, onNext }) => {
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
                Claims & Legal History
              </h1>

              <form
                onSubmit={submit}
                className="mx-auto w-full max-w-[588px] border border-[#E6EAF2] bg-white p-6 flex flex-col gap-2 rounded-[12.75px] shadow-[0_8px_10px_-6px_rgba(0,0,0,0.1)]"
              >
                {/* Prior Umbrella */}
                <div>
                  <Label id="priorUmbrellaLabel">
                    Prior Umbrella Coverage?{" "}
                    <span className="text-[#99A1AF] text-[11px]">(Optional)</span>
                  </Label>
                  <div className="flex gap-3" role="group" aria-labelledby="priorUmbrellaLabel">
                    <RadioPill
                      label="Yes"
                      checked={state.form.priorUmbrella === "Yes"}
                      onChange={() =>
                        dispatch({ type: "TOGGLE", name: "priorUmbrella", value: "Yes" })
                      }
                    />
                    <RadioPill
                      label="No"
                      checked={state.form.priorUmbrella === "No"}
                      onChange={() =>
                        dispatch({ type: "TOGGLE", name: "priorUmbrella", value: "No" })
                      }
                    />
                  </div>
                </div>

                {/* Claims in last 5 years */}
                <div>
                  <Label id="claimsLabel">Any Liability Claims in Last 5 Years?</Label>
                  <div className="flex gap-3" role="group" aria-labelledby="claimsLabel">
                    <RadioPill
                      label="Yes"
                      checked={state.form.hadClaims5y === "Yes"}
                      onChange={() =>
                        dispatch({ type: "TOGGLE", name: "hadClaims5y", value: "Yes" })
                      }
                    />
                    <RadioPill
                      label="No"
                      checked={state.form.hadClaims5y === "No"}
                      onChange={() =>
                        dispatch({ type: "TOGGLE", name: "hadClaims5y", value: "No" })
                      }
                    />
                  </div>
                </div>

                {/* Description of past claims */}
                <div>
                  <Label htmlFor="pastClaimsDesc">
                    Description of Past Claims{" "}
                    <span title="Describe past liability claims (date, type, amount, resolution, etc.)">
                      <Info className="inline h-[14px] w-[14px] text-[#94A3B8] ml-1" />
                    </span>
                  </Label>
                  <textarea
                    id="pastClaimsDesc"
                    name="pastClaimsDesc"
                    value={state.form.pastClaimsDesc}
                    onChange={(e) =>
                      dispatch({ type: "SET", name: "pastClaimsDesc", value: e.target.value })
                    }
                    placeholder="Describe past liability claims (date, type, amount, resolution, etc.)"
                    className={cx(
                      "min-h-[90px] w-full rounded-[6.75px] border bg-white p-[11.5px] text-[#101828] placeholder:text-[#99A1AF] text-[12.3px] leading-[18px] outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-[#3D5FD1]/20",
                      state.errors.pastClaimsDesc ? "border-red-500" : "border-[#E5E7EB]"
                    )}
                  />
                  {state.errors.pastClaimsDesc && <ErrorMessage message={state.errors.pastClaimsDesc} />}
                </div>

                {/* Lawsuits or legal actions pending */}
                <div>
                  <Label id="lawsuitsLabel">Any Lawsuits or Legal Actions Pending?</Label>
                  <div className="flex gap-3" role="group" aria-labelledby="lawsuitsLabel">
                    <RadioPill
                      label="Yes"
                      checked={state.form.lawsuitsPending === "Yes"}
                      onChange={() =>
                        dispatch({ type: "TOGGLE", name: "lawsuitsPending", value: "Yes" })
                      }
                    />
                    <RadioPill
                      label="No"
                      checked={state.form.lawsuitsPending === "No"}
                      onChange={() =>
                        dispatch({ type: "TOGGLE", name: "lawsuitsPending", value: "No" })
                      }
                    />
                  </div>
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

export default memo(UmbrellaClaimsHistory);
