import React, { memo } from "react";

const cx = (...c: Array<string | false | null | undefined>) =>
    c.filter(Boolean).join(" ");

/* ─────────────────────────────────────────────────────────
     Tokens
   ────────────────────────────────────────────────────────── */
const cardShell =
    "rounded-[12.75px] border border-[#E5E7EB] bg-white p-4 sm:p-5 shadow-[0_8px_10px_-6px_rgba(0,0,0,0.10)] w-full";

// Icons
export const EditIcon = memo(function EditIcon() {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 14 14"
            className="h-[14px] w-[14px]"
            fill="none"
            aria-hidden="true"
        >
            <path
                d="M5.833 2.333H4.2c-.653 0-.98 0-1.229.128a1.2 1.2 0 0 0-.51.51C2.333 3.22 2.333 3.547 2.333 4.2v5.6c0 .654 0 .98.128 1.23.112.219.29.397.51.51.249.127.576.127 1.228.127h5.603c.652 0 .979 0 1.228-.128.22-.112.399-.29.51-.51.128-.25.128-.576.128-1.229V8.167M9.333 2.917 5.833 6.417v1.75h1.75l3.5-3.5-1.75-1.75Z"
                stroke="#3D5FD1"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
});

/* ─────────────────────────────────────────────────────────
     Components
   ────────────────────────────────────────────────────────── */
export const SectionShell = memo(function SectionShell({
    children,
    className,
}: {
    children: React.ReactNode;
    className?: string;
}) {
    return <section className={cx(cardShell, className)}>{children}</section>;
});

export const SectionHeader = memo(function SectionHeader({
    title,
    icon,
    onEdit,
}: {
    title: string;
    icon: React.ReactNode;
    onEdit?: () => void;
}) {
    return (
        <div className="mb-4 flex items-center justify-between w-full">
            <div className="flex items-center gap-3">
                {icon}
                <h3 className="font-['Segoe_UI_Symbol'] text-[15.8px] leading-[24.5px] text-[#4A5565] font-medium">
                    {title}
                </h3>
            </div>

            {onEdit && (
                <button
                    type="button"
                    onClick={onEdit}
                    className="inline-flex h-[28px] items-center gap-[5.25px] rounded-[6.75px] border border-[#F3E8FF] bg-white
                       px-[9.75px] py-[1px] text-[#3D5FD1] font-['Segoe_UI_Symbol'] text-[10.5px] leading-[14px]
                       hover:bg-[#F7F9FF]"
                >
                    <EditIcon />
                    <span>Edit</span>
                </button>
            )}
        </div>
    );
});

export const FieldLabel = memo(function FieldLabel({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="font-['Segoe_UI_Symbol'] text-[12.3px] leading-[17.5px] text-[#717182]">
            {children}
        </div>
    );
});

export const FieldValue = memo(function FieldValue({
    children,
    truncate,
}: {
    children: React.ReactNode;
    truncate?: boolean;
}) {
    return (
        <div
            className={cx(
                "font-['Segoe_UI_Symbol'] text-[14px] leading-[21px] text-[#101828]",
                truncate && "truncate"
            )}
        >
            {children || "—"}
        </div>
    );
});

export const Item = memo(function Item({
    label,
    value,
    className,
    truncate,
}: {
    label: string;
    value?: string | React.ReactNode;
    className?: string;
    truncate?: boolean;
}) {
    return (
        <div className={cx("min-w-0 space-y-1", className)}>
            <FieldLabel>{label}</FieldLabel>
            <FieldValue truncate={truncate}>{value}</FieldValue>
        </div>
    );
});

export const SectionGrid = memo(function SectionGrid({
    children,
    cols = 2,
    className,
}: {
    children: React.ReactNode;
    cols?: 1 | 2 | 3;
    className?: string;
}) {
    const gridClass =
        cols === 1
            ? "grid-cols-1"
            : cols === 2
                ? "grid-cols-1 sm:grid-cols-2"
                : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";

    return (
        <div className={cx("grid gap-x-4 sm:gap-x-8 gap-y-3", gridClass, className)}>
            {children}
        </div>
    );
});

