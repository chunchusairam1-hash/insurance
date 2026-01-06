import React from "react";
import { Star, Award, Clock, MapPin } from "lucide-react";

const features = [
  {
    title: "Industry-Leading Service",
    description: "Rated A+ by A.M. Best with 98% customer satisfaction rating",
    icon: <Award className="w-5 h-5 text-[#3D5FD1]" />,
    bg: "bg-[#DBEAFE]",
  },
  {
    title: "24/7 Claims Support",
    description:
      "Round-the-clock claims processing with average 3-day settlement",
    icon: <Clock className="w-5 h-5 text-[#3D5FD1]" />,
    bg: "bg-[#DBEAFE]",
  },
  {
    title: "Local Expertise",
    description:
      "Over 5,000 licensed agents nationwide who understand your community",
    icon: <MapPin className="w-5 h-5 text-[#3D5FD1]" />,
    bg: "bg-[#F3E8FF]",
  },
];

export default function TrustSection() {
  return (
    <section className="w-full px-4 md:px-6 py-[84px] bg-white">
       <div className="max-w-[1316px] mx-auto flex flex-col md:flex-row justify-between items-center md:items-center gap-8 md:gap-[56px]">
        {/* Left Side */}
        <div className="w-full md:max-w-[calc(100%-420px-56px)] text-center md:text-left px-2 sm:px-4 md:px-0">
          <h2 className="text-[#101828] font-[Segoe UI Symbol] text-[24px] sm:text-[28px] md:text-[31.5px] font-normal leading-[30px] sm:leading-[33px] md:leading-[35px] self-stretch mb-4 px-1.5 sm:px-0">
            Why millions trust InsuranceBorder?
          </h2>
          <p className="text-[#4A5565] font-[Segoe UI Symbol] text-[15px] sm:text-[16.5px] md:text-[17.5px] font-normal leading-[22px] sm:leading-[23.5px] md:leading-[24.5px] self-stretch mb-8 px-1.5 sm:px-0">
            For nearly four decades, we've been protecting American families and
            businesses with comprehensive insurance solutions and exceptional
            service.
          </p>

          <ul className="space-y-5 sm:space-y-6 max-w-[600px] mx-auto md:mx-0 px-1.5 sm:px-0">
            {features.map(({ icon, title, description, bg }, idx) => (
              <li
                key={idx}
                className="w-full flex flex-col sm:flex-row items-center md:items-start justify-center md:justify-start gap-3 sm:gap-4 px-1 sm:px-0"
              >
                <div
                  className={`flex w-9 h-9 sm:w-[42px] sm:h-[42px] justify-center items-center flex-shrink-0 rounded-[8.75px] ${bg} mx-auto md:mx-0`}
                >
                  {icon}
                </div>
                <div className="w-full">
                  <h4 className="text-[#101828] font-[Segoe UI Symbol] text-[13px] sm:text-[14px] font-normal leading-[19px] sm:leading-[21px] text-center md:text-left">
                    {title}
                  </h4>
                  <p className="text-[#4A5565] font-[Segoe UI Symbol] text-[13px] sm:text-[14px] font-normal leading-[19px] sm:leading-[21px] text-center md:text-left">
                    {description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>


        {/* Right Side */}
        <div className="w-full bg-white rounded-[14px] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)] p-7">
          <h3 className="text-[#101828] text-center font-[Segoe UI Symbol] text-[21px] font-normal leading-[28px] self-stretch mb-1">
            Customer Satisfaction
          </h3>
          <p className="text-[#4A5565] text-center font-[Segoe UI Symbol] text-[14px] font-normal leading-[21px] self-stretch mb-4">
            What our customers say about us
          </p>

          <div className="flex justify-center gap-1 mb-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className="w-[21px] h-[21px] flex-shrink-0 text-yellow-400 fill-yellow-400"
              />
            ))}
          </div>


          <p className="text-[#101828] text-center font-[Segoe UI Symbol] text-[26.3px] font-normal leading-[31.5px]">
            4.8/5
          </p>
          <p className="text-[#4A5565] text-center font-[Segoe UI Symbol] text-[14px] font-normal leading-[21px] mb-6">
            Average Rating
          </p>

          <hr className="h-[1px] w-full bg-[var(--color-black-10,rgba(0,0,0,0.10))] border-0" />


          <div className="space-y-6 text-center">
            <div>
              <p className="text-[#3D5FD1] text-center font-[Segoe UI Symbol] text-[21px] font-normal leading-[28px] self-stretch mt-3 mb-1">$2.3B+</p>
              <p className="text-[#4A5565] text-center font-[Segoe UI Symbol] text-[12.3px] font-normal leading-[17.5px] self-stretch">Claims Paid Annually</p>
            </div>
            <div>
              <p className="text-[#00A63E] text-center font-[Segoe UI Symbol] text-[20.508px] font-normal leading-[28px] self-stretch mb-1">3.2M+</p>
              <p className="text-[#4A5565] text-center font-[Segoe UI Symbol] text-[12.3px] font-normal leading-[17.5px] self-stretch">Policies in Force</p>
            </div>
            <div>
              <p className="text-[#9810FA] text-center font-[Segoe UI Symbol] text-[21px] font-normal leading-[28px] self-stretch">39</p>
              <p className="text-[#4A5565] text-center font-[Segoe UI Symbol] text-[12.3px] font-normal leading-[17.5px] self-stretch">Years of Service</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
