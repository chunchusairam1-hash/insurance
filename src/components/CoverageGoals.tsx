import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Clock,
  ShieldCheck,
  Layers,
  TrendingUp,
  BarChart3,
} from 'lucide-react';

type InsuranceType = {
  title: string;
  description: string;
  Icon: React.ElementType;
};

const insuranceOptions: InsuranceType[] = [
  { title: 'Term Insurance', description: 'Pure life insurance for a specific time period', Icon: Clock },
  { title: 'Whole Life Insurance', description: 'Permanent coverage with guaranteed cash value growth', Icon: ShieldCheck },
  { title: 'Universal Life', description: 'Adjustable premiums and death benefits with cash value', Icon: Layers },
  { title: 'Indexed Universal', description: 'Growth linked to market index with downside protection', Icon: TrendingUp },
  { title: 'Variable Universal', description: 'Direct investment control with highest growth potential', Icon: BarChart3 },
];

const CoverageGoals: React.FC = () => {
  const [selected, setSelected] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSelect = (title: string) => {
    setSelected(title);
    // 👇 change this path to your actual Health & Lifestyle route if needed
    navigate('/life/health-lifestyle');
  };

  return (
    <div className="bg-[#F9FAFB] min-h-screen py-10 sm:py-12">
      {/* Progress Bar */}
      <div className="w-full pb-4 sm:pb-6">
        <div className="max-w-5xl mx-auto">
          {/* Scroll container on small screens so labels don't squish */}
          <div className="overflow-x-auto md:overflow-visible -mx-3 sm:mx-0 px-3 sm:px-0">
            <div className="flex items-center justify-between min-w-[700px] sm:min-w-0 px-1 sm:px-6">
              {[
                'Who Needs Coverage',
                'Coverage Goals',
                'Health & Lifestyle',
                'Contact Info',
                'Review & Submit',
              ].map((label, index) => {
                const isActive = index === 1;
                const isCompleted = index < 1;
                const isLast = index === 4;

                return (
                  <div key={label} className="flex items-center w-full">
                    <div className="flex flex-col items-center text-center min-w-[84px]">
                      <div
                        className={`rounded-full flex items-center justify-center border-2 
                                    w-8 h-8 sm:w-10 sm:h-10 ${(() => {
                          if (isActive) return 'bg-white border-blue-600 text-blue-600';
                          if (isCompleted) return 'bg-blue-600 border-blue-600 text-white';
                          return 'bg-gray-100 border-gray-300 text-teal-600';
                        })()}`}
                      >
                        {isCompleted ? '✓' : index + 1}
                      </div>
                      <span
                        className={`mt-2 leading-tight text-[10px] sm:text-xs text-center break-words hyphens-auto max-w-[110px] sm:max-w-none
                        ${isActive ? 'text-blue-600 font-medium' : 'text-gray-500'}`}
                      >
                        {label}
                      </span>
                    </div>

                    {!isLast && (
                      <div className="flex-1 h-[2px] bg-gray-300 mx-2 sm:mx-4" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Title */}
      <div className="text-center mt-4 sm:mt-6 px-4">
        <h2 className="text-xl sm:text-2xl font-semibold text-gray-900">Coverage goals</h2>
        <p className="text-xs sm:text-sm text-gray-600 mt-1">
          Help us understand your coverage needs and financial protection goals.
        </p>
      </div>

      {/* Insurance Options */}
      <div className="bg-white max-w-3xl mx-auto mt-6 sm:mt-8 rounded-xl shadow px-4 sm:px-6 py-5 sm:py-6 space-y-6">
        <div>
          <div className="block text-sm font-medium text-gray-800 mb-3 text-center sm:text-left">
            Choose Insurance Types
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            {insuranceOptions.map((option) => {
              const isSelected = selected === option.title;
              return (
                <button
                  key={option.title}
                  onClick={() => handleSelect(option.title)}
                  className={`text-center border rounded-xl px-4 py-5 sm:py-6 flex flex-col items-center justify-center transition duration-150
                              focus:outline-none focus:ring-2 focus:ring-blue-500/40
                  ${isSelected
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-gray-300 text-gray-700 hover:border-blue-400'
                  }`}
                >
                  <option.Icon className="w-6 h-6 mb-2" />
                  <h4 className="font-semibold text-sm">{option.title}</h4>
                  <p className="text-xs text-gray-500 mt-1 leading-snug">{option.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Back Button */}
        <div className="text-center">
          <button
            className="text-sm text-blue-600 hover:underline"
            onClick={() => globalThis.history.back()}
          >
            &lt; Back
          </button>
        </div>
      </div>
    </div>
  );
};

export default CoverageGoals;
