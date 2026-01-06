import React, { memo, useCallback, useMemo, useState } from "react";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import HeaderBar from "./HeadersBar";

export type LifeQuoteSubmittedProps = {
    /** e.g. "LIFE-20250714-1204" */
    referenceNumber: string;
    /** Called when user clicks Download Application */
    onDownload?: () => void;
    /** Called when user clicks Back to Home */
    onBack?: () => void;
    /** Minutes/Hours promise shown to user (defaults to 2) */
    contactWindowHours?: number;
    /** Quote type - e.g. "Life", "Home", "Business", etc. */
    quoteType?: string;
    className?: string;
};

interface LocationState {
    id?: string | number;
    quoteId?: string | number;
    quote_id?: string | number;
    recordId?: string | number;
    transactionNo?: string;
    transactionNumber?: string;
}

/**
 * Pixel-precise "Thank You" screen for Life Quotes.
 * Tailwind only; minimal rerenders.
 */
const LifeQuoteSubmitted: React.FC<LifeQuoteSubmittedProps> = ({
    referenceNumber,
    onDownload,
    onBack,
    contactWindowHours = 2,
    quoteType,
    className = "",
}) => {
    const [copied, setCopied] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();

    // Use reference number from URL params if available, otherwise use prop or default
    const displayRefNumber = useMemo(() =>
        searchParams.get("ref") || referenceNumber || "AUTO-20250115-1214",
        [searchParams, referenceNumber]
    );

    const getInsuranceType = useCallback(() => {
        if (quoteType) return quoteType;

        const typeParam = searchParams.get("type");
        if (typeParam) {
            const typeMap: Record<string, string> = {
                "commercial-auto": "Commercial Auto",
                "cyber": "Cyber Liability",
                "cyberliability": "Cyber Liability",
                "commercial-cyberliability": "Cyber Liability",
                "property": "Commercial Property",
                "commercial-property": "Commercial Property",
                "general": "General Liability",
                "commercial-gliability": "General Liability",
                "marine": "Ocean Marine",
                "oceanmarine": "Ocean Marine",
                "group-health": "Group Health",
                "grouphealth": "Group Health",
                "group-life": "Group Life",
                "grouplife": "Group Life",
                "professional-liability": "Professional Liability",
                "eo": "Professional Liability",
                "eando": "Professional Liability",
                "business-umbrella": "Business Umbrella",
                "umbrellaforbusiness": "Business Umbrella",
                "workers": "Workers Compensation",
                "workers-comp": "Workers Compensation",
                "business": "Business Insurance",
                "business-insurance": "Business Insurance",
                "business-insurance-main": "Business Insurance",
                "agriculture": "Agriculture",
                "agri": "Agriculture",
                "crop": "Agriculture",
                "annuity": "Annuity",
                "life": "Life",
                "home": "Home",
                "auto": "Auto",
                "renters": "Renters",
                "umbrella": "Umbrella",
                "health": "Health",
                "bop": "Business (BOP)",
            };

            return typeMap[typeParam] ||
                typeParam.charAt(0).toUpperCase() + typeParam.slice(1).toLowerCase();
        }

        const path = location.pathname.toLowerCase();
        const pathMap: Array<[string[], string]> = [
            [["homequote", "home-quote"], "Home"],
            [["autoquote", "auto-quote"], "Auto"],
            [["businessquote", "business-quote", "bop"], "Business"],
            [["rentersquote", "renters-quote"], "Renters"],
            [["umbrellaquote", "umbrella-quote"], "Umbrella"],
            [["lifequote", "life-quote"], "Life"],
            [["annuityquote", "annuity-quote"], "Annuity"],
            [["commercialpropertyinsurance", "commercial-property"], "Business"],
            [["commercialautoinsurance", "commercial-auto"], "Business"],
            [["cyberliabilityinsurance", "cyber-liability"], "Business"],
            [["workerscompensation", "workers-compensation"], "Business"],
            [["generalliability", "general-liability"], "Business"],
            [["professionalliability", "professional-liability"], "Business"],
            [["businessinsurance", "business-insurance-main", "business-insurance"], "Business Insurance Main"],
            [["marine-quote", "ocean-marine", "marine"], "Ocean Marine"],
            [["group-health-quote", "group-health"], "Group Health"],
            [["group-life-quote", "group-life"], "Group Life"],
            [["professional-liability-quote", "professional-liability"], "Professional Liability"],
            [["workers-comp-quote", "workers-comp"], "Workers Compensation"],
            [["commercial-property-quote", "property-quote", "commercial-property"], "Commercial Property"],
            [["cyber-quote", "cyber-liability"], "Cyber Liability"],
            [["general-liability-quote", "general-quote", "general-liability"], "General Liability"],
            [["business-umbrella-quote", "umbrella-for-business", "business-umbrella"], "Business Umbrella"],
            [["commercial-auto-quote", "commercial-auto"], "Commercial Auto"],
            [["agri-quote", "agriculture-quote", "agriquote", "agriculturequote", "agri"], "Agriculture"],
            [["bop-quote", "bop"], "Business (BOP)"],
            [["commercial-quote", "commercial"], "Business Insurance"],
        ];

        for (const [patterns, type] of pathMap) {
            if (patterns.some(pattern => path.includes(pattern))) {
                return type;
            }
        }

        return "Life"; // default
    }, [quoteType, searchParams, location.pathname]);

    const dynamicQuoteType = getInsuranceType();

    const nextSteps = useMemo(
        () =>
            `Our licensed agent will call you within ${contactWindowHours} hour${contactWindowHours === 1 ? "" : "s"
            } to finalize your plan and confirm your coverage details.`,
        [contactWindowHours]
    );

    const onCopyClick = useCallback(async () => {
        try {
            if (navigator?.clipboard?.writeText) {
                await navigator.clipboard.writeText(displayRefNumber);
            } else {
                // Fallback for older browsers
                const textArea = document.createElement("textarea");
                textArea.value = displayRefNumber;
                textArea.style.position = "fixed";
                textArea.style.left = "-999999px";
                textArea.style.top = "-999999px";
                document.body.appendChild(textArea);
                textArea.focus();
                textArea.select();
                textArea.setSelectionRange(0, 99999);
                try {
                    document.execCommand("copy");
                } catch {
                    // Fallback copy failed - handled silently
                }
                document.body.removeChild(textArea);
            }
            setCopied(true);
            setTimeout(() => setCopied(false), 1000);
        } catch {
            // Silent fail - just don't show copied state
        }
    }, [displayRefNumber]);

    // Helper functions to reduce cognitive complexity
    const extractIdFromQuery = useCallback(() => {
        return searchParams.get("id") ||
            searchParams.get("quoteId") ||
            searchParams.get("quote_id") ||
            searchParams.get("recordId");
    }, [searchParams]);

    const extractIdFromState = useCallback(() => {
        const locationState = location.state as LocationState | null;
        return (locationState?.id ??
            locationState?.quoteId ??
            locationState?.quote_id ??
            locationState?.recordId)?.toString();
    }, [location.state]);

    const extractIdFromTransaction = useCallback(() => {
        if (!displayRefNumber || displayRefNumber === 'AUTO-20250115-1214') return null;

        // For annuity references like ANU-20251230-153105-A01, use the full reference as ID
        if (displayRefNumber.startsWith('ANU-')) {
            return displayRefNumber;
        }

        // For other formats, extract numeric ID
        const numericMatches = displayRefNumber.match(/\d+/g);
        return numericMatches?.length ? numericMatches[numericMatches.length - 1] : null;
    }, [displayRefNumber]);

    const fetchIdFromBackend = useCallback(async (insuranceType: string) => {
        const endpoints = [
            `/api/v1/${insuranceType}-insurance/get-by-transaction/${displayRefNumber}`,
            `/api/v1/annuity-insurance/get-by-transaction/${displayRefNumber}`,
            `/api/v1/get-by-transaction/${displayRefNumber}`,
            `/api/v1/life-insurance/get-by-transaction/${displayRefNumber}`
        ];

        for (const endpoint of endpoints) {
            try {
                const response = await fetch(endpoint);
                if (response.ok) {
                    const data = await response.json();
                    if (data.id) return data.id.toString();
                    // For annuity, also check if the response contains the reference number itself
                    if (data.transaction_no || data.reference_number) {
                        return data.transaction_no || data.reference_number;
                    }
                }
            } catch {
                continue;
            }
        }
        return null;
    }, [displayRefNumber]);

    const getDownloadUrl = useCallback((baseId: string, insuranceType: string): string => {
        const baseUrl = "http://127.0.0.1:8000";

        const aliases: Record<string, string> = {
            "commercial auto": "commercial-auto",
            "commercial-auto": "commercial-auto",
            "commercial property": "commercial-property",
            "commercial-property": "commercial-property",
            "ocean marine": "oceanmarine",
            "ocean-marine": "oceanmarine",
            "group health": "grouphealth",
            "group-health": "grouphealth",
            "group life": "grouplife",
            "group-life": "grouplife",
            "workers compensation": "workers",
            "workers-compensation": "workers",
            "bop": "business",
            "cyber liability": "commercial-cyberliability",
            "cyber-liability": "commercial-cyberliability",
            "business umbrella": "umbrellaforbusiness",
            "business-umbrella": "umbrellaforbusiness",
            "general liability": "commercial-gliability",
            "general-liability": "commercial-gliability",
            "professional liability": "eo",
            "professional-liability": "eo",
            "business insurance main": "business insurance main",
            "agri": "agriculture",
        };

        const urlMap: Record<string, string> = {
            "commercial-auto": `/api/v1/commercial-auto/quotes/${baseId}/download-pdf`,
            "commercial-property": `/api/v1/commercial-property/quotes/${baseId}/download-pdf`,
            "oceanmarine": `/api/v1/ocean-marine/quotes/${baseId}/download-pdf`,
            "grouphealth": `/api/v1/group-health/quotes/${baseId}/download-pdf`,
            "grouplife": `/api/v1/group-life/quotes/${baseId}/download-pdf`,
            "workers": `/api/v1/workers-compensation/quotes/${baseId}/download-pdf`,
            "business": `/api/v1/business-owner-policy/${baseId}/download-pdf`,
            "commercial-cyberliability": `/api/v1/cyberliability/${baseId}/download-pdf`,
            "umbrellaforbusiness": `/api/v1/businessumbrella/${baseId}/download-pdf`,
            "commercial-gliability": `/api/v1/generalliability/${baseId}/download-pdf`,
            "eo": `/api/v1/professionalliability/${baseId}/download-pdf`,
            "life": `/api/v1/life-insurance/${baseId}/download-pdf`,
            "home": `/api/v1/homeinsurance/${baseId}/download-pdf`,
            "auto": `/api/v1/personalautoinsurance/${baseId}/download-pdf`,
            "umbrella": `/api/v1/umbrella-insurance/${baseId}/download-pdf`,
            "renters": `/api/v1/renters-insurance/${baseId}/download-pdf`,
            "annuity": `/api/v1/annuity-insurance/${baseId}/download-pdf`,
            "agriculture": `/api/v1/agriculture-insurance/${baseId}/download-pdf`,
            "health": `/api/v1/health-insurance/${baseId}/download-pdf`,
            "business insurance main": `/api/v1/business-insurance-main/${baseId}/download-pdf`,

        };

        const normalizedType = aliases[insuranceType] || insuranceType;
        return baseUrl + (urlMap[normalizedType] || `/api/v1/life-insurance/${baseId}/download-pdf`);
    }, []);

    const downloadFile = useCallback(async (url: string) => {
        const response = await fetch(url, {
            method: "GET",
            headers: { accept: "application/json" },
        });

        if (!response.ok) {
            throw new Error(`Download failed with status ${response.status}`);
        }

        const blob = await response.blob();
        const downloadUrl = globalThis.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = downloadUrl;
        link.download = `${dynamicQuoteType.replace(/\s+/g, "_")}_Application_${displayRefNumber}.pdf`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        globalThis.URL.revokeObjectURL(downloadUrl);
    }, [dynamicQuoteType, displayRefNumber]);

    const handleDownload = useCallback(async () => {
        try {
            const typeParam = searchParams.get("type");
            const insuranceType = (typeParam || dynamicQuoteType).toLowerCase();

            const idFromQuery = extractIdFromQuery();
            const idFromState = extractIdFromState();
            const idFromTransaction = extractIdFromTransaction();
            const idFromBackend = (!idFromQuery && !idFromState && !idFromTransaction && displayRefNumber)
                ? await fetchIdFromBackend(insuranceType)
                : null;

            const id = idFromQuery || idFromState || idFromTransaction || idFromBackend;

            if (!id) {
                alert("Unable to download: No quote ID found. Please ensure your backend passes the ID correctly or contact support.");
                return;
            }

            const downloadUrl = getDownloadUrl(id, insuranceType);
            await downloadFile(downloadUrl);
        } catch {

            alert("Download failed. Please check your internet connection and try again.");
        }

        onDownload?.();
    }, [searchParams, dynamicQuoteType, displayRefNumber, onDownload, extractIdFromQuery, extractIdFromState, extractIdFromTransaction, fetchIdFromBackend, getDownloadUrl, downloadFile]);

    const handleBack = useCallback(() => {
        navigate("/");
        onBack?.();
    }, [navigate, onBack]);

    return (
        <div className="min-h-screen w-full bg-[var(--color-grey-98,_#F8FAFC)]">
            <style>{`
                @keyframes scaleIn {
                    0% { transform: scale(0); opacity: 0; }
                    50% { transform: scale(1.1); opacity: 1; }
                    100% { transform: scale(1); opacity: 1; }
                }
                @keyframes circleGrow {
                    0% { stroke-dashoffset: 63; }
                    100% { stroke-dashoffset: 0; }
                }
                @keyframes checkmark {
                    0% { stroke-dashoffset: 12; }
                    100% { stroke-dashoffset: 0; }
                }
                @keyframes checkDraw {
                    0% { opacity: 0; transform: scale(0.8); }
                    100% { opacity: 1; transform: scale(1); }
                }
            `}</style>
            <HeaderBar />

            <section
                aria-live="polite"
                className={`w-full flex items-start justify-center px-4 sm:px-6 py-4 sm:py-8 ${className}`}
            >
                <div className="w-full max-w-[720px]">
                    {/* Header */}
                    <div className="flex flex-col items-center text-center mt-6 sm:mt-1">
                        {/* green check inside soft circle */}
                        <div className="flex w-[72px] h-[72px] sm:w-[80px] sm:h-[80px] items-center justify-center rounded-[50px] bg-[var(--color-spring-green-90,_#D0FAE5)] animate-[scaleIn_0.6s_ease-out] [animation-delay:0.2s] opacity-0 [animation-fill-mode:forwards]">
                            <svg
                                viewBox="0 0 24 24"
                                aria-hidden="true"
                                className="w-[44px] h-[44px] sm:w-[50px] sm:h-[50px] shrink-0 aspect-square animate-[checkDraw_0.8s_ease-out] [animation-delay:0.8s] opacity-0 [animation-fill-mode:forwards]"
                                fill="none"
                            >
                                <circle
                                    cx="12"
                                    cy="12"
                                    r="10"
                                    className="stroke-[var(--color-spring-green-33,_#00A63E)] animate-[circleGrow_0.6s_ease-out] [animation-delay:0.5s] [stroke-dasharray:63] [stroke-dashoffset:63] [animation-fill-mode:forwards]"
                                    strokeWidth="2"
                                />
                                <path
                                    d="M8.5 12.2l2 2 5-5"
                                    className="stroke-[var(--color-spring-green-33,_#00A63E)] animate-[checkmark_0.4s_ease-out] [animation-delay:1.1s] [stroke-dasharray:12] [stroke-dashoffset:12] [animation-fill-mode:forwards]"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </div>

                        {/* Title */}
                        <h1 className="mt-4 self-stretch text-center [color:var(--InsuranceBorder-Green-Haze,_var(--color-spring-green-33,_#00A63E))] [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')] text-[20px] sm:text-[26px] not-italic font-[var(--font-weight-400,_400)] leading-[30px] sm:leading-[34px]">
                            Thank You! Your {dynamicQuoteType} Insurance Quote Request Has Been Submitted
                        </h1>
                    </div>

                    {/* Card */}
                    <div className="mt-4 sm:mt-8 border border-slate-200 rounded-[12.75px] bg-[var(--color-white-solid,_#FFF)] shadow-[0_8px_10px_-6px_rgba(0,0,0,0.10)]">
                        {/* Application Reference */}
                        <div className="p-6">
                            <h2 className="text-[18px] sm:text-[21px] text-left [color:var(--InsuranceBorder-Ebony,_var(--color-azure-11,_#101828))] [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')] not-italic font-[var(--font-weight-400,_400)] leading-[24px] sm:leading-[var(--item-spacing-28,_28px)]">
                                Application Reference
                            </h2>

                            {/* Dashed violet block — compact */}
                            <div className="mt-3 rounded-[12px] border-2 border-dashed [border-color:var(--color-grey-95,_#F3E8FF)] bg-[var(--color-white-solid,_#FFF)] px-3 py-3 sm:px-5 sm:py-4">
                                {/* label */}
                                <div className="text-[12px] sm:text-[13px] [color:var(--InsuranceBorder-Blue-Ribbon,_var(--color-azure-54,_#3D5FD1))] [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')] not-italic font-[var(--font-weight-400,_400)] leading-normal">
                                    Reference Number
                                </div>

                                {/* value + copy */}
                                <div className="mt-2 flex flex-col sm:flex-row sm:items-center gap-3">
                                    <div
                                        aria-label="Reference Number Display"
                                        className="flex-1 text-left select-all tracking-wide break-all [color:var(--color-azure-33,_#1C398E)] [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')] text-[22px] sm:text-[26.3px] not-italic font-[var(--font-weight-400,_400)] leading-[28px] sm:leading-[var(--line-height-31_5,_31.5px)]"
                                    >
                                        {displayRefNumber}
                                    </div>

                                    <button
                                        type="button"
                                        onClick={onCopyClick}
                                        className={`flex items-center cursor-pointer justify-center gap-2 py-[6px] px-3 sm:px-[10px] rounded-[6px] border shrink-0 transition ${copied
                                            ? "bg-emerald-50 [border-color:rgba(16,185,129,.35)] text-emerald-700"
                                            : "bg-[var(--color-white-solid,_#FFF)] [border-color:var(--color-grey-91,_#E5E7EB)] text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 active:scale-[0.98]"
                                            }`}
                                        aria-live="polite"
                                        aria-label="Copy reference number"
                                    >
                                        {copied ? (
                                            <svg
                                                viewBox="0 0 24 24"
                                                className="w-[12px] h-[12px] aspect-square"
                                                fill="none"
                                                aria-hidden="true"
                                            >
                                                <path
                                                    d="M6.5 12.5l3 3 8-8"
                                                    className="stroke-emerald-700"
                                                    strokeWidth="2"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                            </svg>
                                        ) : (
                                            <svg
                                                viewBox="0 0 24 24"
                                                className="w-[12px] h-[12px] aspect-square"
                                                fill="none"
                                                aria-hidden="true"
                                            >
                                                <rect
                                                    x="9"
                                                    y="9"
                                                    width="10"
                                                    height="10"
                                                    rx="2"
                                                    className="stroke-slate-700"
                                                    strokeWidth="1.5"
                                                />
                                                <rect
                                                    x="5"
                                                    y="5"
                                                    width="10"
                                                    height="10"
                                                    rx="2"
                                                    className="stroke-slate-500"
                                                    strokeWidth="1.5"
                                                />
                                            </svg>
                                        )}
                                        <span
                                            className={`text-center [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')] text-[11px] sm:text-[var(--font-size-10_5,_10.5px)] not-italic font-[var(--font-weight-400,_400)] leading-[14px] ${copied
                                                ? "[color:var(--color-spring-green-33,_#00A63E)]"
                                                : "[color:var(--InsuranceBorder-Storm-Gray,_var(--color-grey-48,_#717182))]"
                                                }`}
                                        >
                                            {copied ? "Copied" : "Copy"}
                                        </span>
                                    </button>
                                </div>

                                {/* inline feedback that makes the box grow; auto-hides after 1s */}
                                {copied && (
                                    <div className="mt-2 flex items-center justify-end gap-1 text-xs [color:var(--color-spring-green-33,_#00A63E)]">
                                        <svg
                                            viewBox="0 0 24 24"
                                            className="w-[12px] h-[12px] aspect-square"
                                            fill="none"
                                            aria-hidden="true"
                                        >
                                            <path
                                                d="M6.5 12.5l3 3 8-8"
                                                className="stroke-[var(--color-spring-green-33,_#00A63E)]"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                        </svg>
                                        <span className="[font-family:var(--font-family-Font-1,_'Segoe UI Symbol')]">
                                            Copied to clipboard
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* What happens next */}
                        <div className="px-4 sm:px-6 pb-4">
                            <h3 className="text-[16px] sm:text-[18px] font-semibold [color:var(--InsuranceBorder-Ebony,_var(--color-azure-11,_#101828))] [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')] not-italic font-[var(--font-weight-400,_400)] leading-[24px] sm:leading-[var(--item-spacing-28,_28px)]">
                                What happens next
                            </h3>

                            <div className="mt-3 flex flex-row h-auto sm:h-[74px] py-3 sm:py-[12px] px-3 sm:px-[20px] items-start sm:items-center gap-3 sm:gap-[17px] self-stretch rounded-[8px] border border-dashed [border-color:var(--color-grey-95,_#F3E8FF)] bg-[var(--color-white-solid,_#FFF)]">
                                <span className="inline-flex h-[24px] w-[25px] items-center justify-center rounded-full bg-emerald-600/10">
                                    <svg
                                        viewBox="0 0 24 24"
                                        className="h-[20px] w-[20px] sm:h-[24px] sm:w-[24px]"
                                        fill="none"
                                        aria-hidden="true"
                                    >
                                        <path
                                            d="M22 16.92v3a2 2 0 01-2.18 2 19.8 19.8 0 01-8.63-3.07 19.5 19.5 0 01-6-6A19.8 19.8 0 012.08 3.18 2 2 0 014.06 1h3a2 2 0 012 1.72c.12.81.3 1.6.54 2.36a2 2 0 01-.45 2.11L8.09 8.09a16 16 0 006 6l.9-.9a2 2 0 012.11-.45c.76.24 1.55.42 2.36.54A2 2 0 0122 16.92z"
                                            className="stroke-[var(--InsuranceBorder-Persian-Green,_var(--color-cyan-29,_#009689))]"
                                            strokeWidth="1.8"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                        <path
                                            d="M16 3a6 6 0 016 6"
                                            className="stroke-[var(--InsuranceBorder-Persian-Green,_var(--color-cyan-29,_#009689))]"
                                            strokeWidth="1.8"
                                            strokeLinecap="round"
                                        />
                                        <path
                                            d="M16 5.5a3.5 3.5 0 013.5 3.5"
                                            className="stroke-[var(--InsuranceBorder-Persian-Green,_var(--color-cyan-29,_#009689))]"
                                            strokeWidth="1.8"
                                            strokeLinecap="round"
                                        />
                                        <path
                                            d="M16 8a1 1 0 011 1"
                                            className="stroke-[var(--InsuranceBorder-Persian-Green,_var(--color-cyan-29,_#009689))]"
                                            strokeWidth="1.8"
                                            strokeLinecap="round"
                                        />
                                    </svg>
                                </span>

                                <p className="flex-1 text-[13px] sm:text-[14px] leading-6 [color:var(--InsuranceBorder-Persian-Green,_var(--color-cyan-29,_#009689))] [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')] not-italic font-[var(--font-weight-400,_400)] leading-[var(--font-size-17_5,_17.5px)]">
                                    {nextSteps}
                                </p>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="px-4 sm:px-6 pb-6">
                            <button
                                type="button"
                                onClick={handleDownload}
                                className="flex h-[41px] py-[10px] cursor-pointer px-4 sm:px-[194px] justify-center items-center gap-[1px] self-stretch rounded-[6.75px] border [border-color:var(--color-grey-95,_#F3E8FF)] bg-[var(--color-white-solid,_#FFF)] w-full text-center text-sm font-medium text-[#3D5FD1] hover:bg-indigo-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 active:scale-[0.99] transition"
                            >
                                <span className="[color:var(--InsuranceBorder-Blue-Ribbon,_var(--color-azure-54,_#3D5FD1))] [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')] text-[13px] sm:text-[var(--line-height-14,_14px)] not-italic font-[var(--font-weight-400,_400)] leading-[20px] sm:leading-[var(--line-height-21,_21px)]">
                                    Download Application
                                </span>
                                <svg
                                    viewBox="0 0 24 24"
                                    className="h-[16px] w-[16px]"
                                    fill="none"
                                    aria-hidden="true"
                                >
                                    <path
                                        d="M12 4v10m0 0l-3.5-3.5M12 14l3.5-3.5"
                                        className="stroke-[#3D5FD1]"
                                        strokeWidth="1.6"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                    <path
                                        d="M5 19h14"
                                        className="stroke-slate-400"
                                        strokeWidth="1.6"
                                        strokeLinecap="round"
                                    />
                                </svg>
                            </button>

                            <div className="mt-3 text-center">
                                <button
                                    type="button"
                                    onClick={handleBack}
                                    className="inline-flex items-center hover:text-slate-800 underline-offset-2 text-center [color:var(--InsuranceBorder-Blue-Ribbon,_var(--color-azure-54,_#3D5FD1))] [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')] text-[12px] sm:text-[12.3px] not-italic font-[var(--font-weight-400,_400)] leading-[17px] sm:leading-[var(--font-size-17_5,_17.5px)]"
                                >
                                    <svg
                                        viewBox="0 0 19 18"
                                        className="w-[16px] h-[15px] sm:w-[19px] sm:h-[18px] aspect-[19/18]"
                                        fill="currentColor"
                                        aria-hidden="true"
                                    >
                                        <path d="M8.47747 8.99998L12.1191 5.54998L11.5586 5.01898L7.35647 8.99998L11.5586 12.981L12.1191 12.45L8.47747 8.99998Z" />
                                    </svg>
                                    <span className="text-center hover:underline [color:var(--InsuranceBorder-Blue-Ribbon,_var(--color-azure-54,_#3D5FD1))] [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')] text-[12px] sm:text-[12.3px] not-italic font-[var(--font-weight-400,_400)] leading-[17px] sm:leading-[var(--font-size-17_5,_17.5px)]">
                                        Back to Home
                                    </span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default memo(LifeQuoteSubmitted);