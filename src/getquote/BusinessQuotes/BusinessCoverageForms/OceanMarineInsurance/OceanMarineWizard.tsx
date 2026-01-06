import { memo, useState } from "react";
import { useNavigate } from "react-router-dom";
import HeaderBar from "../../../../components/HeadersBar";
import { CommercialPropertyStepProgressBar } from "../../../../components/StepProgressBar";
import CargoShipping from "./CargoShipping";
// Import other Ocean Marine components when they exist
// import CoverageClaims from "./CoverageClaims";
// import ConfirmAndSubmit from "./ConfirmAndSubmit";

type CargoData = {
  valuePerShipment?: string;
  annualCargoValue?: string;
  maxSingleShipment?: string;
  shipmentsPerYear?: string;
  shippingMethods?: Record<string, boolean>;
  countriesOrigin?: string;
  countriesDestination?: string;
  packagingType?: string;
  vesselInfo?: string;
  ownVessel?: boolean | null;
  goodsDescription?: string;
};

type FormData = {
  cargo: CargoData;
  // Add other step data types as needed
};

const OceanMarineWizard = memo(function OceanMarineWizard() {
  const [step, setStep] = useState(0);
  const navigate = useNavigate();
  const [, setFormData] = useState<FormData>({
    cargo: { /* Empty block */ },
  });

  // Step 0: Cargo & Shipping
  if (step === 0) {
    return (
      <>
        <HeaderBar />
        <div className="bg-[#F9FAFB] min-h-screen">
          <CommercialPropertyStepProgressBar step={step} />
          <CargoShipping
            onBack={() => {
              // Navigate back to coverage selection or previous page
              navigate(-1);
            }}
            onNext={(data) => {

              setFormData(prev => ({ ...prev, cargo: data }));
              setStep(1);
            }}
          />
        </div>
      </>
    );
  }

  // Step 1: Coverage & Claims (placeholder for now)
  if (step === 1) {
    return (
      <>
        <HeaderBar />
        <div className="bg-[#F9FAFB] min-h-screen">
          <CommercialPropertyStepProgressBar step={step} />
          <div className="flex items-center justify-center min-h-screen">
            <div className="text-center">
              <h1 className="text-2xl font-bold mb-4">Coverage & Claims</h1>
              <p className="mb-4">This step is coming soon...</p>
              <div className="flex gap-4">
                <button
                  onClick={() => setStep(0)}
                  className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
                >
                  Back
                </button>
                <button
                  onClick={() => setStep(2)}
                  className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                >
                  Continue
                </button>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  // Step 2: Confirm & Submit (placeholder for now)
  if (step === 2) {
    return (
      <>
        <HeaderBar />
        <div className="bg-[#F9FAFB] min-h-screen">
          <CommercialPropertyStepProgressBar step={step} />
          <div className="flex items-center justify-center min-h-screen">
            <div className="text-center">
              <h1 className="text-2xl font-bold mb-4">Confirm & Submit</h1>
              <p className="mb-4">Review and submit your Ocean Marine Insurance application</p>
              <div className="flex gap-4">
                <button
                  onClick={() => setStep(1)}
                  className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
                >
                  Back
                </button>
                <button
                  onClick={() => {

                    navigate('/oceanmarine-submitted');
                  }}
                  className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
                >
                  Submit Application
                </button>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  // Default return (shouldn't reach here)
  return null;
});

export default OceanMarineWizard;