import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import BopCoverageRequirements from './CoverageRequirements';
import { MemoryRouter } from 'react-router-dom';

jest.mock('../../../components/HeadersBar', () => ({
    __esModule: true,
    default: () => require('react').createElement('div', { "data-testid": "mock-header-bar" }, "HeaderBar"),
}));

jest.mock('../../../components/StepBar', () => ({
    __esModule: true,
    default: ({ steps, active }: { steps: string[]; active: number }) => require('react').createElement('div', { "data-testid": "mock-step-bar" }, [
        require('react').createElement('div', { key: 'active', "data-testid": "step-bar-active" }, active),
        require('react').createElement('div', { key: 'steps', "data-testid": "step-bar-steps" }, steps.join(','))
    ]),
}));

describe('BopCoverageRequirements Component', () => {
    const mockOnBack = jest.fn();
    const mockOnNext = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();
        global.fetch = jest.fn();
    });

    describe('Component Rendering', () => {
        it('renders the component with all sections', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

            expect(screen.getByText('Business Owners Policy (BOP)')).toBeInTheDocument();
            expect(screen.getByText('Coverage Requirements')).toBeInTheDocument();
            expect(screen.getByText('Additional Coverage Options')).toBeInTheDocument();
            expect(screen.getByText('Security and Safety Features in Place')).toBeInTheDocument();
            expect(screen.getByText('Additional Insured Parties')).toBeInTheDocument();
            expect(screen.getByText('Special Coverage Needs or Notes')).toBeInTheDocument();
        });

        it('renders HeaderBar component', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            expect(screen.getByTestId('mock-header-bar')).toBeInTheDocument();
        });

        it('renders StepBar with correct props', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            expect(screen.getByTestId('mock-step-bar')).toBeInTheDocument();
            expect(screen.getByTestId('step-bar-active')).toHaveTextContent('3');
        });

        it('applies custom className when provided', () => {
            const { container } = render(<MemoryRouter>
                <BopCoverageRequirements className="custom-class" onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            expect(container.querySelector('.custom-class')).toBeInTheDocument();
        });

        it('renders optional labels correctly', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const optionalLabels = screen.getAllByText('(Optional)');
            expect(optionalLabels).toHaveLength(3);
        });
    });

    describe('Coverage Options', () => {
        it('renders all 4 coverage options', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

            expect(screen.getByText('Business Interruption Coverage Needed?')).toBeInTheDocument();
            expect(screen.getByText('Cyber Liability Coverage Needed?')).toBeInTheDocument();
            expect(screen.getByText('Hired/Non-Owned Auto Coverage?')).toBeInTheDocument();
            expect(screen.getByText('Crime Coverage Needed?')).toBeInTheDocument();
        });

        it('renders coverage option subtitles', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

            expect(screen.getByText('Coverage for income loss during downtime')).toBeInTheDocument();
            expect(screen.getByText('Protection against cyber attacks & breaches')).toBeInTheDocument();
            expect(screen.getByText('Covers when drive personal/ rented vehicles')).toBeInTheDocument();
            expect(screen.getByText('Coverage for employee dishonesty, theft, etc.')).toBeInTheDocument();
        });

        it('toggles business interruption coverage', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const button = screen.getByRole('button', { name: /Business Interruption Coverage Needed/i });

            expect(button).toHaveAttribute('aria-pressed', 'false');
            fireEvent.click(button);
            expect(button).toHaveAttribute('aria-pressed', 'true');
        });

        it('toggles cyber liability coverage', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const button = screen.getByRole('button', { name: /Cyber Liability Coverage Needed/i });

            fireEvent.click(button);
            expect(button).toHaveAttribute('aria-pressed', 'true');
            fireEvent.click(button);
            expect(button).toHaveAttribute('aria-pressed', 'false');
        });

        it('toggles hired/non-owned auto coverage', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const button = screen.getByRole('button', { name: /Hired\/Non-Owned Auto Coverage/i });

            fireEvent.click(button);
            expect(button).toHaveAttribute('aria-pressed', 'true');
        });

        it('toggles crime coverage', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const button = screen.getByRole('button', { name: /Crime Coverage Needed/i });

            fireEvent.click(button);
            expect(button).toHaveAttribute('aria-pressed', 'true');
        });

        it('allows multiple coverage options to be selected', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

            const businessButton = screen.getByRole('button', { name: /Business Interruption Coverage Needed/i });
            const cyberButton = screen.getByRole('button', { name: /Cyber Liability Coverage Needed/i });

            fireEvent.click(businessButton);
            fireEvent.click(cyberButton);

            expect(businessButton).toHaveAttribute('aria-pressed', 'true');
            expect(cyberButton).toHaveAttribute('aria-pressed', 'true');
        });
    });

    describe('Safety Features', () => {
        it('renders all 6 safety features', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

            expect(screen.getByText('Burglar/Fire Alarm')).toBeInTheDocument();
            expect(screen.getByText('Sprinkler System')).toBeInTheDocument();
            expect(screen.getByText('Security Cameras')).toBeInTheDocument();
            expect(screen.getByText('Security Guards')).toBeInTheDocument();
            expect(screen.getByText('Fire Extinguishers')).toBeInTheDocument();
            expect(screen.getByText('Smoke Detectors')).toBeInTheDocument();
        });

        it('toggles burglar/fire alarm feature', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const button = screen.getByRole('button', { name: /Burglar\/Fire Alarm/i });

            expect(button).toHaveAttribute('aria-pressed', 'false');
            fireEvent.click(button);
            expect(button).toHaveAttribute('aria-pressed', 'true');
        });

        it('toggles sprinkler system feature', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const button = screen.getByRole('button', { name: /Sprinkler System/i });

            fireEvent.click(button);
            expect(button).toHaveAttribute('aria-pressed', 'true');
        });

        it('toggles security cameras feature', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const button = screen.getByRole('button', { name: /Security Cameras/i });

            fireEvent.click(button);
            expect(button).toHaveAttribute('aria-pressed', 'true');
        });

        it('toggles security guards feature', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const button = screen.getByRole('button', { name: /Security Guards/i });

            fireEvent.click(button);
            expect(button).toHaveAttribute('aria-pressed', 'true');
        });

        it('toggles fire extinguishers feature', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const button = screen.getByRole('button', { name: /Fire Extinguishers/i });

            fireEvent.click(button);
            expect(button).toHaveAttribute('aria-pressed', 'true');
        });

        it('toggles smoke detectors feature', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const button = screen.getByRole('button', { name: /Smoke Detectors/i });

            fireEvent.click(button);
            expect(button).toHaveAttribute('aria-pressed', 'true');
        });

        it('allows multiple safety features to be selected', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

            const alarmButton = screen.getByRole('button', { name: /Burglar\/Fire Alarm/i });
            const sprinklerButton = screen.getByRole('button', { name: /Sprinkler System/i });
            const cameraButton = screen.getByRole('button', { name: /Security Cameras/i });

            fireEvent.click(alarmButton);
            fireEvent.click(sprinklerButton);
            fireEvent.click(cameraButton);

            expect(alarmButton).toHaveAttribute('aria-pressed', 'true');
            expect(sprinklerButton).toHaveAttribute('aria-pressed', 'true');
            expect(cameraButton).toHaveAttribute('aria-pressed', 'true');
        });

        it('deselects safety feature when clicked again', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const button = screen.getByRole('button', { name: /Burglar\/Fire Alarm/i });

            fireEvent.click(button);
            expect(button).toHaveAttribute('aria-pressed', 'true');

            fireEvent.click(button);
            expect(button).toHaveAttribute('aria-pressed', 'false');
        });

        it('clears features error when a feature is selected', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.click(submitButton);
            expect(screen.getByText('Please select at least one security or safety feature')).toBeInTheDocument();

            const alarmButton = screen.getByRole('button', { name: /Burglar\/Fire Alarm/i });
            fireEvent.click(alarmButton);

            expect(screen.queryByText('Please select at least one security or safety feature')).not.toBeInTheDocument();
        });
    });

    describe('Additional Insured Parties Input', () => {
        it('renders additional insured parties input', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const input = screen.getByPlaceholderText('List any additional insured parties');
            expect(input).toBeInTheDocument();
        });

        it('updates additional insured parties value', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const input = screen.getByPlaceholderText('List any additional insured parties');

            fireEvent.change(input, { target: { value: 'John Doe, Jane Smith' } });
            expect(input).toHaveValue('John Doe, Jane Smith');
        });

        it('allows empty additional insured parties', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const input = screen.getByPlaceholderText('List any additional insured parties');
            expect(input).toHaveValue('');
        });
    });

    describe('Special Coverage Notes Input', () => {
        it('renders special coverage notes input', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const input = screen.getByPlaceholderText('Describe any special coverage needs or notes');
            expect(input).toBeInTheDocument();
        });

        it('updates special coverage notes value', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const input = screen.getByPlaceholderText('Describe any special coverage needs or notes');

            fireEvent.change(input, { target: { value: 'Need extra coverage for equipment' } });
            expect(input).toHaveValue('Need extra coverage for equipment');
        });

        it('allows empty special coverage notes', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const input = screen.getByPlaceholderText('Describe any special coverage needs or notes');
            expect(input).toHaveValue('');
        });
    });

    describe('Form Validation', () => {
        it('shows error when no safety features are selected', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.click(submitButton);
            expect(screen.getByText('Please select at least one security or safety feature')).toBeInTheDocument();
        });

        it('does not call onNext when validation fails', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.click(submitButton);
            expect(mockOnNext).not.toHaveBeenCalled();
        });

        it('calls onNext with form data when at least one feature is selected', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

            const alarmButton = screen.getByRole('button', { name: /Burglar\/Fire Alarm/i });
            fireEvent.click(alarmButton);

            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
            fireEvent.click(submitButton);

            expect(mockOnNext).toHaveBeenCalledWith({
                options: [],
                features: ['alarm'],
                additionalInsured: '',
                notes: ''
            });
        });

        it('calls onNext with all selected data', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

            fireEvent.click(screen.getByRole('button', { name: /Business Interruption Coverage Needed/i }));
            fireEvent.click(screen.getByRole('button', { name: /Cyber Liability Coverage Needed/i }));
            fireEvent.click(screen.getByRole('button', { name: /Burglar\/Fire Alarm/i }));
            fireEvent.click(screen.getByRole('button', { name: /Sprinkler System/i }));

            fireEvent.change(screen.getByPlaceholderText('List any additional insured parties'), {
                target: { value: 'John Doe' }
            });
            fireEvent.change(screen.getByPlaceholderText('Describe any special coverage needs or notes'), {
                target: { value: 'Special notes here' }
            });

            fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));

            expect(mockOnNext).toHaveBeenCalledWith({
                options: expect.arrayContaining(['business_interruption', 'cyber']),
                features: expect.arrayContaining(['alarm', 'sprinkler']),
                additionalInsured: 'John Doe',
                notes: 'Special notes here'
            });
        });

        it('validates form with only required fields filled', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

            fireEvent.click(screen.getByRole('button', { name: /Smoke Detectors/i }));
            fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));

            expect(mockOnNext).toHaveBeenCalledWith({
                options: [],
                features: ['smoke'],
                additionalInsured: '',
                notes: ''
            });
        });
    });

    describe('Navigation', () => {
        it('renders Save & Continue button', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            expect(screen.getByRole('button', { name: /Save & Continue/i })).toBeInTheDocument();
        });

        it('renders Back button', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            expect(screen.getByRole('button', { name: /Back/i })).toBeInTheDocument();
        });

        it('calls onBack when Back button is clicked', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const backButton = screen.getByRole('button', { name: /Back/i });

            fireEvent.click(backButton);
            expect(mockOnBack).toHaveBeenCalledTimes(1);
        });

        it('does not call onBack when Save & Continue is clicked', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.click(submitButton);
            expect(mockOnBack).not.toHaveBeenCalled();
        });
    });

    describe('Form Submission', () => {
        it('prevents default form submission', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const form = screen.getByRole('button', { name: /Save & Continue/i }).closest('form');
            const submitEvent = new Event('submit', { bubbles: true, cancelable: true });

            form?.dispatchEvent(submitEvent);
            expect(submitEvent.defaultPrevented).toBe(true);
        });
    });

    describe('Error Message Display', () => {
        it('displays error message in red color', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const submitButton = screen.getByRole('button', { name: /Save & Continue/i });

            fireEvent.click(submitButton);
            const errorMessage = screen.getByText('Please select at least one security or safety feature');
            expect(errorMessage).toHaveClass('text-red-600');
        });

        it('hides error message when not present', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            expect(screen.queryByText('Please select at least one security or safety feature')).not.toBeInTheDocument();
        });
    });

    describe('Reducer State Management', () => {
        it('does not update state when same value is entered', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const input = screen.getByPlaceholderText('List any additional insured parties');

            fireEvent.change(input, { target: { value: 'John Doe' } });
            fireEvent.change(input, { target: { value: 'John Doe' } });

            expect(input).toHaveValue('John Doe');
        });

        it('maintains separate state for options and features', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

            fireEvent.click(screen.getByRole('button', { name: /Business Interruption Coverage Needed/i }));
            fireEvent.click(screen.getByRole('button', { name: /Burglar\/Fire Alarm/i }));

            expect(screen.getByRole('button', { name: /Business Interruption Coverage Needed/i }))
                .toHaveAttribute('aria-pressed', 'true');
            expect(screen.getByRole('button', { name: /Burglar\/Fire Alarm/i }))
                .toHaveAttribute('aria-pressed', 'true');
        });
    });

    describe('Accessibility', () => {
        it('has proper aria-pressed attributes on coverage option buttons', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const button = screen.getByRole('button', { name: /Business Interruption Coverage Needed/i });

            expect(button).toHaveAttribute('aria-pressed', 'false');
            fireEvent.click(button);
            expect(button).toHaveAttribute('aria-pressed', 'true');
        });

        it('has proper aria-pressed attributes on safety feature buttons', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);
            const button = screen.getByRole('button', { name: /Burglar\/Fire Alarm/i });

            expect(button).toHaveAttribute('aria-pressed', 'false');
            fireEvent.click(button);
            expect(button).toHaveAttribute('aria-pressed', 'true');
        });

        it('has proper labels for all form inputs', () => {
            render(<MemoryRouter><BopCoverageRequirements onBack={mockOnBack} onNext={mockOnNext} /></MemoryRouter>);

            expect(screen.getByText('Additional Coverage Options')).toBeInTheDocument();
            expect(screen.getByText('Security and Safety Features in Place')).toBeInTheDocument();
            expect(screen.getByText('Additional Insured Parties')).toBeInTheDocument();
            expect(screen.getByText('Special Coverage Needs or Notes')).toBeInTheDocument();
        });
    });
});
jest.mock('react-router-dom', () => ({
    ...jest.requireActual('react-router-dom'),
    useNavigate: () => jest.fn(),
}));
