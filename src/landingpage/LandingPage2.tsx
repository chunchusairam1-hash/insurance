import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Car,
  Building,
  Shield,
  Lock,
  HeartPulse,
  Users,
  Ship,
  AlertOctagon,
  Umbrella,
  Hammer,
  Zap,
  ArrowRight,
  Home,
} from "lucide-react";

/* ---------------- Types ---------------- */
interface CardData {
  icon: React.ReactElement;
  title: string;
  subtitle: string;
  features: string[];
  price: string;
  badge?: string;
  badgeColor?: string;
  bgFrom: string;
  bgTo: string;
  route: string; // Added route property
}

/* ---------------- Data ---------------- */
const ALL_CARDS: CardData[] = [
  {
    icon: <Home className="text-blue-600" size={20} />,
    title: "Business Owner's Policy (BOP)",
    subtitle: "Small to medium businesses",
    features: ["Property damage", "Business interruption", "General liability"],
    price: "$15",
    bgFrom: "from-blue-50",
    bgTo: "to-blue-100",
    route: "/insurance/quote/business-owner-policy",
  },
  {
    icon: <Car className="text-yellow-600" size={20} />,
    title: "Commercial Auto Insurance",
    subtitle: "Vehicle coverage & protection",
    features: ["Vehicle damage", "Liability coverage", "Driver protection"],
    price: "$28",
    bgFrom: "from-yellow-50",
    bgTo: "to-yellow-100",
    route: "/insurance/quote/commercial-auto",
  },
  {
    icon: <Building className="text-pink-500" size={20} />,
    title: "Commercial Property Insurance",
    subtitle: "Protection for business property",
    features: ["Building coverage", "Equipment protection", "Inventory coverage"],
    price: "$19",
    badge: "Save 20%",
    badgeColor: "bg-gray-400 text-gray-600",
    bgFrom: "from-pink-50",
    bgTo: "to-pink-100",
    route: "/insurance/quote/commercial-property",
  },
  {
    icon: <Lock className="text-purple-600" size={20} />,
    title: "Cyber Liability Insurance",
    subtitle: "Protection against cyber attacks",
    features: ["Data breach response", "Cyber extortion", "Business interruption"],
    price: "$125",
    badge: "Popular",
    badgeColor: "bg-orange-600 text-white",
    bgFrom: "from-purple-50",
    bgTo: "to-purple-100",
    route: "/insurance/quote/cyber-liability",
  },
  {
    icon: <Shield className="text-emerald-600" size={20} />,
    title: "General Liability Insurance",
    subtitle: "Protection for business operations",
    features: ["Bodily injury", "Property damage", "Personal injury"],
    price: "$28",
    bgFrom: "from-emerald-50",
    bgTo: "to-emerald-100",
    route: "/insurance/quote/general-liability",
  },
  {
    icon: <HeartPulse className="text-teal-600" size={20} />,
    title: "Group Health Insurance",
    subtitle: "Coverage for employees",
    features: ["Medical coverage", "Prescription drugs", "Preventive care"],
    price: "$100",
    badge: "50% Discount",
    badgeColor: "bg-green-600 text-white",
    bgFrom: "from-teal-50",
    bgTo: "to-teal-100",
    route: "/insurance/quote/group-health",
  },
  {
    icon: <Users className="text-blue-600" size={20} />,
    title: "Group Life Insurance",
    subtitle: "Life insurance for employees",
    features: ["Term life coverage", "Accidental death", "Disability benefits"],
    price: "$15",
    bgFrom: "from-sky-50",
    bgTo: "to-sky-100",
    route: "/insurance/quote/group-life",
  },
  {
    icon: <Ship className="text-amber-600" size={20} />,
    title: "Ocean Marine Insurance",
    subtitle: "Coverage for goods transported",
    features: ["Cargo protection", "Hull coverage", "Freight liability"],
    price: "$28",
    bgFrom: "from-yellow-50",
    bgTo: "to-yellow-100",
    route: "/insurance/quote/ocean-marine",
  },
  {
    icon: <AlertOctagon className="text-pink-600" size={20} />,
    title: "Professional Liability (E&O)",
    subtitle: "Protects against professional errors",
    features: ["Error coverage", "Omission protection", "Legal defense"],
    price: "$19",
    badge: "Save 20%",
    badgeColor: "bg-gray-400 text-gray-600",
    bgFrom: "from-purple-50",
    bgTo: "to-purple-100",
    route: "/insurance/quote/professional-liability",
  },
  {
    icon: <Umbrella className="text-indigo-600" size={20} />,
    title: "Umbrella Insurance",
    subtitle: "Coverage above primary policies",
    features: ["Excess liability", "Legal defense", "Asset protection"],
    price: "$125",
    bgFrom: "from-indigo-50",
    bgTo: "to-indigo-100",
    route: "/insurance/quote/umbrella",
  },
  {
    icon: <Hammer className="text-green-600" size={20} />,
    title: "Worker’s Compensation Insurance",
    subtitle: "Work-related injuries and illnesses",
    features: ["Medical expenses", "Lost wages", "Disability benefits"],
    price: "$28",
    bgFrom: "from-green-50",
    bgTo: "to-green-100",
    route: "/insurance/quote/workers-compensation",
  },
];

/* ---------------- Card ---------------- */
const Card: React.FC<{ card: CardData }> = ({ card }) => {
  const navigate = useNavigate();

  return (
    <div
      className={`rounded-[8.75px] flex flex-col
        w-full sm:max-w-[260px] sm:mx-auto xl:max-w-none
        px-[21px] py-[21px] relative
        bg-gradient-to-br ${card.bgFrom} ${card.bgTo}
        shadow-sm border border-gray-100 h-full`}
    >
      {/* Badge */}
      {card.badge && (
        <span
          className={`absolute top-0 right-0 h-[21px]
            text-[10.5px] leading-[14px] text-white px-2 py-0.5
            rounded-tl-none rounded-tr-[8.75px] rounded-bl-[8.75px]
            font-normal ${card.badgeColor}`}
        >
          {card.badge}
        </span>
      )}

      {/* Body */}
      <div className="flex flex-col flex-1 items-center text-center space-y-[21px]">
        {/* Icon */}
        <div className="w-[42px] h-[42px] rounded-[12.75px] bg-[#FFEDD4] flex items-center justify-center shrink-0">
          {card.icon}
        </div>

        {/* Title + subtitle */}
        <div className="space-y-1">
          <h3 className="text-[12.3px] leading-[17.5px] font-normal text-[#101828] truncate whitespace-nowrap overflow-hidden">
            {card.title}
          </h3>
          <p className="text-[12px] leading-[17px] text-[#4A5565] font-normal truncate whitespace-nowrap overflow-hidden">
            {card.subtitle}
          </p>
        </div>

        {/* Features */}
        <ul className="text-sm text-gray-700 space-y-1 text-left md:text-left">
          {card.features.map((feature, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2 text-[11.7px] leading-[17.5px] font-normal text-[#4A5565]"
            >
              <span className="text-blue-600">•</span> {feature}
            </li>
          ))}
        </ul>
      </div>

      <hr className="border-gray-300 my-[21px]" />

      {/* Footer */}
      <div className="mt-auto w-full space-y-[14px]">
        <div className="flex justify-between items-center text-sm text-gray-700">
          <span className="text-[10.5px] leading-[14px] text-left text-[#6A7282] block">
            From <br />
            <strong className="text-[15.8px] leading-[24.5px] text-[#101828] font-normal">
              {card.price}
            </strong>{" "}
            <span className="text-[10.5px] leading-[14px] text-[#6A7282]">/mo</span>
          </span>

          <span className="flex items-center gap-1">
            <Zap className="w-[10.5px] h-[10.5px] stroke-[0.875] text-[#EFB100]" />
            <span className="text-[10.5px] leading-[14px] text-[#6A7282] font-normal">
              Instant
            </span>
          </span>
        </div>

        <button
          onClick={() => navigate(card.route)}
          className="cursor-pointer w-full hover:bg-[#FFB86A] h-[28px] flex items-center justify-center gap-[5.25px] bg-white border border-[#FFB86A] rounded-[6.75px] px-[9.75px] py-[1px]"
        >
          <span className="text-[10.5px] leading-[14px] text-[#364153] font-normal">
            Get Quote
          </span>
          <ArrowRight size={14} className="text-[#364153]" strokeWidth={1.16667} />
        </button>
      </div>
    </div>
  );
};

/* -------------- Section -------------- */
const BusinessInsuranceSolutions: React.FC = () => {
  const { firstSix, lastFive } = useMemo(() => {
    const first = ALL_CARDS.slice(0, 6);
    const last = ALL_CARDS.slice(6);
    return { firstSix: first, lastFive: last };
  }, []);

  return (
    <section className="bg-[#F9FAFB] py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
      {/* Heading */}
      <div className="max-w-7xl mx-auto mb-8 sm:mb-12 text-center">
        <h2 className="text-[#101828] font-[Segoe UI Symbol] text-[24px] sm:text-[28px] md:text-[31.5px] font-normal">
          Complete Business Insurance Solutions
        </h2>
        <p className="mt-2 text-[#4A5565] text-[15px] sm:text-[16px] md:text-[17.227px] leading-[22px] sm:leading-[23px] md:leading-[24.5px] font-normal max-w-2xl mx-auto">
          Whether you're launching a startup, growing your company, or securing long-term stability, we offer the right business insurance solutions for every stage of your journey.
        </p>
      </div>

      {/* Row 1 */}
      <div className="w-full max-w-[1394px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 sm:gap-6 mb-6 sm:mb-[30px] px-2 sm:px-0">
        {firstSix.map((card, i) => (
          <Card key={`first-${i}`} card={card} />
        ))}
      </div>

      {/* Row 2 */}
      <div className="w-full max-w-[1394px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 sm:gap-6 mb-12 sm:mb-[70px] px-2 sm:px-0">
        {lastFive.map((card, i) => (
          <Card key={`last-${i}`} card={card} />
        ))}
      </div>
    </section>
  );
};

export default BusinessInsuranceSolutions;
