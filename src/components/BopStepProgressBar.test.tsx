import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import BopStepProgressBar from './BopStepProgressBar';

describe('BopStepProgressBar', () => {
    test('renders all steps', () => {
        render(<BopStepProgressBar step={0} />);
        expect(screen.getByText('Business Information')).toBeInTheDocument();
        expect(screen.getByText('Property Details')).toBeInTheDocument();
        expect(screen.getByText('Coverage Options')).toBeInTheDocument();
        expect(screen.getByText('Additional Information')).toBeInTheDocument();
        expect(screen.getByText('Review & Submit')).toBeInTheDocument();
    });

    test('highlights active step', () => {
        const { container } = render(<BopStepProgressBar step={0} />);
        // Active step 0 (Business Information) should have blue text
        const stepLabel = screen.getByText('Business Information');
        expect(stepLabel).toHaveClass('text-blue-600');

        // Step 1 should be gray
        const nextStepLabel = screen.getByText('Property Details');
        expect(nextStepLabel).toHaveClass('text-gray-400');
    });

    test('marks completed steps', () => {
        render(<BopStepProgressBar step={2} />);
        // Steps 0 and 1 should be completed
        // Completed steps have a check mark (lucide-react Check)
        // Since we can't easily select by icon, we can check classes or structure.
        // Completed steps have 'bg-blue-500 text-white' on the circle.

        // This is a bit hard to query directly without IDs.
        // But we can verify that "Business Information" label is text-gray-600 (completed label class)
        const step0 = screen.getByText('Business Information');
        expect(step0).toHaveClass('text-gray-600');

        const step2 = screen.getByText('Coverage Options');
        expect(step2).toHaveClass('text-blue-600'); // Active
    });
});
