import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import VehicleInformation from './VehicleInformation';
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

describe('VehicleInformation Component', () => {
    const mockOnBack = jest.fn();
    const mockOnNext = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();
        global.fetch = jest.fn();
    });

    describe('Component Rendering', () => {
        it('renders the component with all form sections', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

            expect(screen.getByText('Commercial Auto Insurance')).toBeInTheDocument();
            expect(screen.getByText('Vehicle Information')).toBeInTheDocument();
            expect(screen.getByText('Number of Vehicles')).toBeInTheDocument();
            expect(screen.getByText('Vehicle Use Type')).toBeInTheDocument();
            expect(screen.getByText('Vehicle Details')).toBeInTheDocument();
        });

        it('renders HeaderBar component', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            expect(screen.getByTestId('mock-header-bar')).toBeInTheDocument();
        });

        it('renders StepBar with correct active step', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            expect(screen.getByTestId('mock-step-bar')).toBeInTheDocument();
            expect(screen.getByTestId('step-bar-active')).toHaveTextContent('3');
        });

        it('renders Car icon', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            expect(screen.getByTestId('car-icon')).toBeInTheDocument();
        });

        it('applies custom className when provided', () => {
            const { container } = render(<MemoryRouter>
                <VehicleInformation className="custom-class" onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            expect(container.querySelector('.custom-class')).toBeInTheDocument();
        });
    });

    describe('Number of Vehicles Field', () => {
        it('renders number of vehicles input', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const input = screen.getByPlaceholderText('Enter number of vehicles');
            expect(input).toBeInTheDocument();
        });

        it('updates number of vehicles', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const input = screen.getByPlaceholderText('Enter number of vehicles');

            fireEvent.change(input, { target: { value: '5' } });
            expect(input).toHaveValue('5');
        });

        it('shows error when number of vehicles is empty', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.click(submitButton);
            expect(screen.getByText('Number of vehicles is required')).toBeInTheDocument();
        });

        it('shows error for invalid number of vehicles', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const input = screen.getByPlaceholderText('Enter number of vehicles');
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.change(input, { target: { value: '0' } });
            fireEvent.click(submitButton);
            expect(screen.getByText('Please enter a valid number of vehicles (1 or more)')).toBeInTheDocument();
        });

        it('clears error when valid number is entered', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const input = screen.getByPlaceholderText('Enter number of vehicles');
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.click(submitButton);
            expect(screen.getByText('Number of vehicles is required')).toBeInTheDocument();

            fireEvent.change(input, { target: { value: '3' } });
            expect(screen.queryByText('Number of vehicles is required')).not.toBeInTheDocument();
        });
    });

    describe('Vehicle Use Type Dropdown', () => {
        it('renders vehicle use type dropdown with default value', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const select = screen.getByDisplayValue('Transportation/Passenger');
            expect(select).toBeInTheDocument();
        });

        it('renders all vehicle use type options', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

            expect(screen.getByRole('option', { name: 'Transportation/Passenger' })).toBeInTheDocument();
            expect(screen.getByRole('option', { name: 'Delivery' })).toBeInTheDocument();
            expect(screen.getByRole('option', { name: 'Service/Trades' })).toBeInTheDocument();
            expect(screen.getByRole('option', { name: 'Sales' })).toBeInTheDocument();
            expect(screen.getByRole('option', { name: 'Other' })).toBeInTheDocument();
        });

        it('changes vehicle use type', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const select = screen.getByDisplayValue('Transportation/Passenger');

            fireEvent.change(select, { target: { value: 'delivery' } });
            expect(select).toHaveValue('delivery');
        });
    });

    describe('Vehicle Details', () => {
        it('renders one vehicle by default', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            expect(screen.getByText('Vehicle 1')).toBeInTheDocument();
        });

        it('renders Add button', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            expect(screen.getByRole('button', { name: /Add/i })).toBeInTheDocument();
        });

        it('adds a new vehicle when Add button is clicked', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const addButton = screen.getByRole('button', { name: /Add/i });

            fireEvent.click(addButton);
            expect(screen.getByText('Vehicle 2')).toBeInTheDocument();
        });

        it('adds multiple vehicles', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const addButton = screen.getByRole('button', { name: /Add/i });

            fireEvent.click(addButton);
            fireEvent.click(addButton);

            expect(screen.getByText('Vehicle 1')).toBeInTheDocument();
            expect(screen.getByText('Vehicle 2')).toBeInTheDocument();
            expect(screen.getByText('Vehicle 3')).toBeInTheDocument();
        });

        it('renders vehicle fields (Make, Model, Year, VIN)', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

            expect(screen.getByText('Make')).toBeInTheDocument();
            expect(screen.getByText('Model')).toBeInTheDocument();
            expect(screen.getByText('Year')).toBeInTheDocument();
            expect(screen.getByText('VIN')).toBeInTheDocument();
        });

        it('updates vehicle make', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const makeInput = screen.getByPlaceholderText('Enter make');

            fireEvent.change(makeInput, { target: { value: 'Ford' } });
            expect(makeInput).toHaveValue('Ford');
        });

        it('updates vehicle model', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const modelInput = screen.getByPlaceholderText('Enter model');

            fireEvent.change(modelInput, { target: { value: 'F-150' } });
            expect(modelInput).toHaveValue('F-150');
        });

        it('updates vehicle year', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const yearInput = screen.getByPlaceholderText('YYYY');

            fireEvent.change(yearInput, { target: { value: '2020' } });
            expect(yearInput).toHaveValue('2020');
        });

        it('updates vehicle VIN', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const vinInput = screen.getByPlaceholderText('1FTPW14V08FB12345');

            fireEvent.change(vinInput, { target: { value: '1HGBH41JXMN109186' } });
            expect(vinInput).toHaveValue('1HGBH41JXMN109186');
        });

        it('limits year input to 4 characters', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const yearInput = screen.getByPlaceholderText('YYYY');

            expect(yearInput).toHaveAttribute('maxLength', '4');
        });

        it('limits VIN input to 17 characters', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const vinInput = screen.getByPlaceholderText('1FTPW14V08FB12345');

            expect(vinInput).toHaveAttribute('maxLength', '17');
        });
    });

    describe('Vehicle Removal', () => {
        it('renders delete button for each vehicle', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const addButton = screen.getByRole('button', { name: /Add/i });

            fireEvent.click(addButton);

            const trashIcons = screen.getAllByTestId('trash2-icon');
            expect(trashIcons).toHaveLength(2);
        });

        it('removes a vehicle when delete button is clicked', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const addButton = screen.getByRole('button', { name: /Add/i });

            fireEvent.click(addButton);
            expect(screen.getByText('Vehicle 2')).toBeInTheDocument();

            const trashIcons = screen.getAllByTestId('trash2-icon');
            const deleteButtons = trashIcons.map(icon => icon.closest('button')).filter(Boolean);

            fireEvent.click(deleteButtons[1]!);
            expect(screen.queryByText('Vehicle 2')).not.toBeInTheDocument();
        });

        it('disables delete button when only one vehicle remains', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const trashIcon = screen.getByTestId('trash2-icon');
            const deleteButton = trashIcon.closest('button');

            expect(deleteButton).toBeDisabled();
        });

        it('enables delete button when multiple vehicles exist', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const addButton = screen.getByRole('button', { name: /Add/i });

            fireEvent.click(addButton);

            const trashIcons = screen.getAllByTestId('trash2-icon');
            const deleteButtons = trashIcons.map(icon => icon.closest('button')).filter(Boolean);

            expect(deleteButtons[0]).not.toBeDisabled();
            expect(deleteButtons[1]).not.toBeDisabled();
        });
    });

    describe('Vehicle Validation', () => {
        it('shows error when vehicle make is empty', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.click(submitButton);
            expect(screen.getByText('Make is required')).toBeInTheDocument();
        });

        it('shows error when vehicle model is empty', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.click(submitButton);
            expect(screen.getByText('Model is required')).toBeInTheDocument();
        });

        it('shows error when vehicle year is empty', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.click(submitButton);
            expect(screen.getByText('Year is required')).toBeInTheDocument();
        });

        it('shows error for invalid year format', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const yearInput = screen.getByPlaceholderText('YYYY');
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.change(yearInput, { target: { value: '20' } });
            fireEvent.click(submitButton);
            expect(screen.getByText('Please enter a valid 4-digit year')).toBeInTheDocument();
        });

        it('shows error for year out of range', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const yearInput = screen.getByPlaceholderText('YYYY');
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.change(yearInput, { target: { value: '1800' } });
            fireEvent.click(submitButton);
            expect(screen.getByText(/Year must be between 1900 and/)).toBeInTheDocument();
        });

        it('shows error when VIN is empty', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.click(submitButton);
            expect(screen.getByText('VIN is required')).toBeInTheDocument();
        });

        it('shows error for invalid VIN format', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const vinInput = screen.getByPlaceholderText('1FTPW14V08FB12345');
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.change(vinInput, { target: { value: '12345' } });
            fireEvent.click(submitButton);
            expect(screen.getByText('VIN must be exactly 17 characters (letters and numbers, no I, O, or Q)')).toBeInTheDocument();
        });

        it('clears vehicle error when field is updated', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const makeInput = screen.getByPlaceholderText('Enter make');
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.click(submitButton);
            expect(screen.getByText('Make is required')).toBeInTheDocument();

            fireEvent.change(makeInput, { target: { value: 'Ford' } });
            expect(screen.queryByText('Make is required')).not.toBeInTheDocument();
        });
    });

    describe('Radius of Operation', () => {
        it('renders radius dropdown with default value', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const select = screen.getByDisplayValue('Regional (51–200 miles)');
            expect(select).toBeInTheDocument();
        });

        it('renders all radius options', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

            expect(screen.getByRole('option', { name: 'Local (0–50 miles)' })).toBeInTheDocument();
            expect(screen.getByRole('option', { name: 'Regional (51–200 miles)' })).toBeInTheDocument();
            expect(screen.getByRole('option', { name: 'Long Haul (200+ miles)' })).toBeInTheDocument();
        });

        it('changes radius of operation', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const select = screen.getByDisplayValue('Regional (51–200 miles)');

            fireEvent.change(select, { target: { value: 'long' } });
            expect(select).toHaveValue('long');
        });
    });

    describe('Cross State Lines', () => {
        it('renders cross state lines question', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            expect(screen.getByText('Do Vehicles Cross State Lines?')).toBeInTheDocument();
        });

        it('renders Yes and No buttons', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const buttons = screen.getAllByRole('button', { name: /Yes|No/i });
            expect(buttons.length).toBeGreaterThanOrEqual(2);
        });

        it('has Yes selected by default', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const yesButtons = screen.getAllByRole('button', { name: /Yes/i });
            const crossStateYes = yesButtons.find(btn => btn.getAttribute('aria-pressed') === 'true');
            expect(crossStateYes).toBeTruthy();
        });

        it('toggles to No when No button is clicked', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const noButtons = screen.getAllByRole('button', { name: /No/i });
            const crossStateNo = noButtons[noButtons.length - 1];

            fireEvent.click(crossStateNo);
            expect(crossStateNo).toHaveAttribute('aria-pressed', 'true');
        });

        it('toggles between Yes and No', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const yesButtons = screen.getAllByRole('button', { name: /Yes/i });
            const noButtons = screen.getAllByRole('button', { name: /No/i });
            const crossStateYes = yesButtons[yesButtons.length - 1];
            const crossStateNo = noButtons[noButtons.length - 1];

            fireEvent.click(crossStateNo);
            expect(crossStateNo).toHaveAttribute('aria-pressed', 'true');

            fireEvent.click(crossStateYes);
            expect(crossStateYes).toHaveAttribute('aria-pressed', 'true');
            expect(crossStateNo).toHaveAttribute('aria-pressed', 'false');
        });
    });

    describe('Garaging ZIP Codes', () => {
        it('renders garaging ZIP codes textarea', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const textarea = screen.getByPlaceholderText(/Enter ZIP codes separated by commas/i);
            expect(textarea).toBeInTheDocument();
        });

        it('updates garaging ZIP codes', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const textarea = screen.getByPlaceholderText(/Enter ZIP codes separated by commas/i);

            fireEvent.change(textarea, { target: { value: '12345, 67890' } });
            expect(textarea).toHaveValue('12345, 67890');
        });

        it('shows error when garaging ZIP codes are empty', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.click(submitButton);
            expect(screen.getByText('Garaging ZIP codes are required')).toBeInTheDocument();
        });

        it('shows error for invalid ZIP code format', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const textarea = screen.getByPlaceholderText(/Enter ZIP codes separated by commas/i);
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.change(textarea, { target: { value: '123' } });
            fireEvent.click(submitButton);
            expect(screen.getByText('Please enter valid ZIP codes (5 digits each, separated by commas)')).toBeInTheDocument();
        });

        it('accepts valid ZIP codes', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const textarea = screen.getByPlaceholderText(/Enter ZIP codes separated by commas/i);
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.change(textarea, { target: { value: '12345, 67890, 11111' } });
            fireEvent.click(submitButton);
            expect(screen.queryByText('Please enter valid ZIP codes (5 digits each, separated by commas)')).not.toBeInTheDocument();
        });

        it('clears error when valid ZIP codes are entered', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const textarea = screen.getByPlaceholderText(/Enter ZIP codes separated by commas/i);
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.click(submitButton);
            expect(screen.getByText('Garaging ZIP codes are required')).toBeInTheDocument();

            fireEvent.change(textarea, { target: { value: '12345' } });
            expect(screen.queryByText('Garaging ZIP codes are required')).not.toBeInTheDocument();
        });
    });

    describe('Form Submission', () => {
        it('does not call onNext when validation fails', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.click(submitButton);
            expect(mockOnNext).not.toHaveBeenCalled();
        });

        it('calls onNext with form data when validation passes', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

            fireEvent.change(screen.getByPlaceholderText('Enter number of vehicles'), {
                target: { value: '1' }
            });
            fireEvent.change(screen.getByPlaceholderText('Enter make'), {
                target: { value: 'Ford' }
            });
            fireEvent.change(screen.getByPlaceholderText('Enter model'), {
                target: { value: 'F-150' }
            });
            fireEvent.change(screen.getByPlaceholderText('YYYY'), {
                target: { value: '2020' }
            });
            fireEvent.change(screen.getByPlaceholderText('1FTPW14V08FB12345'), {
                target: { value: '1HGBH41JXMN109186' }
            });
            fireEvent.change(screen.getByPlaceholderText(/Enter ZIP codes separated by commas/i), {
                target: { value: '12345' }
            });

            fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));

            expect(mockOnNext).toHaveBeenCalled();
        });

        it('prevents default form submission', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const form = screen.getByRole('button', { name: /Save & Continue/i }).closest('form');
            const submitEvent = new Event('submit', { bubbles: true, cancelable: true });

            form?.dispatchEvent(submitEvent);
            expect(submitEvent.defaultPrevented).toBe(true);
        });
    });

    describe('Navigation', () => {
        it('renders Save & Continue button', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            expect(screen.getByRole('button', { name: /Save & Continue/i })).toBeInTheDocument();
        });

        it('renders Back button', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            expect(screen.getByRole('button', { name: /Back/i })).toBeInTheDocument();
        });

        it('calls onBack when Back button is clicked', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const backButton = screen.getByRole('button', { name: /Back/i });

            fireEvent.click(backButton);
            expect(mockOnBack).toHaveBeenCalledTimes(1);
        });
    });

    describe('Accessibility', () => {
        it('has proper aria-pressed attributes on radio buttons', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const yesButtons = screen.getAllByRole('button', { name: /Yes/i });
            const crossStateYes = yesButtons[yesButtons.length - 1];

            expect(crossStateYes).toHaveAttribute('aria-pressed');
        });

        it('has proper labels for all form inputs', () => {
            render(<MemoryRouter><VehicleInformation onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

            expect(screen.getByText('Number of Vehicles')).toBeInTheDocument();
            expect(screen.getByText('Vehicle Use Type')).toBeInTheDocument();
            expect(screen.getByText('Radius of Operation')).toBeInTheDocument();
            expect(screen.getByText('Do Vehicles Cross State Lines?')).toBeInTheDocument();
            expect(screen.getByText('Garaging ZIP Codes')).toBeInTheDocument();
        });
    });
});
jest.mock('react-router-dom', () => ({
    ...jest.requireActual('react-router-dom'),
    useNavigate: () => jest.fn(),
}));
