import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import ConsentAndSubmit, { BusinessInfo, PolicyInfo, CoverageInfo, AdditionalInfo } from './ConsentAndSubmit';

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
    ...jest.requireActual('react-router-dom'),
    useNavigate: () => mockNavigate
}));

jest.mock('../../components/FinalStepConditions', () => {
    const React = require('react');

    return function MockFinalStepConditions({ agreeConsent, agreeHipaa, onChangeConsent, onChangeHipaa }: any) {
        return React.createElement(
            'div',
            { 'data-testid': 'final-step-conditions' },
            React.createElement('label', null,
                React.createElement('input', {
                    type: 'checkbox',
                    checked: agreeConsent,
                    onChange: (e: any) => onChangeConsent(e.target.checked),
                    'data-testid': 'consent-checkbox',
                }),
                'Consent'
            ),
            React.createElement('label', null,
                React.createElement('input', {
                    type: 'checkbox',
                    checked: agreeHipaa,
                    onChange: (e: any) => onChangeHipaa(e.target.checked),
                    'data-testid': 'hipaa-checkbox',
                }),
                'HIPAA'
            )
        );
    };
});

describe('ConsentAndSubmit (BOP)', () => {
    const mockBusiness: BusinessInfo = {
        businessName: 'Test Corp',
        estYear: '2020',
        businessType: 'Corporation',
        industry: 'Technology',
        contactName: 'John Doe',
        contactEmail: 'john@test.com',
        contactMobile: '(123) 456-7890',
        ein: '12-3456789',
        employees: '50-100',
        annualRevenue: '500000',
        street: '123 Main St',
        city: 'New York',
        state: 'NY',
        zip: '10001'
    };

    const mockPolicy: PolicyInfo = {
        yearBuilt: '2000',
        buildingOwnership: 'Owned',
        sqftPremises: '5000',
        buildingConstruction: 'Frame',
        fireSafety: 'Sprinklers',
        coverageStartDate: '01/01/2025',
        currentProvider: 'None',
        annualPremium: '1000',
        previousClaims: 'No',
        desiredStart: '01/01/2025',
        desiredPropertyLimit: '1000000',
        desiredLiabilityLimit: '1000000',
        deductiblePreference: '1000',
        buildingValue: '1000000',
        propertyAddress: '123 Main St, New York, NY 10001',
        businessPropertyValue: '50000'
    };

    const mockCoverage: CoverageInfo = {
        businessInterruption: 'Yes',
        cyberLiability: 'No',
        hiredNonOwnedAuto: 'No',
        crimeCoverage: 'No',
        additionalCoverageOptions: 'None',
        currentInsurance: 'No',
        currentCarrier: 'None',
        policyExpiration: '31/12/2024',
        claimsHistory: 'No',
        claimsDescription: 'None'
    };

    const mockAdditional: AdditionalInfo = {
        coverageStartDate: '01/01/2025',
        propertyLimit: '1000000',
        liabilityLimit: '1000000',
        deductible: '1000',
        securityFeatures: ['Alarm System', 'Security Cameras'],
        additionalInsured: 'Partner LLC',
        specialNotes: 'Notes'
    };

    const renderComponent = (props = {}) => {
        return render(
            <MemoryRouter>
                <ConsentAndSubmit
                    business={mockBusiness}
                    policy={mockPolicy}
                    coverage={mockCoverage}
                    additional={mockAdditional}
                    onBack={jest.fn()}
                    onEditBusiness={jest.fn()}
                    onEditProperty={jest.fn()}
                    onEditCoverage={jest.fn()}
                    onEditAdditional={jest.fn()}
                    {...props}
                />
            </MemoryRouter>
        );
    };

    beforeEach(() => {
        jest.clearAllMocks();
        global.fetch = jest.fn();
    });

    test('submits successfully and navigates', async () => {
        (global.fetch as jest.Mock).mockResolvedValueOnce({
            ok: true,
            json: async () => ({ transaction_no: 'BOP-12345' })
        });

        renderComponent();

        fireEvent.click(screen.getByTestId('consent-checkbox'));
        fireEvent.click(screen.getByTestId('hipaa-checkbox'));

        const submitBtn = screen.getByRole('button', { name: /Review & Submit/i });
        fireEvent.click(submitBtn);

        await waitFor(() => {
            expect(mockNavigate).toHaveBeenCalledWith(
                expect.stringContaining('/insurance/bop-quote-submitted?type=bop&ref=BOP-12345')
            );
        }, { timeout: 3000 });
    });
});
