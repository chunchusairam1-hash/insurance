import React, { useState } from "react";
import { ArrowRight, CarFront, User, Calculator, Heart } from "lucide-react";

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

type TabKey = "guides" | "calculators" | "tools";

interface ResourceItem {
  icon: React.ReactNode;
  title: string;
  description: string;
  link: string;
  bg: string;
}

const resourceData: Record<TabKey, ResourceItem[]> = {
  guides: [
    {
      icon: <CarFront className="w-5 h-5 text-indigo-500" />,
      bg: "bg-[#DBEAFE]",
      title: "Commercial Auto insurance?",
      description:
        "Specifically for vehicles used for business purposes. It provides protection against financial losses resulting from accidents, damage, or theft...",
      link: "#",
    },
    {
      icon: <User className="w-5 h-5 text-emerald-600" />,
      bg: "bg-[#DBEAFE]",
      title: "Personal Insurance Basics",
      description:
        "What’s covered, what’s not, and how to choose the right policy.",
      link: "#",
    },
    {
      icon: <Calculator className="w-5 h-5 text-purple-500" />,
      bg: "bg-[#F3E8FF]",
      title: "What is a Business Owners Policy (BOP)?",
      description:
        "A comprehensive insurance package designed to provide small and medium-sized businesses with a combination of general liability insurance...",
      link: "#",
    },
    {
      icon: <Heart className="w-5 h-5 text-rose-500" />,
      bg: "bg-[#FFE2E2]",
      title: "Group Health Insurance Made Simple",
      description: "Navigate plans, understand terms, and choose wisely.",
      link: "#",
    },
  ],
  calculators: [],
  tools: [],
};

const tabLabels: Record<TabKey, string> = {
  guides: "Guides & Articles",
  calculators: "Calculators",
  tools: "Tools & Forms",
};

const LandingPage5: React.FC = React.memo(() => {
  const [activeTab, setActiveTab] = useState<TabKey>("guides");

  const tabs: TabKey[] = ["guides", "calculators", "tools"];
  const resources = resourceData[activeTab];

  return (
    <section className="bg-[#F9FBFF] py-12 sm:py-16 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto text-center">
        {/* Header */}
        <h2 className="self-stretch text-[#101828] text-center font-[Segoe UI Symbol] text-[24px] sm:text-[28px] md:text-[31.5px] font-normal leading-[28px] sm:leading-[32px] md:leading-[35px] mb-3">
          Insurance Resources &amp; Tools
        </h2>

        <p className="text-[#4A5565] text-center font-[Segoe UI Symbol] text-[15px] sm:text-[16.5px] md:text-[17.5px] leading-[22px] sm:leading-[23.5px] md:leading-[24.5px] font-normal mb-8 max-w-2xl mx-auto">
          Educational resources, calculators, and tools to help you make informed insurance decisions.
        </p>

        {/* Tabs */}
        <div className="max-w-[890px] mx-auto flex flex-wrap sm:flex-nowrap h-auto sm:h-[31.5px] px-2 sm:px-[3px] py-2 sm:py-[6px] justify-center sm:justify-between items-center gap-2 sm:gap-0 rounded-[12.75px] bg-[#DBEAFE] mb-8 sm:mb-10">
          {tabs.map((key, idx) => (
            <div
              key={key}
              className={cx(
                "flex-1 flex justify-center",
                idx === 0 ? "sm:justify-start" : (idx === 1 ? "sm:justify-center" : "sm:justify-end")
              )}
            >
              <button
                onClick={() => setActiveTab(key)}
                className={`h-10 sm:h-[25.5px] px-4 sm:px-[82.59px] py-[3px] pb-[4.5px] flex justify-center items-center rounded-[12.75px] text-sm font-medium transition  ${activeTab === key
                  ? "bg-white text-[#4A5565] text-center font-[Segoe UI Symbol] text-[14px] sm:text-[16px] md:text-[17.5px] leading-[21px] sm:leading-[24.5px] shadow-md ring-1 ring-blue-200 whitespace-nowrap overflow-hidden truncate"
                  : "bg-transparent hover:bg-white/60 text-[#0A0A0A] text-center font-[Segoe UI Symbol] text-[11.5px] sm:text-[12.3px] leading-[17.5px]"
                  }`}
              >
                {tabLabels[key]}
              </button>
            </div>
          ))}
        </div>

        {/* Content */}
        {resources.length > 0 ? (
          <div className="max-w-[890px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-[28px] px-2 sm:px-4">
            {resources.map((item, idx) => (
              <div
                key={idx}
                className="w-full sm:w-[420px] mx-auto md:mx-0 p-[22px] flex flex-col items-start rounded-[12.75px] border border-black/10 bg-white"
              >
                <div className="flex items-start gap-4">
                  <div className={`w-[42px] h-[42px] flex justify-center items-center shrink-0 rounded-[8.75px] ${item.bg}`}>
                    {item.icon}
                  </div>

                  <div className="flex flex-col gap-1 text-left">
                    <h4 className="text-[#101828] font-[Segoe UI Symbol] text-[14px] font-normal leading-[21px] self-stretch">
                      {item.title}
                    </h4>

                    <p className="text-[#4A5565] font-[Segoe UI Symbol] text-[12.108px] font-normal leading-[17.5px] self-stretch">
                      {item.description}
                    </p>

                    <a
                      href={item.link}
                      className="text-[#3D5FD1] font-[Segoe UI Symbol] text-[12.3px] font-normal leading-[17.5px] inline-flex items-center gap-[8px]"
                    >
                      Read Guide <ArrowRight className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 mt-8">No content available in this category.</p>
        )}
      </div>
    </section>
  );
});

export default LandingPage5;
