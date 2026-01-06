import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import LiabilithInsurance from './LiabilithInsurance';

// Mock HeaderBar
jest.mock('../../../../components/HeadersBar', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "header-bar" }, "HeaderBar")
}));

// Mock child components to speed up and simplify
jest.mock('./DataTechnologyAssessment', () => ({
  __esModule: true,
  default: ({ onBack, onNext }: any) => require('react').createElement('div', { "data-testid": "data-tech-assessment" }, [
    require('react').createElement('button', { onClick: onBack, key: 'back' }, 'Back'),
    require('react').createElement('button', { onClick: onNext, key: 'next' }, 'Next')
  ])
}));

jest.mock('./CybersecurityMeasures', () => ({
  __esModule: true,
  default: ({ onBack, onNext }: any) => require('react').createElement('div', { "data-testid": "cybersecurity-measures" }, [
    require('react').createElement('button', { onClick: onBack, key: 'back' }, 'Back'),
    require('react').createElement('button', { onClick: onNext, key: 'next' }, 'Next')
  ])
}));

jest.mock('./CoveragePreferences', () => ({
  __esModule: true,
  default: ({ onBack, onContinue }: any) => require('react').createElement('div', { "data-testid": "coverage-preferences" }, [
    require('react').createElement('button', { onClick: onBack, key: 'back' }, 'Back'),
    require('react').createElement('button', { onClick: onContinue, key: 'continue' }, 'Continue')
  ])
}));

jest.mock('./SubmitPage', () => ({
  __esModule: true,
  default: ({ onBack }: any) => require('react').createElement('div', { "data-testid": "submit-page" }, [
    require('react').createElement('button', { onClick: onBack, key: 'back' }, 'Back')
  ])
}));

jest.mock('../../../../components/StatsSatisfaction', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "stats-satisfaction" }, "Stats")
}));

describe('LiabilithInsurance', () => {
  const renderComponent = () => {
    return render(
      <MemoryRouter>
        <LiabilithInsurance />
      </MemoryRouter>
    );
  };

  test('renders step 0 initially', () => {
    renderComponent();
    expect(screen.getByText(/Who needs/i)).toBeInTheDocument();
    expect(screen.getByText(/Cyber Liability Insurance/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Business Name/i)).toBeInTheDocument();
  });

  test('updates business information fields', () => {
    renderComponent();
    const nameInput = screen.getByLabelText(/Business Name/i);
    fireEvent.change(nameInput, { target: { value: 'Test Corp' } });
    expect(nameInput).toHaveValue('Test Corp');
  });

  test('navigates through steps', async () => {
    renderComponent();

    // Step 0 -> 1
    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
    expect(screen.getByTestId('data-tech-assessment')).toBeInTheDocument();

    // Step 1 -> 2
    fireEvent.click(screen.getByRole('button', { name: /Next/i }));
    expect(screen.getByTestId('cybersecurity-measures')).toBeInTheDocument();

    // Step 2 -> 3
    fireEvent.click(screen.getByRole('button', { name: /Next/i }));
    expect(screen.getByTestId('coverage-preferences')).toBeInTheDocument();

    // Step 3 -> 4
    fireEvent.click(screen.getByRole('button', { name: /Continue/i }));
    expect(screen.getByTestId('submit-page')).toBeInTheDocument();
  });

  test('navigates back through steps', () => {
    renderComponent();

    // Go to step 1
    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
    expect(screen.getByTestId('data-tech-assessment')).toBeInTheDocument();

    // Go back to step 0
    fireEvent.click(screen.getByRole('button', { name: /Back/i }));
    expect(screen.getByText(/Who needs/i)).toBeInTheDocument();
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
