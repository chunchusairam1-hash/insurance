import React, { memo, useMemo } from "react";
import { Briefcase, Building2 } from "lucide-react";

/* ─────────────────────────────
   Utilities
   ───────────────────────────── */
const cx = (...p: Array<string | false | null | undefined>) => p.filter(Boolean).join(" ");

/* ─────────────────────────────
   Types
   ───────────────────────────── */
type ReviewBlock = {
    title: string;
    icon: "business" | "property" | "risk" | "coverage";
    onEdit?: () => void;
    // 3-column layout: each entry is [label, value, optionalSmallNote]
    fields: Array<[string, string, string?]>;
};

export type ConsentReviewProps = {
    business: ReviewBlock;
    property: ReviewBlock;
    risk: ReviewBlock;
    coverage: ReviewBlock;
    onContinue?: () => void;
    onBack?: () => void;
};

/* ─────────────────────────────
   UI Primitives (memoized)
   ───────────────────────────── */
const CardShell = memo(function CardShell({ children }: { children: React.ReactNode }) {
    return (
        <div className="rounded-[12.75px] border border-[#E7E9F2] bg-white p-5 shadow-[0_8px_10px_-6px_rgba(0,0,0,0.10)] ">
            {children}
        </div>
    );
});

const IconBadge = memo(function IconBadge({ which }: { which: "business" | "property" | "risk" | "coverage" }) {
    const getIcon = () => {
        switch (which) {
            case "business": return Briefcase;
            case "property": return Building2;
            case "risk": return Building2; // You can import a different icon if needed
            case "coverage": return Briefcase; // You can import a different icon if needed
            default: return Briefcase;
        }
    };
    const Icon = getIcon();
    return (
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#E7E9F2] bg-[#F5F8FF] text-[#3D5FD1]">
            <Icon className="h-[14px] w-[14px]" strokeWidth={2} />
        </span>
    );
});

const EditBtn = memo(function EditBtn({ onClick }: { onClick?: () => void }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className="inline-flex h-[28px] items-center justify-center gap-[5.25px]
                 px-[9.75px] py-[1px]
                 rounded-[6.75px] border border-[#F3E8FF] bg-white
                 text-[#3D5FD1] text-center font-['Segoe_UI_Symbol'] text-[10.5px] leading-[14px] font-normal"
        >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M5.83301 2.33268H4.19967C3.54634 2.33268 3.21967 2.33268 2.97001 2.45985C2.7505 2.5717 2.57203 2.75017 2.46017 2.96968C2.33301 3.21935 2.33301 3.54602 2.33301 4.19935V9.79935C2.33301 10.4527 2.33301 10.7793 2.46017 11.029C2.57203 11.2485 2.7505 11.427 2.97001 11.5388C3.21909 11.666 3.54576 11.666 4.19792 11.666H9.80142C10.4536 11.666 10.7797 11.666 11.0288 11.5388C11.2487 11.4268 11.4272 11.2483 11.5392 11.029C11.6663 10.7793 11.6663 10.4533 11.6663 9.8011V8.16602M9.33301 2.91602L5.83301 6.41602V8.16602H7.58301L11.083 4.66602M9.33301 2.91602L11.083 1.16602L12.833 2.91602L11.083 4.66602M9.33301 2.91602L11.083 4.66602L9.33301 2.91602Z" fill="white" />
                <path d="M5.83301 2.33268H4.19967C3.54634 2.33268 3.21967 2.33268 2.97001 2.45985C2.7505 2.5717 2.57203 2.75017 2.46017 2.96968C2.33301 3.21935 2.33301 3.54602 2.33301 4.19935V9.79935C2.33301 10.4527 2.33301 10.7793 2.46017 11.029C2.57203 11.2485 2.7505 11.427 2.97001 11.5388C3.21909 11.666 3.54576 11.666 4.19792 11.666H9.80142C10.4536 11.666 10.7797 11.666 11.0288 11.5388C11.2487 11.4268 11.4272 11.2483 11.5392 11.029C11.6663 10.7793 11.6663 10.4533 11.6663 9.8011V8.16602M9.33301 2.91602L5.83301 6.41602V8.16602H7.58301L11.083 4.66602M9.33301 2.91602L11.083 1.16602L12.833 2.91602L11.083 4.66602M9.33301 2.91602L11.083 4.66602" stroke="#3D5FD1" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Edit
        </button>
    );
});


const Field = memo(function Field({
    label,
    value,
    note,
}: {
    label: string;
    value: string;
    note?: string;
}) {
    return (
        <div className="space-y-1">
            {/* label — 12.108 / 17.5, Gray Chateau */}
            <div className="text-[#99A1AF] font-['Segoe_UI_Symbol'] text-[12.108px] leading-[17.5px] font-normal">
                {label}
            </div>

            {/* value — 14 / 21, Cod Gray; note uses River Bed */}
            <div className="text-[#0A0A0A] font-['Segoe_UI_Symbol'] text-[14px] leading-[21px] font-normal">
                {value} {note && <span className="text-[#4A5565]">({note})</span>}
            </div>
        </div>

    );
});

const SummaryCard = memo(function SummaryCard({ block }: { block: ReviewBlock }) {
    // chunk fields into 3 roughly equal columns in visual order
    const columns = useMemo(() => {
        const perCol = Math.ceil(block.fields.length / 3);
        return [0, 1, 2].map((i) => block.fields.slice(i * perCol, (i + 1) * perCol));
    }, [block.fields]);

    return (
        <CardShell>
            {/* header */}
            <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <IconBadge which={block.icon} />
                    <span className="text-[#4A5565] text-center font-['Segoe_UI_Symbol'] text-[15.8px] leading-[24.5px] font-normal">
                        {block.title}
                    </span>

                </div>
                <EditBtn onClick={block.onEdit} />
            </div>

            {/* 3-column details */}
            <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-3 sm:gap-x-6">
                {columns.map((col, idx) => (
                    <div key={idx} className="space-y-4">
                        {col.map(([label, value, note], i) => (
                            <Field key={`${label}-${i}`} label={label} value={value} note={note} />
                        ))}
                    </div>
                ))}
            </div>
        </CardShell>
    );
});

/* ─────────────────────────────
   Page Component
   ───────────────────────────── */
export default function ConsentReview({
    business,
    property,
    risk,
    coverage,
    onContinue,
    onBack,
}: ConsentReviewProps) {
    return (
        <div className="min-h-screen bg-[#F6F8FB] py-8">
            {/* Title */}
            <div className="mx-auto mb-6 text-center">
                <h1 className="text-[#101828] text-center font-['Segoe_UI_Symbol'] text-[31.5px] leading-[35px] font-normal self-stretch">
                    Consent &amp; Submit
                </h1>

                <p className="mt-1 text-[#009689] text-center font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] font-normal">
                    Review your details and Submit
                </p>

            </div>

            {/* Container */}
            <div className="mx-auto w-[588px] max-w-[588px]
             flex flex-col items-start gap-[13px] self-stretch
             pt-[27px] pr-[28px] pb-[28px] pl-[28px]
             rounded-[12.75px] bg-white
             border border-[#E7E9F2]
             shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)]">
                <div className="space-y-4 w-full">
                    <SummaryCard block={business} />
                    <SummaryCard block={property} />
                    <SummaryCard block={risk} />
                    <SummaryCard block={coverage} />
                </div>

                {/* Actions */}
                <div className="mt-3 w-full">
                    <button
                        type="submit"
                        onClick={onContinue}
                        className={cx(
                            "inline-flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#3D5FD1] px-4 py-3",
                            "text-white text-[14px] leading-[20px] font-medium",
                            "hover:brightness-105 focus:outline-none focus:ring-2 focus:ring-[#3D5FD1]/30 active:translate-y-[0.5px]"
                        )}
                    >
                        <span>Save &amp; Continue</span>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                            <path d="M5 12h14M13 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </button>

                    <button
                        type="button"
                        className="mx-auto mt-2 flex items-center justify-center text-[12.3px] leading-[17.5px] text-[#3D5FD1] hover:underline underline-offset-2"
                        onClick={onBack || (() => window.history.back())}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="18" viewBox="0 0 20 18" fill="none" className="h-5 w-5">
                            <path d="M8.97747 9.00053L12.6191 5.55053L12.0586 5.01953L7.85647 9.00053L12.0586 12.9815L12.6191 12.4505L8.97747 9.00053Z" fill="#3D5FD1" />
                        </svg>
                        Back
                    </button>
                </div>
            </div>
        </div>
    );
}

/* ─────────────────────────────
   Example usage (remove or replace)
   ───────────────────────────── */
// If you want to test quickly, provide default props:
//
// <ConsentReview
//   business={{
//     title: "Business Information",
//     icon: "business",
//     onEdit: () => ,
//     fields: [
//       ["Business Name & Est Year", "Transnational AI", "2007"],
//       ["Business Type", "Software"],
//       ["Industry", "IT"],
//       ["Contact Name", "Vijay Kolla"],
//       ["Contact Email", "vijaykolla@gmail.com"],
//       ["Contact Mobile", "(555) 125-6586"],
//       ["Federal Tax ID/EIN", "3128402031"],
//       ["# of Employees", "150"],
//       ["Annual Revenue", "$15 M"],
//       ["Street Address", "123 Main Street"],
//       ["City", "Tampa"],
//       ["State", "Florida"],
//       ["ZIP", "90001"],
//     ],
//   }}
//   property={{
//     title: "Property Information",
//     icon: "property",
//     onEdit: () => ,
//     fields: [
//       ["Business Name & Est Year", "Transnational AI", "2007"],
//       ["Business Type", "Software"],
//       ["Industry", "IT"],
//       ["Contact Name", "Vijay Kolla"],
//       ["Contact Email", "vijaykolla@gmail.com"],
//       ["Contact Mobile", "(555) 125-6586"],
//       ["Federal Tax ID/EIN", "3128402031"],
//       ["# of Employees", "150"],
//       ["Annual Revenue", "$15 M"],
//       ["Street Address", "123 Main Street"],
//       ["City", "Tampa"],
//       ["State", "Florida"],
//       ["ZIP", "90001"],
//     ],
//   }}
// />
