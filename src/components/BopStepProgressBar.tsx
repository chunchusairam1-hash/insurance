import React from 'react';
import { Check } from 'lucide-react';

interface BopStepProgressBarProps {
  step: number;
}

const steps = [
  'Business Information',
  'Property Details',
  'Coverage Options',
  'Additional Information',
  'Review & Submit'
];

const BopStepProgressBar: React.FC<BopStepProgressBarProps> = ({ step }) => {
  return (
    <div className="w-full py-6 bg-[#F9FAFB]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between">
          {steps.map((stepName, index) => {
            const isActive = index === step;
            const isCompleted = index < step;

            return (
              <div key={stepName} className="flex flex-col items-center text-center flex-1">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${isCompleted
                    ? 'bg-blue-500 text-white'
                    : isActive
                      ? 'bg-blue-100 text-blue-600 border-2 border-blue-500'
                      : 'bg-gray-100 text-gray-400'
                  }`}>
                  {isCompleted ? (
                    <Check size={16} />
                  ) : (
                    <span className="text-sm font-medium">{index + 1}</span>
                  )}
                </div>

                <span className={`mt-2 text-xs font-medium ${isActive ? 'text-blue-600' : isCompleted ? 'text-gray-600' : 'text-gray-400'
                  }`}>
                  {stepName}
                </span>

                {index < steps.length - 1 && (
                  <div className={`absolute top-4 left-1/2 w-full h-0.5 ${index < step ? 'bg-blue-500' : 'bg-gray-200'
                    }`} style={{ transform: 'translateX(50%)' }} />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default BopStepProgressBar;