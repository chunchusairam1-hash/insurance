import React, { memo, useCallback, useMemo, useReducer, useState } from "react";
import { ArrowRight, Plus, Trash2 } from "lucide-react";

/* ───────────────────────────── helpers / tokens ───────────────────────────── */
const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

const pagePad = "px-3 sm:px-4 md:px-6";
const titleCls =
  "text-center font-['Segoe_UI_Symbol'] text-[24px] sm:text-[28px] md:text-[31.5px] leading-[28px] sm:leading-[32px] md:leading-[35px] font-[400] text-[#101828] px-2 sm:px-0";
const cardCls =
  "mx-auto w-full max-w-[588px] rounded-[12px] sm:rounded-[18px] bg-white shadow-[0_28px_50px_-12px_rgba(16,24,40,0.18)] border border-[#EEF1F6] p-4 sm:p-5 md:p-6 lg:p-7";
const sectionTitleCls =
  "text-[#364153] font-['Segoe_UI_Symbol'] text-[12px] sm:text-[14px] leading-[16px] sm:leading-[17.5px]";
const labelCls =
  "mb-[4px] sm:mb-[6px] block self-stretch font-['Segoe_UI_Symbol'] text-[12px] sm:text-[14px] leading-[16px] sm:leading-[17.5px] font-normal text-[#364153]";
const inputBase =
  "h-[30px] sm:h-[33px] w-full rounded-[6px] sm:rounded-[6.75px] border border-[#E5E7EB] bg-white px-2 sm:px-3 " +
  "font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[16px] sm:leading-[17.5px] text-[#717182] " +
  "placeholder:text-[#B4BDCA] outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";
const selectBase =
  "h-[30px] sm:h-[33px] w-full appearance-none [-moz-appearance:none] rounded-[6px] sm:rounded-[6.75px] border border-[#E6E8F0] bg-white " +
  "px-2 sm:px-3 pr-8 sm:pr-9 font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.8px] leading-[16px] sm:leading-[18px] text-[#101828] " +
  "placeholder:text-[#B4BDCA] outline-none focus:border-[#3D5FD1] focus:ring-2 focus:ring-blue-100";
const errorTextCls = "mt-1 text-[10px] sm:text-[12px] leading-[14px] sm:leading-[16px] text-[#D92D20] px-1";
const errorBorderCls = "border-[#D92D20] focus:border-[#D92D20] focus:ring-red-100";

/* ───────────────────────────── Types / state ───────────────────────────── */
type Beneficiary = {
  id: string;
  name: string;
  percentage: string;
  dob: string;
  relationship: string;
};
type RowErrors = Partial<Record<keyof Beneficiary, string>>;
type Errors = Record<string, RowErrors>;

type State = { list: Beneficiary[] };
type Action =
  | { type: "ADD" }
  | { type: "REMOVE"; id: string }
  | { type: "SET"; id: string; key: keyof Beneficiary; value: string };

const mkBeneficiary = (n: number): Beneficiary => ({
  id: crypto.randomUUID?.() ?? `${Date.now()}-${n}`,
  name: "",
  percentage: "",
  dob: "",
  relationship: "",
});
const initial: State = { list: [mkBeneficiary(1), mkBeneficiary(2)] };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "ADD":
      return { list: [...state.list, mkBeneficiary(state.list.length + 1)] };
    case "REMOVE":
      return { list: state.list.filter((b) => b.id !== action.id) };
    case "SET":
      return {
        list: state.list.map((b) =>
          b.id === action.id ? { ...b, [action.key]: action.value } : b
        ),
      };
    default:
      return state;
  }
}

/* ────────────────────── formatting helpers ───────────────────── */
const formatName = (value: string) => {
  return value.replace(/[^A-Za-z\s'-]/g, '').slice(0, 50);
};

const formatPercentage = (value: string) => {
  const digits = value.replace(/[^\d.]/g, '');
  const parts = digits.split('.');
  if (parts.length > 2) return parts[0] + '.' + parts[1];
  if (parseFloat(digits) > 100) return '100';
  return digits;
};

const formatDate = (value: string) => {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  if (digits.length >= 5) return `${digits.slice(0,2)}/${digits.slice(2,4)}/${digits.slice(4)}`;
  if (digits.length >= 3) return `${digits.slice(0,2)}/${digits.slice(2)}`;
  return digits;
};

/* ────────────────────── validation helpers ───────────────────── */
const validate = (list: Beneficiary[]): Errors => {
  const errors: Errors = { /* Empty block */ };
  const nameRegex = /^[A-Za-z\s'-]+$/;
  const dateRegex = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/;
  
  // Calculate total percentage
  const totalPercentage = list.reduce((sum, b) => {
    const pct = parseFloat(b.percentage) || 0;
    return sum + pct;
  }, 0);
  
  list.forEach((b) => {
    const e: RowErrors = { /* Empty block */ };
    
    // Name validation
    if (!b.name.trim()) {
      e.name = "Name is required";
    } else if (b.name.trim().length < 2) {
      e.name = "Name must be at least 2 characters";
    } else if (!nameRegex.test(b.name.trim())) {
      e.name = "Name can only contain letters, spaces, hyphens, and apostrophes";
    }
    
    // Percentage validation
    if (!b.percentage.trim()) {
      e.percentage = "Percentage is required";
    } else {
      const pct = parseFloat(b.percentage);
      if (isNaN(pct)) {
        e.percentage = "Enter a valid percentage";
      } else if (pct <= 0) {
        e.percentage = "Percentage must be greater than 0";
      } else if (pct > 100) {
        e.percentage = "Percentage cannot exceed 100";
      }
    }
    
    // Date of birth validation
    if (!b.dob.trim()) {
      e.dob = "Date of birth is required";
    } else if (!dateRegex.test(b.dob)) {
      e.dob = "Invalid date format (DD/MM/YYYY)";
    } else {
      const [day, month, year] = b.dob.split('/').map(Number);
      const birthDate = new Date(year, month - 1, day);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      const actualAge = monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate()) ? age - 1 : age;
      
      if (birthDate > today) {
        e.dob = "Birth date cannot be in the future";
      } else if (actualAge > 120) {
        e.dob = "Please enter a valid birth date";
      }
    }
    
    // Relationship validation
    if (!b.relationship) {
      e.relationship = "Please select a relationship";
    }
    
    if (Object.keys(e).length) errors[b.id] = e;
  });
  
  // Check total percentage
  if (totalPercentage !== 100 && list.every(b => b.percentage.trim())) {
    list.forEach(b => {
      if (!errors[b.id]) errors[b.id] = { /* Empty block */ };
      errors[b.id].percentage = `Total percentage must equal 100% (currently ${totalPercentage}%)`;
    });
  }
  
  return errors;
};
const hasErrors = (e: Errors) => Object.keys(e).length > 0;

/* ────────────────────── memoized primitives ───────────────────── */
const TextField = memo(function TextField({
  label,
  placeholder,
  value,
  onChange,
  type = "text",
  error,
  id,
}: {
  label: React.ReactNode;
  placeholder?: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  error?: string;
  id?: string;
}) {
  const change = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value),
    [onChange]
  );
  return (
    <div>
      <label className={labelCls} htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        className={cx(inputBase, error && errorBorderCls)}
        placeholder={placeholder}
        value={value}
        onChange={change}
        type={type}
        aria-invalid={!!error}
      />
      {error && <p className={errorTextCls}>{error}</p>}
    </div>
  );
});

const SelectField = memo(function SelectField({
  label,
  value,
  onChange,
  placeholder = "Select Relationship",
  options,
  error,
  id,
}: {
  label: React.ReactNode;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  options: string[];
  error?: string;
  id?: string;
}) {
  const change = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => onChange(e.target.value),
    [onChange]
  );
  const empty = value.length === 0;
  return (
    <div className="relative">
      <label className={labelCls} htmlFor={id}>
        {label}
      </label>
      <select
        id={id}
        className={cx(selectBase, empty && "text-[#B4BDCA]", error && errorBorderCls)}
        value={value}
        onChange={change}
        aria-invalid={!!error}
      >
        <option value="" disabled hidden>
          {placeholder}
        </option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      <svg
        className="pointer-events-none absolute right-2 sm:right-3 top-[30px] sm:top-[34px] h-[14px] w-[14px] sm:h-[16px] sm:w-[16px] text-[#99A1AF]"
        viewBox="0 0 15 15"
        fill="none"
        aria-hidden
      >
        <path
          d="M4 5.75L7.5 9.25L11 5.75"
          stroke="currentColor"
          strokeWidth="1.16667"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {error && <p className={cx(errorTextCls, "mt-1")}>{error}</p>}
    </div>
  );
});

/* ───────────────────────────── Row with fieldset ───────────────────────────── */
const BeneficiaryCard = memo(function BeneficiaryCard({
  index,
  data,
  onChange,
  onDelete,
  allowDelete,
  relationships,
  errors,
}: {
  index: number;
  data: Beneficiary;
  onChange: (key: keyof Beneficiary, value: string) => void;
  onDelete: () => void;
  allowDelete: boolean;
  relationships: string[];
  errors?: RowErrors;
}) {
  const idBase = `beneficiary-${data.id}`;
  return (
    <fieldset className="relative rounded-[8px] sm:rounded-[12px] border border-[#E6E8F0] bg-white pt-3 sm:pt-[14px] pb-3 sm:pb-4 px-3 sm:px-4 md:px-5">
      <legend
        className="absolute -top-[8px] sm:-top-[10px] left-3 sm:left-[14px] px-1 sm:px-2 bg-white
             font-['Segoe_UI_Symbol'] text-[#101828]
             text-[12px] sm:text-[14px] leading-[18px] sm:leading-[21px] font-[400]"
      >
        Beneficiary {index + 1}
      </legend>

      <div className="grid grid-cols-1 gap-2 sm:gap-3 md:grid-cols-2 md:gap-4">
        <TextField
          id={`${idBase}-name`}
          label="Name"
          value={data.name}
          onChange={(v) => onChange("name", v)}
          error={errors?.name}
        />
        <TextField
          id={`${idBase}-pct`}
          label="Percentage (%)"
          placeholder="e.g., 50"
          value={data.percentage}
          onChange={(v) => onChange("percentage", v)}
          error={errors?.percentage}
        />
        <TextField
          id={`${idBase}-dob`}
          label="Date of Birth"
          value={data.dob}
          onChange={(v) => onChange("dob", v)}
          placeholder="DD/MM/YYYY"
          error={errors?.dob}
        />
        <SelectField
          id={`${idBase}-rel`}
          label="Relationship"
          value={data.relationship}
          onChange={(v) => onChange("relationship", v)}
          options={relationships}
          error={errors?.relationship}
        />
      </div>

      {allowDelete && (
        <button
          type="button"
          onClick={onDelete}
          className="mt-2 sm:mt-3 inline-flex items-center gap-1 sm:gap-2 text-[#6C778B] hover:text-[#3D5FD1] font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[16px] sm:leading-[17.5px]"
        >
          <Trash2 className="h-[16px] w-[16px]" />
          Delete Beneficiary
        </button>
      )}
    </fieldset>
  );
});

/* ───────────────────────────── Main Component ───────────────────────────── */
type Props = {
  onBack?: () => void;
  onContinue?: (data: Beneficiary[]) => void;
  relationships?: string[];
  maxBeneficiaries?: number;
};

const BeneficiaryInformation = memo(function BeneficiaryInformation({
  onBack,
  onContinue,
  relationships,
  maxBeneficiaries = 6,
}: Props) {
  const [state, dispatch] = useReducer(reducer, initial);
  const [errors, setErrors] = useState<Errors>({ /* Empty block */ });

  const relOptions = useMemo(
    () =>
      relationships ?? [
        "Spouse / Partner",
        "Child",
        "Parent",
        "Sibling",
        "Relative",
        "Friend",
        "Estate / Trust",
        "Other",
      ],
    [relationships]
  );

  const add = useCallback(() => dispatch({ type: "ADD" }), []);
  const remove = useCallback((id: string) => {
    dispatch({ type: "REMOVE", id });
    setErrors((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);
  const set = useCallback(
    (id: string, key: keyof Beneficiary, value: string) => {
      let formattedValue = value;
      
      // Apply formatting based on field type
      if (key === 'name') {
        formattedValue = formatName(value);
      } else if (key === 'percentage') {
        formattedValue = formatPercentage(value);
      } else if (key === 'dob') {
        formattedValue = formatDate(value);
      }
      
      dispatch({ type: "SET", id, key, value: formattedValue });
      
      // Clear error when user starts typing
      setErrors((prev) => {
        if (!prev[id]?.[key]) return prev;
        const updated = { ...(prev[id] || { /* Empty block */ }) };
        delete updated[key];
        const next = { ...prev, [id]: updated };
        if (Object.keys(updated).length === 0) delete next[id];
        return next;
      });
    },
    []
  );

  const canAdd = state.list.length < maxBeneficiaries;
  const go = useCallback(() => {
    const errs = validate(state.list);
    if (hasErrors(errs)) {
      setErrors(errs);
      return;
    }
    onContinue?.(state.list);
  }, [state.list, onContinue]);

  return (
    <section className={pagePad}>
      <h1 className={cx(titleCls, "mb-3 sm:mb-4")}>Beneficiary Information</h1>

      <div className={cardCls}>
        <div className="mb-2 sm:mb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0">
          <div className={sectionTitleCls}>Beneficiary Details</div>
          <button
            type="button"
            onClick={add}
            disabled={!canAdd}
            className={cx(
              "inline-flex items-center gap-1 rounded-[6px] sm:rounded-[8px] border px-2 sm:px-2.5 py-1 sm:py-1.5",
              "text-[#3D5FD1] border-[#E6E8F0] bg-white hover:bg-[#EEF3FF]",
              "font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[16px] sm:leading-[17.5px] disabled:opacity-50 self-start sm:self-auto"
            )}
          >
            <Plus className="h-3 w-3 sm:h-[14px] sm:w-[14px]" />
            Add Beneficiary
          </button>
        </div>

        <div className="space-y-3 sm:space-y-4">
          {state.list.map((b, idx) => (
            <BeneficiaryCard
              key={b.id}
              index={idx}
              data={b}
              onChange={(k, v) => set(b.id, k, v)}
              onDelete={() => remove(b.id)}
              allowDelete={state.list.length > 1}
              relationships={relOptions}
              errors={errors[b.id]}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={go}
          className={cx(
            "mt-4 sm:mt-5 inline-flex h-[42px] sm:h-[46px] w-full items-center justify-center gap-2",
            "rounded-[8px] sm:rounded-[10px] bg-[#3D5FD1] text-white",
            "font-['Segoe_UI_Symbol'] text-[14px] sm:text-[15px] leading-[18px] sm:leading-[20px]",
            "transition-colors hover:bg-[#2D4CD0] disabled:opacity-50"
          )}
        >
          Continue <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        </button>

        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="
    mx-auto w-full mt-2 sm:mt-3 inline-flex items-center justify-center 
    text-center underline decoration-solid
    font-['Segoe_UI_Symbol'] text-[11px] sm:text-[12.3px] leading-[16px] sm:leading-[17.5px] font-[400]
    text-[#717182] hover:text-[#3D5FD1]
  "
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 18"
              className="w-[16px] h-[15px] sm:w-[19px] sm:h-[18px] fill-current"
              aria-hidden="true"
            >
              <path d="M8.97747 8.99955L12.6191 5.54955L12.0586 5.01855L7.85647 8.99955L12.0586 12.9806L12.6191 12.4496L8.97747 8.99955Z" />
            </svg>
            Back
          </button>
        )}
      </div>
    </section>
  );
});

export default BeneficiaryInformation;
