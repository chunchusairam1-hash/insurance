import React from "react";
import { Phone, Mail, MessageCircle, Shield } from "lucide-react";

const linkGroups = [
  {
    title: "Insurance Types",
    links: [
      "Personal Insurance",
      "Auto Insurance",
      "Health Insurance",
      "Business Insurance",
      "Commercial Insurance",
      "Annuity Products",
    ],
  },
  {
    title: "Customer Service",
    links: [
      "File a Claim",
      "Policy Management",
      "Find an Agent",
      "Join Our Reference Network",
      "Agent Resource Center",
      "Customer Support",
    ],
  },
  {
    title: "Company",
    links: [
      "About Us",
      "Our Vision & Mission",
      "Investor Relations",
      "FAQ",
      "Careers",
      "Contact Us",
    ],
  },
];

const Footer: React.FC = () => {
  return (
    <footer className="bg-[#0A0F1C] text-white text-sm">
      <div className="max-w-[1344px] mx-auto px-4 sm:px-6 py-10 sm:py-12 flex flex-col lg:flex-row gap-10 lg:gap-14 justify-between items-center lg:items-start text-center lg:text-left">
        {/* Left: Logo + Description + Icons */}
        <div className="flex flex-col gap-4 w-full sm:max-w-[360px] lg:max-w-[300px] items-center lg:items-start mx-auto lg:mx-0">
          <div className="flex items-center gap-3 justify-center lg:justify-start">
            <div className="w-[35px] h-[35px] flex items-center justify-center shrink-0 rounded-[8.75px] bg-[#3D5FD1]">
              <Shield className="text-white" />
            </div>

            <div>
              <div className="text-white font-[400] text-[17.5px] leading-[24.5px] font-[Segoe UI Symbol]">
                Insurance Border
              </div>

              <div className="text-[10.5px] leading-[14px] font-[400] text-[#99A1AF] font-[Segoe UI Symbol]">
                Insurance Solutions
              </div>
            </div>
          </div>

          <p className="text-[#99A1AF] text-[12.3px] leading-[17.5px] font-[400] font-[Segoe UI Symbol] self-stretch text-center lg:text-left">
            Protecting American families and businesses with comprehensive insurance solutions since 1985.
          </p>

          <div className="flex gap-3 text-gray-400 justify-center lg:justify-start">
            <div className="flex items-center justify-center h-[28px] px-[8.75px] py-[7px] shrink-0 rounded-[6.75px]">
              <Phone className="w-4 h-4" />
            </div>

            <div className="flex items-center justify-center h-[28px] px-[8.75px] py-[7px] shrink-0 rounded-[6.75px]">
              <Mail className="w-4 h-4" />
            </div>

            <div className="flex items-center justify-center h-[28px] px-[8.75px] py-[7px] shrink-0 rounded-[6.75px]">
              <MessageCircle className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* Right: Link Columns */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 sm:gap-10 flex-1 w-full">
          {linkGroups.map(({ title, links }) => (
            <div key={title}>
              <h4 className="text-[14px] leading-[21px] font-[400] text-white font-[Segoe UI Symbol] self-stretch mb-3 text-center sm:text-left">
                {title}
              </h4>

              <ul className="space-y-2">
                {links.map((link) => (
                  <li
                    key={link}
                    className="text-[12.3px] leading-[17.5px] font-[400] text-[#99A1AF] font-[Segoe UI Symbol] self-stretch hover:text-white cursor-pointer text-center sm:text-left"
                  >
                    {link}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Bottom */}
      <div className="border-t border-gray-700 text-gray-500 text-[11px] py-4 px-4 sm:px-6 max-w-[1344px] mx-auto flex flex-col md:flex-row justify-between items-center gap-3 text-center md:text-left">
        <span className="text-[12.3px] leading-[17.5px] font-[400] text-[#99A1AF] font-[Segoe UI Symbol]">
          © 2025 Insurance Border. All rights reserved.
        </span>

        <div className="flex gap-4 flex-wrap justify-center md:justify-start">
          <a
            href="#"
            className="text-[12.3px] leading-[17.5px] font-[400] text-[#99A1AF] font-[Segoe UI Symbol] hover:text-white"
          >
            Privacy Policy
          </a>

          <a
            href="#"
            className="text-[12.3px] leading-[17.5px] font-[400] text-[#99A1AF] font-[Segoe UI Symbol] hover:text-white"
          >
            Terms of Service
          </a>
        </div>

        <div className="flex items-center gap-2 flex-wrap justify-center md:justify-start">
          <span>Licensed in all 50 states</span>
          <span className="text-[10.5px] leading-[14px] font-[400] text-[#99A1AF] font-[Segoe UI Symbol] text-center border border-gray-500 rounded px-1.5 py-0.5">
            A+ Rated
          </span>
        </div>
      </div>
    </footer>
  );
};

export default React.memo(Footer);
