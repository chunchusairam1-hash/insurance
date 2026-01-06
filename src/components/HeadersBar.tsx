import React from 'react';
import { Phone } from 'lucide-react';
import { Shield } from "lucide-react"

const HeaderBar: React.FC = () => {
  return (
    <header className="w-full border-b border-gray-200 bg-white">
      <div className="max-w-[1316px] mx-auto px-4 md:px-6 flex items-center justify-between h-auto min-h-[48px] py-2 md:py-0">
        {/* Logo Section */}
        <div className="flex items-center gap-2 md:gap-0">
          {/* Shield Icon */}
          <div className="w-[32px] h-[24px] sm:w-[39px] sm:h-[29px] aspect-[39/29] flex items-center justify-center bg-lightgray">
            <Shield
              size={24}
              strokeWidth={2}
              className="text-blue-600"
              fill="#D1FAE5"
            />
          </div>

          {/* Logo Text */}
          <a href="/" className="no-underline block">
            <span className="text-[#3D5FD1] font-['Bebas_Neue'] text-[20px] sm:text-[25px] font-normal leading-[24.5px] whitespace-nowrap">
              Insurance Border
            </span>
          </a>
        </div>

        {/* Help Button */}
        <button
          aria-label="Need Help"
          className="flex items-center gap-[6px] rounded-[6.75px] border border-[#3D5FD1] bg-white
                     w-auto md:w-[128px] px-3 md:pl-[15px] md:pr-[16px] py-[5px] shrink-0"
        >
          <div className="flex items-center justify-center w-[14px] flex-none md:flex-[1_0_0]">
            <Phone size={16} strokeWidth={1.5} className="text-[#99A1AF]" />
          </div>
          <span className="text-[#3D5FD1] font-['Segoe_UI_Symbol'] text-[11.5px] sm:text-[12.108px] leading-[17.5px]
                           h-[18px] flex items-center justify-center w-auto md:w-[75px]">
            Need Help?
          </span>
        </button>
      </div>
    </header>
  );
};

export default HeaderBar;
