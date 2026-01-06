import React, { useState } from 'react';

import {
    CheckCircle,
    Car,
    Home,
    Heart,
    User,
    Briefcase,
    Leaf,
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import LandingPage2 from './LandingPage2';
import LandingPage3 from './LandingPage3';
import LandingPage5 from './LandingPage5';
// import LandingPage4 from './LandibgPage4'
import { useNavigate } from "react-router-dom";
import Header from '../components/Header';
import Footer from '../components/Footer';

function cn(...inputs: ClassValue[]) {
    // ❗️Don't call hooks here. Keep it a pure helper.
    return clsx(...inputs);
}

const quoteCategories = [
    { label: 'Auto', icon: <Car size={20} />, desc: 'Vehicle Protection' },
    { label: 'Home', icon: <Home size={20} />, desc: 'Complete Protection' },
    { label: 'Health', icon: <Heart size={20} />, desc: 'Medical Coverage' },
    { label: 'Life', icon: <User size={20} />, desc: 'Large Scale Coverage' },
    { label: 'Business', icon: <Briefcase size={20} />, desc: 'Business Protection', badge: 'Most Popular' },
    { label: 'Crop', icon: <Leaf size={20} />, desc: 'Your crops are Protected' },
];

const pathMap: Record<string, string> = {
    Auto: '/insurance/personal/Auto/AboutVechilestep',
    Home: '/insurance/personal/home',
    Health: '/insurance/health',
    Life: '/insurance/life/term',
    Business: '/insurance/business/info',
    Crop: '/insurance/agri/environmental',
};

export default function LandingPage() {
    const [selected, setSelected] = useState('Life');
    const navigate = useNavigate();

    const handleStartQuote = () => {
        const path = pathMap[selected] || '/';
        navigate(path);
    };


    return (
        <>
            <Header />
            <main>
                <section className="w-full max-w-[1920px] mx-auto bg-[linear-gradient(45deg,_rgba(142,197,255,0.2)_0%,_rgba(142,197,255,0)_100%)] py-8 sm:py-10 lg:py-12 px-4 sm:px-6 md:px-12 lg:px-20">
                    <div className="w-full max-w-[1394px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 md:gap-10 items-start">
                        {/* Left Content */}
                        <div className='mt-4 sm:mt-6 md:mt-[25px] text-center md:text-left'>
                            <div className="text-[11px]  mx-auto md:mx-0  sm:text-[12.3px] mb-3 sm:mb-[16px] font-normal leading-[1.4] text-[#3D5FD1] font-[Segoe UI Symbol] bg-blue-100 px-3 py-1 rounded-full w-max">
                                Protecting America Since 1985
                            </div>

                            <h1 className="mt-4 md:mt-[16px]">
                                <span className="text-[#101828] text-center md:text-left font-[Segoe UI Symbol] text-[32px] sm:text-[40px] md:text-[52.5px] font-bold leading-[38px] sm:leading-[50px] md:leading-[65.63px]">
                                    Insurance that
                                </span>
                                <br />
                                <span className="text-[#3D5FD1] text-center md:text-left font-inter text-[32px] sm:text-[40px] md:text-[52.5px] font-bold leading-[38px] sm:leading-[50px] md:leading-[65.63px] self-stretch">
                                    protects what matters
                                </span>
                            </h1>

                            <p className="mt-4 text-center md:text-left sm:mt-5 text-[#4A5565] font-[Segoe UI Symbol] text-[16px] sm:text-[18px] md:text-[20.508px] font-normal leading-[24px] sm:leading-[26px] md:leading-[28px] max-w-[52ch]">
                                From personal coverage to business protection, we provide comprehensive insurance solutions tailored to your needs across all 50 states.
                            </p>

                            <div className="flex flex-wrap gap-x-4 sm:gap-x-6 gap-y-3 mt-4 sm:mt-[21px] text-[12px] sm:text-sm text-gray-700">
                                {/* Instant Quotes */}
                                <div className="flex items-center gap-2">
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        width="14"
                                        height="15"
                                        viewBox="0 0 14 15"
                                        fill="none"
                                        className="w-[14px] flex-shrink-0 flex-grow-0"
                                    >
                                        <path
                                            d="M12.7173 5.96333C12.9837 7.27076 12.7939 8.63 12.1794 9.81438C11.5649 10.9988 10.563 11.9367 9.34069 12.4718C8.11839 13.0068 6.74959 13.1067 5.46257 12.7547C4.17554 12.4027 3.04809 11.6201 2.26822 10.5375C1.48835 9.45484 1.10321 8.13755 1.17703 6.80531C1.25084 5.47306 1.77915 4.20638 2.67385 3.21652C3.56855 2.22665 4.77556 1.57342 6.0936 1.36576C7.41163 1.15811 8.76101 1.40858 9.91672 2.07542"
                                            stroke="#00A63E"
                                            strokeWidth="1.16667"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                        <path
                                            d="M5.25 6.54665L7 8.29665L12.8333 2.46332"
                                            stroke="#00A63E"
                                            strokeWidth="1.16667"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                    <span className="text-[#4A5565] font-[Segoe UI Symbol] text-[12px] sm:text-[12.3px] font-normal leading-[17.5px]">
                                        Instant Quotes
                                    </span>
                                </div>

                                {/* 24/7 Claims Support */}
                                <div className="flex items-center gap-2">
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        width="14"
                                        height="15"
                                        viewBox="0 0 14 15"
                                        fill="none"
                                        className="w-[14px] flex-shrink-0 flex-grow-0"
                                    >
                                        <path
                                            d="M12.7173 5.96333C12.9837 7.27076 12.7939 8.63 12.1794 9.81438C11.5649 10.9988 10.563 11.9367 9.34069 12.4718C8.11839 13.0068 6.74959 13.1067 5.46257 12.7547C4.17554 12.4027 3.04809 11.6201 2.26822 10.5375C1.48835 9.45484 1.10321 8.13755 1.17703 6.80531C1.25084 5.47306 1.77915 4.20638 2.67385 3.21652C3.56855 2.22665 4.77556 1.57342 6.0936 1.36576C7.41163 1.15811 8.76101 1.40858 9.91672 2.07542"
                                            stroke="#00A63E"
                                            strokeWidth="1.16667"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                        <path
                                            d="M5.25 6.54665L7 8.29665L12.8333 2.46332"
                                            stroke="#00A63E"
                                            strokeWidth="1.16667"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                    <span className="text-[#4A5565] font-[Segoe UI Symbol] text-[12px] sm:text-[12.3px] font-normal leading-[17.5px]">
                                        24/7 Claims Support
                                    </span>
                                </div>

                                {/* Local Agents */}
                                <div className="flex items-center gap-2">
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        width="14"
                                        height="15"
                                        viewBox="0 0 14 15"
                                        fill="none"
                                        className="w-[14px] flex-shrink-0 flex-grow-0"
                                    >
                                        <path
                                            d="M12.7173 5.96333C12.9837 7.27076 12.7939 8.63 12.1794 9.81438C11.5649 10.9988 10.563 11.9367 9.34069 12.4718C8.11839 13.0068 6.74959 13.1067 5.46257 12.7547C4.17554 12.4027 3.04809 11.6201 2.26822 10.5375C1.48835 9.45484 1.10321 8.13755 1.17703 6.80531C1.25084 5.47306 1.77915 4.20638 2.67385 3.21652C3.56855 2.22665 4.77556 1.57342 6.0936 1.36576C7.41163 1.15811 8.76101 1.40858 9.91672 2.07542"
                                            stroke="#00A63E"
                                            strokeWidth="1.16667"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                        <path
                                            d="M5.25 6.54665L7 8.29665L12.8333 2.46332"
                                            stroke="#00A63E"
                                            strokeWidth="1.16667"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                    <span className="text-[#4A5565] font-[Segoe UI Symbol] text-[12px] sm:text-[12.3px] font-normal leading-[17.5px]">
                                        Local Agents
                                    </span>
                                </div>
                            </div>

                        </div>

                        {/* Right Content */}
                        <div className="rounded-xl p-4 sm:p-6 md:p-8 ">
                            <h2 className="text-[20px] sm:text-[24px] md:text-[26.3px] leading-[26px] sm:leading-[30px] md:leading-[31.5px] font-normal text-[#101828] text-center font-segoe mb-2 md:mb-[10px]">
                                Get a Quote
                            </h2>

                            <p className="text-[14px] sm:text-[15px] md:text-[15.8px] leading-[22px] sm:leading-[24px] md:leading-[24.5px] font-normal text-[#4A5565] text-center w-full font-segoe mt-1 mb-2 md:mb-[10px]">
                                Protect with confidence for as little as{" "}
                                <span className="text-[#3D5FD1] font-semibold">$28*</span> a month with InsuranceBorder.
                            </p>

                            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 sm:gap-3">
                                {quoteCategories.map((item) => (
                                    <label
                                        key={item.label}
                                        className={cn(
                                            'hover:border hover:border-[#3D5FD1] transition duration-200 relative p-3 sm:p-4 flex flex-col items-center text-center cursor-pointer rounded-[12.75px] border border-[#E5E7EB] bg-white',
                                            selected === item.label ? 'border border-blue-500 bg-blue-50' : 'hover:bg-gray-50'
                                        )}
                                    >
                                        <input
                                            type="radio"
                                            name="quote-category"
                                            className="absolute top-2 right-2 h-[14px] w-[14px] flex-shrink-0 accent-[#3D5FD1]"
                                            checked={selected === item.label}
                                            onChange={() => setSelected(item.label)}
                                        />

                                        {item.badge && (
                                            <span className="absolute -top-2 left-1/2 -translate-x-1/2 h-[21px] bg-orange-500 text-white text-[10.3px] leading-[14px] font-normal text-center px-3 py-0.5 rounded-full">
                                                {item.badge}
                                            </span>

                                        )}
                                        <div
                                            className={cn(
                                                "flex w-[42px] h-[42px] justify-center items-center flex-shrink-0 rounded-[14px] mb-1 sm:mb-2",
                                                selected === item.label ? "bg-[#DBEAFE]" : "bg-[#E5E7EB]"
                                            )}
                                        >
                                            {item.icon}
                                        </div>


                                        <div
                                            className={cn(
                                                "text-center font-[Segoe UI Symbol] text-[13px] sm:text-[14px] font-normal leading-[20px] sm:leading-[21px]",
                                                selected === item.label ? "text-[#1C398E]" : "text-[#101828]"
                                            )}
                                        >
                                            {item.label}
                                        </div>


                                        <div
                                            className={cn(
                                                "text-center font-[Segoe UI Symbol] text-[11.5px] sm:text-[12.108px] font-normal leading-[16.5px] sm:leading-[17.5px]",
                                                selected === item.label ? "text-[#3D5FD1]" : "text-[#6A7282]"
                                            )}
                                        >
                                            {item.desc}
                                        </div>


                                    </label>
                                ))}
                            </div>

                            <button
                                onClick={handleStartQuote}
                                className="w-full mt-3 cursor-pointer md:mt-[13px] bg-[#3D5FD1] hover:bg-blue-700 text-white text-[15px] sm:text-[16px] md:text-[17.2px] leading-[22px] sm:leading-[24px] md:leading-[24.5px] font-normal text-center flex justify-center items-center h-[40px] px-[14px] pt-[10.75px] pb-[12.25px] rounded-[6.75px]"
                            >
                                Start Quote
                            </button>



                            <div className="mt-3 md:mt-[11px] text-center text-[13px] sm:text-[14px] leading-[20px] sm:leading-[21px] font-normal text-[#3D5FD1] font-[Segoe UI Symbol] cursor-pointer">
                                Retrieve a Saved Quote
                            </div>



                            <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-[11.5px] sm:text-xs text-gray-500 mt-[10px]">
                                <div className="flex items-center gap-1">
                                    <CheckCircle size={14} className="text-green-500 w-[14px] flex-shrink-0 flex-grow-0" />

                                    <span className="text-center font-[Segoe UI Symbol] text-[11.5px] sm:text-[12.108px] font-normal leading-[16.5px] sm:leading-[17.5px] text-[#4A5565]">
                                        Instant Quotes
                                    </span>
                                </div>

                                <div className="flex items-center gap-1">
                                    <CheckCircle size={14} className="text-green-500 w-[14px] flex-shrink-0 flex-grow-0" />
                                    <span className="text-center font-[Segoe UI Symbol] text-[11.5px] sm:text-[12.108px] font-normal leading-[16.5px] sm:leading-[17.5px] text-[#4A5565]">
                                        No Obligation
                                    </span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <CheckCircle size={14} className="text-green-500 w-[14px] flex-shrink-0 flex-grow-0" />
                                    <span className="text-center font-[Segoe UI Symbol] text-[11.5px] sm:text-[12.108px] font-normal leading-[16.5px] sm:leading-[17.5px] text-[#4A5565]">
                                        Secure & Confidential
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section >
                <LandingPage2 />
                <LandingPage3 />
                {/* <LandingPage4 /> */}
                <LandingPage5 />
            </main>
            <Footer />
        </>
    );
}
