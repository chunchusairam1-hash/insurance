import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import BopPropertyInfo from './BopPropertyInfo';
import { MemoryRouter } from 'react-router-dom';

jest.mock('../../../components/HeadersBar', () => ({
    __esModule: true,
    default: () => require('react').createElement('div', { "data-testid": "mock-header-bar" }, "HeaderBar"),
}));

jest.mock('../../../components/StepBar', () => ({
    __esModule: true,
    default: ({ steps, active }: { steps: string[]; active: number }) => require('react').createElement('div', { "data-testid": "mock-step-bar" },
        require('react').createElement('div', { "data-testid": "step-bar-active" }, active),
        require('react').createElement('div', { "data-testid": "step-bar-steps" }, steps ? steps.join(',') : '')
    ),
}));

jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

describe('BopPropertyInfo Component', () => {
    const mockOnBack = jest.fn();
    const mockOnNext = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();
        global.fetch = jest.fn();
    });

    describe('Component Rendering', () => {
        it('renders the component with all form fields', () => {
            render(<MemoryRouter><BopPropertyInfo onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

            expect(screen.getByText('Business Owners Policy (BOP)')).toBeInTheDocument();
            expect(screen.getByText('Property Information')).toBeInTheDocument();
            expect(screen.getByText('Property Owned or Leased?')).toBeInTheDocument();
            expect(screen.getByText('Property Address(es)')).toBeInTheDocument();
            expect(screen.getByText('Square footage of Premises')).toBeInTheDocument();
            expect(screen.getByText('Type of Building Construction')).toBeInTheDocument();
            expect(screen.getByText('Year Built')).toBeInTheDocument();
            expect(screen.getByText('Business Personal Property Value')).toBeInTheDocument();
        });

        it('renders HeaderBar component', () => {
            render(<MemoryRouter><BopPropertyInfo onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            expect(screen.getByTestId('mock-header-bar')).toBeInTheDocument();
        });

        it('renders StepBar with correct props', () => {
            render(<MemoryRouter><BopPropertyInfo onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            expect(screen.getByTestId('mock-step-bar')).toBeInTheDocument();
            expect(screen.getByTestId('step-bar-active')).toHaveTextContent('3');
        });
    });

    describe('Tenure Selection', () => {
        it('renders Own and Rent buttons', () => {
            render(<MemoryRouter><BopPropertyInfo onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            expect(screen.getByRole('button', { name: /Own/i })).toBeInTheDocument();
            expect(screen.getByRole('button', { name: /Rent/i })).toBeInTheDocument();
        });

        it('selects Own when Own button is clicked', () => {
            render(<MemoryRouter><BopPropertyInfo onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const ownButton = screen.getByRole('button', { name: /Own/i });
            fireEvent.click(ownButton);
            expect(ownButton).toHaveAttribute('aria-pressed', 'true');
        });
    });

    describe('Navigation', () => {
        it('calls onBack when Back button is clicked', () => {
            render(<MemoryRouter><BopPropertyInfo onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const backButton = screen.getByRole('button', { name: /Back/i });

            fireEvent.click(backButton);
            expect(mockOnBack).toHaveBeenCalledTimes(1);
        });
    });
});

jest.mock('react-router-dom', () => ({
    ...jest.requireActual('react-router-dom'),
    useNavigate: () => jest.fn(),
}));