import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import DriverInformation from './DriverInformation';
import { MemoryRouter } from 'react-router-dom';

jest.mock('../../../../components/HeadersBar', () => ({
    __esModule: true,
    default: () => require('react').createElement('div', { "data-testid": "mock-header-bar" }, "HeaderBar"),
}));

jest.mock('../../../../components/StepBar', () => ({
    __esModule: true,
    default: ({ active }: { steps: string[]; active: number }) =>
        require('react').createElement('div', { "data-testid": "mock-step-bar" },
            require('react').createElement('div', { "data-testid": "step-bar-active" }, active)
        ),
}));

jest.mock('lucide-react', () => new Proxy({}, {
    get: (target, prop) => {
        return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}-icon`, ...props });
    }
}));

describe('DriverInformation Component', () => {
    const mockOnBack = jest.fn();
    const mockOnNext = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();
        global.fetch = jest.fn();
    });

    describe('Component Rendering', () => {
        it('renders the component with all sections', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

            expect(screen.getByText('Commercial Auto Insurance')).toBeInTheDocument();
            expect(screen.getAllByText('Driver Information')).toHaveLength(2);
            expect(screen.getByText('Any Drivers Under Age 25?')).toBeInTheDocument();
        });

        it('renders HeaderBar and StepBar', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            expect(screen.getByTestId('mock-header-bar')).toBeInTheDocument();
            expect(screen.getByTestId('mock-step-bar')).toBeInTheDocument();
            expect(screen.getByTestId('step-bar-active')).toHaveTextContent('3');
        });

        it('renders one driver by default', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            expect(screen.getByText('Driver 1 Info')).toBeInTheDocument();
        });

        it('renders Add Driver Info button', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            expect(screen.getByRole('button', { name: /Add Driver Info/i })).toBeInTheDocument();
        });
    });

    describe('Driver Management', () => {
        it('adds a new driver when Add button is clicked', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const addButton = screen.getByRole('button', { name: /Add Driver Info/i });

            fireEvent.click(addButton);
            expect(screen.getByText('Driver 2 Info')).toBeInTheDocument();
        });

        it('adds multiple drivers', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const addButton = screen.getByRole('button', { name: /Add Driver Info/i });

            fireEvent.click(addButton);
            fireEvent.click(addButton);

            expect(screen.getByText('Driver 1 Info')).toBeInTheDocument();
            expect(screen.getByText('Driver 2 Info')).toBeInTheDocument();
            expect(screen.getByText('Driver 3 Info')).toBeInTheDocument();
        });

        it('removes a driver when delete button is clicked', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const addButton = screen.getByRole('button', { name: /Add Driver Info/i });

            fireEvent.click(addButton);
            expect(screen.getByText('Driver 2 Info')).toBeInTheDocument();

            const deleteButtons = screen.getAllByTestId('trash2-icon');
            fireEvent.click(deleteButtons[1].closest('button')!);

            expect(screen.queryByText('Driver 2 Info')).not.toBeInTheDocument();
        });
    });

    describe('Driver Fields', () => {
        it('renders all driver fields', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

            expect(screen.getByText('Full Name')).toBeInTheDocument();
            expect(screen.getByText('DOB')).toBeInTheDocument();
            expect(screen.getByText('Experience (Years)')).toBeInTheDocument();
            expect(screen.getByText('License Number')).toBeInTheDocument();
            expect(screen.getByText('License State')).toBeInTheDocument();
        });

        it('updates full name field', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const input = screen.getByPlaceholderText('Enter full name');

            fireEvent.change(input, { target: { value: 'John Doe' } });
            expect(input).toHaveValue('John Doe');
        });

        it('formats DOB automatically', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const input = screen.getByPlaceholderText('DD/MM/YYYY');

            fireEvent.change(input, { target: { value: '15121990' } });
            expect(input).toHaveValue('15/12/1990');
        });

        it('updates experience field', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const input = screen.getByPlaceholderText('10');

            fireEvent.change(input, { target: { value: '5' } });
            expect(input).toHaveValue('5');
        });

        it('updates license number field', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const input = screen.getByPlaceholderText('License #');

            fireEvent.change(input, { target: { value: 'DL123456' } });
            expect(input).toHaveValue('DL123456');
        });

        it('updates license state dropdown', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const select = screen.getByDisplayValue('Select a state');

            fireEvent.change(select, { target: { value: 'CA' } });
            expect(select).toHaveValue('CA');
        });
    });

    describe('Under 25 Selection', () => {
        it('renders Yes and No buttons', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const yesButtons = screen.getAllByRole('button', { name: /Yes/i });
            const noButtons = screen.getAllByRole('button', { name: /No/i });

            expect(yesButtons.length).toBeGreaterThan(0);
            expect(noButtons.length).toBeGreaterThan(0);
        });

        it('selects Yes when Yes button is clicked', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const yesButtons = screen.getAllByRole('button', { name: /Yes/i });
            const under25Yes = yesButtons[yesButtons.length - 1];

            fireEvent.click(under25Yes);
            expect(under25Yes).toHaveAttribute('aria-pressed', 'true');
        });

        it('selects No when No button is clicked', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const noButtons = screen.getAllByRole('button', { name: /No/i });
            const under25No = noButtons[noButtons.length - 1];

            fireEvent.click(under25No);
            expect(under25No).toHaveAttribute('aria-pressed', 'true');
        });
    });

    describe('Form Validation', () => {
        it('shows error when under25 is not selected', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.click(submitButton);
            expect(screen.getByText('Please select whether any drivers are under 25')).toBeInTheDocument();
        });

        it('shows error when full name is empty', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.click(submitButton);
            expect(screen.getByText('Full name is required')).toBeInTheDocument();
        });

        it('shows error when DOB is empty', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.click(submitButton);
            expect(screen.getByText('Date of birth is required')).toBeInTheDocument();
        });

        it('shows error for invalid DOB format', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const dobInput = screen.getByPlaceholderText('DD/MM/YYYY');
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.change(dobInput, { target: { value: '1/1/1990' } });
            fireEvent.click(submitButton);

            expect(screen.getByText('Please enter date in DD/MM/YYYY format')).toBeInTheDocument();
        });

        it('shows error for future DOB', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const dobInput = screen.getByPlaceholderText('DD/MM/YYYY');
            const nameInput = screen.getByPlaceholderText('Enter full name');
            const expInput = screen.getByPlaceholderText('10');
            const licenseInput = screen.getByPlaceholderText('License #');
            const stateSelect = screen.getByDisplayValue('Select a state');
            const noButtons = screen.getAllByRole('button', { name: /No/i });
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            const currentYear = new Date().getFullYear();
            const futureDate = `01/01/${currentYear + 1}`;

            fireEvent.change(nameInput, { target: { value: 'John Doe' } });
            fireEvent.change(dobInput, { target: { value: futureDate } });
            fireEvent.change(expInput, { target: { value: '5' } });
            fireEvent.change(licenseInput, { target: { value: 'DL12345' } });
            fireEvent.change(stateSelect, { target: { value: 'CA' } });
            fireEvent.click(noButtons[noButtons.length - 1]);
            fireEvent.click(submitButton);

            expect(screen.getByText('Date of birth cannot be in the future')).toBeInTheDocument();
        });

        it('shows error for driver under 16', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const dobInput = screen.getByPlaceholderText('DD/MM/YYYY');
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
            const currentYear = new Date().getFullYear();

            fireEvent.change(dobInput, { target: { value: `01/01/${currentYear - 10}` } });
            fireEvent.click(submitButton);

            expect(screen.getByText('Driver must be at least 16 years old')).toBeInTheDocument();
        });

        it('shows error when experience is empty', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.click(submitButton);
            expect(screen.getByText('Experience is required')).toBeInTheDocument();
        });

        it('shows error for experience over 70 years', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const expInput = screen.getByPlaceholderText('10');
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.change(expInput, { target: { value: '75' } });
            fireEvent.click(submitButton);

            expect(screen.getByText('Experience cannot exceed 70 years')).toBeInTheDocument();
        });

        it('shows error when license number is empty', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.click(submitButton);
            expect(screen.getByText('License number is required')).toBeInTheDocument();
        });

        it('shows error for license number less than 5 characters', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const licenseInput = screen.getByPlaceholderText('License #');
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.change(licenseInput, { target: { value: 'DL12' } });
            fireEvent.click(submitButton);

            expect(screen.getByText('License number must be at least 5 characters')).toBeInTheDocument();
        });

        it('shows error when license state is not selected', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.click(submitButton);
            expect(screen.getByText('License state is required')).toBeInTheDocument();
        });

        it('clears errors when fields are updated', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const nameInput = screen.getByPlaceholderText('Enter full name');
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.click(submitButton);
            expect(screen.getByText('Full name is required')).toBeInTheDocument();

            fireEvent.change(nameInput, { target: { value: 'John Doe' } });
            expect(screen.queryByText('Full name is required')).not.toBeInTheDocument();
        });
    });

    describe('Form Submission', () => {
        it('does not call onNext when validation fails', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.click(submitButton);
            expect(mockOnNext).not.toHaveBeenCalled();
        });

        it('calls onNext with form data when validation passes', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

            fireEvent.change(screen.getByPlaceholderText('Enter full name'), { target: { value: 'John Doe' } });
            fireEvent.change(screen.getByPlaceholderText('DD/MM/YYYY'), { target: { value: '15/12/1990' } });
            fireEvent.change(screen.getByPlaceholderText('10'), { target: { value: '10' } });
            fireEvent.change(screen.getByPlaceholderText('License #'), { target: { value: 'DL123456' } });
            fireEvent.change(screen.getByDisplayValue('Select a state'), { target: { value: 'CA' } });

            const noButtons = screen.getAllByRole('button', { name: /No/i });
            fireEvent.click(noButtons[noButtons.length - 1]);

            fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));

            expect(mockOnNext).toHaveBeenCalled();
        });

        it('prevents default form submission', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const form = screen.getByRole('button', { name: /Save & Continue/i }).closest('form');
            const submitEvent = new Event('submit', { bubbles: true, cancelable: true });

            form?.dispatchEvent(submitEvent);
            expect(submitEvent.defaultPrevented).toBe(true);
        });
    });

    describe('Navigation', () => {
        it('renders Save & Continue button', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            expect(screen.getByRole('button', { name: /Save & Continue/i })).toBeInTheDocument();
        });

        it('renders Back button', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            expect(screen.getByRole('button', { name: /Back/i })).toBeInTheDocument();
        });

        it('calls onBack when Back button is clicked', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const backButton = screen.getByRole('button', { name: /Back/i });

            fireEvent.click(backButton);
            expect(mockOnBack).toHaveBeenCalledTimes(1);
        });
    });

    describe('Accessibility', () => {
        it('has proper aria-pressed attributes', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const yesButtons = screen.getAllByRole('button', { name: /Yes/i });

            expect(yesButtons[0]).toHaveAttribute('aria-pressed');
        });

        it('has proper labels for all inputs', () => {
            render(<MemoryRouter><DriverInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

            expect(screen.getByText('Full Name')).toBeInTheDocument();
            expect(screen.getByText('DOB')).toBeInTheDocument();
            expect(screen.getByText('Experience (Years)')).toBeInTheDocument();
            expect(screen.getByText('License Number')).toBeInTheDocument();
            expect(screen.getByText('License State')).toBeInTheDocument();
        });
    });
});
jest.mock('react-router-dom', () => ({
    ...jest.requireActual('react-router-dom'),
    useNavigate: () => jest.fn(),
}));
