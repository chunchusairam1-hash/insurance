import React, { useState } from "react";
import { Check, ChevronDown, FileText } from "lucide-react";

type SquareCheckboxProps = {
  checked: boolean;
  onChange: (v: boolean) => void;
  children: React.ReactNode;
  textClassName?: string;
};

const SquareCheckbox: React.FC<SquareCheckboxProps> = ({ checked, onChange, children, textClassName }) => (
  <label className="flex w-full cursor-pointer select-none items-start sm:items-center gap-2 sm:gap-3">
    <span
      className={[
        "grid h-4 w-4 place-items-center rounded-[3px] border",
        checked ? "border-[#3D5FD1] bg-[#3D5FD1]" : "border-[#C7CFDA] bg-white",
      ].join(" ")}
    >
      {checked ? <Check className="h-3 w-3 text-white" strokeWidth={3} /> : null}
    </span>
    <span
      className={[
        "font-[Segoe_UI_Symbol] text-[11px] sm:text-[11.723px] leading-[16px] sm:leading-[17.5px] font-normal not-italic",
        "text-black text-left sm:text-center ",
        textClassName || "",
      ].join(" ")}
    >
      {children}
    </span>
    <input
      type="checkbox"
      className="sr-only"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
    />
  </label>
);

export type FinalStepConsentProps = {
  className?: string;
  defaultOpen?: boolean;
  agreeConsent?: boolean;
  agreeHipaa?: boolean;
  onChangeConsent?: (v: boolean) => void;
  onChangeHipaa?: (v: boolean) => void;
  title?: string;
};

const FinalStepConsent: React.FC<FinalStepConsentProps> = ({
  className = "",
  defaultOpen = false,
  agreeConsent,
  agreeHipaa,
  onChangeConsent,
  onChangeHipaa,
  title = "Final Step - Consent & Submit",
}) => {
  const [consentOpen, setConsentOpen] = useState(defaultOpen);
  const [localConsent, setLocalConsent] = useState(false);
  const [localHipaa, setLocalHipaa] = useState(false);

  const consentChecked = agreeConsent ?? localConsent;
  const hipaaChecked = agreeHipaa ?? localHipaa;

  const setConsent = (v: boolean) => {
    onChangeConsent?.(v);
    if (agreeConsent === undefined) setLocalConsent(v);
  };
  const setHipaa = (v: boolean) => {
    onChangeHipaa?.(v);
    if (agreeHipaa === undefined) setLocalHipaa(v);
  };

  const toggleOpen = () => setConsentOpen((p) => !p);

  return (
    <div
      className={[
        "mx-auto w-full px-[16px] sm:px-[28px] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),_0_8px_10px_-6px_rgba(0,0,0,0.10)] flex flex-col items-start gap-[10px] self-stretch rounded-[12.75px] border border-[#E5E7EB] bg-white pt-[15px] pr-[16px] sm:pr-[28px] pb-[17px] pl-[16px] sm:pl-[28px]",
        className,
      ].join(" ")}
    >
      <div className="mb-2 flex items-center justify-between w-full">
        <div className="flex items-center gap-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-4 h-4 sm:w-5 sm:h-5"
            viewBox="0 0 20 21"
            fill="none"
          >
            <mask id="path-1-inside-1_557_7839" fill="white">
              <path d="M9.85449 5.87961L9.84699 5.87461L9.18616 5.43044C8.73255 5.12535 8.19144 4.97735 7.64569 5.00911C7.09995 5.04086 6.57966 5.25063 6.16449 5.60627L4.54199 6.99711C4.42867 7.09402 4.28443 7.14722 4.13533 7.14711H2.29199C2.12623 7.14711 1.96726 7.21296 1.85005 7.33017C1.73284 7.44738 1.66699 7.60635 1.66699 7.77211V12.7971C1.66699 13.1421 1.94699 13.4221 2.29199 13.4221H4.03199C4.12074 13.4221 4.20848 13.4409 4.28938 13.4774C4.37027 13.5139 4.44247 13.5672 4.50116 13.6338L6.45033 15.8504C6.75376 16.1953 7.17323 16.4168 7.62915 16.4729C8.08507 16.5289 8.54571 16.4157 8.92366 16.1546L9.49366 15.7604L10.1053 15.9688C10.4833 16.097 10.8923 16.1012 11.2729 15.9808C11.6534 15.8605 11.9856 15.6218 12.2212 15.2996L12.6128 14.7646L12.8845 14.8013C13.2607 14.852 13.6435 14.7872 13.9822 14.6157C14.3209 14.4441 14.5995 14.1738 14.7812 13.8404L14.822 13.7654H17.7087C17.8744 13.7654 18.0334 13.6996 18.1506 13.5824C18.2678 13.4652 18.3337 13.3062 18.3337 13.1404V7.77294C18.3337 7.60718 18.2678 7.44821 18.1506 7.331C18.0334 7.21379 17.8744 7.14794 17.7087 7.14794H15.8662C15.7163 7.14799 15.5713 7.09416 15.4578 6.99627L14.0503 5.78044C13.4632 5.27313 12.7084 5.00238 11.9327 5.02086C11.157 5.03935 10.4159 5.34575 9.85366 5.88044M8.48699 6.46794L8.95533 6.78294L7.32199 8.42544C7.14596 8.60247 7.00706 8.81287 6.91343 9.0443C6.8198 9.27573 6.77333 9.52352 6.77675 9.77315C6.78016 10.0228 6.83339 10.2692 6.93332 10.498C7.03325 10.7268 7.17785 10.9333 7.35866 11.1054L7.41533 11.1588C8.09033 11.8013 9.13366 11.8513 9.86616 11.2754L11.5987 9.91544L13.8128 12.0446C13.9117 12.1396 13.9767 12.2645 13.9976 12.4C14.0185 12.5355 13.9943 12.6742 13.9287 12.7946L13.9078 12.8313L13.8962 12.8529L13.6837 13.2421C13.6231 13.3531 13.5303 13.4431 13.4175 13.5002C13.3047 13.5573 13.1773 13.5789 13.052 13.5621L12.4112 13.4763C12.2998 13.4613 12.1865 13.4766 12.0831 13.5206C11.9797 13.5646 11.8901 13.6356 11.8237 13.7263L11.212 14.5613C11.1335 14.6687 11.0229 14.7482 10.8961 14.7884C10.7693 14.8286 10.633 14.8272 10.507 14.7846L9.59866 14.4763C9.50626 14.4448 9.40779 14.4355 9.31112 14.4489C9.21446 14.4624 9.12229 14.4983 9.04199 14.5538L8.21366 15.1263C8.0876 15.2134 7.93391 15.2512 7.78181 15.2325C7.62971 15.2137 7.48979 15.1398 7.38866 15.0246L5.43949 12.8079C5.2634 12.608 5.04671 12.4478 4.80387 12.3382C4.56103 12.2286 4.29761 12.1719 4.03116 12.1721H2.91699V8.39711H4.13449C4.58192 8.39721 5.01464 8.2373 5.35449 7.94627L6.97783 6.55544C7.18536 6.37755 7.44548 6.2726 7.71835 6.25664C7.99123 6.24069 8.26181 6.31462 8.48866 6.46711M15.2553 12.5163C15.2583 12.2602 15.2089 12.0063 15.11 11.7701C15.0111 11.5339 14.8649 11.3205 14.6803 11.1429L12.5795 9.12294C12.6738 9.00273 12.7208 8.85215 12.7116 8.69965C12.7024 8.54715 12.6377 8.4033 12.5297 8.29527C12.4216 8.18724 12.2778 8.12252 12.1253 8.11334C11.9728 8.10416 11.8222 8.15115 11.702 8.24544L11.2803 8.57627L11.2303 8.61544L9.09533 10.2929C8.97713 10.3858 8.82942 10.433 8.67927 10.4258C8.52913 10.4186 8.3866 10.3575 8.27783 10.2538L8.22116 10.1996C8.16087 10.1422 8.11265 10.0734 8.07932 9.99717C8.04598 9.92092 8.02821 9.83878 8.02705 9.75557C8.02588 9.67236 8.04135 9.58976 8.07254 9.5126C8.10372 9.43545 8.15 9.3653 8.20866 9.30627L10.6795 6.82294C11.0141 6.48654 11.4638 6.2895 11.938 6.27157C12.4121 6.25363 12.8754 6.41612 13.2345 6.72627L14.6403 7.94127C14.9812 8.23561 15.4166 8.39741 15.867 8.39711H17.0837V12.5163H15.2553Z" />
            </mask>
            <path d="M9.85449 5.87961L9.84699 5.87461L9.18616 5.43044C8.73255 5.12535 8.19144 4.97735 7.64569 5.00911C7.09995 5.04086 6.57966 5.25063 6.16449 5.60627L4.54199 6.99711C4.42867 7.09402 4.28443 7.14722 4.13533 7.14711H2.29199C2.12623 7.14711 1.96726 7.21296 1.85005 7.33017C1.73284 7.44738 1.66699 7.60635 1.66699 7.77211V12.7971C1.66699 13.1421 1.94699 13.4221 2.29199 13.4221H4.03199C4.12074 13.4221 4.20848 13.4409 4.28938 13.4774C4.37027 13.5139 4.44247 13.5672 4.50116 13.6338L6.45033 15.8504C6.75376 16.1953 7.17323 16.4168 7.62915 16.4729C8.08507 16.5289 8.54571 16.4157 8.92366 16.1546L9.49366 15.7604L10.1053 15.9688C10.4833 16.097 10.8923 16.1012 11.2729 15.9808C11.6534 15.8605 11.9856 15.6218 12.2212 15.2996L12.6128 14.7646L12.8845 14.8013C13.2607 14.852 13.6435 14.7872 13.9822 14.6157C14.3209 14.4441 14.5995 14.1738 14.7812 13.8404L14.822 13.7654H17.7087C17.8744 13.7654 18.0334 13.6996 18.1506 13.5824C18.2678 13.4652 18.3337 13.3062 18.3337 13.1404V7.77294C18.3337 7.60718 18.2678 7.44821 18.1506 7.331C18.0334 7.21379 17.8744 7.14794 17.7087 7.14794H15.8662C15.7163 7.14799 15.5713 7.09416 15.4578 6.99627L14.0503 5.78044C13.4632 5.27313 12.7084 5.00238 11.9327 5.02086C11.157 5.03935 10.4159 5.34575 9.85366 5.88044M8.48699 6.46794L8.95533 6.78294L7.32199 8.42544C7.14596 8.60247 7.00706 8.81287 6.91343 9.0443C6.8198 9.27573 6.77333 9.52352 6.77675 9.77315C6.78016 10.0228 6.83339 10.2692 6.93332 10.498C7.03325 10.7268 7.17785 10.9333 7.35866 11.1054L7.41533 11.1588C8.09033 11.8013 9.13366 11.8513 9.86616 11.2754L11.5987 9.91544L13.8128 12.0446C13.9117 12.1396 13.9767 12.2645 13.9976 12.4C14.0185 12.5355 13.9943 12.6742 13.9287 12.7946L13.9078 12.8313L13.8962 12.8529L13.6837 13.2421C13.6231 13.3531 13.5303 13.4431 13.4175 13.5002C13.3047 13.5573 13.1773 13.5789 13.052 13.5621L12.4112 13.4763C12.2998 13.4613 12.1865 13.4766 12.0831 13.5206C11.9797 13.5646 11.8901 13.6356 11.8237 13.7263L11.212 14.5613C11.1335 14.6687 11.0229 14.7482 10.8961 14.7884C10.7693 14.8286 10.633 14.8272 10.507 14.7846L9.59866 14.4763C9.50626 14.4448 9.40779 14.4355 9.31112 14.4489C9.21446 14.4624 9.12229 14.4983 9.04199 14.5538L8.21366 15.1263C8.0876 15.2134 7.93391 15.2512 7.78181 15.2325C7.62971 15.2137 7.48979 15.1398 7.38866 15.0246L5.43949 12.8079C5.2634 12.608 5.04671 12.4478 4.80387 12.3382C4.56103 12.2286 4.29761 12.1719 4.03116 12.1721H2.91699V8.39711H4.13449C4.58192 8.39721 5.01464 8.2373 5.35449 7.94627L6.97783 6.55544C7.18536 6.37755 7.44548 6.2726 7.71835 6.25664C7.99123 6.24069 8.26181 6.31462 8.48866 6.46711M15.2553 12.5163C15.2583 12.2602 15.2089 12.0063 15.11 11.7701C15.0111 11.5339 14.8649 11.3205 14.6803 11.1429L12.5795 9.12294C12.6738 9.00273 12.7208 8.85215 12.7116 8.69965C12.7024 8.54715 12.6377 8.4033 12.5297 8.29527C12.4216 8.18724 12.2778 8.12252 12.1253 8.11334C11.9728 8.10416 11.8222 8.15115 11.702 8.24544L11.2803 8.57627L11.2303 8.61544L9.09533 10.2929C8.97713 10.3858 8.82942 10.433 8.67927 10.4258C8.52913 10.4186 8.3866 10.3575 8.27783 10.2538L8.22116 10.1996C8.16087 10.1422 8.11265 10.0734 8.07932 9.99717C8.04598 9.92092 8.02821 9.83878 8.02705 9.75557C8.02588 9.67236 8.04135 9.58976 8.07254 9.5126C8.10372 9.43545 8.15 9.3653 8.20866 9.30627L10.6795 6.82294C11.0141 6.48654 11.4638 6.2895 11.938 6.27157C12.4121 6.25363 12.8754 6.41612 13.2345 6.72627L14.6403 7.94127C14.9812 8.23561 15.4166 8.39741 15.867 8.39711H17.0837V12.5163H15.2553Z" fill="#3D5FD1" />
          </svg>
          <h3 className="text-center text-[#4A5565] font-[Segoe_UI_Symbol] text-[14px] sm:text-[15.8px] leading-[20px] sm:leading-[24.5px] font-normal not-italic">
            {title}
          </h3>
        </div>
        <span />
      </div>

      {/* Accordion header */}
      <button
        type="button"
        onClick={toggleOpen}
        aria-expanded={consentOpen}
        className={[
          "mb-2 flex h-[38px] w-full self-stretch items-center justify-between rounded-[8px] border border-[#E7ECF3] bg-white px-3.5",
          "text-left font-[Segoe_UI_Symbol] text-[11.723px] leading-[17.5px] text-[#3D5FD1]",
          "hover:bg-[#F7F9FF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3D5FD1]/30",
        ].join(" ")}
      >
        <span className="flex h-full flex-col items-start justify-center gap-[1px]">
          <span className="flex items-center gap-2 whitespace-nowrap">
            <FileText className="h-4 w-4 text-[#3D5FD1]" />
            {consentOpen ? "Hide Electronic Consent Statement" : "View Electronic Consent Statement"}
          </span>
        </span>
        <ChevronDown
          className={[
            "h-4 w-4 text-[#6B6F80] transition-transform",
            consentOpen ? "rotate-180" : "",
          ].join(" ")}
        />
      </button>

      {/* Accordion body */}
      {consentOpen ? (
        <div className="mb-3 rounded-[8px] border border-[#E7ECF3] bg-white p-3 sm:p-4 mt-[-20px]">
          <p className="mb-3 font-[Segoe_UI_Symbol] text-[11px] sm:text-[12.3px] leading-[16px] sm:leading-[17.5px] text-[#101828]">
            <strong>
              By submitting this request for a health insurance quote, you acknowledge and agree to the following:
            </strong>
          </p>

          <ul className="mb-3 mt-[-3px] list-disc space-y-[6px] pl-4 sm:pl-5 font-[Segoe_UI_Symbol] text-[11px] sm:text-[12.3px] leading-[16px] sm:leading-[17.5px] text-[#101828]">
            <li>
              You consent to receive communications, disclosures, notices, and documents related to this quote request and future
              insurance transactions electronically, including via email, SMS, or online portals.
            </li>
            <li>You affirm that the information provided is accurate and complete to the best of your knowledge.</li>
            <li>
              You authorize the insurance border agency inc platform and its affiliated insurance partners to use your submitted
              information to generate insurance quotes and contact you with quote options or requests for additional information.
            </li>
            <li>
              You understand that your consent to electronic communications applies only to this transaction and any directly
              related insurance activities.
            </li>
            <li>
              You acknowledge that you have the ability to receive and retain electronic documents and agree that you may withdraw
              your consent at any time by contacting us in writing.
            </li>
          </ul>

          <p className="font-[Segoe_UI_Symbol] text-[11px] sm:text-[12.3px] leading-[16px] sm:leading-[17.5px] text-[#101828]">
            <strong>
              By clicking "Submit," you confirm your agreement to this Electronic Consent Statement and the processing of
              your information for the purpose of obtaining a health insurance quote.
            </strong>
          </p>
        </div>
      ) : null}

      {/* Checkboxes */}
      <div className="flex flex-col gap-2 sm:gap-3">
        <SquareCheckbox checked={consentChecked} onChange={setConsent}>
          I agree to the Electronic Consent Statement
        </SquareCheckbox>

        <SquareCheckbox checked={hipaaChecked} onChange={setHipaa}>
          HIPAA Authorization: I allow insurers to access my health info.
        </SquareCheckbox>
      </div>
    </div>
  );
};

export default FinalStepConsent;