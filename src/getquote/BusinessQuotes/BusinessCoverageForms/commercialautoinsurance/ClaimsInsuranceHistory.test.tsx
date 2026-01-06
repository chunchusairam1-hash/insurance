import React from 'react';

import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import ClaimsInsuranceHistory from './ClaimsInsuranceHistory';
import { MemoryRouter } from 'react-router-dom';

jest.mock('../../../../components/HeadersBar', () => ({
    __esModule: true,
    default: () => require('react').createElement('div', { "data-testid": "mock-header-bar" }, 'HeaderBar'),
}));

jest.mock('../../../../components/StepBar', () => ({
    __esModule: true,
    default: ({ active }: { steps: string[]; active: number }) =>
        require('react').createElement('div', { "data-testid": "mock-step-bar" }, [
            require('react').createElement('div', { key: 'active', "data-testid": "step-bar-active" }, active)
        ])
}));

jest.mock('lucide-react', () => new Proxy({}, {
    get: (target, prop) => {
        return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
    }
}));

describe('ClaimsInsuranceHistory Component', () => {
    const mockOnBack = jest.fn();
    const mockOnNext = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();
        global.fetch = jest.fn();
    });

    describe('Component Rendering', () => {
        it('renders the component with all form sections', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

            expect(screen.getAllByText('Claims & Insurance History')).toHaveLength(2);
            expect(screen.getByText('MVR Violations (Past 3 Years)?')).toBeInTheDocument();
            expect(screen.getByText('Any Accidents or Claims (Past 5 Years)?')).toBeInTheDocument();
            expect(screen.getByText('Do You Currently Have Auto Insurance?')).toBeInTheDocument();
        });

        it('renders HeaderBar component', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            expect(screen.getByTestId('mock-header-bar')).toBeInTheDocument();
        });

        it('renders StepBar with correct active step', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            expect(screen.getByTestId('mock-step-bar')).toBeInTheDocument();
            expect(screen.getByTestId('step-bar-active')).toHaveTextContent('3');
        });

        it('renders FileText icon', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            expect(screen.getByTestId('FileText-icon')).toBeInTheDocument();
        });

        it('applies custom className when provided', () => {
            const { container } = render(<MemoryRouter>
                <ClaimsInsuranceHistory className="custom-class" onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            expect(container.querySelector('.custom-class')).toBeInTheDocument();
        });
    });

    describe('MVR Violations', () => {
        it('has No selected by default', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const buttons = screen.getAllByRole('button', { name: /No/i });
            const mvrNo = buttons[0];
            expect(mvrNo).toHaveAttribute('aria-pressed', 'true');
        });

        it('toggles to Yes when Yes button is clicked', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const yesButtons = screen.getAllByRole('button', { name: /Yes/i });
            const mvrYes = yesButtons[0];

            fireEvent.click(mvrYes);
            expect(mvrYes).toHaveAttribute('aria-pressed', 'true');
        });

        it('renders violation description textarea', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const textarea = screen.getByPlaceholderText('Type, date, driver name, etc.');
            expect(textarea).toBeInTheDocument();
        });

        it('updates violation description', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const textarea = screen.getByPlaceholderText('Type, date, driver name, etc.');

            fireEvent.change(textarea, { target: { value: 'Speeding ticket on 01/15/2023' } });
            expect(textarea).toHaveValue('Speeding ticket on 01/15/2023');
        });

        it('shows error when Yes is selected but description is empty', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const yesButtons = screen.getAllByRole('button', { name: /Yes/i });
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.click(yesButtons[0]);
            fireEvent.click(submitButton);

            expect(screen.getByText('Please describe the MVR violations')).toBeInTheDocument();
        });

        it('clears error when description is provided', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const yesButtons = screen.getAllByRole('button', { name: /Yes/i });
            const textarea = screen.getByPlaceholderText('Type, date, driver name, etc.');
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.click(yesButtons[0]);
            fireEvent.click(submitButton);
            expect(screen.getByText('Please describe the MVR violations')).toBeInTheDocument();

            fireEvent.change(textarea, { target: { value: 'Speeding ticket' } });
            expect(screen.queryByText('Please describe the MVR violations')).not.toBeInTheDocument();
        });

        it('does not show error when No is selected with empty description', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.click(submitButton);
            expect(screen.queryByText('Please describe the MVR violations')).not.toBeInTheDocument();
        });
    });

    describe('Accidents or Claims', () => {
        it('has No selected by default', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const buttons = screen.getAllByRole('button', { name: /No/i });
            const accidentsNo = buttons[1];
            expect(accidentsNo).toHaveAttribute('aria-pressed', 'true');
        });

        it('toggles to Yes when Yes button is clicked', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const yesButtons = screen.getAllByRole('button', { name: /Yes/i });
            const accidentsYes = yesButtons[1];

            fireEvent.click(accidentsYes);
            expect(accidentsYes).toHaveAttribute('aria-pressed', 'true');
        });

        it('renders accidents description textarea', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const textarea = screen.getByPlaceholderText('Describe accidents or claims');
            expect(textarea).toBeInTheDocument();
        });

        it('updates accidents description', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const textarea = screen.getByPlaceholderText('Describe accidents or claims');

            fireEvent.change(textarea, { target: { value: 'Minor fender bender in 2022' } });
            expect(textarea).toHaveValue('Minor fender bender in 2022');
        });

        it('shows error when Yes is selected but description is empty', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const yesButtons = screen.getAllByRole('button', { name: /Yes/i });
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.click(yesButtons[1]);
            fireEvent.click(submitButton);

            expect(screen.getByText('Please describe the accidents or claims')).toBeInTheDocument();
        });

        it('clears error when description is provided', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const yesButtons = screen.getAllByRole('button', { name: /Yes/i });
            const textarea = screen.getByPlaceholderText('Describe accidents or claims');
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.click(yesButtons[1]);
            fireEvent.click(submitButton);
            expect(screen.getByText('Please describe the accidents or claims')).toBeInTheDocument();

            fireEvent.change(textarea, { target: { value: 'Minor accident' } });
            expect(screen.queryByText('Please describe the accidents or claims')).not.toBeInTheDocument();
        });
    });

    describe('Current Auto Insurance', () => {
        it('has Yes selected by default', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const yesButtons = screen.getAllByRole('button', { name: /Yes/i });
            const insuranceYes = yesButtons[2];
            expect(insuranceYes).toHaveAttribute('aria-pressed', 'true');
        });

        it('toggles to No when No button is clicked', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const noButtons = screen.getAllByRole('button', { name: /No/i });
            const insuranceNo = noButtons[2];

            fireEvent.click(insuranceNo);
            expect(insuranceNo).toHaveAttribute('aria-pressed', 'true');
        });

        it('renders current carrier input', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const input = screen.getByPlaceholderText('Enter carrier name');
            expect(input).toBeInTheDocument();
        });

        it('updates current carrier', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const input = screen.getByPlaceholderText('Enter carrier name');

            fireEvent.change(input, { target: { value: 'State Farm' } });
            expect(input).toHaveValue('State Farm');
        });

        it('changes placeholder when No is selected', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const noButtons = screen.getAllByRole('button', { name: /No/i });

            fireEvent.click(noButtons[2]);
            expect(screen.getByPlaceholderText('Optional')).toBeInTheDocument();
        });

        it('shows error when Yes is selected but carrier is empty', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.click(submitButton);
            expect(screen.getByText('Current carrier is required when you have insurance')).toBeInTheDocument();
        });

        it('clears carrier error when value is provided', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const input = screen.getByPlaceholderText('Enter carrier name');
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.click(submitButton);
            expect(screen.getByText('Current carrier is required when you have insurance')).toBeInTheDocument();

            fireEvent.change(input, { target: { value: 'Geico' } });
            expect(screen.queryByText('Current carrier is required when you have insurance')).not.toBeInTheDocument();
        });
    });

    describe('Policy Expiry Date', () => {
        it('renders policy expiry input', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const input = screen.getByPlaceholderText('DD/MM/YYYY');
            expect(input).toBeInTheDocument();
        });

        it('formats date input automatically', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const input = screen.getByPlaceholderText('DD/MM/YYYY');

            fireEvent.change(input, { target: { value: '15/12/2030' } });
            expect(input).toHaveValue('15/12/2030');
        });

        it('limits input to 10 characters', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const input = screen.getByPlaceholderText('DD/MM/YYYY');
            expect(input).toHaveAttribute('maxLength', '10');
        });

        it('shows error when Yes is selected but expiry is empty', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const carrierInput = screen.getByPlaceholderText('Enter carrier name');
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.change(carrierInput, { target: { value: 'State Farm' } });
            fireEvent.click(submitButton);

            expect(screen.getByText('Policy expiry date is required when you have insurance')).toBeInTheDocument();
        });

        it('shows error for invalid date format', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const input = screen.getByPlaceholderText('DD/MM/YYYY');
            const carrierInput = screen.getByPlaceholderText('Enter carrier name');
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.change(carrierInput, { target: { value: 'State Farm' } });
            fireEvent.change(input, { target: { value: '1/1/2030' } });
            fireEvent.click(submitButton);

            expect(screen.getByText('Please enter date in DD/MM/YYYY format')).toBeInTheDocument();
        });

        it('shows error for past date', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const input = screen.getByPlaceholderText('DD/MM/YYYY');
            const carrierInput = screen.getByPlaceholderText('Enter carrier name');
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.change(carrierInput, { target: { value: 'State Farm' } });
            fireEvent.change(input, { target: { value: '01/01/2020' } });
            fireEvent.click(submitButton);

            expect(screen.getByText('Policy expiry date must be in the future')).toBeInTheDocument();
        });

        it('shows error for invalid day', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const input = screen.getByPlaceholderText('DD/MM/YYYY');
            const carrierInput = screen.getByPlaceholderText('Enter carrier name');
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.change(carrierInput, { target: { value: 'State Farm' } });
            fireEvent.change(input, { target: { value: '32/12/2030' } });
            fireEvent.click(submitButton);

            expect(screen.getByText(/Please enter a valid date/)).toBeInTheDocument();
        });

        it('shows error for invalid month', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const input = screen.getByPlaceholderText('DD/MM/YYYY');
            const carrierInput = screen.getByPlaceholderText('Enter carrier name');
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.change(carrierInput, { target: { value: 'State Farm' } });
            fireEvent.change(input, { target: { value: '15/13/2030' } });
            fireEvent.click(submitButton);

            expect(screen.getByText(/Please enter a valid date/)).toBeInTheDocument();
        });

        it('clears expiry error when valid date is provided', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const input = screen.getByPlaceholderText('DD/MM/YYYY');
            const carrierInput = screen.getByPlaceholderText('Enter carrier name');
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.change(carrierInput, { target: { value: 'State Farm' } });
            fireEvent.click(submitButton);
            expect(screen.getByText('Policy expiry date is required when you have insurance')).toBeInTheDocument();

            fireEvent.change(input, { target: { value: '15/12/2030' } });
            expect(screen.queryByText('Policy expiry date is required when you have insurance')).not.toBeInTheDocument();
        });

        it('does not require expiry when No insurance is selected', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const noButtons = screen.getAllByRole('button', { name: /No/i });
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.click(noButtons[2]);
            fireEvent.click(submitButton);

            expect(screen.queryByText('Policy expiry date is required when you have insurance')).not.toBeInTheDocument();
        });
    });

    describe('Form Submission', () => {
        it('does not call onNext when validation fails', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.click(submitButton);
            expect(mockOnNext).not.toHaveBeenCalled();
        });

        it('calls onNext with form data when validation passes', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

            fireEvent.change(screen.getByPlaceholderText('Enter carrier name'), {
                target: { value: 'State Farm' }
            });
            fireEvent.change(screen.getByPlaceholderText('DD/MM/YYYY'), {
                target: { value: '15/12/2030' }
            });

            fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));

            expect(mockOnNext).toHaveBeenCalledWith({
                mvrViolations: 'no',
                violationDescription: '',
                accidentsClaims: 'no',
                accidentsDescription: '',
                hasCurrentAutoInsurance: 'yes',
                currentCarrier: 'State Farm',
                policyExpiry: '15/12/2030'
            });
        });

        it('calls onNext when No insurance is selected', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const noButtons = screen.getAllByRole('button', { name: /No/i });

            fireEvent.click(noButtons[2]);
            fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));

            expect(mockOnNext).toHaveBeenCalled();
        });

        it('prevents default form submission', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const form = screen.getByRole('button', { name: /Save & Continue/i }).closest('form');
            const submitEvent = new Event('submit', { bubbles: true, cancelable: true });

            form?.dispatchEvent(submitEvent);
            expect(submitEvent.defaultPrevented).toBe(true);
        });
    });

    describe('Navigation', () => {
        it('renders Save & Continue button', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            expect(screen.getByRole('button', { name: /Save & Continue/i })).toBeInTheDocument();
        });

        it('renders Back button', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            expect(screen.getByRole('button', { name: /Back/i })).toBeInTheDocument();
        });

        it('calls onBack when Back button is clicked', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const backButton = screen.getByRole('button', { name: /Back/i });

            fireEvent.click(backButton);
            expect(mockOnBack).toHaveBeenCalledTimes(1);
        });
    });

    describe('Accessibility', () => {
        it('has proper aria-pressed attributes on radio buttons', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const yesButtons = screen.getAllByRole('button', { name: /Yes/i });

            expect(yesButtons[0]).toHaveAttribute('aria-pressed');
        });

        it('has proper labels for all form inputs', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

            expect(screen.getByText('MVR Violations (Past 3 Years)?')).toBeInTheDocument();
            expect(screen.getByText('Any Accidents or Claims (Past 5 Years)?')).toBeInTheDocument();
            expect(screen.getByText('Do You Currently Have Auto Insurance?')).toBeInTheDocument();
            expect(screen.getByText('Current Carrier')).toBeInTheDocument();
            expect(screen.getByText('Policy Expiry (DD/MM/YYYY)')).toBeInTheDocument();
        });
    });

    describe('Conditional Validation', () => {
        it('validates all fields when Yes is selected for all questions', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const yesButtons = screen.getAllByRole('button', { name: /Yes/i });
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.click(yesButtons[0]);
            fireEvent.click(yesButtons[1]);
            fireEvent.click(submitButton);

            expect(screen.getByText('Please describe the MVR violations')).toBeInTheDocument();
            expect(screen.getByText('Please describe the accidents or claims')).toBeInTheDocument();
            expect(screen.getByText('Current carrier is required when you have insurance')).toBeInTheDocument();
            expect(screen.getByText('Policy expiry date is required when you have insurance')).toBeInTheDocument();
        });

        it('only validates insurance fields when No is selected for violations and accidents', () => {
            render(<MemoryRouter><ClaimsInsuranceHistory onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.click(submitButton);

            expect(screen.queryByText('Please describe the MVR violations')).not.toBeInTheDocument();
            expect(screen.queryByText('Please describe the accidents or claims')).not.toBeInTheDocument();
            expect(screen.getByText('Current carrier is required when you have insurance')).toBeInTheDocument();
        });
    });
});
jest.mock('react-router-dom', () => ({
    ...jest.requireActual('react-router-dom'),
    useNavigate: () => jest.fn(),
}));
