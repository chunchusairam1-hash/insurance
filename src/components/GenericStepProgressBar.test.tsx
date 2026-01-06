import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { GenericStepProgressBar, Step } from './GenericStepProgressBar';

describe('GenericStepProgressBar', () => {
    const steps: Step[] = [
        { label: 'Step 1', icon: <span>1</span> },
        { label: 'Step 2', icon: <span>2</span> },
        { label: 'Step 3', icon: <span>3</span> },
    ];

    test('renders all steps', () => {
        // Since the component renders steps multiple times for responsive layouts (Mobile, Tablet, Desktop),
        // getAllByText will return multiple nodes.
        render(<GenericStepProgressBar steps={steps} currentStep={0} />);

        expect(screen.getAllByText('Step 1').length).toBeGreaterThan(0);
        expect(screen.getAllByText('Step 2').length).toBeGreaterThan(0);
        expect(screen.getAllByText('Step 3').length).toBeGreaterThan(0);
    });

    test('highlights current step', () => {
        render(<GenericStepProgressBar steps={steps} currentStep={1} />);

        // We look for the active step styling.
        // Active step text has text-[#3D5FD1] or text-blue-600.
        // Since we have multiple rendered versions, we can just check if at least one element has the class.
        const step2Labels = screen.getAllByText('Step 2');
        const activeLabel = step2Labels.find(el =>
            el.className.includes('text-[#3D5FD1]') || el.className.includes('text-blue-600')
        );
        expect(activeLabel).toBeTruthy();
    });

    test('marks completed steps', () => {
        render(<GenericStepProgressBar steps={steps} currentStep={1} />);

        // Step 1 should be completed (gray or indigo depending on layout).
        const step1Labels = screen.getAllByText('Step 1');
        // Completed class: text-gray-500, text-gray-600, text-gray-700
        const completedLabel = step1Labels.find(el =>
            el.className.includes('text-gray-500') ||
            el.className.includes('text-gray-600') ||
            el.className.includes('text-gray-700')
        );
        expect(completedLabel).toBeTruthy();
    });

    test('renders icons', () => {
        render(<GenericStepProgressBar steps={steps} currentStep={0} />);
        expect(screen.getAllByText('1').length).toBeGreaterThan(0);
    });

    test('shows check icon for completed steps', () => {
        render(<GenericStepProgressBar steps={steps} currentStep={2} />);
        
        // Check that SVG check icons are rendered for completed steps
        const checkIcons = document.querySelectorAll('svg');
        expect(checkIcons.length).toBeGreaterThan(0);
    });

    test('handles edge cases', () => {
        render(<GenericStepProgressBar steps={steps} currentStep={0} />);
        expect(screen.getAllByText('Step 1')).toBeTruthy();
        
        render(<GenericStepProgressBar steps={steps} currentStep={steps.length - 1} />);
        expect(screen.getAllByText('Step 3')).toBeTruthy();
    });
});
