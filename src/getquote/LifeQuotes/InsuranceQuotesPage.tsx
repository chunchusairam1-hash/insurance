import React, { memo, useCallback, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { PhoneCall, Shield } from "lucide-react";
import HeaderBar from "../../components/HeadersBar";
import LifeQuoteSubmitted from "../../components/LifeQuoteSubmitted";



/* =========================
   Inline Icons (no deps)
   ========================= */

const IcStar = memo(({ className = "" }: { className?: string }) => (
    <svg viewBox="0 0 24 24" className={`h-[10px] w-[10px] ${className}`} aria-hidden="true">
        <path fill="currentColor" d="M12 17.3l-5.4 3.2 1.4-6.1L3 9.7l6.2-.5L12 3.5l2.8 5.7 6.2.5-5 4.7 1.4 6.1z" />
    </svg>
));

/** green circle-check icon (LEFT SIDE) */
const IcCheck = memo(({ className = "" }: { className?: string }) => (
    <svg viewBox="0 0 24 24" className={`h-4 w-4 ${className}`} fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.2" />
        <path d="M7.8 12.6l3 3 6-6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
));

/** Award/rosette for highlight strip (LEFT SIDE) */
const IcAward = memo(({ className = "" }: { className?: string }) => (
    <svg viewBox="0 0 24 24" className={`h-[16px] w-[16px] ${className}`} aria-hidden="true">
        <path d="M12 13a5 5 0 100-10 5 5 0 000 10z" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="M8 14l-2 7 6-3 6 3-2-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
));

/** Checkbox square (RIGHT SIDE card selector) */
const IcCheckbox = memo(({ checked }: { checked: boolean }) => (
    <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true">
        <rect
            x="2"
            y="2"
            width="16"
            height="16"
            rx="3"
            ry="3"
            className={checked ? "fill-[#3D5FD1]" : "fill-white"}
            stroke={checked ? "#3D5FD1" : "#CBD5E1"}
            strokeWidth="1.5"
        />
        {checked && (
            <path d="M6 10.5l2.5 2.5L14 7.5" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        )}
    </svg>
));

/** tiny outlined tick-box (like the screenshots on right rail) */
const IcTickBox = memo(({ className = "" }: { className?: string }) => (
    <svg viewBox="0 0 20 20" className={`h-[14px] w-[14px] ${className}`} aria-hidden="true">
        <rect x="3" y="3" width="14" height="14" rx="2.5" ry="2.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <path d="M6.5 10.2l2.5 2.3L13.5 8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
));

/* --- other small icons for right rail --- */
const IcLink = memo(({ className = "" }: { className?: string }) => (
    <svg viewBox="0 0 24 24" className={`h-[14px] w-[14px] ${className}`} aria-hidden="true">
        <path
            d="M10 13a5 5 0 017 0l1 1a5 5 0 010 7 5 5 0 01-7 0l-1-1M14 11a5 5 0 00-7 0l-1 1a5 5 0 000 7 5 5 0 007 0l1-1"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
));

const IcUsers = memo(({ className = "" }: { className?: string }) => (
    <svg viewBox="0 0 24 24" className={`h-[16px] w-[16px] ${className}`} aria-hidden="true">
        <path d="M16 11a4 4 0 10-8 0 4 4 0 008 0z" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="M5 20a7 7 0 0114 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
));

const IcBaby = memo(({ className = "" }: { className?: string }) => (
    <svg viewBox="0 0 24 24" className={`h-[14px] w-[14px] ${className}`} aria-hidden="true">
        <circle cx="12" cy="8.5" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M5 19c2-3 12-3 14 0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
));

const IcShieldMini = memo(({ className = "" }: { className?: string }) => (
    <svg viewBox="0 0 24 24" className={`h-[14px] w-[14px] ${className}`} aria-hidden="true">
        <path d="M12 3l6 2.4V10c0 4-2.9 7.6-6 8.8-3.1-1.2-6-4.8-6-8.8V5.4L12 3z" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
));

const IcClock = memo(({ className = "" }: { className?: string }) => (
    <svg viewBox="0 0 24 24" className={`h-[16px] w-[16px] ${className}`} aria-hidden="true">
        <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="M12 7v6l4 2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
));

/* =========================
   Types
   ========================= */
type Plan = {
    id: string;
    company: string;
    product: string;
    tag?: string;
    rating: number;
    claimsSettled: string;
    priceNow: number;
    priceWas?: number;
    savePct?: number;
    keyFeatures: string[];
    freeAddons: string[];
    highlightLabel: string;
};

type AddOn = {
    id: string;
    title: string;
    bullets: string[];
    priceLabel: string;
    note?: string;
};

/* =========================
   Tiny UI Primitives
   ========================= */
const Badge = memo(({ children }: { children: React.ReactNode }) => (
    <span
        className="ml-4 inline-flex items-start gap-[10px] pt-[3px] pr-[8px] pb-[4px] pl-[8px] rounded-[10px]
             [background:var(--color-grey-92,_#FFEDD4)]
             [color:var(--InsuranceBorder-Vermilion,var(--color-orange-48,_#F54900))]
             [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')]
             text-[10.5px] leading-[14px] font-normal not-italic text-center"
    >
        {children}
    </span>
));

const Chip = memo(({ children }: { children: React.ReactNode }) => (
    <span className="mb-2 mr-2 [color:var(--InsuranceBorder-River-Bed,_#4A5565)] [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')] text-[10.5px] not-italic font-normal leading-[14px] px-3 py-1 text-gray-700 flex pt-[4px] pr-[8px] pb-[6px] pl-[8px] items-center gap-[10px] rounded-[6.75px] border [border-color:var(--color-grey-91,_#E5E7EB)] bg-[var(--color-white-solid,_#FFF)]">
        {children}
    </span>
));

const PriceSave = React.memo(({ pct }: { pct?: number }) =>
    pct ? (
        <div className="flex pt-[2px] pr-[8px] pb-[3px] pl-[8px] items-start rounded-[20px] [background:var(--color-spring-green-90,_#D0FAE5)]">
            <span className="[color:var(--InsuranceBorder-Green-Haze,var(--color-spring-green-30,_#096))] [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')] text-[10.5px] not-italic font-normal leading-[14px]">
                Save {pct}%
            </span>
        </div>
    ) : null
);

/* =========================
   Highlight strip
   ========================= */
const HighlightStrip = memo(({ text }: { text: string }) => (
    <div className="mt-[13px] flex items-start self-stretch rounded-[8px] px-3 py-2 bg-[var(--color-spring-green-9050,_rgba(208,250,229,0.50))]">
        <div className="flex items-center gap-2 text-[13px] text-emerald-800">
            <IcAward className="text-emerald-600" />
            <span className="[color:var(--color-grey-48,_#717182)] text-center [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')] text-[12.3px] not-italic font-normal leading-[17.5px]">
                {text}
            </span>
        </div>
    </div>
));

/* =========================
   Plan Card (LEFT — spacing adjusted)
   ========================= */
const PlanCard = memo(function PlanCard({
    plan,
    onSelect,
}: {
    plan: Plan;
    onSelect: (id: string) => void;
}) {
    const handleSelect = useCallback(() => onSelect(plan.id), [onSelect, plan.id]);

    return (
        <article className="border border-gray-100 bg-white flex pt-[27px] px-[28px] pb-[28px] flex-col items-start gap-[13px] self-stretch rounded-[12.75px] shadow-[0_2px_15px_0_rgba(0,0,0,0.05)]">
            {/* Header row */}
            <div className="flex items-start justify-between gap-4 w-full">
                <div className="flex items-center gap-3">
                    <div className="bg-indigo-50 ring-1 ring-indigo-100 flex w-[62px] h-[62px] justify-center items-center rounded-[12.75px]">
                        <Shield className="w-8 h-8 text-gray-500" />
                    </div>
                    <div>
                        <div className="flex items-center">
                            <h3 className="[color:var(--InsuranceBorder-Ebony,var(--color-azure-11,_#101828))] text-center [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')] text-[17.227px] not-italic font-normal leading-[24.5px]">
                                {plan.company}
                            </h3>
                            {plan.tag && <Badge>{plan.tag}</Badge>}
                        </div>
                        <p className="[color:var(--InsuranceBorder-River-Bed,var(--color-azure-34,_#4A5565))] [font-family:'Segoe UI Symbol'] text-[12px] not-italic font-normal leading-normal">
                            {plan.product}
                        </p>

                        <div className="mt-1 flex items-center gap-4 text-[12px] text-gray-600">
                            <span className="inline-flex items-center gap-1">
                                <IcStar className="text-amber-400 w-[14px] h-[14px] aspect-square" />
                                <span className="[color:var(--InsuranceBorder-River-Bed,_#4A5565)] text-center [font-family:var(--font-family-Font-2,_Inter)] text-[12px] not-italic font-medium leading-normal">
                                    {plan.rating.toFixed(1)}
                                </span>
                            </span>

                            <span
                                className="inline-flex items-center gap-1
             [color:var(--InsuranceBorder-Green-Haze,var(--color-spring-green-30,_#096))]
             text-center
             [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')]
             text-[12px] not-italic font-normal leading-normal"
                            >
                                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
                                    <circle cx="12" cy="12" r="9" stroke="#717182" strokeWidth="2" />
                                    <path d="M8 16 L16 8" stroke="#717182" strokeWidth="2" strokeLinecap="round" />
                                    <circle cx="9" cy="9" r="1.3" fill="#717182" />
                                    <circle cx="15" cy="15" r="1.3" fill="#717182" />
                                </svg>
                                {plan.claimsSettled}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Price */}
                <div className="text-right flex flex-col items-end ml-50">
                    {plan.priceWas && (
                        <div className="[color:var(--InsuranceBorder-Pale-Sky,var(--color-azure-46,_#6A7282))] text-center [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')] text-[10.5px] not-italic font-normal leading-[14px] line-through">
                            ${plan.priceWas}/month
                        </div>
                    )}
                    <div className="mt-1">
                        <div className="[color:var(--InsuranceBorder-Blue-Ribbon,var(--color-azure-54,_#3D5FD1))] text-center [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')] text-[31.5px] not-italic font-normal leading-[35px]">
                            ${plan.priceNow}
                        </div>
                        <div className="[color:var(--InsuranceBorder-Pale-Sky,var(--color-azure-46,_#6A7282))] text-center [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')] text-[9.516px] not-italic font-normal leading-[14px]">
                            /month
                        </div>
                    </div>
                    <div className="mt-2">
                        <PriceSave pct={plan.savePct} />
                    </div>
                </div>
            </div>

            {/* Key features (13px spacing above) */}
            <div className="mt-[13px] ">
                <div className="mb-2 flex items-center gap-2 text-[13px] font-medium 
                  [color:var(--InsuranceBorder-Ebony,var(--color-azure-11,_#101828))] 
                  [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')] 
                  text-[12.3px] not-italic font-normal leading-[17.5px]">
                    <IcCheck className="text-emerald-600 w-[14px]" />
                    Key Features
                </div>

                {/* ✅ 21px space between items (both directions) */}
                <div className="grid grid-cols-1 gap-y-[21px] gap-x-[21px] sm:grid-cols-2 lg:grid-cols-3">
                    {plan.keyFeatures.map((f) => (
                        <div key={f} className="flex items-start gap-2">
                            <IcCheck className="text-emerald-600 w-[10px]" />
                            <span className="[color:var(--InsuranceBorder-River-Bed,var(--color-azure-34,_#4A5565))] 
                         [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')] 
                         text-[10.5px] not-italic font-normal leading-[14px]">
                                {f}
                            </span>
                        </div>
                    ))}
                </div>
            </div>


            {/* Free add-ons (13px spacing above) */}
            {plan.freeAddons.length > 0 && (
                <div className="mt-[13px] w-full">
                    <div className="mb-2 flex items-center gap-2">
                        <span className="inline-flex w-[14px] h-[14px] shrink-0 items-center justify-center rounded-full text-gray-700 text-[10px] leading-none">
                            +
                        </span>
                        <span className="[color:var(--InsuranceBorder-Ebony,var(--color-azure-11,_#101828))] [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')] text-[12.3px] not-italic font-normal leading-[17.5px]">
                            Free Add-ons
                        </span>
                    </div>
                    <div className="flex flex-wrap">{plan.freeAddons.map((a) => <Chip key={a}>{a}</Chip>)}</div>
                </div>
            )}

            {/* Light-green highlight strip (already 13px top inside component) */}
            <HighlightStrip text={plan.highlightLabel} />

            {/* Actions (13px spacing above, 28px bottom padding from article) */}
            <div className="mt-[13px] flex items-center gap-4 w-full">
                <button
                    type="button"
                    className="[color:var(--InsuranceBorder-Oxford-Blue,var(--color-azure-27,_#364153))] text-[10.5px] h-[28px] px-[9.75px] py-[1px] flex-1 rounded-[6.75px] border border-[var(--color-cyan-60,_#46ECD5)] bg-white"
                >
                    Plan Details
                </button>

                <button
                    type="button"
                    onClick={handleSelect}
                    className="[color:var(--color-white-solid,_#FFF)] text-[10.5px] h-[28px] px-[9.75px] py-[1px] flex-1 rounded-[6.75px] bg-[var(--color-azure-54,_#3D5FD1)]  hover:bg-indigo-700"
                >
                    Select this Plan
                </button>
            </div>
        </article>
    );
});

/* =========================
   RIGHT RAIL (unchanged)
   ========================= */

/** Map bullet text to icon + color (screenshot-accurate) */
function bulletIconAndColor(text: string): { icon: React.ReactNode; textClass: string } {
    const t = text.toLowerCase();
    if (t.includes("high value")) {
        return { icon: <IcTickBox className="text-emerald-600" />, textClass: "text-emerald-600" };
    }
    if (t.includes("family")) {
        return { icon: <IcTickBox className="text-[#3D5FD1]" />, textClass: "text-[#3D5FD1]" };
    }
    if (t.includes("recommended")) {
        return {
            icon: (
                <IcStar
                    className="w-[12px] h-[12px] shrink-0 fill-[#FCC800] text-[#FCC800] opacity-100"
                />
            ),
            textClass: "text-gray-600",
        };


    }
    if (t.includes("child")) {
        return { icon: <IcBaby className="text-[#3D5FD1]" />, textClass: "text-[#3D5FD1]" };
    }
    if (t.includes("value")) {
        return { icon: <IcLink className="text-emerald-600" />, textClass: "text-emerald-600" };
    }
    return { icon: <span className="mt-[3px] inline-block h-1.5 w-1.5 rounded-full bg-gray-400" />, textClass: "text-gray-600" };
}

const RiderCard = memo(function RiderCard({
    addon,
    checked,
    onToggle,
}: {
    addon: AddOn;
    checked: boolean;
    onToggle: (id: string) => void;
}) {
    const handleToggle = useCallback(() => onToggle(addon.id), [onToggle, addon.id]);

    return (
        <div
            className={`relative rounded-2xl border bg-white p-4 shadow-sm hover:border-[#6A61F7] ${checked ? "border-[#6A61F7]" : "border-gray-200"
                }`}
        >
            {/* Checkbox selector */}
            <button
                type="button"
                onClick={handleToggle}
                aria-pressed={checked}
                aria-label={checked ? "Remove add-on" : "Add add-on"}
                className="absolute left-3 top-4 inline-flex items-center justify-center w-[23px] h-[22px] aspect-[23/22]"
            >
                <IcCheckbox checked={checked} />
            </button>

            {/* Price pill */}
            <span
                className="absolute right-3 top-3 flex h-[19px] items-start rounded-[20px] px-[8px] pt-[2px] pb-[3px]
        [background:var(--color-azure-54,#3D5FD1)]
        [color:var(--color-white-solid,#FFF)]
        text-center font-[400] text-[10.5px] leading-[14px] font-['Segoe_UI_Symbol']"
            >
                + {addon.priceLabel}
            </span>

            {/* Title */}
            <h4 className="mb-1 pl-7 text-black font-[400] text-[13.891px] leading-[21px] font-['Segoe_UI_Symbol']">
                {addon.title}
            </h4>

            {/* First supporting line (gray body text) */}
            {addon.bullets[0] && (
                <p className="mb-1 pl-7 flex w-[225px] h-[18px] items-center whitespace-nowrap text-[#4A5565] font-[400] text-[12.3px] leading-[17.5px] font-['Segoe_UI_Symbol']">
                    {addon.bullets[0]}
                </p>
            )}

            {/* Colored bullets with outlined checkboxes */}
            <ul className="space-y-1 pl-7">
                {addon.bullets.slice(1).map((b) => {
                    const { icon, textClass } = bulletIconAndColor(b);
                    return (
                        <li
                            key={b}
                            className={`flex items-start gap-1 font-[400] text-[10.5px] leading-[14px] font-['Segoe_UI_Symbol'] ${textClass}`}
                        >
                            <span className="inline-flex mt-[1px]">{icon}</span>
                            <span>{b}</span>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
});

const ExpertCard = memo(function ExpertCard() {
    return (
        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm flex flex-col items-stretch justify-center px-[30px] py-[20px]">
            <div className="flex w-full flex-col items-center mt-3">
                <PhoneCall className="flex w-[23px] h-[22px] p-[2.75px_2.875px_3.323px_3.474px] justify-center items-center aspect-[23/22] text-gray-500" />

                <div className="mt-2.5 [color:var(--InsuranceBorder-Ebony,var(--color-azure-11,#101828))] text-center font-[400] text-[17.227px] leading-[24.5px] font-['Segoe_UI_Symbol']">
                    Talk to Expert
                </div>

                <p
                    className="
            flex w-[305px] h-[19px] flex-col justify-center text-center
            [color:var(--InsuranceBorder-River-Bed,var(--color-azure-34,#4A5565))]
            font-[400] text-[14px] leading-normal font-['Segoe_UI_Symbol']"
                >
                    Get personalized advice from our licensed agents
                </p>

                <button
                    type="button"
                    className="
            mt-2.5 flex h-[28px] w-full flex-shrink-0 items-center justify-center self-stretch gap-[5.25px]
            rounded-[10px] bg-[#0EA371] px-[9.75px] py-[1px]
            [color:var(--color-white-solid,#FFF)] text-center font-[400] text-[14px] leading-[21px] font-['Segoe_UI_Symbol']
            hover:brightness-95"
                >
                    Call Now
                </button>

                <p
                    className="
            mt-2.5 text-center [color:var(--InsuranceBorder-Persian-Green,var(--color-cyan-29,#009689))]
            font-[400] text-[10.5px] leading-[14px] font-['Segoe_UI_Symbol']"
                >
                    Available 9 AM - 9 PM
                </p>
            </div>
        </div>
    );
});

const WhyChooseUs = memo(function WhyChooseUs() {
    const items = useMemo(
        () => [
            { label: "Secure & Encrypted", Icon: IcShieldMini },
            { label: "A+ Rated Company", Icon: IcStar },
            { label: "1M+ Satisfied Customers", Icon: IcUsers },
            { label: "24/7 Customer Support", Icon: IcClock },
        ],
        []
    );

    return (
        <div
            className="
        flex flex-col items-start gap-[10px] self-stretch
        rounded-[12px] border border-gray-200 bg-white p-5 shadow-sm"
        >
            <h4
                className="
          text-center text-[#101828] font-normal text-[17.227px] leading-[24.5px] font-[Segoe_UI_Symbol]"
            >
                Why Choose Us?
            </h4>

            <ul className="mt-[10px] w-full space-y-[10px]">
                {items.map(({ label, Icon }) => (
                    <li key={label} className="flex items-center gap-[7px]">
                        <Icon className="h-[16px] w-[14px] shrink-0 text-[#3D5FD1]" />
                        <span className="text-center text-[#4A5565] font-normal text-[11.723px] leading-[17.5px] font-[Segoe_UI_Symbol]">
                            {label}
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );
});

/* =========================
   Sort Control (unchanged)
   ========================= */
const SortSelect = memo(function SortSelect({
    value,
    onChange,
}: {
    value: string;
    onChange: (v: string) => void;
}) {
    const handleChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => onChange(e.target.value), [onChange]);
    return (
        <label className="inline-flex items-center gap-2">
            <span className="sr-only">Sort by</span>
            <div className="relative">
                <select
                    value={value}
                    onChange={handleChange}
                    className="block h-[33px] w-full appearance-none rounded-[6.75px]
                 border [border-color:var(--color-grey-91,_#E5E7EB)]
                 [background:var(--color-grey-97,_#F0FDFA)]
                 px-[11.5px] pr-[32px] py-0
                 text-[13px] text-gray-700 leading-[17.5px] hover:border-gray-100"
                >
                    <option value="price-asc">Sort by Price</option>
                    <option value="price-desc">Price: High → Low</option>
                    <option value="rating-desc">Rating</option>
                </select>
                <svg
                    className="pointer-events-none absolute right-[11.5px] top-1/2 -translate-y-1/2 text-[#717182]"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
                </svg>
            </div>
        </label>
    );
});

/* =========================
   Page (Data + Layout)
   ========================= */
export default function InsuranceQuotesPage() {
    const [sort, setSort] = useState("price-asc");
    const [selected, setSelected] = useState<string | null>(null);
    const [selectedAddons, setSelectedAddons] = useState<Set<string>>(new Set());

    // used elsewhere in your header's edit button; leaving as-is
    const navigate = useNavigate();

    // NEW: local view switch without routing
    const [showSubmitted, setShowSubmitted] = useState(false);

    const toggleAddon = useCallback((id: string) => {
        setSelectedAddons((prev) => {
            const next = new Set(prev);
            // eslint-disable-next-line @typescript-eslint/no-unused-expressions
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
        });
    }, []);

    const plans = useMemo<Plan[]>(
        () => [
            {
                id: "p1",
                company: "SecureLife Insurance",
                product: "Protect Smart Plus",
                tag: "Most Popular",
                rating: 4.9,
                claimsSettled: "98.5% Claims Settled",
                priceNow: 58,
                priceWas: 78,
                savePct: 30,
                keyFeatures: ["No Medical Exam Required", "Instant Approval", "Flexible Payment Options"],
                freeAddons: ["Child Education Benefit", "Return of Premium", "Terminal Illness Cover"],
                highlightLabel: "Highest Claim Settlement",
            },
            {
                id: "p2",
                company: "TrustGuard Life",
                product: "Smart Term Plus",
                rating: 4.9,
                claimsSettled: "99.2% Claims Settled",
                priceNow: 65,
                priceWas: 85,
                savePct: 28,
                keyFeatures: ["24/7 Customer Support", "Online Policy Management", "Free Health Checkup"],
                freeAddons: ["Accidental Death Benefit", "Critical Illness Rider", "Premium Waiver"],
                highlightLabel: "Lowest Price Guarantee",
            },
            {
                id: "p3",
                company: "LifeGuard Pro",
                product: "Elite Protection Plan",
                rating: 4.7,
                claimsSettled: "99.2% Claims Settled",
                priceNow: 72,
                priceWas: 95,
                savePct: 20,
                keyFeatures: ["Instant Policy Issuance", "Mobile App Support", "Annual Health Benefits"],
                freeAddons: ["Disability Income Rider", "Long-term Care Benefits", "Family Protection"],
                highlightLabel: "Fast Claim Settlement",
            },
        ],
        []
    );

    const riders = useMemo<AddOn[]>(
        () => [
            {
                id: "a1",
                title: "Accidental Death Benefit",
                bullets: ["Double payout if death is due to accident", "Recommended for active lifestyles"],
                priceLabel: "$15/mo",
                note: "",
            },
            {
                id: "a2",
                title: "Long-Term Care Rider",
                bullets: ["Coverage for nursing home or home health care", "High value benefit"],
                priceLabel: "$25/mo",
            },
            {
                id: "a3",
                title: "Child Term Rider",
                bullets: ["Covers all children under one rider", "Family protection"],
                priceLabel: "$10/mo",
            },
        ],
        []
    );

    const sortedPlans = useMemo(() => {
        const arr = [...plans];
        if (sort === "price-asc") arr.sort((a, b) => a.priceNow - b.priceNow);
        if (sort === "price-desc") arr.sort((a, b) => b.priceNow - a.priceNow);
        if (sort === "rating-desc") arr.sort((a, b) => b.rating - a.rating);
        return arr;
    }, [plans, sort]);

    const handleSelect = useCallback((id: string) => setSelected(id), []);

    // If user clicked a left card, show the submit page view (no route)
    if (showSubmitted) {
        return <SubmittedPage />;
    }

    return (
        <>
            <HeaderBar />
            <div className="mx-auto max-w-6xl px-6 py-6">
                {/* Header */}
                <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h1 className="[color:var(--InsuranceBorder-Ebony,var(--color-azure-11,_#101828))] [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')] text-[21px] font-normal leading-[28px]">
                            Life Insurance Quotes
                        </h1>
                        <div className="mt-1 flex flex-wrap items-center gap-2 [color:var(--InsuranceBorder-River-Bed,var(--color-azure-34,_#4A5565))] [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')] text-[13.891px] font-normal leading-[21px]">
                            <span>Maria Johnson</span>
                            <span>•</span>
                            <span>Age 30</span>
                            <span>•</span>
                            <span>$100,000 Coverage</span>
                            <span>•</span>
                            <span>10 Year Term</span>
                            <button
                                type="button"
                                onClick={() => navigate("/Life/LifeInsuranceForm")}
                                className="ml-2 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#3D5FD1] hover:text-[#2f4fb3] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3D5FD1]/40"
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 17 17"
                                    fill="none"
                                    className="w-[17px] h-[16px] aspect-[17/16] text-[#3D5FD1]"
                                    aria-hidden="true"
                                >
                                    <path
                                        d="M7.08301 3.16668H5.09967C4.30634 3.16668 3.90967 3.16668 3.60651 3.31201C3.33996 3.43984 3.12324 3.64381 2.98742 3.89468C2.83301 4.18001 2.83301 4.55334 2.83301 5.30001V11.7C2.83301 12.4467 2.83301 12.82 2.98742 13.1053C3.12324 13.3562 3.33996 13.5602 3.60651 13.688C3.90897 13.8333 4.30563 13.8333 5.09755 13.8333H11.9018C12.6937 13.8333 13.0897 13.8333 13.3921 13.688C13.6592 13.56 13.8759 13.356 14.0119 13.1053C14.1663 12.82 14.1663 12.4473 14.1663 11.702V9.83334M11.333 3.83334L7.08301 7.83334V9.83334H9.20801L13.458 5.83334M11.333 3.83334L13.458 1.83334L15.583 3.83334L13.458 5.83334M11.333 3.83334L13.458 5.83334"
                                        stroke="currentColor"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                                <span className="[color:var(--InsuranceBorder-Blue-Ribbon,var(--color-azure-54,_#3D5FD1))] text-center [font-family:var(--font-family-Font-1,_'Segoe UI Symbol')] text-[13.891px] font-normal leading-[21px] not-italic">
                                    Edit
                                </span>
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            className="inline-flex h-[18px] w-[18px] items-center justify-center gap-2 rounded-md bg-white px-3 text-[13px] text-gray-700 hover:bg-gray-50"
                            aria-label="Filter"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 19" fill="none" className="w-[18px] h-[18px] shrink-0 aspect-square text-[#99A1AF]" aria-hidden="true">
                                <path
                                    d="M7.49973 15.5C7.49967 15.6394 7.53844 15.776 7.6117 15.8946C7.68496 16.0131 7.78981 16.109 7.91448 16.1713L9.41448 16.9213C9.52885 16.9784 9.65594 17.0054 9.78366 16.9996C9.91139 16.9938 10.0355 16.9555 10.1443 16.8882C10.253 16.8209 10.3427 16.727 10.4049 16.6153C10.4672 16.5036 10.4998 16.3779 10.4997 16.25V11C10.4999 10.6283 10.6381 10.2699 10.8875 9.99425L16.3047 4.0025C16.4018 3.89492 16.4657 3.76151 16.4886 3.61841C16.5114 3.47531 16.4924 3.32865 16.4337 3.19616C16.3749 3.06366 16.2791 2.95102 16.1577 2.87184C16.0364 2.79266 15.8946 2.75034 15.7497 2.75H2.24973C2.10468 2.75005 1.96277 2.79216 1.84117 2.87123C1.71957 2.95029 1.6235 3.06292 1.56461 3.19547C1.50571 3.32802 1.48652 3.47481 1.50935 3.61804C1.53218 3.76128 1.59605 3.89482 1.69323 4.0025L7.11198 9.99425C7.36138 10.2699 7.49956 10.6283 7.49973 11V15.5Z"
                                    stroke="currentColor"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </button>

                        <SortSelect value={sort} onChange={setSort} />
                    </div>
                </div>

                {/* Layout */}
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                    {/* Left: plans (spacing adjusted) */}
                    <div className="space-y-4 lg:col-span-2">
                        {sortedPlans.map((p) => (
                            <div
                                key={p.id}
                                className={selected === p.id ? "rounded-2xl ring-2 ring-indigo-300" : ""}
                                // 👇 NEW: click anywhere on the left-side box to switch to submit view (no route)
                                onClick={() => setShowSubmitted(true)}
                            >
                                <PlanCard plan={p} onSelect={handleSelect} />
                            </div>
                        ))}
                    </div>

                    {/* Right rail (unchanged) */}
                    <aside className="space-y-4">
                        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
                            <h3 className="px-1 [color:var(--InsuranceBorder-Ebony,var(--color-azure-11,#101828))] font-[400] text-[17.227px] leading-[24.5px] font-['Segoe_UI_Symbol']">
                                Enhance Your Coverage
                            </h3>
                            <p className="px-1 text-[#4A5565] font-[400] text-[11.723px] leading-[17.5px] font-['Segoe_UI_Symbol']">
                                Add extra protection for complete peace of mind
                            </p>

                            <div className="mt-3 space-y-3">
                                {riders.map((a) => (
                                    <RiderCard key={a.id} addon={a} checked={selectedAddons.has(a.id)} onToggle={toggleAddon} />
                                ))}
                            </div>
                        </div>

                        <ExpertCard />
                        <WhyChooseUs />
                    </aside>
                </div>
            </div>
            
        </>
    );
}
export function SubmittedPage() {
  return (
    <LifeQuoteSubmitted
      referenceNumber="LIFE-20250714-1204"
      contactWindowHours={2}
      onDownload={() => {
        // trigger file download
      }}
      onBack={() => {
        // navigate home
      }}
    />
  );
}
