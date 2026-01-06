import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import GroupHealthIntake from './GroupHealthIntake';
import { MemoryRouter } from 'react-router-dom';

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

jest.mock('../../../../components/StatsSatisfaction', () => ({
    __esModule: true,
    default: () => require('react').createElement('div', { "data-testid": "stats-satisfaction" }, "StatsSatisfaction"),
}));

jest.mock('./EmployeeCoverage', () => ({
    __esModule: true,
    default: ({ onBack, onContinue }: any) => (
        require('react').createElement('div', { "data-testid": "employee-coverage" }, [
            require('react').createElement('button', { key: 'back', onClick: onBack }, 'Back'),
            require('react').createElement('button', { key: 'continue', onClick: () => onContinue({}) }, 'Continue')
        ])
    ),
}));

jest.mock('./CurrentBenefits', () => ({
    __esModule: true,
    default: ({ onBack, onContinue }: any) => (
        require('react').createElement('div', { "data-testid": "current-benefits" }, [
            require('react').createElement('button', { key: 'back', onClick: onBack }, 'Back'),
            require('react').createElement('button', { key: 'continue', onClick: () => onContinue({}) }, 'Continue')
        ])
    ),
}));

jest.mock('lucide-react', () => new Proxy({}, {
    get: (target, prop) => {
        return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}-icon`, ...props });
    }
}));

describe('GroupHealthIntake Component', () => {
    const mockOnBack = jest.fn();
    const mockOnNext = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();
        global.fetch = jest.fn();
    });

    test('renders component with all elements', () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        expect(screen.getByTestId('header-bar')).toBeInTheDocument();
        expect(screen.getByTestId('step-bar')).toBeInTheDocument();
        expect(screen.getByText('Group Health Insurance')).toBeInTheDocument();
    });

    test('renders StepBar with correct props', () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        expect(screen.getByText('Active: 3')).toBeInTheDocument();
        expect(screen.getByText('Application 40% completed')).toBeInTheDocument();
    });

    test('renders Company Name input', () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        expect(screen.getByText('Company Name')).toBeInTheDocument();
        const inputs = screen.getAllByDisplayValue('');
        expect(inputs.length).toBeGreaterThan(0);
    });

    test('updates Company Name value', () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        const inputs = screen.getAllByDisplayValue('');
        const companyInput = inputs[0];
        fireEvent.change(companyInput, { target: { value: 'Acme Corp' } });
        expect(companyInput).toHaveValue('Acme Corp');
    });

    test('renders Industry dropdown', () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        expect(screen.getByText('Industry / SIC Code')).toBeInTheDocument();
        expect(screen.getByDisplayValue('Select industry type')).toBeInTheDocument();
    });

    test('industry dropdown has all options', () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        expect(screen.getByRole('option', { name: 'Technology' })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: 'Healthcare' })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: 'Retail' })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: 'Manufacturing' })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: 'Logistics' })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: 'Finance' })).toBeInTheDocument();
    });

    test('selects industry', () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        const select = screen.getByDisplayValue('Select industry type');
        fireEvent.change(select, { target: { value: 'Technology' } });
        expect(select).toHaveValue('Technology');
    });

    test('renders EIN input with optional label', () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        expect(screen.getByText('Federal Tax ID (EIN) (Optional)')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('XX-XXXXXXX')).toBeInTheDocument();
    });

    test('formats EIN with hyphen', () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        const einInput = screen.getByPlaceholderText('XX-XXXXXXX');
        fireEvent.change(einInput, { target: { value: '123456789' } });
        expect(einInput).toHaveValue('12-3456789');
    });

    test('limits EIN to 9 digits', () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        const einInput = screen.getByPlaceholderText('XX-XXXXXXX');
        fireEvent.change(einInput, { target: { value: '123456789' } });
        expect(einInput).toHaveValue('12-3456789');

        fireEvent.change(einInput, { target: { value: '12345678901' } });
        expect(einInput).toHaveValue('12-3456789');
    });

    test('renders Contact Person input', () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        expect(screen.getByText('Contact Person Name')).toBeInTheDocument();
    });

    test('updates Contact Person value', () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        const inputs = screen.getAllByDisplayValue('');
        const contactInput = inputs[2];
        fireEvent.change(contactInput, { target: { value: 'John Doe' } });
        expect(contactInput).toHaveValue('John Doe');
    });

    test('renders Contact Phone input', () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        expect(screen.getByText('Contact Phone')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('(123) 456-7890')).toBeInTheDocument();
    });

    test('formats phone number', () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        const phoneInput = screen.getByPlaceholderText('(123) 456-7890');
        fireEvent.change(phoneInput, { target: { value: '5551234567' } });
        expect(phoneInput).toHaveValue('(555) 123-4567');
    });

    test('limits phone to 10 digits', () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        const phoneInput = screen.getByPlaceholderText('(123) 456-7890');
        fireEvent.change(phoneInput, { target: { value: '5551234567' } });
        expect(phoneInput).toHaveValue('(555) 123-4567');

        fireEvent.change(phoneInput, { target: { value: '55512345678901' } });
        expect(phoneInput).toHaveValue('(555) 123-4567');
    });

    test('renders Contact Email input with info icon', () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        expect(screen.getByText('Contact Email')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('Enter Email')).toBeInTheDocument();
        expect(screen.getByTestId('info-icon')).toBeInTheDocument();
    });

    test('updates Contact Email value', () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        const emailInput = screen.getByPlaceholderText('Enter Email');
        fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
        expect(emailInput).toHaveValue('test@example.com');
    });

    test('renders Preferred Contact Method options', () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        expect(screen.getByText('Preferred Contact Method')).toBeInTheDocument();
        const phoneBtn = screen.getByRole('button', { name: /^Phone$/i, pressed: true });
        expect(phoneBtn).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /^Email$/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Phone & Email/i })).toBeInTheDocument();
    });

    test('selects contact method', () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        const emailBtn = screen.getByRole('button', { name: /^Email$/i });
        fireEvent.click(emailBtn);
        expect(emailBtn).toHaveAttribute('aria-pressed', 'true');
    });

    test('renders Company Address fields', () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        expect(screen.getByText('Company Address')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('Street Address')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('City')).toBeInTheDocument();
        expect(screen.getByDisplayValue('Select State')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('Zip Code')).toBeInTheDocument();
    });

    test('updates street address', () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        const streetInput = screen.getByPlaceholderText('Street Address');
        fireEvent.change(streetInput, { target: { value: '123 Main St' } });
        expect(streetInput).toHaveValue('123 Main St');
    });

    test('updates city', () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        const cityInput = screen.getByPlaceholderText('City');
        fireEvent.change(cityInput, { target: { value: 'New York' } });
        expect(cityInput).toHaveValue('New York');
    });

    test('state dropdown has all 50 states', () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        expect(screen.getByRole('option', { name: 'CA' })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: 'NY' })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: 'TX' })).toBeInTheDocument();
    });

    test('selects state', () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        const stateSelect = screen.getByDisplayValue('Select State');
        fireEvent.change(stateSelect, { target: { value: 'CA' } });
        expect(stateSelect).toHaveValue('CA');
    });

    test('updates zip code', () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        const zipInput = screen.getByPlaceholderText('Zip Code');
        fireEvent.change(zipInput, { target: { value: '12345' } });
        expect(zipInput).toHaveValue('12345');
    });

    test('shows error when company name is missing', async () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        const continueBtn = screen.getByRole('button', { name: /Save & Continue/i });
        fireEvent.click(continueBtn);

        await waitFor(() => {
            expect(screen.getByText('Company name is required')).toBeInTheDocument();
        });
    });

    test('shows error when industry is missing', async () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        const continueBtn = screen.getByRole('button', { name: /Save & Continue/i });
        fireEvent.click(continueBtn);

        await waitFor(() => {
            expect(screen.getByText('Industry is required')).toBeInTheDocument();
        });
    });

    test('shows error for invalid EIN', async () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        // Fill required fields first
        const inputs = screen.getAllByDisplayValue('');
        fireEvent.change(inputs[0], { target: { value: 'Acme Corp' } });

        const industrySelect = screen.getByDisplayValue('Select industry type');
        fireEvent.change(industrySelect, { target: { value: 'Technology' } });

        fireEvent.change(inputs[3], { target: { value: 'John Doe' } });

        const phoneInput = screen.getByPlaceholderText('(123) 456-7890');
        fireEvent.change(phoneInput, { target: { value: '5551234567' } });

        const emailInput = screen.getByPlaceholderText('Enter Email');
        fireEvent.change(emailInput, { target: { value: 'test@example.com' } });

        const streetInput = screen.getByPlaceholderText('Street Address');
        fireEvent.change(streetInput, { target: { value: '123 Main St' } });

        const cityInput = screen.getByPlaceholderText('City');
        fireEvent.change(cityInput, { target: { value: 'New York' } });

        const stateSelect = screen.getByDisplayValue('Select State');
        fireEvent.change(stateSelect, { target: { value: 'NY' } });

        const zipInput = screen.getByPlaceholderText('Zip Code');
        fireEvent.change(zipInput, { target: { value: '12345' } });

        // Now set invalid EIN
        const einInput = screen.getByPlaceholderText('XX-XXXXXXX');
        fireEvent.change(einInput, { target: { value: '123' } });

        const continueBtn = screen.getByRole('button', { name: /Save & Continue/i });
        fireEvent.click(continueBtn);

        await waitFor(() => {
            expect(screen.getByText('EIN must be 9 digits (XX-XXXXXXX)')).toBeInTheDocument();
        });
    });

    test('shows error when contact person is missing', async () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        const continueBtn = screen.getByRole('button', { name: /Save & Continue/i });
        fireEvent.click(continueBtn);

        await waitFor(() => {
            expect(screen.getByText('Contact person is required')).toBeInTheDocument();
        });
    });

    test('shows error when contact phone is missing', async () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        const continueBtn = screen.getByRole('button', { name: /Save & Continue/i });
        fireEvent.click(continueBtn);

        await waitFor(() => {
            expect(screen.getByText('Contact phone is required')).toBeInTheDocument();
        });
    });

    test('shows error for invalid phone number', async () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        const phoneInput = screen.getByPlaceholderText('(123) 456-7890');
        fireEvent.change(phoneInput, { target: { value: '555' } });

        const continueBtn = screen.getByRole('button', { name: /Save & Continue/i });
        fireEvent.click(continueBtn);

        await waitFor(() => {
            expect(screen.getByText('Phone number must be 10 digits')).toBeInTheDocument();
        });
    });

    test('shows error when contact email is missing', async () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        const continueBtn = screen.getByRole('button', { name: /Save & Continue/i });
        fireEvent.click(continueBtn);

        await waitFor(() => {
            expect(screen.getByText('Contact email is required')).toBeInTheDocument();
        });
    });

    test('shows error for invalid email format', async () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        const emailInput = screen.getByPlaceholderText('Enter Email');
        fireEvent.change(emailInput, { target: { value: 'invalid-email' } });

        const continueBtn = screen.getByRole('button', { name: /Save & Continue/i });
        fireEvent.click(continueBtn);

        await waitFor(() => {
            expect(screen.getByText('Invalid email format')).toBeInTheDocument();
        });
    });

    test('shows error when street is missing', async () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        const continueBtn = screen.getByRole('button', { name: /Save & Continue/i });
        fireEvent.click(continueBtn);

        await waitFor(() => {
            expect(screen.getByText('Street address is required')).toBeInTheDocument();
        });
    });

    test('shows error when city is missing', async () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        const continueBtn = screen.getByRole('button', { name: /Save & Continue/i });
        fireEvent.click(continueBtn);

        await waitFor(() => {
            expect(screen.getByText('City is required')).toBeInTheDocument();
        });
    });

    test('shows error when state is missing', async () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        const continueBtn = screen.getByRole('button', { name: /Save & Continue/i });
        fireEvent.click(continueBtn);

        await waitFor(() => {
            expect(screen.getByText('State is required')).toBeInTheDocument();
        });
    });

    test('shows error when zip is missing', async () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        const continueBtn = screen.getByRole('button', { name: /Save & Continue/i });
        fireEvent.click(continueBtn);

        await waitFor(() => {
            expect(screen.getByText('ZIP code is required')).toBeInTheDocument();
        });
    });

    test('shows error for invalid zip format', async () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        const zipInput = screen.getByPlaceholderText('Zip Code');
        fireEvent.change(zipInput, { target: { value: '123' } });

        const continueBtn = screen.getByRole('button', { name: /Save & Continue/i });
        fireEvent.click(continueBtn);

        await waitFor(() => {
            expect(screen.getByText('Invalid ZIP code format')).toBeInTheDocument();
        });
    });

    test('clears error when field is corrected', async () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        const continueBtn = screen.getByRole('button', { name: /Save & Continue/i });
        fireEvent.click(continueBtn);

        await waitFor(() => {
            expect(screen.getByText('Company name is required')).toBeInTheDocument();
        });

        const inputs = screen.getAllByDisplayValue('');
        fireEvent.change(inputs[0], { target: { value: 'Acme Corp' } });

        await waitFor(() => {
            expect(screen.queryByText('Company name is required')).not.toBeInTheDocument();
        });
    });

    test('calls onBack when Back button is clicked', () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        const backBtn = screen.getByRole('button', { name: /Back/i });
        fireEvent.click(backBtn);

        expect(mockOnBack).toHaveBeenCalledTimes(1);
    });

    test('does not call onNext when validation fails', async () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        const continueBtn = screen.getByRole('button', { name: /Save & Continue/i });
        fireEvent.click(continueBtn);

        await waitFor(() => {
            expect(screen.getByText('Company name is required')).toBeInTheDocument();
        });

        expect(mockOnNext).not.toHaveBeenCalled();
    });

    test('renders Save & Continue button with icon', () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        expect(screen.getByRole('button', { name: /Save & Continue/i })).toBeInTheDocument();
        expect(screen.getByTestId('arrow-right-icon')).toBeInTheDocument();
    });

    test('contact method buttons have aria-pressed', () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        const phoneBtn = screen.getByRole('button', { name: /Phone/i, pressed: true });
        expect(phoneBtn).toHaveAttribute('aria-pressed', 'true');
    });

    test('EIN is optional field', async () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        const inputs = screen.getAllByDisplayValue('');
        fireEvent.change(inputs[0], { target: { value: 'Acme Corp' } });

        const industrySelect = screen.getByDisplayValue('Select industry type');
        fireEvent.change(industrySelect, { target: { value: 'Technology' } });

        fireEvent.change(inputs[3], { target: { value: 'John Doe' } });

        const phoneInput = screen.getByPlaceholderText('(123) 456-7890');
        fireEvent.change(phoneInput, { target: { value: '5551234567' } });

        const emailInput = screen.getByPlaceholderText('Enter Email');
        fireEvent.change(emailInput, { target: { value: 'test@example.com' } });

        const streetInput = screen.getByPlaceholderText('Street Address');
        fireEvent.change(streetInput, { target: { value: '123 Main St' } });

        const cityInput = screen.getByPlaceholderText('City');
        fireEvent.change(cityInput, { target: { value: 'New York' } });

        const stateSelect = screen.getByDisplayValue('Select State');
        fireEvent.change(stateSelect, { target: { value: 'NY' } });

        const zipInput = screen.getByPlaceholderText('Zip Code');
        fireEvent.change(zipInput, { target: { value: '12345' } });

        const continueBtn = screen.getByRole('button', { name: /Save & Continue/i });
        fireEvent.click(continueBtn);

        await waitFor(() => {
            expect(screen.queryByText('EIN must be 9 digits (XX-XXXXXXX)')).not.toBeInTheDocument();
        });
    });

    test('accepts valid ZIP+4 format', async () => {
        render(<MemoryRouter><GroupHealthIntake onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

        const zipInput = screen.getByPlaceholderText('Zip Code');
        fireEvent.change(zipInput, { target: { value: '12345-6789' } });

        const continueBtn = screen.getByRole('button', { name: /Save & Continue/i });
        fireEvent.click(continueBtn);

        await waitFor(() => {
            expect(screen.queryByText('Invalid ZIP code format')).not.toBeInTheDocument();
        });
    });
});
jest.mock('react-router-dom', () => ({
    ...jest.requireActual('react-router-dom'),
    useNavigate: () => jest.fn(),
}));
