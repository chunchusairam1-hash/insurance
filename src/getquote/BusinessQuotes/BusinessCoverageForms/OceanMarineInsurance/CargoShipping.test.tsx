import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import CargoShipping from './CargoShipping';

const mockNavigate = jest.fn();

jest.mock('react-router-dom', () => ({
    ...jest.requireActual('react-router-dom'),
    useNavigate: () => mockNavigate,
}));

jest.mock('../../../../components/HeadersBar', () => ({
    __esModule: true,
    default: () => require('react').createElement('div', { "data-testid": "mock-header-bar" }, "HeaderBar"),
}));

jest.mock('../../../../components/StepBar', () => ({
    __esModule: true,
    default: ({ active }: { steps: string[]; active: number }) => require('react').createElement('div', { "data-testid": "mock-step-bar" },
        require('react').createElement('div', { "data-testid": "step-bar-active" }, active)
    ),
}));

jest.mock('lucide-react', () => new Proxy({}, {
    get: (target, prop) => {
        return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
    }
}));

const renderWithRouter = (component: React.ReactElement) => {
    return render(<MemoryRouter>{component}</MemoryRouter>);
};

describe('CargoShipping Component', () => {
    const mockOnBack = jest.fn();
    const mockOnNext = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();
        global.fetch = jest.fn();
    });

    describe('Component Rendering', () => {
        it('renders the component with all form fields', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);

            expect(screen.getByText('Cargo & Shipping')).toBeInTheDocument();
            expect(screen.getByText('Cargo & Shipping Information')).toBeInTheDocument();
            expect(screen.getByText('Value per Shipment')).toBeInTheDocument();
            expect(screen.getByText('Annual Cargo Value')).toBeInTheDocument();
            expect(screen.getByText('Max Value Single Shipment')).toBeInTheDocument();
            expect(screen.getByText('Number of Shipments per Year')).toBeInTheDocument();
        });

        it('renders HeaderBar component', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);
            expect(screen.getByTestId('mock-header-bar')).toBeInTheDocument();
        });

        it('renders StepBar with correct active step', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);
            expect(screen.getByTestId('mock-step-bar')).toBeInTheDocument();
            expect(screen.getByTestId('step-bar-active')).toHaveTextContent('3');
        });

        it('renders Ship icon', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);
            expect(screen.getByTestId('Ship-icon')).toBeInTheDocument();
        });

        it('applies custom className when provided', () => {
            const { container } = renderWithRouter(
                <CargoShipping className="custom-class" onBack={mockOnBack} onNext={mockOnNext} />
            );
            expect(container.querySelector('.custom-class')).toBeInTheDocument();
        });
    });

    describe('Currency Fields', () => {
        it('renders value per shipment with default value', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);
            const input = screen.getByPlaceholderText('15');
            expect(input).toHaveValue('15');
        });

        it('updates value per shipment', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);
            const input = screen.getByPlaceholderText('15');

            fireEvent.change(input, { target: { value: '25000' } });
            expect(input).toHaveValue('25000');
        });

        it('renders annual cargo value with default value', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);
            const input = screen.getByPlaceholderText('250,000');
            expect(input).toHaveValue('250,000');
        });

        it('updates annual cargo value', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);
            const input = screen.getByPlaceholderText('250,000');

            fireEvent.change(input, { target: { value: '500000' } });
            expect(input).toHaveValue('500000');
        });

        it('renders max single shipment with default value', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);
            const input = screen.getByPlaceholderText('90,000');
            expect(input).toHaveValue('90,000');
        });

        it('updates max single shipment', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);
            const input = screen.getByPlaceholderText('90,000');

            fireEvent.change(input, { target: { value: '150000' } });
            expect(input).toHaveValue('150000');
        });

        it('displays $ symbol for currency fields', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);
            const dollarSigns = screen.getAllByText('$');
            expect(dollarSigns.length).toBeGreaterThanOrEqual(3);
        });
    });

    describe('Shipments Per Year Field', () => {
        it('renders shipments per year field', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);
            const input = screen.getByPlaceholderText('Enter number of shipments');
            expect(input).toBeInTheDocument();
        });

        it('updates shipments per year', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);
            const input = screen.getByPlaceholderText('Enter number of shipments');

            fireEvent.change(input, { target: { value: '50' } });
            expect(input).toHaveValue('50');
        });
    });

    describe('Shipping Methods', () => {
        it('renders all 9 shipping method checkboxes', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);

            expect(screen.getByText('Ocean Vessel')).toBeInTheDocument();
            expect(screen.getByText('Inland Transit')).toBeInTheDocument();
            expect(screen.getByText('Air Freight')).toBeInTheDocument();
            expect(screen.getByText('Rail')).toBeInTheDocument();
            expect(screen.getByText('Truck/Road Transport')).toBeInTheDocument();
            expect(screen.getByText('Intermodal')).toBeInTheDocument();
            expect(screen.getByText('Barge')).toBeInTheDocument();
            expect(screen.getByText('Pipeline')).toBeInTheDocument();
            expect(screen.getByText('Courier Services')).toBeInTheDocument();
        });

        it('toggles Ocean Vessel checkbox', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);
            const button = screen.getByRole('button', { name: /Ocean Vessel/i });

            expect(button).toHaveAttribute('aria-pressed', 'false');
            fireEvent.click(button);
            expect(button).toHaveAttribute('aria-pressed', 'true');
        });

        it('toggles Air Freight checkbox', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);
            const button = screen.getByRole('button', { name: /Air Freight/i });

            fireEvent.click(button);
            expect(button).toHaveAttribute('aria-pressed', 'true');
            fireEvent.click(button);
            expect(button).toHaveAttribute('aria-pressed', 'false');
        });

        it('allows multiple shipping methods to be selected', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);

            const oceanButton = screen.getByRole('button', { name: /Ocean Vessel/i });
            const airButton = screen.getByRole('button', { name: /Air Freight/i });
            const railButton = screen.getByRole('button', { name: /Rail/i });

            fireEvent.click(oceanButton);
            fireEvent.click(airButton);
            fireEvent.click(railButton);

            expect(oceanButton).toHaveAttribute('aria-pressed', 'true');
            expect(airButton).toHaveAttribute('aria-pressed', 'true');
            expect(railButton).toHaveAttribute('aria-pressed', 'true');
        });
    });

    describe('Countries Fields', () => {
        it('renders countries of origin with default value', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);
            const input = screen.getByPlaceholderText('USA, Canada, Mexico');
            expect(input).toHaveValue('USA, Canada, Mexico');
        });

        it('updates countries of origin', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);
            const input = screen.getByPlaceholderText('USA, Canada, Mexico');

            fireEvent.change(input, { target: { value: 'USA, UK, Germany' } });
            expect(input).toHaveValue('USA, UK, Germany');
        });

        it('renders countries of destination dropdown', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);
            const select = screen.getByDisplayValue('Select destination');
            expect(select).toBeInTheDocument();
        });

        it('changes countries of destination', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);
            const select = screen.getByDisplayValue('Select destination');

            fireEvent.change(select, { target: { value: 'EU Countries' } });
            expect(select).toHaveValue('EU Countries');
        });

        it('renders all destination options', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);

            expect(screen.getByRole('option', { name: 'Russia, Ukraine, Belarus' })).toBeInTheDocument();
            expect(screen.getByRole('option', { name: 'EU Countries' })).toBeInTheDocument();
            expect(screen.getByRole('option', { name: 'Middle East' })).toBeInTheDocument();
            expect(screen.getByRole('option', { name: 'South America' })).toBeInTheDocument();
            expect(screen.getByRole('option', { name: 'Asia Pacific' })).toBeInTheDocument();
        });
    });

    describe('Packaging Type', () => {
        it('renders packaging type dropdown', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);
            const select = screen.getByDisplayValue('Select packing type');
            expect(select).toBeInTheDocument();
        });

        it('changes packaging type', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);
            const select = screen.getByDisplayValue('Select packing type');

            fireEvent.change(select, { target: { value: 'Containers' } });
            expect(select).toHaveValue('Containers');
        });

        it('renders all packaging options', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);

            expect(screen.getByRole('option', { name: 'Cartons' })).toBeInTheDocument();
            expect(screen.getByRole('option', { name: 'Crates' })).toBeInTheDocument();
            expect(screen.getByRole('option', { name: 'Drums' })).toBeInTheDocument();
            expect(screen.getByRole('option', { name: 'Pallets' })).toBeInTheDocument();
            expect(screen.getByRole('option', { name: 'Bulk' })).toBeInTheDocument();
            expect(screen.getByRole('option', { name: 'Containers' })).toBeInTheDocument();
        });
    });

    describe('Vessel Information', () => {
        it('renders vessel information field with optional label', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);
            expect(screen.getByText('Vessel Information')).toBeInTheDocument();
            expect(screen.getByText('(Optional)')).toBeInTheDocument();
        });

        it('updates vessel information', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);
            const input = screen.getByPlaceholderText(/Enter vessel names/i);

            fireEvent.change(input, { target: { value: 'MSC Gulsun, Maersk Line' } });
            expect(input).toHaveValue('MSC Gulsun, Maersk Line');
        });
    });

    describe('Own Vessel Yes/No', () => {
        it('renders own vessel question', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);
            expect(screen.getByText('Do you own the vessel?')).toBeInTheDocument();
        });

        it('selects Yes for own vessel', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);
            const yesButtons = screen.getAllByRole('button', { name: /Yes/i });
            const ownVesselYes = yesButtons[yesButtons.length - 1];

            fireEvent.click(ownVesselYes);
            expect(ownVesselYes).toHaveAttribute('aria-pressed', 'true');
        });

        it('selects No for own vessel', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);
            const noButtons = screen.getAllByRole('button', { name: /No/i });
            const ownVesselNo = noButtons[noButtons.length - 1];

            fireEvent.click(ownVesselNo);
            expect(ownVesselNo).toHaveAttribute('aria-pressed', 'true');
        });
    });

    describe('Description of Goods', () => {
        it('renders description textarea', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);
            const textarea = screen.getByPlaceholderText(/Provide detailed description/i);
            expect(textarea).toBeInTheDocument();
        });

        it('updates description of goods', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);
            const textarea = screen.getByPlaceholderText(/Provide detailed description/i);

            fireEvent.change(textarea, { target: { value: 'Electronics and computer parts' } });
            expect(textarea).toHaveValue('Electronics and computer parts');
        });

        it('renders Info icon next to description label', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);
            expect(screen.getByTestId('Info-icon')).toBeInTheDocument();
        });
    });

    describe('Form Validation', () => {
        it('shows error when value per shipment is empty', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);
            const input = screen.getByPlaceholderText('15');
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.change(input, { target: { value: '' } });
            fireEvent.click(submitButton);

            expect(screen.getByText('Value per shipment is required')).toBeInTheDocument();
        });

        it('shows error when annual cargo value is empty', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);
            const input = screen.getByPlaceholderText('250,000');
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.change(input, { target: { value: '' } });
            fireEvent.click(submitButton);

            expect(screen.getByText('Annual cargo value is required')).toBeInTheDocument();
        });

        it('shows error when no shipping methods are selected', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.click(submitButton);

            expect(screen.getByText('At least one shipping method must be selected')).toBeInTheDocument();
        });

        it('clears error when field is updated', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);
            const input = screen.getByPlaceholderText('15');
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.change(input, { target: { value: '' } });
            fireEvent.click(submitButton);
            expect(screen.getByText('Value per shipment is required')).toBeInTheDocument();

            fireEvent.change(input, { target: { value: '25000' } });
            expect(screen.queryByText('Value per shipment is required')).not.toBeInTheDocument();
        });
    });

    describe('Form Submission', () => {
        it('calls onNext with form data when validation passes', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);

            fireEvent.change(screen.getByPlaceholderText('Enter number of shipments'), {
                target: { value: '50' }
            });
            fireEvent.click(screen.getByRole('button', { name: /Ocean Vessel/i }));
            fireEvent.change(screen.getByDisplayValue('Select destination'), {
                target: { value: 'EU Countries' }
            });
            fireEvent.change(screen.getByDisplayValue('Select packing type'), {
                target: { value: 'Containers' }
            });

            const yesButtons = screen.getAllByRole('button', { name: /Yes/i });
            fireEvent.click(yesButtons[yesButtons.length - 1]);

            fireEvent.change(screen.getByPlaceholderText(/Provide detailed description/i), {
                target: { value: 'Electronics' }
            });

            fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));

            expect(mockOnNext).toHaveBeenCalled();
        });
    });

    describe('Navigation', () => {
        it('renders Save & Continue button', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);
            expect(screen.getByRole('button', { name: /Save & Continue/i })).toBeInTheDocument();
        });

        it('renders Back button', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);
            expect(screen.getByRole('button', { name: /^Back$/i })).toBeInTheDocument();
        });

        it('calls onBack when Back button is clicked', () => {
            renderWithRouter(<CargoShipping onBack={mockOnBack} onNext={mockOnNext} />);
            const backButton = screen.getByRole('button', { name: /^Back$/i });

            fireEvent.click(backButton);
            expect(mockOnBack).toHaveBeenCalledTimes(1);
        });
    });
});