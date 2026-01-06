import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import CurrentBenefits from './CurrentBenefits';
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

jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

describe('CurrentBenefits Component', () => {
    const mockOnBack = jest.fn();
    const mockOnContinue = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();
        global.fetch = jest.fn();
    });

    test('renders component with all elements', () => {
        render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        expect(screen.getByTestId('header-bar')).toBeInTheDocument();
        expect(screen.getByTestId('step-bar')).toBeInTheDocument();
        expect(screen.getByText('Current Benefits & Employee Info')).toBeInTheDocument();
    });

    test('renders StepBar with correct props', () => {
        render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        expect(screen.getByText('Active: 3')).toBeInTheDocument();
        expect(screen.getByText('Application 40% completed')).toBeInTheDocument();
    });

    test('updates Monthly Premium value', () => {
        render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        const input = screen.getByPlaceholderText('Enter current monthly premium');
        fireEvent.change(input, { target: { value: '5000' } });
        expect(input).toHaveValue('5000');
    });

    test('updates Average Age value', () => {
        render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        const input = screen.getByPlaceholderText('Enter average age');
        fireEvent.change(input, { target: { value: '45' } });
        expect(input).toHaveValue('45');
    });

    test('handles file upload', () => {
        render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        const file = new File(['test'], 'test.csv', { type: 'text/csv' });
        const fileInput = screen.getByTitle('Upload employee census file').querySelector('input[type="file"]') as HTMLInputElement;

        fireEvent.change(fileInput, { target: { files: [file] } });

        expect(screen.getByText('test.csv')).toBeInTheDocument();
    });

    test('calls onBack when Back button is clicked', () => {
        render(<MemoryRouter><CurrentBenefits onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

        const backBtn = screen.getByRole('button', { name: /Back/i });
        fireEvent.click(backBtn);

        expect(mockOnBack).toHaveBeenCalledTimes(1);
    });
});

jest.mock('react-router-dom', () => ({
    ...jest.requireActual('react-router-dom'),
    useNavigate: () => jest.fn(),
}));