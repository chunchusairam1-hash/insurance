import React, { useState, useEffect } from "react";
import { ChevronDown, MessageCircle, User } from "lucide-react";
import { createPortal } from "react-dom";
import logo from "../assets/logo.svg";
import { useNavigate } from "react-router-dom";

type NavItem = { label: string; hasDropdown?: boolean; path?: string };
const navItems: NavItem[] = [
  { label: "Business", hasDropdown: true },
  { label: "Personal", hasDropdown: true },
  { label: "Life", hasDropdown: true },
  { label: "Agri", hasDropdown: true },
  { label: "Health", path: "/insurance/health" },
  { label: "Annuity", path: "/insurance/annuity" },
  { label: "Find Agent", path: "/find-agent" },
];

type Option = { label: string; path: string };

const businessOptions: Option[] = [
  { label: "Business Owner’s Policy (BOP)", path: "/insurance/business/bop" },
  { label: "Commercial Property Insurance", path: "/insurance/business/property" },
  { label: "Commercial Auto Insurance", path: "/insurance/business/auto" },
  { label: "Cyber Liability Insurance", path: "/insurance/business/cyber" },
  { label: "General Liability Insurance", path: "/insurance/business/general" },
  { label: "Ocean Marine Insurance", path: "/insurance/business/marine" },
  { label: "Group Health Insurance", path: "/insurance/business/group-health" },
  { label: "Group Life Insurance", path: "/insurance/business/group-life" },
  { label: "Professional Liability (E&O)", path: "/insurance/business/professional-liability" },
  { label: "Umbrella Insurance (for businesses)", path: "/insurance/business/umbrella" },
  { label: "Worker’s Compensation Insurance", path: "/insurance/business/workers-comp" },
];

const personalOptions: Option[] = [
  { label: "Auto Insurance", path: "/insurance/personal/Auto/AboutVechilestep" },
  { label: "Home Insurance", path: "/insurance/personal/home" },
  { label: "Renter’s Insurance", path: "/insurance/personal/renters" },
  { label: "Umbrella Insurance (for individuals)", path: "/insurance/personal/umbrella" },
];

const lifeOptions: Option[] = [
  { label: "Term Life Insurance", path: "/insurance/life/term" },
  { label: "Whole Life Insurance", path: "/insurance/life/whole" },
  { label: "Universal Life Insurance", path: "/insurance/life/universal" },
  { label: "Indexed Universal Life Insurance", path: "/insurance/life/indexed-universal" },
  { label: "Variable Universal Life Insurance", path: "/insurance/life/variable-universal" },
];

const agriOptions: Option[] = [
  { label: "Crop Insurance", path: "/insurance/agri/environmental" },
  { label: "Environmental Insurance", path: "/insurance/agri/environmental" },
  { label: "Livestock Insurance", path: "/insurance/agri/livestock" },
  { label: "Farm Equipment Insurance", path: "/insurance/agri/equipment" },
];

const getOptionsForDropdown = (label: string): Option[] => {
  switch (label) {
    case "Business": return businessOptions;
    case "Personal": return personalOptions;
    case "Life": return lifeOptions;
    case "Agri": return agriOptions;
    default: return [];
  }
};

const Header: React.FC = React.memo(() => {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileOpenDropdown, setMobileOpenDropdown] = useState<string | null>(null);


  const navigate = useNavigate();

  // Close desktop dropdown on outside click
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      const target = e.target as Element;
      if (!target.closest('.dropdown-container')) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  // Lock scroll when mobile menu is open
  useEffect(() => {
    const root = document.documentElement;
    root.style.overflow = mobileOpen ? "hidden" : "";
    return () => { root.style.overflow = ""; };
  }, [mobileOpen]);

  const go = (path: string) => {
    navigate(path);
    setMobileOpen(false);
  };

  return (
    <>
      {/* HEADER (unchanged) */}
      <header className="w-full max-w-[1920px] h-auto md:h-[60px] flex items-center border-b border-black/10 bg-white/95 backdrop-blur-[4px] z-50 px-[16px] sm:px-[24px] md:px-[48px] relative overflow-visible">
        <div className="flex w-full max-w-[1394px] items-center justify-between px-2 sm:px-4 py-[10px] sm:py-[14px] mx-auto">
          {/* Logo */}
          <div className="flex items-center space-x-2">
            <a href="/" className="block" aria-label="Home">
              <div
                className="w-[170px] sm:w-[200px] md:w-[230px] h-[24px] sm:h-[27px] md:h-[29px] aspect-[39/29] bg-[length:100%_134.483%] bg-no-repeat bg-[0px_-4px] bg-white"
                role="img"
                aria-label="Logo"
                style={{ backgroundImage: `url(${logo})` }}
              />
            </a>
          </div>

          {/* Desktop nav */}
          <nav className="relative items-center px-[10px] gap-6 text-xs font-medium whitespace-nowrap text-[#0A0A0A] font-[Segoe UI Symbol] text-[13.891px] font-normal leading-none overflow-visible hidden md:flex">
            {navItems.map((item, index) => (
              <div
                key={index}
                className="relative flex items-center gap-0 cursor-pointer hover:text-blue-700 transition-colors dropdown-container"
                onClick={() => {
                  if (item.hasDropdown) {
                    setOpenDropdown(openDropdown === item.label ? null : item.label);
                  } else {
                    go(item.path || `/${item.label.toLowerCase().replace(/\s+/g, "-")}`);
                  }
                }}
              >
                <span>{item.label}</span>
                {item.hasDropdown && (
                  <ChevronDown
                    className={`w-4 h-5 text-gray-500 stroke-[#0A0A0A] stroke-[1] transition-transform duration-200 ${openDropdown === item.label ? "rotate-180" : ""
                      }`}
                  />
                )}

                {item.hasDropdown && (
                  <div
                    className={`absolute top-full left-0 mt-5 w-max rounded-b-[12px] border border-[#E5E7EB] bg-white shadow-[0_4px_20px_0_rgba(0,0,0,0.05)] inline-flex flex-col items-start py-[10px] z-[1000] px-1 transform transition-all duration-200 ease-out ${openDropdown === item.label
                      ? "opacity-100 translate-y-0 pointer-events-auto"
                      : "opacity-0 translate-y-2 pointer-events-none"
                      }`}
                    style={{ overflow: "visible" }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <ul className="text-sm text-gray-700 space-y-1 w-[260px]">
                      {getOptionsForDropdown(item.label).map((option, i) => (
                        <li key={i}>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenDropdown(null);
                              go(option.path);
                            }}
                            className="w-full text-left block px-2 py-1 rounded-md hover:bg-gray-100 hover:text-blue-700 transition"
                          >
                            {option.label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </nav>

          {/* Desktop actions */}
          <div className="items-center gap-4 hidden md:flex">
            <button onClick={() => go("/signin")} className="flex items-center gap-[6px] text-black hover:text-blue-700 text-xs transition">
              <User className="w-[14px] h-[14px] stroke-[2.25]" />
              <span className="flex w-[38.29px] h-[18px] flex-col justify-center shrink-0 text-center text-[#0A0A0A] font-[Segoe UI Symbol] text-[12.3px] font-normal leading-[17.5px]">
                Sign In
              </span>
            </button>

            <button
              onClick={() => go("/contact/agent")}
              className="flex items-center h-[28px] px-[15px] py-[5px] gap-[6px] rounded-[6.75px] border border-[#3D5FD1] bg-white text-[#3D5FD1] text-[12.108px] font-[400] leading-[17.5px] text-center font-[Segoe UI Symbol] hover:bg-blue-50 transition"
            >
              <MessageCircle className="w-4 h-4 stroke-[1.5]" />
              <span className="flex w-[75px] h-[18px] flex-col justify-center shrink-0">Talk to Agent</span>
            </button>

            <button
              onClick={() => go("/quote")}
              className="text-white text-center font-[Segoe UI Symbol] text-[12.108px] font-normal leading-[17.5px] flex h-[28px] px-[10.5px] pt-[4.25px] pb-[5.75px] justify-center items-center rounded-[6.75px] bg-[#3D5FD1] text-xs hover:bg-blue-800 transition"
            >
              Get Quote
            </button>
          </div>

          {/* Mobile hamburger */}
          <div className="md:hidden flex items-center gap-2">
            <button
              aria-label="Open Menu"
              onClick={() => setMobileOpen((s) => !s)}
              className="inline-flex items-center justify-center w-10 h-10 rounded-md border border-black/10 hover:bg-gray-50 active:bg-gray-100"
            >
              <span className={`block h-[2px] w-6 bg-black transition-all ${mobileOpen ? "rotate-45 translate-y-[6px]" : ""}`} />
              <span className={`block h-[2px] w-6 bg-black my-[6px] transition-opacity ${mobileOpen ? "opacity-0" : "opacity-100"}`} />
              <span className={`block h-[2px] w-6 bg-black transition-all ${mobileOpen ? "-rotate-45 -translate-y-[6px]" : ""}`} />
            </button>
          </div>
        </div>
      </header>

      {/* OVERLAY + DRAWER IN A PORTAL */}
      {mobileOpen && createPortal(
        <>
          {/* overlay */}
          <div
            className={`md:hidden fixed inset-0 z-[1000] bg-black/30 transition-opacity duration-200 ${mobileOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
              }`}
            onClick={() => setMobileOpen(false)}
          />

          {/* slide-in panel */}
          <aside
            className={`md:hidden fixed top-0 right-0 h-screen w-[90%] max-w-[380px] sm:max-w-[420px] bg-white shadow-2xl z-[1001] transform transition-transform duration-300 ${mobileOpen ? "translate-x-0" : "translate-x-full"
              }`}
            role="dialog"
            aria-modal="true"
          >
            {/* Panel header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-black/10">
              <button onClick={() => go("/")} className="block" aria-label="Home">
                <div
                  className="w-[180px] h-[26px] bg-[length:100%_134.483%] bg-no-repeat bg-[0px_-4px]"
                  style={{ backgroundImage: `url(${logo})` }}
                  aria-label="Logo"
                  role="img"
                />
              </button>
              <button
                aria-label="Close Menu"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center w-10 h-10 rounded-md border border-black/10 hover:bg-gray-50 active:bg-gray-100"
              >
                <span className="block h-[2px] w-6 bg-black rotate-45 translate-y-[1px]" />
                <span className="block h-[2px] w-6 bg-black -rotate-45 -translate-y-[1px]" />
              </button>
            </div>

            {/* Panel content */}
            <div className="px-2 py-3 overflow-y-auto h-[calc(100vh-56px)]">
              <ul className="space-y-1">
                {navItems.map((item, idx) => {
                  const hasDD = !!item.hasDropdown;
                  const isOpen = mobileOpenDropdown === item.label;
                  const options = getOptionsForDropdown(item.label);

                  return (
                    <li key={idx} className="px-1">
                      <button
                        className="w-full flex items-center justify-between px-3 py-3 rounded-[8px] text-[15px] text-[#0A0A0A] hover:bg-gray-50"
                        onClick={() => {
                          if (hasDD) {
                            setMobileOpenDropdown(isOpen ? null : item.label);
                          } else {
                            setMobileOpen(false);
                            go(item.path || `/${item.label.toLowerCase().replace(/\s+/g, "-")}`);
                          }
                        }}
                        aria-expanded={hasDD ? isOpen : undefined}
                        aria-controls={hasDD ? `section-${item.label}` : undefined}
                      >
                        <span className="whitespace-normal text-left">{item.label}</span>
                        {hasDD && (
                          <ChevronDown className={`w-5 h-5 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                        )}
                      </button>

                      {/* Mobile accordion body */}
                      {hasDD && (
                        <div
                          id={`section-${item.label}`}
                          className={`grid transition-all overflow-hidden ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                            }`}
                        >
                          <div className="min-h-0">
                            <ul className="pl-3 pr-2 py-2 space-y-1">
                              {options.map((opt, i) => (
                                <li key={i}>
                                  <button
                                    onClick={() => {
                                      setMobileOpen(false);
                                      setMobileOpenDropdown(null);
                                      go(opt.path);
                                    }}
                                    className="w-full text-left block px-3 py-2 rounded-[8px] text-[14px] text-gray-700 hover:bg-gray-100 hover:text-blue-700"
                                  >
                                    {opt.label}
                                  </button>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>

              {/* Mobile actions */}
              <div className="mt-4 px-2 space-y-2">
                <button
                  onClick={() => go("/signin")}
                  className="flex items-center gap-2 px-3 py-2 w-full rounded-[8px] border border-black/10 hover:bg-gray-50"
                >
                  <User className="w-[16px] h-[16px] stroke-[2]" />
                  <span className="text-[13px] leading-[18px]">Sign In</span>
                </button>

                <button
                  onClick={() => go("/contact/agent")}
                  className="w-full flex items-center justify-center gap-2 h-[36px] rounded-[8px] border border-[#3D5FD1] bg-white text-[#3D5FD1] text-[13px] font-[Segoe UI Symbol] hover:bg-blue-50 transition"
                >
                  <MessageCircle className="w-[18px] h-[18px] stroke-[1.5]" />
                  Talk to Agent
                </button>

                <button
                  onClick={() => go("/quote")}
                  className="w-full h-[36px] rounded-[8px] bg-[#3D5FD1] text-white text-[13px] font-[Segoe UI Symbol] hover:bg-blue-800 transition"
                >
                  Get Quote
                </button>
              </div>
            </div>
          </aside>
        </>,
        document.body
      )}
    </>
  );
});

export default Header;
