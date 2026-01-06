import React, { memo } from 'react';

const STATS = [
    { value: '$2.3B+', label: 'Claims Paid Annually', color: 'text-[#3D5FD1]' },
    { value: '3.2M+', label: 'Policies in Force', color: 'text-[#18A957]' },
    { value: '39', label: 'Years of Service', color: 'text-[#7A3CFF]' },
];

const Stars: React.FC = memo(() => (
    <div className="flex gap-[3px]" aria-hidden>
        {Array.from({ length: 5 }).map((_, i) => (
            <svg key={i} className="w-5 h-5" viewBox="0 0 20 20" fill="#FFC107">
                <path d="M10 1.8l2.47 5.01 5.53.8-4 3.9.94 5.5L10 14.98l-4.94 2.53.94-5.5-4-3.9 5.53-.8L10 1.8z" />
            </svg>
        ))}
    </div>
));

const StatsSatisfaction: React.FC = memo(() => (
    <section
        className=" ring-1 ring-black/5 max-w-[960px] mx-auto 
               w-full sm:w-[840px] px-4 sm:px-6 md:px-8 py-6
                    flex  p-[28px] items-start gap-[var(--item-spacing-28,_28px)] rounded-[14px] bg-[var(--color-white-solid,_#FFF)]"
        aria-label="Customer Satisfaction"
    >
        <div className="grid grid-cols-1 md:grid-cols-5 items-center gap-6 md:gap-4 w-full">
            <div className="md:col-span-2 text-center md:text-left">
                <h3 className="self-stretch font-[Segoe_UI_Symbol] text-[21px] leading-[28px] font-normal text-[#101828]">
                    Customer Satisfaction
                </h3>
                <p className="mt-1 self-stretch font-[Segoe_UI_Symbol] text-[14px] leading-[21px] font-normal text-[#4A5565]">
                    What our customers say about us
                </p>
            </div>

            <div className="md:col-span-1 flex flex-col w-full md:w-[133px] justify-center items-center md:items-start">
                <Stars />
                <div className="mt-1 text-[#101828] text-center font-[Segoe_UI_Symbol] text-[26.3px] leading-[31.5px] font-normal">
                    4.8/5
                </div>
                <div className="text-[#4A5565] text-center font-[Segoe_UI_Symbol] text-[14px] leading-[21px] font-normal">
                    Average Rating
                </div>
            </div>

            <div className="md:col-span-2 flex flex-col sm:flex-row items-center justify-evenly gap-4 w-full">
                {STATS.map((s) => (
                    <div key={s.label} className="text-center">
                        <div className={`text-center font-[Segoe_UI_Symbol] text-[21px] leading-[28px] font-normal self-stretch ${s.color}`}>
                            {s.value}
                        </div>
                        <div className="text-[#4A5565] text-center whitespace-nowrap font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal self-stretch">
                            {s.label}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    </section>
));

export default StatsSatisfaction;