import React, { memo, useCallback, useMemo, useReducer, useState } from "react";
import {

    User2,
    ChevronDown,
    ArrowRight,
    Tractor,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import HeaderBar from "../../components/HeadersBar";
import { CropStepProgressBar } from "../../components/StepProgressBar";

import "react-phone-input-2/lib/style.css";
import CropsLivestockCoverage from "./Crops & Livestock Coverage";
import FarmAssetsHistory from "./FarmAssetsHistory";
import QuoteReview from "./QuoteReview";
import StatsSatisfaction from "../../components/StatsSatisfaction";





/* ==============================
   Types
   ============================== */

type EntityType = "Sole Proprietorship" | "Partnership" | "LLC" | "Corporation" | "Trust";
type FarmType = "Crop" | "Livestock" | "Dairy" | "Speciality" | "Aquaculture" | "Mixed";
type RevenueBand =
    | "$0 to $25,000"
    | "$25,000 to $50,000"
    | "$50,000 to $100,000"
    | "$100,000 to $250,000"
    | "$250,000+";

type FormState = {
    fullName: string;
    email: string;
    phone: string;
    countryCode: string;
    entityType: EntityType;
    state: string;
    county: string;
    zip: string;
    farmName: string;
    acresOwned: string;
    acresLeased: string;
    farmTypes: FarmType[];
    revenue: RevenueBand | "";
};

type CoverageData = {
    selectedCrops?: string[];
    selectedLivestock?: string[];
    coverageLevel?: string;
    expectedYield?: string;
    insurancePlan?: string;
    [key: string]: string | boolean | File | null | string[] | undefined;
};

type AssetsData = {
    equipmentValue?: string;
    barnsSheds?: string;
    storageUnits?: string;
    liability?: boolean;
    businessInterruption?: boolean;
    perils?: string[];
    claimHistory?: string;
};

type Props = {
    defaultValues?: Partial<FormState>;
    onBack?: () => void;
};

/* ==============================
   Helpers
   ============================== */

const cx = (...cls: (string | false | null | undefined)[]) => cls.filter(Boolean).join(" ");

const initialState: FormState = {
    fullName: "",
    email: "",
    phone: "",
    countryCode: "+1",
    entityType: "LLC",
    state: "",
    county: "",
    zip: "",
    farmName: "",
    acresOwned: "",
    acresLeased: "",
    farmTypes: [],
    revenue: "",
};

type Action =
    | { type: "SET"; name: keyof FormState; value: string }
    | { type: "TOGGLE_FARM_TYPE"; value: FarmType }
    | { type: "MERGE"; value: Partial<FormState> };

function reducer(state: FormState, action: Action): FormState {
    switch (action.type) {
        case "SET":
            return { ...state, [action.name]: action.value } as FormState;
        case "TOGGLE_FARM_TYPE": {
            const has = state.farmTypes.includes(action.value);
            return { ...state, farmTypes: has ? state.farmTypes.filter((t) => t !== action.value) : [...state.farmTypes, action.value] };
        }
        case "MERGE":
            return { ...state, ...action.value };
        default:
            return state;
    }
}

/* ==============================
   Small, memoized UI atoms
   ============================== */

const IconBadge = memo(({ children }: { children: React.ReactNode }) => (
    <span className="inline-flex h-[24px] w-[24px] items-center justify-center rounded-full bg-[#EEF2FF] text-[#3D5FD1]">
        {children}
    </span>
));
IconBadge.displayName = "IconBadge";

const SectionHeader = memo(({ icon, title }: { icon: React.ReactNode; title: string }) => (
    <div className="flex items-center gap-2 text-[#364153] mb-2">
        <IconBadge>{icon}</IconBadge>
        <h3 className="text-[#364153] font-[Segoe_UI_Symbol] text-[14px] leading-[21px] font-normal w-auto sm:w-[170.667px]">{title}</h3>
    </div>
));
SectionHeader.displayName = "SectionHeader";

const Line = memo(() => <div className="h-px w-full border-t border-dashed border-[#E5E7EB]" />);
Line.displayName = "Line";

const ErrorText = memo(({ error }: { error?: string }) =>
    error ? <p className="mt-1 text-[11px] text-red-500">{error}</p> : null
);
ErrorText.displayName = "ErrorText";

const Label = memo(({ children }: { children: React.ReactNode }) => (
    <label className="mb-1 block   text-[#364153] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] font-normal self-stretch">
        {children}
    </label>
));
Label.displayName = "Label";

const BaseInput = memo(
    ({
        className,
        hasError,
        ...props
    }: React.InputHTMLAttributes<HTMLInputElement> & { className?: string; hasError?: boolean }) => (
        <input
            className={cx(
                " rounded-[6.75px] border bg-white h-[33px] self-stretch w-full  px-[11px] py-[6px] font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#717182] outline-none transition-colors placeholder:text-[#717182]",
                hasError ? "border-red-500 focus:border-red-500 focus:ring-red-200" : "border-[#E5E7EB] focus:border-[#3D5FD1] focus:ring-[#3D5FD1]/20",
                "focus:bg-white focus:ring-2",
                className
            )}
            {...props}
        />
    )
);
BaseInput.displayName = "BaseInput";

const BaseSelect = memo(
    ({
        className,
        children,
        hasError,
        ...props
    }: React.SelectHTMLAttributes<HTMLSelectElement> & { className?: string; hasError?: boolean }) => (
        <div className="relative">
            <select
                className={cx(
                    "h-[33px] w-full appearance-none rounded-[6.75px] border bg-[#F9FAFB] px-[11px] py-[6px] pr-8 font-[Segoe_UI_Symbol] text-[12.3px] leading-[17.5px] text-[#717182] outline-none transition-colors",
                    hasError ? "border-red-500 focus:border-red-500 focus:ring-red-200" : "border-[#F3F3F5] focus:border-[#3D5FD1] focus:ring-[#3D5FD1]/20",
                    "focus:bg-white focus:ring-2",
                    className
                )}
                {...props}
            >
                {children}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-[#717182]" />
        </div>
    )
);
BaseSelect.displayName = "BaseSelect";

/* Checkbox tile */
const Tile = memo(
    ({
        title,
        subtitle,
        checked,
        onChange,
        icon,
    }: {
        title: string;
        subtitle: string;
        checked: boolean;
        onChange: () => void;
        icon?: React.ReactNode;
    }) => (
        <button
            type="button"
            onClick={onChange}
            className={cx(
                "flex h-[56px] w-full items-center justify-between rounded-[6.75px] border px-2 sm:px-3 transition-colors",
                checked ? "border-[#3D5FD1] bg-[#EEF2FF]" : "border-[#E5E7EB] bg-white hover:border-[#D1D5DB]"
            )}
        >
            <div className="flex items-center gap-2 text-left">
                <input type="checkbox" className="h-[16px] w-[16px] accent-[#3D5FD1]" checked={checked} readOnly />
                <div>
                    <div className="font-[Segoe_UI_Symbol] text-[12px] sm:text-[13px] leading-[16px] sm:leading-[18px] text-[#364153]">{title}</div>
                    <div className="font-[Segoe_UI_Symbol] text-[10px] sm:text-[11px] leading-[14px] sm:leading-[15px] text-[#717182]">{subtitle}</div>
                </div>
            </div>
            {icon ? <div className="text-[#717182]">{icon}</div> : null}
        </button>
    )
);
Tile.displayName = "Tile";

/* CTA */
const PrimaryButton = memo(
    ({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
        <button
            {...props}
            className={cx(
                "flex h-[41px] w-full items-center justify-center gap-[3px] rounded-[6.75px] bg-[#3D5FD1] px-4 py-[10px] font-[Segoe_UI_Symbol] text-[14px] font-normal leading-[21px] text-white transition-colors",
                "hover:bg-[#3453bf] active:bg-[#2d49ab]",
                props.disabled && "cursor-not-allowed bg-[#9CA3AF] hover:bg-[#9CA3AF] active:bg-[#9CA3AF]"
            )}
        >
            {children}
        </button>
    )
);
PrimaryButton.displayName = "PrimaryButton";



/* ==============================
   Main Component
   ============================== */

const FarmApplicantForm: React.FC<Props> = memo(({ defaultValues }) => {
    const navigate = useNavigate();
    const [state, dispatch] = useReducer(reducer, { ...initialState, ...defaultValues });
    const [currentStep, setCurrentStep] = useState(0); // 0: Farm Details, 1: Crops & Livestock Coverage, 2: Farm Assets History, 3: Quote Review
    const [coverageData, setCoverageData] = useState<CoverageData | null>(null);
    const [assetsData, setAssetsData] = useState<AssetsData | null>(null);
    const [submitted, setSubmitted] = useState(false);

    const set = useCallback(
        (name: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
            let formattedValue = e.target.value;

            // Apply formatting based on field type
            switch (name) {
                case 'fullName':
                    formattedValue = e.target.value.replace(/[^A-Za-z\s'-]/g, '').slice(0, 50);
                    break;
                case 'email':
                    formattedValue = e.target.value.toLowerCase().slice(0, 100);
                    break;
                case 'zip':
                    formattedValue = e.target.value.replace(/[^\d-]/g, '').slice(0, 10);
                    break;
                case 'farmName':
                    formattedValue = e.target.value.slice(0, 100);
                    break;
                case 'acresOwned':
                case 'acresLeased': {
                    // Only allow positive numbers
                    const numValue = e.target.value.replace(/[^\d]/g, '');
                    formattedValue = numValue ? Math.min(parseInt(numValue), 1000000).toString() : '';
                    break;
                }
            }

            dispatch({ type: "SET", name, value: formattedValue });
            // Clear submitted state to allow live validation
            if (submitted) setSubmitted(false);
        },
        [submitted]
    );



    const toggleType = useCallback(
        (t: FarmType) => () => {
            dispatch({ type: "TOGGLE_FARM_TYPE", value: t });
            // Clear submitted state to allow live validation
            if (submitted) setSubmitted(false);
        },
        [submitted]
    );

    // Separate validation function to avoid dependency issues
    const validateFormFields = useCallback((formState: FormState, isSubmitted: boolean) => {
        const errors: Record<string, string> = { /* Empty block */ };

        // Full name validation
        if (isSubmitted && !formState.fullName.trim()) {
            errors.fullName = "Full name is required";
        } else if (isSubmitted && formState.fullName.trim().length < 2) {
            errors.fullName = "Name must be at least 2 characters";
        } else if (isSubmitted && formState.fullName.trim().length > 50) {
            errors.fullName = "Name cannot exceed 50 characters";
        } else if (isSubmitted && !/^[a-zA-Z\s'-]+$/.test(formState.fullName.trim())) {
            errors.fullName = "Only letters, spaces, hyphens, and apostrophes allowed";
        }

        // Email validation
        if (isSubmitted && !formState.email.trim()) {
            errors.email = "Email is required";
        } else if (isSubmitted && formState.email.length > 100) {
            errors.email = "Email cannot exceed 100 characters";
        } else if (isSubmitted && formState.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formState.email)) {
            errors.email = "Please enter a valid email address";
        }

        // Phone validation
        if (isSubmitted && !formState.phone.trim()) {
            errors.phone = "Phone number is required";
        } else if (isSubmitted && formState.phone) {
            const cleaned = formState.phone.replace(/\D/g, "");
            if (cleaned.length < 10) {
                errors.phone = "Phone number must be at least 10 digits";
            } else if (cleaned.length > 15) {
                errors.phone = "Phone number cannot exceed 15 digits";
            } else if (cleaned.startsWith('0') || cleaned.startsWith('1')) {
                errors.phone = "Phone number cannot start with 0 or 1";
            }
        }

        // Location validation
        if (isSubmitted && !formState.state) errors.state = "Please select a state";
        if (isSubmitted && !formState.county) errors.county = "Please select a county";
        if (isSubmitted && !formState.zip.trim()) {
            errors.zip = "ZIP code is required";
        } else if (isSubmitted && formState.zip && !/^\d{5}(-\d{4})?$/.test(formState.zip)) {
            errors.zip = "Enter a valid ZIP code (5 digits or ZIP+4)";
        }

        // Farm name validation
        if (isSubmitted && !formState.farmName.trim()) {
            errors.farmName = "Farm name is required";
        } else if (isSubmitted && formState.farmName.trim().length < 2) {
            errors.farmName = "Farm name must be at least 2 characters";
        } else if (isSubmitted && formState.farmName.trim().length > 100) {
            errors.farmName = "Farm name cannot exceed 100 characters";
        }

        // Acres validation with enhanced checks
        const ownedAcres = formState.acresOwned ? Number(formState.acresOwned) : 0;
        const leasedAcres = formState.acresLeased ? Number(formState.acresLeased) : 0;
        const totalAcres = ownedAcres + leasedAcres;

        if (isSubmitted && formState.acresOwned) {
            if (isNaN(ownedAcres) || ownedAcres < 0) {
                errors.acresOwned = "Must be a valid positive number";
            } else if (ownedAcres > 1000000) {
                errors.acresOwned = "Acres owned cannot exceed 1,000,000";
            }
        }

        if (isSubmitted && formState.acresLeased) {
            if (isNaN(leasedAcres) || leasedAcres < 0) {
                errors.acresLeased = "Must be a valid positive number";
            } else if (leasedAcres > 1000000) {
                errors.acresLeased = "Acres leased cannot exceed 1,000,000";
            }
        }

        // Must have some acres and reasonable total
        if (isSubmitted && totalAcres === 0) {
            errors.acresOwned = "Must own or lease at least some acres";
        } else if (isSubmitted && totalAcres > 0 && totalAcres < 0.1) {
            errors.acresOwned = "Total acres must be at least 0.1";
        }

        // Farm type validation
        if (isSubmitted && formState.farmTypes.length === 0) {
            errors.farmTypes = "Please select at least one farm type";
        } else if (isSubmitted && formState.farmTypes.length > 3) {
            errors.farmTypes = "Please select no more than 3 farm types";
        }

        // Revenue validation
        if (isSubmitted && !formState.revenue) {
            errors.revenue = "Please select annual revenue";
        }

        return errors;
    }, []);

    const fieldErrors = useMemo(() => {
        return validateFormFields(state, submitted);
    }, [validateFormFields, state, submitted]);

    // Live validation helpers
    const validationErrors = useMemo(() => {
        const errorFields = Object.keys(fieldErrors);
        return errorFields.map(field => {
            switch (field) {
                case 'fullName': return 'Full Name';
                case 'email': return 'Email';
                case 'phone': return 'Phone Number';
                case 'state': return 'State';
                case 'county': return 'County';
                case 'zip': return 'ZIP Code';
                case 'farmName': return 'Farm Name';
                case 'acresOwned': return 'Acres Owned';
                case 'acresLeased': return 'Acres Leased';
                case 'farmTypes': return 'Farm Type';
                case 'revenue': return 'Annual Revenue';
                default: return field;
            }
        });
    }, [fieldErrors]);

    const handleSubmit = useCallback(
        (e: React.FormEvent) => {
            e.preventDefault();
            setSubmitted(true);

            // Recalculate errors with submitted = true
            const currentErrors = validateFormFields(state, true);

            if (Object.keys(currentErrors).length === 0) {
                setCurrentStep(1); // Move to step 1 (Crops & Livestock Coverage)
            }
        },
        [validateFormFields, state]
    );

    // Show Crops & Livestock Coverage when currentStep is 1
    if (currentStep === 1) {
        return (
            <>
                <HeaderBar />
                <div className="w-full bg-[#F6F8FB] min-h-screen">
                    <div className="w-full py-4 sm:py-6">
                        <CropStepProgressBar current={1} />
                    </div>
                    <CropsLivestockCoverage
                        onBack={() => setCurrentStep(0)}
                        onNext={(data) => {
                            setCoverageData(data);
                            setCurrentStep(2);
                        }}
                    />
                </div>
            </>
        );
    }

    // Show Farm Assets History when currentStep is 2
    if (currentStep === 2) {
        return (
            <>
                <HeaderBar />
                <div className="w-full bg-[#F6F8FB] min-h-screen">
                    <div className="w-full py-4 sm:py-6">
                        <CropStepProgressBar current={2} />
                    </div>
                    <FarmAssetsHistory
                        onBack={() => setCurrentStep(1)}
                        onContinue={(data) => {

                            setAssetsData(data);

                            setCurrentStep(3);
                        }}
                    />
                </div>
            </>
        );
    }

    // Show Crop Quote Review when currentStep is 3

    if (currentStep === 3) {


        // Transform data to match QuoteReview props
        const farmInfo = {
            farmName: state.farmName || "N/A",
            totalAcres: (parseInt(state.acresOwned || "0") + parseInt(state.acresLeased || "0")).toString(),
            location: `${state.county}, ${state.state} ${state.zip}`.trim(),
            farmType: state.farmTypes.join(", ") || "N/A",
            annualRevenue: state.revenue || "N/A",
            ownerName: state.fullName || "N/A",
            emailMasked: state.email ? state.email.replace(/(.{2})(.*)(@.*)/, '$1***$3') : "N/A",
            phone: state.phone || "N/A",
            entityType: state.entityType,
            state: state.state,
            county: state.county,
            zipCode: state.zip
        };

        // Extract selected crops and livestock from coverageData
        const selectedCrops = coverageData ? Object.keys(coverageData)
            .filter(key => key.startsWith('crop_') && coverageData[key])
            .map(key => key.replace('crop_', '')) : [];

        const selectedLivestock = coverageData ? Object.keys(coverageData)
            .filter(key => key.startsWith('animal_') && coverageData[key])
            .map(key => key.replace('animal_', '')) : [];

        const coverage = {
            crops: selectedCrops.length > 0 ? selectedCrops.join(", ") : "N/A",
            livestock: selectedLivestock.length > 0 ? selectedLivestock.join(", ") : "N/A",
            coverageLevel: (typeof coverageData?.coverage_level === 'string' ? coverageData.coverage_level : "N/A"),
            equipmentValue: assetsData?.equipmentValue ? `$${assetsData.equipmentValue}` : "N/A",
            expectedYieldPerAcre: (typeof coverageData?.expected_yield === 'string' ? coverageData.expected_yield : "N/A"),
            insurancePlan: (typeof coverageData?.insurance_plan === 'string' ? coverageData.insurance_plan : "N/A")
        };

        return (
            <>
                <HeaderBar />
                <div className="w-full bg-[#F6F8FB] min-h-screen">
                    <div className="w-full py-4 sm:py-6">
                        <CropStepProgressBar current={3} />
                    </div>
                    <QuoteReview
                        farmInfo={farmInfo}
                        coverage={coverage}
                        formData={coverageData}
                        assetsData={assetsData}
                        onBack={() => setCurrentStep(2)}
                        onEditFarmInfo={() => setCurrentStep(0)}
                        onEditCoverage={() => setCurrentStep(1)}
                        onEditAssets={() => setCurrentStep(2)}
                        onSubmit={() => navigate("/insurance/agri-quote-submitted?type=crop")}
                    />
                </div>
            </>
        );
    }

    return (
        <div className="min-h-[1305px] w-full bg-[#F6F8FB]">
            <HeaderBar />

            <div className="mx-auto max-w-[1316px] px-4 sm:px-6">
                <div className="pt-6 sm:pt-2" />

                {/* Step Progress Bar */}
                <CropStepProgressBar current={0} />

                {/* Title */}
                <h1 className="mt-3 text-center font-['Segoe_UI_Symbol'] text-[24px] sm:text-[31.5px] font-normal leading-[28px] sm:leading-[35px] text-[#101828]">
                    Tell us about your Farm
                </h1>

                {/* Card */}
                <div className="mt-6 md:mt-8 flex justify-center">
                    <div className="w-full max-w-[588px]">
                        <form onSubmit={handleSubmit}>
                            <div className="rounded-[12.75px] border border-[#E5E7EB] bg-white p-4 sm:p-[28px] shadow-[0_8px_10px_-6px_rgba(0,0,0,0.10)]">
                                {/* Applicant Details */}
                                <div className="space-y-4">
                                    <SectionHeader icon={<User2 className="h-4 w-4" />} title="Applicant Details" />
                                    <Line />

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div>
                                            <Label>Full Name</Label>
                                            <BaseInput
                                                type="text"
                                                maxLength={50}
                                                value={state.fullName}
                                                onChange={set("fullName")}
                                                placeholder="John Doe"
                                                hasError={!!fieldErrors.fullName}
                                            />
                                            <ErrorText error={fieldErrors.fullName} />
                                        </div>

                                        <div>
                                            <Label>Entity Type</Label>
                                            <BaseSelect value={state.entityType} onChange={set("entityType")}>
                                                {["Sole Proprietorship", "Partnership", "LLC", "Corporation", "Trust"].map((e) => (
                                                    <option key={e} value={e}>
                                                        {e}
                                                    </option>
                                                ))}
                                            </BaseSelect>
                                        </div>

                                        <div>
                                            <Label>Email</Label>
                                            <BaseInput
                                                type="email"
                                                maxLength={100}
                                                value={state.email}
                                                onChange={set("email")}
                                                placeholder="john.doe@example.com"
                                                hasError={!!fieldErrors.email}
                                            />
                                            <ErrorText error={fieldErrors.email} />
                                        </div>

                                        <div>
                                            <Label>Phone Number</Label>
                                            <div className={`flex h-[33px] overflow-hidden rounded-[6.75px] border bg-white ${fieldErrors.phone ? 'border-red-500' : 'border-[#E5E7EB]'}`}>
                                                <span className="flex w-[32px] items-center justify-center border-r border-gray-200 bg-[#F9FAFB] font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#99A1AF]">
                                                    +1
                                                </span>
                                                <input
                                                    type="tel"
                                                    className="h-full flex-1 border-0 bg-transparent px-3 font-['Segoe_UI_Symbol'] text-[14px] leading-[17.5px] text-[#101828] outline-none"
                                                    placeholder="(XXX) XXX-XXXX"
                                                    value={state.phone}
                                                    onChange={(e) => {
                                                        const formattedPhone = e.target.value.replace(/\D/g, '').slice(0, 10);
                                                        let displayValue = formattedPhone;
                                                        if (formattedPhone.length >= 6) {
                                                            displayValue = `(${formattedPhone.slice(0, 3)}) ${formattedPhone.slice(3, 6)}-${formattedPhone.slice(6)}`;
                                                        } else if (formattedPhone.length >= 3) {
                                                            displayValue = `(${formattedPhone.slice(0, 3)}) ${formattedPhone.slice(3)}`;
                                                        }
                                                        dispatch({ type: "SET", name: "phone", value: displayValue });
                                                        if (submitted) setSubmitted(false);
                                                    }}
                                                />
                                            </div>
                                            <ErrorText error={fieldErrors.phone} />
                                        </div>


                                        <div>
                                            <Label>State</Label>
                                            <BaseSelect
                                                value={state.state}
                                                onChange={set("state")}
                                                hasError={!!fieldErrors.state}
                                            >
                                                <option value="">Select State</option>
                                                {["CA", "CO", "IA", "IL", "IN", "KS", "NE", "OH", "TX", "WI"].map((s) => (
                                                    <option key={s} value={s}>
                                                        {s}
                                                    </option>
                                                ))}
                                            </BaseSelect>
                                            <ErrorText error={fieldErrors.state} />
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-[1fr_120px] gap-2 sm:gap-2">
                                            <div>
                                                <Label>County</Label>
                                                <BaseSelect
                                                    value={state.county}
                                                    onChange={set("county")}
                                                    hasError={!!fieldErrors.county}
                                                >
                                                    <option value="">County</option>
                                                    {["Adams", "Brown", "Clark", "Cedar"].map((c) => (
                                                        <option key={c} value={c}>{c}</option>
                                                    ))}
                                                </BaseSelect>
                                                <ErrorText error={fieldErrors.county} />
                                            </div>
                                            <div>
                                                <Label>ZIP Code</Label>
                                                <BaseInput
                                                    type="text"
                                                    maxLength={10}
                                                    inputMode="numeric"
                                                    value={state.zip}
                                                    onChange={set("zip")}
                                                    placeholder="12345"
                                                    hasError={!!fieldErrors.zip}
                                                />
                                                <ErrorText error={fieldErrors.zip} />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Farm Details */}
                                    <div className="pt-4">
                                        <SectionHeader icon={<Tractor className="h-4 w-4" />} title="Farm Details" />
                                        <Line />

                                        <div className="mt-4 mb-2 grid grid-cols-1 gap-4 sm:grid-cols-3">
                                            <div className="sm:col-span-3 lg:col-span-1">
                                                <Label>Farm Name</Label>
                                                <BaseInput
                                                    type="text"
                                                    maxLength={100}
                                                    placeholder="Green Acres Farmstead"
                                                    value={state.farmName}
                                                    onChange={set("farmName")}
                                                    hasError={!!fieldErrors.farmName}
                                                />
                                                <ErrorText error={fieldErrors.farmName} />
                                            </div>
                                            <div className="sm:col-span-1">
                                                <Label>Total Acres Owned</Label>
                                                <BaseInput
                                                    type="text"
                                                    inputMode="numeric"
                                                    value={state.acresOwned}
                                                    onChange={set("acresOwned")}
                                                    placeholder="100"
                                                    hasError={!!fieldErrors.acresOwned}
                                                />
                                                <ErrorText error={fieldErrors.acresOwned} />
                                            </div>
                                            <div className="sm:col-span-1">
                                                <Label>Total Acres Leased</Label>
                                                <BaseInput
                                                    type="text"
                                                    inputMode="numeric"
                                                    value={state.acresLeased}
                                                    onChange={set("acresLeased")}
                                                    placeholder="50"
                                                    hasError={!!fieldErrors.acresLeased}
                                                />
                                                <ErrorText error={fieldErrors.acresLeased} />
                                            </div>
                                        </div>

                                        <div className="mt-4">
                                            <Label>Farm Type</Label>
                                            {fieldErrors.farmTypes && <ErrorText error={fieldErrors.farmTypes} />}
                                            <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                                <Tile
                                                    title="Crop"
                                                    subtitle="Grain, corn, soybeans, etc."
                                                    checked={state.farmTypes.includes("Crop")}
                                                    onChange={toggleType("Crop")}

                                                />
                                                <Tile
                                                    title="Livestock"
                                                    subtitle="Cattle, swine, poultry"
                                                    checked={state.farmTypes.includes("Livestock")}
                                                    onChange={toggleType("Livestock")}

                                                />
                                                <Tile
                                                    title="Dairy"
                                                    subtitle="Milk production"
                                                    checked={state.farmTypes.includes("Dairy")}
                                                    onChange={toggleType("Dairy")}

                                                />
                                                <Tile
                                                    title="Speciality"
                                                    subtitle="Fruits, vegetables, organic"
                                                    checked={state.farmTypes.includes("Speciality")}
                                                    onChange={toggleType("Speciality")}

                                                />
                                                <Tile
                                                    title="Aquaculture"
                                                    subtitle="Fish farming"
                                                    checked={state.farmTypes.includes("Aquaculture")}
                                                    onChange={toggleType("Aquaculture")}

                                                />
                                                <Tile
                                                    title="Mixed"
                                                    subtitle="Multiple operations"
                                                    checked={state.farmTypes.includes("Mixed")}
                                                    onChange={toggleType("Mixed")}

                                                />
                                            </div>
                                        </div>

                                        <div className="mt-4">
                                            <Label>Annual Revenue</Label>
                                            <BaseSelect
                                                value={state.revenue}
                                                onChange={set("revenue")}
                                                hasError={!!fieldErrors.revenue}
                                            >
                                                <option value="">Select</option>
                                                {[
                                                    "$0 to $25,000",
                                                    "$25,000 to $50,000",
                                                    "$50,000 to $100,000",
                                                    "$100,000 to $250,000",
                                                    "$250,000+",
                                                ].map((r) => (
                                                    <option key={r} value={r}>
                                                        {r}
                                                    </option>
                                                ))}
                                            </BaseSelect>
                                            <ErrorText error={fieldErrors.revenue} />
                                        </div>
                                    </div>

                                    {/* CTA */}
                                    <div className="mt-6">
                                        {submitted && validationErrors.length > 0 && (
                                            <div className="mb-3 text-center text-[12px] text-red-500">
                                                Please complete: {validationErrors.join(", ")}
                                            </div>
                                        )}
                                        <PrimaryButton type="submit" disabled={submitted && validationErrors.length > 0}>
                                            Continue <ArrowRight className="h-[16px] w-[16px]" strokeWidth={3.5} />
                                        </PrimaryButton>
                                        <div className="mt-3 text-center">
                                            <div className="flex items-center justify-center gap-2 font-[Segoe_UI_Symbol] text-[11px] sm:text-[12px] leading-[14px] sm:leading-[16px] text-[#10B981]">
                                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 16 16" fill="none" className="sm:w-4 sm:h-4">
                                                    <path d="M10.3178 8.59375L11.3278 14.2778C11.3391 14.3447 11.3298 14.4135 11.3009 14.4749C11.2721 14.5364 11.2252 14.5875 11.1665 14.6216C11.1077 14.6557 11.04 14.671 10.9724 14.6656C10.9047 14.6601 10.8403 14.6341 10.7878 14.5911L8.40117 12.7997C8.28595 12.7137 8.14599 12.6672 8.00217 12.6672C7.85835 12.6672 7.71838 12.7137 7.60317 12.7997L5.2125 14.5904C5.16005 14.6334 5.09574 14.6593 5.02816 14.6648C4.96059 14.6702 4.89295 14.655 4.83428 14.621C4.7756 14.587 4.72868 14.536 4.69978 14.4746C4.67088 14.4133 4.66136 14.3446 4.6725 14.2778L5.68183 8.59375" stroke="#009689" strokeLinecap="round" strokeLinejoin="round" />
                                                    <path d="M8 9.33301C10.2091 9.33301 12 7.54215 12 5.33301C12 3.12387 10.2091 1.33301 8 1.33301C5.79086 1.33301 4 3.12387 4 5.33301C4 7.54215 5.79086 9.33301 8 9.33301Z" stroke="#009689" strokeLinecap="round" strokeLinejoin="round" />
                                                </svg>
                                                Only certified expert will assist you
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </form>
                        <p className="mt-4 px-2 sm:px-4 text-center font-[Segoe_UI_Symbol] text-[11px] sm:text-[12.3px] leading-[15px] sm:leading-[17.5px] text-[#009689]">
                            By clicking, you agree to our{" "}
                            <a className="text-[#3D5FD1] underline" href="#">
                                Privacy Policy
                            </a>
                            ,{" "}
                            <a className="text-[#3D5FD1] underline" href="#">
                                Terms of Use
                            </a>{" "}
                            & Disclaimers
                        </p>
                    </div>
                </div>
            </div>
            <div className="mt-8">
                <StatsSatisfaction />
            </div>
        </div>
    );
});

export default FarmApplicantForm;
