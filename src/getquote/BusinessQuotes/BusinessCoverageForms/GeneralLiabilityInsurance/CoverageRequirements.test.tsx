import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import CoverageRequirements from './CoverageRequirements';
import { MemoryRouter } from 'react-router-dom';

// Mock components
jest.mock('../../../../components/HeadersBar', () => ({
    __esModule: true,
    default: () => require('react').createElement('div', { "data-testid": "header-bar" }, "HeaderBar"),
}));

jest.mock('../../../../components/StepBar', () => ({
    __esModule: true,
    default: ({ steps, active, progressLabel }: any) =>
        require('react').createElement('div', { "data-testid": "step-bar" }, [
            require('react').createElement('div', { key: 'label' }, progressLabel),
            require('react').createElement('div', { key: 'active' }, `Active: ${active}`),
            require('react').createElement('div', { key: 'steps' }, `Steps: ${steps ? steps.join(', ') : ''}`)
        ])
}));

jest.mock('lucide-react', () => new Proxy({}, {
    get: (target, prop) => {
        return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}-icon`, ...props });
    }
}));

describe('CoverageRequirements Component', () => {
    const mockOnBack = jest.fn();
    const mockOnContinue = jest.fn();
    const mockOnDataChange = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();
        global.fetch = jest.fn();
    });

    // Rendering Tests
    test('renders component with all elements', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        expect(screen.getByTestId('header-bar')).toBeInTheDocument();
        expect(screen.getByTestId('step-bar')).toBeInTheDocument();
        const coverageTexts = screen.getAllByText(/Coverage/);
        expect(coverageTexts.length).toBeGreaterThan(0);
        expect(screen.getByText(/Requirements/)).toBeInTheDocument();
    });

    test('renders StepBar with correct props', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        expect(screen.getByText('Active: 3')).toBeInTheDocument();
        expect(screen.getByText(/Application 40% completed/)).toBeInTheDocument();
    });

    test('renders subtitle text', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        expect(screen.getByText('Desired coverage and policy details')).toBeInTheDocument();
    });

    // Yes/No Questions Tests
    test('renders Prior General Liability Coverage question', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        expect(screen.getByText('Prior General Liability Coverage?')).toBeInTheDocument();
        const yesButtons = screen.getAllByText('Yes');
        const noButtons = screen.getAllByText('No');
        expect(yesButtons.length).toBeGreaterThan(0);
        expect(noButtons.length).toBeGreaterThan(0);
    });

    test('toggles Prior GL Coverage Yes/No', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        const yesButtons = screen.getAllByRole('button', { name: /yes/i });
        const priorGLYes = yesButtons[0];

        fireEvent.click(priorGLYes);
        expect(priorGLYes).toHaveAttribute('aria-pressed', 'true');
    });

    test('renders Any Liability Claims question', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        expect(screen.getByText('Any Liability Claims in the Last 5 Years?')).toBeInTheDocument();
    });

    test('toggles Any Claims Yes/No', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        const noButtons = screen.getAllByRole('button', { name: /no/i });
        const claimsNo = noButtons[1];

        fireEvent.click(claimsNo);
        expect(claimsNo).toHaveAttribute('aria-pressed', 'true');
    });

    test('renders Certificate of Insurance Needed question', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        expect(screen.getByText('Certificate of Insurance Needed?')).toBeInTheDocument();
    });

    test('toggles Certificate Needed Yes/No', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        const yesButtons = screen.getAllByRole('button', { name: /yes/i });
        const certYes = yesButtons[2];

        fireEvent.click(certYes);
        expect(certYes).toHaveAttribute('aria-pressed', 'true');
    });

    // Text Input Tests
    test('renders Previous Carrier input', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        expect(screen.getByText('Previous Carrier')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('Carrier name')).toBeInTheDocument();
    });

    test('updates Previous Carrier value', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        const input = screen.getByPlaceholderText('Carrier name');
        fireEvent.change(input, { target: { value: 'State Farm' } });
        expect(input).toHaveValue('State Farm');
    });

    test('renders Additional Insured Parties input', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        expect(screen.getByText(/Additional Insured Parties/)).toBeInTheDocument();
        expect(screen.getByPlaceholderText(/List any additional insured parties/)).toBeInTheDocument();
    });

    test('updates Additional Insured value', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        const input = screen.getByPlaceholderText(/List any additional insured parties/);
        fireEvent.change(input, { target: { value: 'ABC Corp, XYZ LLC' } });
        expect(input).toHaveValue('ABC Corp, XYZ LLC');
    });

    // Date Input Tests
    test('renders Policy Expiration Date input', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        expect(screen.getByText('Policy Expiration Date')).toBeInTheDocument();
        const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
        expect(inputs.length).toBeGreaterThan(0);
    });

    test('formats Policy Expiration Date with slashes', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
        const policyExpInput = inputs[0];

        fireEvent.change(policyExpInput, { target: { value: '15122024' } });
        expect(policyExpInput).toHaveValue('15/12/2024');
    });

    test('renders Desired Policy Start Date input', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        expect(screen.getByText('Desired Policy Start Date')).toBeInTheDocument();
    });

    test('formats Policy Start Date with slashes', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
        const policyStartInput = inputs[1];

        fireEvent.change(policyStartInput, { target: { value: '01012025' } });
        expect(policyStartInput).toHaveValue('01/01/2025');
    });

    test('date input has numeric inputMode', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
        expect(inputs[0]).toHaveAttribute('inputMode', 'numeric');
    });

    // Textarea Tests
    test('renders Description of Claims textarea', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        expect(screen.getByText('Description of Claims')).toBeInTheDocument();
        expect(screen.getByPlaceholderText(/Include incident date, claim amount/)).toBeInTheDocument();
    });

    test('updates Description of Claims value', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        const textarea = screen.getByPlaceholderText(/Include incident date, claim amount/);
        fireEvent.change(textarea, { target: { value: 'Claim on 01/01/2023, $5000, resolved' } });
        expect(textarea).toHaveValue('Claim on 01/01/2023, $5000, resolved');
    });

    test('renders Notes or Special Requests textarea', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        expect(screen.getByText(/Notes or Special Requests/)).toBeInTheDocument();
        expect(screen.getByPlaceholderText(/Any special notes, endorsements/)).toBeInTheDocument();
    });

    test('updates Notes value', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        const textarea = screen.getByPlaceholderText(/Any special notes, endorsements/);
        fireEvent.change(textarea, { target: { value: 'Need waiver of subrogation' } });
        expect(textarea).toHaveValue('Need waiver of subrogation');
    });

    // Select Dropdown Tests
    test('renders Desired Coverage Limit dropdown', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        expect(screen.getByText('Desired Coverage Limit')).toBeInTheDocument();
        const select = screen.getByDisplayValue('Select coverage limit');
        expect(select).toBeInTheDocument();
    });

    test('coverage limit dropdown has all options', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        expect(screen.getByRole('option', { name: '$100,000' })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: '$300,000' })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: '$500,000' })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: '$1,000,000' })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: '$2,000,000' })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: '$5,000,000' })).toBeInTheDocument();
    });

    test('selects coverage limit', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        const select = screen.getByDisplayValue('Select coverage limit');
        fireEvent.change(select, { target: { value: '$1,000,000' } });
        expect(select).toHaveValue('$1,000,000');
    });

    test('renders Desired Deductible dropdown', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        expect(screen.getByText('Desired Deductible')).toBeInTheDocument();
        const select = screen.getByDisplayValue('Select deductible');
        expect(select).toBeInTheDocument();
    });

    test('deductible dropdown has all options', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        expect(screen.getByRole('option', { name: '$0' })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: '$500' })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: '$1,000' })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: '$2,500' })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: '$5,000' })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: '$10,000' })).toBeInTheDocument();
    });

    test('selects deductible', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        const select = screen.getByDisplayValue('Select deductible');
        fireEvent.change(select, { target: { value: '$2,500' } });
        expect(select).toHaveValue('$2,500');
    });

    // Info Icons Tests
    test('renders info icons with tooltips', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        const infoIcons = screen.getAllByTestId('info-icon');
        expect(infoIcons.length).toBeGreaterThan(0);
    });

    test('Description of Claims has info tooltip', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        expect(screen.getByLabelText('Claims information help')).toBeInTheDocument();
        expect(screen.getByRole('tooltip', { name: /Include dates, amounts, and outcomes/i })).toBeInTheDocument();
    });

    test('Additional Insured has info tooltip', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        expect(screen.getByLabelText('Additional insured help')).toBeInTheDocument();
        expect(screen.getByRole('tooltip', { name: /Landlords, clients, or contractors/i })).toBeInTheDocument();
    });

    test('Notes has info tooltip', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        expect(screen.getByLabelText('Notes help')).toBeInTheDocument();
        expect(screen.getByRole('tooltip', { name: /Special endorsements or preferences/i })).toBeInTheDocument();
    });

    // Validation Tests
    test('shows error when coverage limit is missing', async () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        const continueBtn = screen.getByRole('button', { name: /Save & Continue/i });
        fireEvent.click(continueBtn);

        await waitFor(() => {
            expect(screen.getByText('Coverage limit is required')).toBeInTheDocument();
        });
    });

    test('shows error when certificate needed is not selected', async () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} initialData={{
            priorGL: true,
            prevCarrier: "",
            policyExp: "",
            anyClaims: true,
            claimsDesc: "",
            coverageLimit: "",
            deductible: "",
            additionalInsured: "",
            certNeeded: null,
            policyStart: "",
            notes: ""
        }} /></MemoryRouter>);

        const continueBtn = screen.getByRole('button', { name: /Save & Continue/i });
        fireEvent.click(continueBtn);

        await waitFor(() => {
            expect(screen.getByText('Please specify if certificate is needed')).toBeInTheDocument();
        });
    });

    test('shows error when policy start date is missing', async () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        const continueBtn = screen.getByRole('button', { name: /Save & Continue/i });
        fireEvent.click(continueBtn);

        await waitFor(() => {
            expect(screen.getByText('Policy start date is required')).toBeInTheDocument();
        });
    });

    test('shows error for invalid policy start date format', async () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
        const policyStartInput = inputs[1];
        fireEvent.change(policyStartInput, { target: { value: '99/99/9999' } });

        const continueBtn = screen.getByRole('button', { name: /Save & Continue/i });
        fireEvent.click(continueBtn);

        await waitFor(() => {
            expect(screen.getByText('Enter a valid date (DD/MM/YYYY)')).toBeInTheDocument();
        });
    });

    test('shows error for invalid policy expiration date format', async () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
        const policyExpInput = inputs[0];
        fireEvent.change(policyExpInput, { target: { value: '32/13/2024' } });

        const select = screen.getByDisplayValue('Select coverage limit');
        fireEvent.change(select, { target: { value: '$1,000,000' } });

        const yesButtons = screen.getAllByRole('button', { name: /yes/i });
        fireEvent.click(yesButtons[2]);

        const policyStartInputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
        fireEvent.change(policyStartInputs[1], { target: { value: '01/01/2025' } });

        const continueBtn = screen.getByRole('button', { name: /Save & Continue/i });
        fireEvent.click(continueBtn);

        await waitFor(() => {
            expect(screen.getByText('Enter a valid date (DD/MM/YYYY)')).toBeInTheDocument();
        });
    });

    test('shows error when claims description is missing but anyClaims is Yes', async () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        const yesButtons = screen.getAllByRole('button', { name: /yes/i });
        const claimsYes = yesButtons[1];
        fireEvent.click(claimsYes);

        const select = screen.getByDisplayValue('Select coverage limit');
        fireEvent.change(select, { target: { value: '$1,000,000' } });

        const certYes = yesButtons[2];
        fireEvent.click(certYes);

        const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
        fireEvent.change(inputs[1], { target: { value: '01/01/2025' } });

        const continueBtn = screen.getByRole('button', { name: /Save & Continue/i });
        fireEvent.click(continueBtn);

        await waitFor(() => {
            expect(screen.getByText('Please describe the claims')).toBeInTheDocument();
        });
    });

    test('clears error when field is corrected', async () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        const continueBtn = screen.getByRole('button', { name: /Save & Continue/i });
        fireEvent.click(continueBtn);

        await waitFor(() => {
            expect(screen.getByText('Coverage limit is required')).toBeInTheDocument();
        });

        const select = screen.getByDisplayValue('Select coverage limit');
        fireEvent.change(select, { target: { value: '$1,000,000' } });

        await waitFor(() => {
            expect(screen.queryByText('Coverage limit is required')).not.toBeInTheDocument();
        });
    });

    // Navigation Tests
    test('calls onBack when Back button is clicked', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        const backBtn = screen.getByRole('button', { name: /Back/i });
        fireEvent.click(backBtn);

        expect(mockOnBack).toHaveBeenCalledTimes(1);
    });

    test('does not call onContinue when validation fails', async () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        const continueBtn = screen.getByRole('button', { name: /Save & Continue/i });
        fireEvent.click(continueBtn);

        await waitFor(() => {
            expect(screen.getByText('Coverage limit is required')).toBeInTheDocument();
        });

        expect(mockOnContinue).not.toHaveBeenCalled();
    });

    test('calls onContinue and onDataChange when form is valid', async () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} onDataChange={mockOnDataChange} /></MemoryRouter>);

        const select = screen.getByDisplayValue('Select coverage limit');
        fireEvent.change(select, { target: { value: '$1,000,000' } });

        // certNeeded is already true by default in initialState, so no need to click
        // anyClaims is also true by default, so we need to provide claims description or set to No
        const noButtons = screen.getAllByRole('button', { name: /no/i });
        fireEvent.click(noButtons[1]); // Set anyClaims to No

        const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
        fireEvent.change(inputs[1], { target: { value: '01012025' } });

        const continueBtn = screen.getByRole('button', { name: /Save & Continue/i });
        fireEvent.click(continueBtn);

        await waitFor(() => {
            expect(mockOnDataChange).toHaveBeenCalled();
            expect(mockOnContinue).toHaveBeenCalled();
        });
    });

    // InitialData Tests
    test('loads initialData correctly', () => {
        const initialData = {
            priorGL: false,
            prevCarrier: 'Allstate',
            policyExp: '31/12/2024',
            anyClaims: false,
            claimsDesc: 'No claims',
            coverageLimit: '$1,000,000',
            deductible: '$2,500',
            additionalInsured: 'ABC Corp',
            certNeeded: false,
            policyStart: '01/01/2025',
            notes: 'Special request',
        };
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} initialData={initialData} /></MemoryRouter>);

        expect(screen.getByPlaceholderText('Carrier name')).toHaveValue('Allstate');
        expect(screen.getByDisplayValue('$1,000,000')).toBeInTheDocument();
        expect(screen.getByDisplayValue('$2,500')).toBeInTheDocument();
        expect(screen.getByPlaceholderText(/List any additional insured parties/)).toHaveValue('ABC Corp');
    });

    // Optional Field Tests
    test('marks optional fields correctly', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        const optionalLabels = screen.getAllByText('(Optional)');
        expect(optionalLabels.length).toBeGreaterThan(0);
    });

    test('Prior GL Coverage is optional', async () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        const select = screen.getByDisplayValue('Select coverage limit');
        fireEvent.change(select, { target: { value: '$1,000,000' } });

        // certNeeded is already true by default, no need to click
        // Set anyClaims to No to avoid needing claims description
        const noButtons = screen.getAllByRole('button', { name: /no/i });
        fireEvent.click(noButtons[1]);

        const inputs = screen.getAllByPlaceholderText('DD/MM/YYYY');
        fireEvent.change(inputs[1], { target: { value: '01012025' } });

        const continueBtn = screen.getByRole('button', { name: /Save & Continue/i });
        fireEvent.click(continueBtn);

        await waitFor(() => {
            expect(mockOnContinue).toHaveBeenCalled();
        });
    });

    // Button Tests
    test('renders Save & Continue button', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        const continueBtn = screen.getByRole('button', { name: /Save & Continue/i });
        expect(continueBtn).toBeInTheDocument();
        expect(screen.getByTestId('arrow-right-icon')).toBeInTheDocument();
    });

    test('renders Back button with icon', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        const backBtn = screen.getByRole('button', { name: /Back/i });
        expect(backBtn).toBeInTheDocument();
    });

    // Accessibility Tests
    test('Yes/No buttons have aria-pressed attribute', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        const yesButtons = screen.getAllByRole('button', { name: /yes/i });
        const noButtons = screen.getAllByRole('button', { name: /no/i });

        yesButtons.forEach(btn => {
            expect(btn).toHaveAttribute('aria-pressed');
        });

        noButtons.forEach(btn => {
            expect(btn).toHaveAttribute('aria-pressed');
        });
    });

    test('info icons have aria-label', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        expect(screen.getByLabelText('Claims information help')).toBeInTheDocument();
        expect(screen.getByLabelText('Additional insured help')).toBeInTheDocument();
        expect(screen.getByLabelText('Notes help')).toBeInTheDocument();
    });

    test('tooltips have role="tooltip"', () => {
        render(<MemoryRouter><CoverageRequirements onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        const tooltips = screen.getAllByRole('tooltip');
        expect(tooltips.length).toBeGreaterThan(0);
    });
});
jest.mock('react-router-dom', () => ({
    ...jest.requireActual('react-router-dom'),
    useNavigate: () => jest.fn(),
}));
