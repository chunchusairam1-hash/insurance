// src/routes/InsuranceRoutes.tsx
import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";

// Lazily loaded route components for better bundle splitting
const LifeInsuranceForm = lazy(() => import("../getquote/LifeQuotes/LifeInsuranceForm"));
const InsuranceQuotesPage = lazy(() => import("../getquote/LifeQuotes/InsuranceQuotesPage"));
const LifeQuoteSubmitted = lazy(() => import("../components/LifeQuoteSubmitted"));
const ContactDeliveryStep = lazy(() => import("../getquote/LifeQuotes/ContactDeliveryStep"));
const HomeQuoteStep1 = lazy(() => import("../getquote/HomeQuotes/HomeQuoteStep1"));
const VehicleDetailsStep = lazy(() => import("../getquote/AutoQuotes/VehicleDetailsStep"));
const FarmApplicantForm = lazy(() => import("../getquote/CropQuotes/FarmApplicantForm"));
const HealthInsuranceStart = lazy(() => import("../getquote/HealthQuotes/HealthInsuranceStart"));
const BusinessInsuranceStart = lazy(() => import("../getquote/BusinessQuotes/BusinessInsuranceStart"));
const RentalPropertyForm = lazy(() => import("../PersonalDropdown/RentalPropertyForm"));
const UmbrellaInsuranceForm = lazy(() => import("../PersonalDropdown/Umbrellaforms/UmbrellaInsuranceForm"));
const BopIntake = lazy(() => import("../BusinessDropdown/BOPForms/BOPIntake"));
const CommercialPropertyForm = lazy(() => import("../BusinessDropdown/CommercialPropertyInsurance/CommercialPropertyForm"));
const BusinessInformation = lazy(() => import("../BusinessDropdown/commercialautoinsurance/BusinessInformation"));
const CyberLiabilityIntake = lazy(() => import("../BusinessDropdown/CyberLiabilityInsurance/LiabilithInsurance"));
const GeneralLiabilityIntake = lazy(() => import("../BusinessDropdown/GeneralLiabilityInsurance/GeneralLiabilityIntake"));
const OceanMarineIntake = lazy(() => import("../BusinessDropdown/OceanMarineInsurance/OceanMarineIntake"));
const AnnuityPersonalInfo = lazy(() => import("../Annuity/AnnuityPersonalInfo"));
const GroupHealthIntake = lazy(() => import("../BusinessDropdown/GroupHealthInsurance/GroupHealthIntake"));
const GroupLifeIntake = lazy(() => import("../BusinessDropdown/GroupLifeInsurance/GroupLifeIntake"));
const ProfessionalLiabilityStart = lazy(() => import("../BusinessDropdown/ProfessionalLiability/ProfessionalLiabilityStart"));
const WorkersCompensationStart = lazy(() => import("../BusinessDropdown/WorkersCompensation/WorkersCompensationStart"));
const BusinessUmbrellaStart = lazy(() => import("../BusinessDropdown/Umbrellaforbusiness/BusinessUmbrellaStart"));

const InsuranceRoutes = () => {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Routes>
      {/* Business */}
      <Route path="/business/marine" element={<OceanMarineIntake />} />
      <Route path="/business/group-health" element={<GroupHealthIntake />} />
      <Route path="/business/group-life" element={<GroupLifeIntake />} />
      <Route path="/business/professional-liability" element={<ProfessionalLiabilityStart />} />
      <Route path="/business/umbrella" element={<BusinessUmbrellaStart />} />
      <Route path="/business/workers-comp" element={<WorkersCompensationStart />} />
      <Route path="/business/bop" element={<BopIntake />} />
      <Route path="/business/property" element={<CommercialPropertyForm />} />
      <Route path="/business/auto" element={<BusinessInformation />} />
      <Route path="/business/cyber" element={<CyberLiabilityIntake />} />
      <Route path="/business/general" element={<GeneralLiabilityIntake />} />

      {/* Personal  https://www.youtube.com/watch?v=wd-5EtlLl-k */}
      <Route path="/personal/Auto/AboutVechilestep" element={< VehicleDetailsStep />} />
      <Route path="/personal/home" element={<HomeQuoteStep1 />} />
      <Route path="/personal/renters" element={<RentalPropertyForm />} />
      <Route path="/personal/umbrella" element={<UmbrellaInsuranceForm />} />

      {/* Life */}
      <Route path="/life/term" element={<LifeInsuranceForm />} />
      <Route path="/life/whole" element={<LifeInsuranceForm />} />
      <Route path="/life/universal" element={<LifeInsuranceForm />} />
      <Route path="/life/indexed-universal" element={<LifeInsuranceForm />} />
      <Route path="/life/variable-universal" element={<LifeInsuranceForm />} />

      {/* Agriculture */}
      <Route path="/agri/environmental" element={<FarmApplicantForm />} />
      <Route path="/agri/livestock" element={<FarmApplicantForm />} />
      <Route path="/agri/equipment" element={<FarmApplicantForm />} />

      {/* Start ques button  */}
      <Route path="/life/form" element={<LifeInsuranceForm />} />
      <Route path="/quotes-page" element={<InsuranceQuotesPage />} />

      {/* Submission pages routes */}
      <Route path="/quote-submitted" element={<LifeQuoteSubmitted referenceNumber="" />} />
      <Route path="/life-quote-submitted" element={<LifeQuoteSubmitted referenceNumber="" quoteType="Life" />} />
      <Route path="/home-quote-submitted" element={<LifeQuoteSubmitted referenceNumber="" quoteType="Home" />} />
      <Route path="/auto-quote-submitted" element={<LifeQuoteSubmitted referenceNumber="" quoteType="Auto" />} />
      <Route path="/renters-quote-submitted" element={<LifeQuoteSubmitted referenceNumber="" quoteType="Renters" />} />
      <Route path="/health-quote-submitted" element={<LifeQuoteSubmitted referenceNumber="" quoteType="Health" />} />
      <Route path="/umbrella-quote-submitted" element={<LifeQuoteSubmitted referenceNumber="" quoteType="Umbrella" />} />
      <Route path="/bop-quote-submitted" element={<LifeQuoteSubmitted referenceNumber="" quoteType="Business" />} />
      <Route path="/commercial-quote-submitted" element={<LifeQuoteSubmitted referenceNumber="" quoteType="Business" />} />
      <Route path="/annuity-quote-submitted" element={<LifeQuoteSubmitted referenceNumber="" quoteType="Annuity" />} />
      <Route path="/agri-quote-submitted" element={<LifeQuoteSubmitted referenceNumber="" quoteType="Agriculture" />} />

      {/* Specific Business Submission Routes */}
      <Route path="/marine-quote-submitted" element={<LifeQuoteSubmitted referenceNumber="" quoteType="Ocean Marine" />} />
      <Route path="/group-health-quote-submitted" element={<LifeQuoteSubmitted referenceNumber="" quoteType="Group Health" />} />
      <Route path="/group-life-quote-submitted" element={<LifeQuoteSubmitted referenceNumber="" quoteType="Group Life" />} />
      <Route path="/professional-liability-quote-submitted" element={<LifeQuoteSubmitted referenceNumber="" quoteType="Professional Liability" />} />
      <Route path="/workers-comp-quote-submitted" element={<LifeQuoteSubmitted referenceNumber="" quoteType="Workers Compensation" />} />
      <Route path="/property-quote-submitted" element={<LifeQuoteSubmitted referenceNumber="" quoteType="Commercial Property" />} />
      <Route path="/cyber-quote-submitted" element={<LifeQuoteSubmitted referenceNumber="" quoteType="Cyber Liability" />} />
      <Route path="/general-quote-submitted" element={<LifeQuoteSubmitted referenceNumber="" quoteType="General Liability" />} />
      <Route path="/business-umbrella-quote-submitted" element={<LifeQuoteSubmitted referenceNumber="" quoteType="Business Umbrella" />} />
      <Route path="/commercial-auto-quote-submitted" element={<LifeQuoteSubmitted referenceNumber="" quoteType="Commercial Auto" />} />

      <Route path="/quotesubmitted" element={<LifeQuoteSubmitted referenceNumber="" />} /> {/* Backwards compatibility */}

      <Route path="/" element={<ContactDeliveryStep />} />
      <Route path="/home/form" element={<HomeQuoteStep1 />} />
      <Route path="/auto/form" element={<VehicleDetailsStep />} />
      <Route path="/crop/form" element={<FarmApplicantForm />} />
      <Route path="/health/form" element={<HealthInsuranceStart />} />
      <Route path="/business/info" element={<BusinessInsuranceStart />} />

      <Route path="/health" element={<HealthInsuranceStart />} />
      <Route path="/annuity" element={<AnnuityPersonalInfo />} />

      {/* Business complete insurance  */}
      <Route path="/quote/ocean-marine" element={<OceanMarineIntake />} />
      <Route path="/quote/group-health" element={<GroupHealthIntake />} />
      <Route path="/quote/group-life" element={<GroupLifeIntake />} />
      <Route path="/quote/professional-liability" element={<ProfessionalLiabilityStart />} />
      <Route path="/quote/umbrella" element={<BusinessUmbrellaStart />} />
      <Route path="/quote/workers-compensation" element={<WorkersCompensationStart />} />
      <Route path="/quote/business-owner-policy" element={<BopIntake />} />
      <Route path="/quote/commercial-property" element={<CommercialPropertyForm />} />
      <Route path="/quote/commercial-auto" element={<BusinessInformation />} />
      <Route path="/quote/cyber-liability" element={<CyberLiabilityIntake />} />
      <Route path="/quote/general-liability" element={<GeneralLiabilityIntake />} />


      </Routes>
    </Suspense>
  );
};

export default InsuranceRoutes;
