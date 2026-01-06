import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import BOPFormWizard from './BOPFormWizard';
import { MemoryRouter } from 'react-router-dom';

jest.mock('./PropertyDetails', () => ({
  __esModule: true,
  default: ({ onContinue, onBack }: { onContinue: () => void; onBack?: () => void }) => (
    require('react').createElement('div', { "data-testid": "property-details" }, [
      require('react').createElement('h1', { key: 'h1' }, "Property Details"),
      onBack && require('react').createElement('button', { key: 'back', onClick: onBack }, "Back"),
      require('react').createElement('button', { key: 'continue', onClick: onContinue }, "Continue")
    ])
  )
}));

jest.mock('./CoverageOptions', () => ({
  __esModule: true,
  default: ({ onContinue, onBack }: { onContinue: () => void; onBack: () => void }) => (
    require('react').createElement('div', { "data-testid": "coverage-options" }, [
      require('react').createElement('h1', { key: 'h1' }, "Coverage Options"),
      require('react').createElement('button', { key: 'back', onClick: onBack }, "Back"),
      require('react').createElement('button', { key: 'continue', onClick: onContinue }, "Continue")
    ])
  )
}));

describe('BOPFormWizard', () => {
  it('renders PropertyDetailsForm at step 1', () => {
    render(<MemoryRouter><BOPFormWizard /></MemoryRouter>);
    expect(screen.getByTestId('property-details')).toBeInTheDocument();
    expect(screen.getByText('Property Details')).toBeInTheDocument();
  });

  it('does not show back button on step 1', () => {
    render(<MemoryRouter><BOPFormWizard /></MemoryRouter>);
    expect(screen.queryByText('Back')).not.toBeInTheDocument();
  });

  it('navigates to step 2 when continue is clicked', () => {
    render(<MemoryRouter><BOPFormWizard /></MemoryRouter>);
    fireEvent.click(screen.getByText('Continue'));
    expect(screen.getByTestId('coverage-options')).toBeInTheDocument();
    expect(screen.getByText('Coverage Options')).toBeInTheDocument();
  });

  it('shows back button on step 2', () => {
    render(<MemoryRouter><BOPFormWizard /></MemoryRouter>);
    fireEvent.click(screen.getByText('Continue'));
    expect(screen.getByText('Back')).toBeInTheDocument();
  });

  it('navigates back to step 1 from step 2', () => {
    render(<MemoryRouter><BOPFormWizard /></MemoryRouter>);
    fireEvent.click(screen.getByText('Continue'));
    expect(screen.getByTestId('coverage-options')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Back'));
    expect(screen.getByTestId('property-details')).toBeInTheDocument();
  });

  it('shows completion message after step 2', () => {
    render(<MemoryRouter><BOPFormWizard /></MemoryRouter>);
    fireEvent.click(screen.getByText('Continue'));
    fireEvent.click(screen.getByText('Continue'));
    expect(screen.getByText('Form Complete!')).toBeInTheDocument();
  });

  it('maintains step state through multiple navigations', () => {
    render(<MemoryRouter><BOPFormWizard /></MemoryRouter>);

    // Step 1 -> Step 2
    fireEvent.click(screen.getByText('Continue'));
    expect(screen.getByTestId('coverage-options')).toBeInTheDocument();

    // Step 2 -> Step 1
    fireEvent.click(screen.getByText('Back'));
    expect(screen.getByTestId('property-details')).toBeInTheDocument();

    // Step 1 -> Step 2 again
    fireEvent.click(screen.getByText('Continue'));
    expect(screen.getByTestId('coverage-options')).toBeInTheDocument();
  });

  it('renders correct component for each step', () => {
    const { rerender } = render(<MemoryRouter><BOPFormWizard /></MemoryRouter>);

    // Step 1
    expect(screen.getByTestId('property-details')).toBeInTheDocument();
    expect(screen.queryByTestId('coverage-options')).not.toBeInTheDocument();

    // Navigate to step 2
    fireEvent.click(screen.getByText('Continue'));
    rerender(<MemoryRouter><BOPFormWizard /></MemoryRouter>);

    expect(screen.queryByTestId('property-details')).not.toBeInTheDocument();
    expect(screen.getByTestId('coverage-options')).toBeInTheDocument();
  });

  it('passes onContinue handler to PropertyDetailsForm', () => {
    render(<MemoryRouter><BOPFormWizard /></MemoryRouter>);
    const continueButton = screen.getByText('Continue');
    expect(continueButton).toBeInTheDocument();
    fireEvent.click(continueButton);
    expect(screen.getByTestId('coverage-options')).toBeInTheDocument();
  });

  it('passes onBack handler to CoverageOptions', () => {
    render(<MemoryRouter><BOPFormWizard /></MemoryRouter>);
    fireEvent.click(screen.getByText('Continue'));

    const backButton = screen.getByText('Back');
    expect(backButton).toBeInTheDocument();
    fireEvent.click(backButton);
    expect(screen.getByTestId('property-details')).toBeInTheDocument();
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
