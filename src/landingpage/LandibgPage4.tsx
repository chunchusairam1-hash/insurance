import React from "react";
import { ChevronDown, MapPin } from "lucide-react";

const LandingPage4: React.FC = React.memo(() => {
  return (
    <section className="bg-[#F9FBFF] py-12 sm:py-16 md:py-20 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto text-center">
        {/* Header */}
        <h2 className="text-[#101828] text-center font-[Segoe UI Symbol] text-[24px] sm:text-[28px] md:text-[31.5px] font-normal leading-[28px] sm:leading-[32px] md:leading-[35px] self-stretch mb-2">
          Find a Local Agent
        </h2>

        <p className="text-[#4A5565] text-center font-[Segoe UI Symbol] text-[15px] sm:text-[16.5px] md:text-[17.5px] font-normal leading-[22px] sm:leading-[23.5px] md:leading-[24.5px] mb-8">
          Get personalized service from licensed insurance professionals in your area who understand
          your unique needs.
        </p>

        {/* Card */}
        <div className="bg-white rounded-[12.75px] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.10),0_8px_10px_-6px_rgba(0,0,0,0.10)] p-5 sm:p-6 md:p-[28px] pt-6 sm:pt-[26px] md:pt-[27px] space-y-4 sm:space-y-5 md:space-y-[21px] w-full">
          {/* Inputs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label htmlFor="zip" className="block text-[12.3px] leading-[17.5px] font-normal mb-1 text-left text-[#364153] font-[Segoe UI Symbol]">
                ZIP Code
              </label>

              <input
                id="zip"
                type="text"
                placeholder="Enter ZIP Code"
                className="flex items-center p-[6.94px] pb-[8.06px] pl-[15px] sm:pr-[159.5px] pr-4 self-stretch rounded-[6.75px] bg-[#F3F3F5] w-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-center sm:text-left font-[Segoe UI Symbol] text-[12.3px] leading-[17.5px]"
              />
            </div>

            <div>
              <label
                htmlFor="insurance"
                className="block text-[12.3px] leading-[17.5px] font-normal mb-1 text-left text-[#364153] font-[Segoe UI Symbol]"
              >
                Insurance Need
              </label>

              <div className="relative">
                <select
                  id="insurance"
                  className="text-[#717182] text-center sm:text-left font-[Segoe UI Symbol] text-[12.3px] leading-[17.5px] flex items-center py-[8px] sm:py-[8px] px-[11.5px] pr-10 sm:pr-[159.5px] self-stretch rounded-[6.75px] bg-[#F3F3F5] w-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                >
                  <option>Select type</option>
                  <option>Health</option>
                  <option>Auto</option>
                  <option>Life</option>
                </select>

                {/* custom arrow */}
                <ChevronDown
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]"
                  aria-hidden="true"
                />
              </div>

            </div>
          </div>

          {/* Button */}
          <button
            type="button"
            className="w-full px-4 sm:px-[203px] py-[10.94px] sm:pr-[171px] pr-0 pb-[13.06px] flex justify-center items-center gap-[1px] bg-[#3D5FD1] text-white font-medium rounded-[6.75px] transition hover:bg-blue-700"
          >
            <div className="flex items-center justify-center gap-2">
              <MapPin className="flex w-[16px] h-[16px] flex-col justify-center items-center aspect-[1/1]" />
              <span className="flex flex-col justify-center w-[136px] h-[18px] text-white font-[Segoe UI Symbol] text-[14px] font-normal leading-[21px] text-center md:text-left">
                Find Local Agents
              </span>
            </div>
          </button>

          {/* Footer text */}
          <p className="text-[#6A7282] text-center font-[Segoe UI Symbol] text-[12.3px] font-normal leading-[17.5px]">
            Connect with licensed agents • Free consultation • No pressure
          </p>
        </div>
      </div>
    </section>
  );
});

export default LandingPage4;
