import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import EmployeeCoverage from './EmployeeCoverage';
import { MemoryRouter } from 'react-router-dom';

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
        return ({ size, ...props }: any) => require('react').createElement('div', {
            'data-testid': `${String(prop).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}-icon`,
            ...props
        });
    }
}));

describe('EmployeeCoverage Component', () => {
    const mockOnBack = jest.fn();
    const mockOnContinue = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();
        global.fetch = jest.fn();
    });

    test('renders component with all elements', () => {
        render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        expect(screen.getByTestId('step-bar')).toBeInTheDocument();
        expect(screen.getByText('Employee & Coverage Details')).toBeInTheDocument();
    });

    test('renders StepBar with correct props', () => {
        render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        expect(screen.getByText('Active: 3')).toBeInTheDocument();
        expect(screen.getByText('Application 35% completed')).toBeInTheDocument();
    });

    test('updates Number of Employees value', () => {
        render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        const input = screen.getByPlaceholderText('# of employees');
        fireEvent.change(input, { target: { value: '50' } });
        expect(input).toHaveValue(50);
    });

    test('updates Number to be Insured value', () => {
        render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        const input = screen.getByPlaceholderText('Enter number to be insured');
        fireEvent.change(input, { target: { value: '45' } });
        expect(input).toHaveValue(45);
    });

    test('toggles coverage selection', () => {
        render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        const medicalBtn = screen.getByRole('button', { name: /Medical/i });
        expect(medicalBtn).toHaveAttribute('aria-pressed', 'false');

        fireEvent.click(medicalBtn);
        expect(medicalBtn).toHaveAttribute('aria-pressed', 'true');
    });

    test('calls onBack when Back button is clicked', () => {
        render(<MemoryRouter><EmployeeCoverage onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        const backBtn = screen.getByRole('button', { name: /Back/i });
        fireEvent.click(backBtn);

        expect(mockOnBack).toHaveBeenCalledTimes(1);
    });
});

jest.mock('react-router-dom', () => ({
    ...jest.requireActual('react-router-dom'),
    useNavigate: () => jest.fn(),
}));