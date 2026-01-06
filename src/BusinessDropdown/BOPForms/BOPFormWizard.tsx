import  { useState } from "react";
import PropertyDetailsForm from "./PropertyDetails";
import CoverageOptions from "./CoverageOptions";

export default function BOPFormWizard() {
  const [currentStep, setCurrentStep] = useState(1);

  const handleNext = () => {
    setCurrentStep(prev => prev + 1);
  };

  const handleBack = () => {
    setCurrentStep(prev => prev - 1);
  };

  switch (currentStep) {
    case 1:
      return (
        <PropertyDetailsForm
          onContinue={handleNext}
          onBack={currentStep > 1 ? handleBack : undefined}
        />
      );
    case 2:
      return (
        <CoverageOptions
          onContinue={handleNext}
          onBack={handleBack}
        />
      );
    default:
      return <div>Form Complete!</div>;
  }
}