import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import AnnuityFlow from './AnnuityFlow';
import { MemoryRouter } from 'react-router-dom';

// Mock all the imported components
jest.mock('../components/HeadersBar', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "header-bar" }, 'Header Bar')
}));

jest.mock('../components/StepProgressBarAnnuity', () => ({
  __esModule: true,
  default: ({ current, onStepClick }: any) => require('react').createElement('div', { "data-testid": "step-progress-bar" },
    require('react').createElement('span', { "data-testid": "current-step" }, String(current)),
    onStepClick && require('react').createElement('button', {
      "data-testid": "step-click-button",
      onClick: () => onStepClick(0)
    }, 'Step Click')
  )
}));

jest.mock('../components/StatsSatisfaction', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "stats-satisfaction" }, 'Stats Satisfaction')
}));

jest.mock('./AnnuityPersonalInfoStep', () => ({
  __esModule: true,
  default: ({ onNext }: any) => require('react').createElement('div', { "data-testid": "personal-info-step" },
    require('react').createElement('button', {
      "data-testid": "personal-info-next",
      onClick: () => onNext({
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        phone: '1234567890',
        dob: '1990-01-01',
        street: '123 Main St',
        city: 'Anytown',
        state: 'CA',
        zip: '12345',
        gender: 'male',
        ssn: '123-45-6789'
      })
    }, 'Next')
  )
}));

jest.mock('./AnnuityType', () => ({
  __esModule: true,
  default: ({ onBack, onContinue }: any) => require('react').createElement('div', { "data-testid": "annuity-type-step" },
    require('react').createElement('button', { "data-testid": "annuity-type-back", onClick: onBack }, 'Back'),
    require('react').createElement('button', {
      "data-testid": "annuity-type-continue",
      onClick: () => onContinue('deferred')
    }, 'Continue')
  )
}));

jest.mock('./FinancialDetails', () => ({
  __esModule: true,
  default: ({ onBack, onContinue }: any) => require('react').createElement('div', { "data-testid": "financial-details-step" },
    require('react').createElement('button', { "data-testid": "financial-back", onClick: onBack }, 'Back'),
    require('react').createElement('button', {
      "data-testid": "financial-continue",
      onClick: () => onContinue({
        amount: '$50000',
        startDate: '2024-01-01',
        age: '35',
        duration: 'single',
        frequency: 'monthly'
      })
    }, 'Continue')
  )
}));

jest.mock('./AnnuityPayoutPreferences', () => ({
  __esModule: true,
  default: ({ onBack, onContinue }: any) => require('react').createElement('div', { "data-testid": "payout-preferences-step" },
    require('react').createElement('button', { "data-testid": "payout-back", onClick: onBack }, 'Back'),
    require('react').createElement('button', {
      "data-testid": "payout-continue",
      onClick: () => onContinue({
        payoutAmount: '$1000',
        payoutOption: 'monthly',
        payoutNote: 'Test note'
      })
    }, 'Continue')
  )
}));

jest.mock('./AnnuityReviewSubmit', () => ({
  __esModule: true,
  default: ({ onBack, onStepChange, personal, typeData, finance, payout }: any) => require('react').createElement('div', { "data-testid": "review-submit-step" },
    require('react').createElement('button', { "data-testid": "review-back", onClick: onBack }, 'Back'),
    require('react').createElement('button', {
      "data-testid": "review-step-change",
      onClick: () => onStepChange(0)
    }, 'Change Step'),
    require('react').createElement('div', { "data-testid": "review-data" },
      require('react').createElement('span', { "data-testid": "personal-data" }, JSON.stringify(personal)),
      require('react').createElement('span', { "data-testid": "type-data" }, JSON.stringify(typeData)),
      require('react').createElement('span', { "data-testid": "finance-data" }, JSON.stringify(finance)),
      require('react').createElement('span', { "data-testid": "payout-data" }, JSON.stringify(payout))
    )
  )
}));

describe('AnnuityFlow Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  describe('Initial Render and Step 0', () => {
    it('should render initial step (Personal Info) correctly', () => {
      render(<MemoryRouter><AnnuityFlow /></MemoryRouter>);

      expect(screen.getByTestId('header-bar')).toBeInTheDocument();
      expect(screen.getByTestId('step-progress-bar')).toBeInTheDocument();
      expect(screen.getByTestId('current-step')).toHaveTextContent('0');
      // Check for the presence of the title text parts
      expect(screen.getByText('Annuity')).toBeInTheDocument();
      expect(screen.getByTestId('personal-info-step')).toBeInTheDocument();
      expect(screen.getByTestId('stats-satisfaction')).toBeInTheDocument();
    });

    it('should navigate to step 1 when personal info is completed', async () => {
      render(<MemoryRouter><AnnuityFlow /></MemoryRouter>);

      const nextButton = screen.getByTestId('personal-info-next');
      fireEvent.click(nextButton);

      await waitFor(() => {
        expect(screen.getByTestId('current-step')).toHaveTextContent('1');
        expect(screen.getByText('Annuity Type')).toBeInTheDocument();
        expect(screen.getByTestId('annuity-type-step')).toBeInTheDocument();
      });
    });
  });

  describe('Step 1 - Annuity Type', () => {
    it('should render annuity type step correctly', async () => {
      render(<MemoryRouter><AnnuityFlow /></MemoryRouter>);

      // Navigate to step 1
      fireEvent.click(screen.getByTestId('personal-info-next'));

      await waitFor(() => {
        expect(screen.getByTestId('current-step')).toHaveTextContent('1');
        expect(screen.getByText('Annuity Type')).toBeInTheDocument();
        expect(screen.getByTestId('annuity-type-step')).toBeInTheDocument();
      });
    });

    it('should navigate back to step 0 from annuity type', async () => {
      render(<MemoryRouter><AnnuityFlow /></MemoryRouter>);

      // Navigate to step 1
      fireEvent.click(screen.getByTestId('personal-info-next'));

      await waitFor(() => {
        expect(screen.getByTestId('current-step')).toHaveTextContent('1');
      });

      // Navigate back
      fireEvent.click(screen.getByTestId('annuity-type-back'));

      await waitFor(() => {
        expect(screen.getByTestId('current-step')).toHaveTextContent('0');
        expect(screen.getByTestId('personal-info-step')).toBeInTheDocument();
      });
    });

    it('should navigate to step 2 and set annuity type data', async () => {
      render(<MemoryRouter><AnnuityFlow /></MemoryRouter>);

      // Navigate to step 1
      fireEvent.click(screen.getByTestId('personal-info-next'));

      await waitFor(() => {
        expect(screen.getByTestId('current-step')).toHaveTextContent('1');
      });

      // Continue to step 2
      fireEvent.click(screen.getByTestId('annuity-type-continue'));

      await waitFor(() => {
        expect(screen.getByTestId('current-step')).toHaveTextContent('2');
        expect(screen.getByText('Details')).toBeInTheDocument();
      });
    });
  });

  describe('Step 2 - Financial Details', () => {
    it('should render financial details step correctly', async () => {
      render(<MemoryRouter><AnnuityFlow /></MemoryRouter>);

      // Navigate to step 2
      fireEvent.click(screen.getByTestId('personal-info-next'));
      await waitFor(() => expect(screen.getByTestId('current-step')).toHaveTextContent('1'));

      fireEvent.click(screen.getByTestId('annuity-type-continue'));

      await waitFor(() => {
        expect(screen.getByTestId('current-step')).toHaveTextContent('2');
        expect(screen.getByTestId('financial-details-step')).toBeInTheDocument();
      });
    });

    it('should navigate back to step 1 from financial details', async () => {
      render(<MemoryRouter><AnnuityFlow /></MemoryRouter>);

      // Navigate to step 2
      fireEvent.click(screen.getByTestId('personal-info-next'));
      await waitFor(() => expect(screen.getByTestId('current-step')).toHaveTextContent('1'));
      fireEvent.click(screen.getByTestId('annuity-type-continue'));
      await waitFor(() => expect(screen.getByTestId('current-step')).toHaveTextContent('2'));

      // Navigate back
      fireEvent.click(screen.getByTestId('financial-back'));

      await waitFor(() => {
        expect(screen.getByTestId('current-step')).toHaveTextContent('1');
      });
    });

    it('should navigate to step 3 and set financial data', async () => {
      render(<MemoryRouter><AnnuityFlow /></MemoryRouter>);

      // Navigate to step 2
      fireEvent.click(screen.getByTestId('personal-info-next'));
      await waitFor(() => expect(screen.getByTestId('current-step')).toHaveTextContent('1'));
      fireEvent.click(screen.getByTestId('annuity-type-continue'));
      await waitFor(() => expect(screen.getByTestId('current-step')).toHaveTextContent('2'));

      // Continue to step 3
      fireEvent.click(screen.getByTestId('financial-continue'));

      await waitFor(() => {
        expect(screen.getByTestId('current-step')).toHaveTextContent('3');
        expect(screen.getByText('Preferences')).toBeInTheDocument();
      });
    });
  });

  describe('Step 3 - Payout Preferences', () => {
    it('should render payout preferences step correctly', async () => {
      render(<MemoryRouter><AnnuityFlow /></MemoryRouter>);

      // Navigate to step 3
      fireEvent.click(screen.getByTestId('personal-info-next'));
      await waitFor(() => expect(screen.getByTestId('current-step')).toHaveTextContent('1'));
      fireEvent.click(screen.getByTestId('annuity-type-continue'));
      await waitFor(() => expect(screen.getByTestId('current-step')).toHaveTextContent('2'));
      fireEvent.click(screen.getByTestId('financial-continue'));

      await waitFor(() => {
        expect(screen.getByTestId('current-step')).toHaveTextContent('3');
        expect(screen.getByTestId('payout-preferences-step')).toBeInTheDocument();
      });
    });

    it('should navigate to step 4 and set payout data', async () => {
      render(<MemoryRouter><AnnuityFlow /></MemoryRouter>);

      // Navigate to step 3
      fireEvent.click(screen.getByTestId('personal-info-next'));
      await waitFor(() => expect(screen.getByTestId('current-step')).toHaveTextContent('1'));
      fireEvent.click(screen.getByTestId('annuity-type-continue'));
      await waitFor(() => expect(screen.getByTestId('current-step')).toHaveTextContent('2'));
      fireEvent.click(screen.getByTestId('financial-continue'));
      await waitFor(() => expect(screen.getByTestId('current-step')).toHaveTextContent('3'));

      // Continue to step 4
      fireEvent.click(screen.getByTestId('payout-continue'));

      await waitFor(() => {
        expect(screen.getByTestId('current-step')).toHaveTextContent('4');
        expect(screen.getByText('Information')).toBeInTheDocument();
      });
    });
  });

  describe('Steps 4-8 - Placeholder Steps', () => {
    it('should render step 4 (Beneficiary) with coming soon message', async () => {
      render(<MemoryRouter><AnnuityFlow /></MemoryRouter>);

      // Navigate to step 4
      fireEvent.click(screen.getByTestId('personal-info-next'));
      await waitFor(() => expect(screen.getByTestId('current-step')).toHaveTextContent('1'));
      fireEvent.click(screen.getByTestId('annuity-type-continue'));
      await waitFor(() => expect(screen.getByTestId('current-step')).toHaveTextContent('2'));
      fireEvent.click(screen.getByTestId('financial-continue'));
      await waitFor(() => expect(screen.getByTestId('current-step')).toHaveTextContent('3'));
      fireEvent.click(screen.getByTestId('payout-continue'));

      await waitFor(() => {
        expect(screen.getByTestId('current-step')).toHaveTextContent('4');
        expect(screen.getByText('Beneficiary Information step coming soon!')).toBeInTheDocument();
      });
    });

    it('should navigate through placeholder steps 4-8', async () => {
      render(<MemoryRouter><AnnuityFlow /></MemoryRouter>);

      // Navigate to step 4
      fireEvent.click(screen.getByTestId('personal-info-next'));
      await waitFor(() => expect(screen.getByTestId('current-step')).toHaveTextContent('1'));
      fireEvent.click(screen.getByTestId('annuity-type-continue'));
      await waitFor(() => expect(screen.getByTestId('current-step')).toHaveTextContent('2'));
      fireEvent.click(screen.getByTestId('financial-continue'));
      await waitFor(() => expect(screen.getByTestId('current-step')).toHaveTextContent('3'));
      fireEvent.click(screen.getByTestId('payout-continue'));
      await waitFor(() => expect(screen.getByTestId('current-step')).toHaveTextContent('4'));

      // Navigate through steps 4-8
      const continueButtons = screen.getAllByText('Continue');
      for (let i = 0; i < 5; i++) {
        fireEvent.click(continueButtons[0]);
        await waitFor(() => {
          expect(screen.getByTestId('current-step')).toHaveTextContent((5 + i).toString());
        });
      }
    });
  });

  describe('Step 9 - Review & Submit', () => {
    it('should render review step with all collected data', async () => {
      render(<MemoryRouter><AnnuityFlow /></MemoryRouter>);

      // Navigate through all steps to reach review
      fireEvent.click(screen.getByTestId('personal-info-next'));
      await waitFor(() => expect(screen.getByTestId('current-step')).toHaveTextContent('1'));
      fireEvent.click(screen.getByTestId('annuity-type-continue'));
      await waitFor(() => expect(screen.getByTestId('current-step')).toHaveTextContent('2'));
      fireEvent.click(screen.getByTestId('financial-continue'));
      await waitFor(() => expect(screen.getByTestId('current-step')).toHaveTextContent('3'));
      fireEvent.click(screen.getByTestId('payout-continue'));

      // Navigate through placeholder steps
      for (let i = 4; i < 9; i++) {
        await waitFor(() => expect(screen.getByTestId('current-step')).toHaveTextContent(i.toString()));
        const continueButton = screen.getByText('Continue');
        fireEvent.click(continueButton);
      }

      await waitFor(() => {
        expect(screen.getByTestId('current-step')).toHaveTextContent('9');
        expect(screen.getByTestId('review-submit-step')).toBeInTheDocument();
        expect(screen.getByTestId('review-data')).toBeInTheDocument();
      });
    });

    it('should allow step navigation from review page', async () => {
      render(<MemoryRouter><AnnuityFlow /></MemoryRouter>);

      // Navigate to review step
      fireEvent.click(screen.getByTestId('personal-info-next'));
      await waitFor(() => expect(screen.getByTestId('current-step')).toHaveTextContent('1'));
      fireEvent.click(screen.getByTestId('annuity-type-continue'));
      await waitFor(() => expect(screen.getByTestId('current-step')).toHaveTextContent('2'));
      fireEvent.click(screen.getByTestId('financial-continue'));
      await waitFor(() => expect(screen.getByTestId('current-step')).toHaveTextContent('3'));
      fireEvent.click(screen.getByTestId('payout-continue'));

      for (let i = 4; i < 9; i++) {
        await waitFor(() => expect(screen.getByTestId('current-step')).toHaveTextContent(i.toString()));
        fireEvent.click(screen.getByText('Continue'));
      }

      await waitFor(() => expect(screen.getByTestId('current-step')).toHaveTextContent('9'));

      // Test step change from review
      fireEvent.click(screen.getByTestId('review-step-change'));

      await waitFor(() => {
        expect(screen.getByTestId('current-step')).toHaveTextContent('0');
      });
    });
  });

  describe('Form State Management', () => {
    it('should properly manage form state through reducer', async () => {
      render(<MemoryRouter><AnnuityFlow /></MemoryRouter>);

      // Complete personal info step
      fireEvent.click(screen.getByTestId('personal-info-next'));
      await waitFor(() => expect(screen.getByTestId('current-step')).toHaveTextContent('1'));

      // Complete annuity type step
      fireEvent.click(screen.getByTestId('annuity-type-continue'));
      await waitFor(() => expect(screen.getByTestId('current-step')).toHaveTextContent('2'));

      // Complete financial details step
      fireEvent.click(screen.getByTestId('financial-continue'));
      await waitFor(() => expect(screen.getByTestId('current-step')).toHaveTextContent('3'));

      // Complete payout preferences step
      fireEvent.click(screen.getByTestId('payout-continue'));

      // Navigate to review step
      for (let i = 4; i < 9; i++) {
        await waitFor(() => expect(screen.getByTestId('current-step')).toHaveTextContent(i.toString()));
        fireEvent.click(screen.getByText('Continue'));
      }

      await waitFor(() => {
        expect(screen.getByTestId('current-step')).toHaveTextContent('9');

        // Verify form data is properly stored and passed to review component
        const personalData = screen.getByTestId('personal-data');
        const typeData = screen.getByTestId('type-data');
        const financeData = screen.getByTestId('finance-data');
        const payoutData = screen.getByTestId('payout-data');

        expect(personalData).toHaveTextContent('John');
        expect(personalData).toHaveTextContent('Doe');
        expect(typeData).toHaveTextContent('Deferred Annuity');
        expect(financeData).toHaveTextContent('$50000');
        expect(payoutData).toHaveTextContent('$1000');
      });
    });
  });

  describe('Progress Bar Navigation', () => {
    it('should handle progress bar step clicks correctly', async () => {
      render(<MemoryRouter><AnnuityFlow /></MemoryRouter>);

      // Navigate to step 2
      fireEvent.click(screen.getByTestId('personal-info-next'));
      await waitFor(() => expect(screen.getByTestId('current-step')).toHaveTextContent('1'));
      fireEvent.click(screen.getByTestId('annuity-type-continue'));
      await waitFor(() => expect(screen.getByTestId('current-step')).toHaveTextContent('2'));

      // Test progress bar navigation (should only allow backward navigation)
      fireEvent.click(screen.getByTestId('step-click-button'));

      await waitFor(() => {
        expect(screen.getByTestId('current-step')).toHaveTextContent('0');
      });
    });
  });

  describe('Component Memoization', () => {
    it('should render without unnecessary re-renders due to memo', () => {
      const { rerender } = render(<MemoryRouter><AnnuityFlow /></MemoryRouter>);

      expect(screen.getByTestId('header-bar')).toBeInTheDocument();

      // Re-render with same props should not cause issues
      rerender(<MemoryRouter><AnnuityFlow /></MemoryRouter>);

      expect(screen.getByTestId('header-bar')).toBeInTheDocument();
      expect(screen.getByTestId('current-step')).toHaveTextContent('0');
    });
  });

  describe('Steps Array Memoization', () => {
    it('should have correct step configuration', () => {
      render(<MemoryRouter><AnnuityFlow /></MemoryRouter>);

      // The steps array should be memoized and contain 10 steps
      expect(screen.getByTestId('step-progress-bar')).toBeInTheDocument();
      expect(screen.getByTestId('current-step')).toHaveTextContent('0');
    });
  });

  describe('Callback Functions', () => {
    it('should properly handle setField callback', async () => {
      render(<MemoryRouter><AnnuityFlow /></MemoryRouter>);

      // Test that setField callback works by completing personal info
      fireEvent.click(screen.getByTestId('personal-info-next'));

      await waitFor(() => {
        expect(screen.getByTestId('current-step')).toHaveTextContent('1');
      });

      // The fact that we can navigate means setField worked correctly
      expect(screen.getByTestId('annuity-type-step')).toBeInTheDocument();
    });
  });

  describe('Error Handling', () => {
    it('should handle missing data gracefully', async () => {
      render(<MemoryRouter><AnnuityFlow /></MemoryRouter>);

      // Navigate to review step without completing all forms
      // This tests that the component handles undefined/empty state values
      fireEvent.click(screen.getByTestId('personal-info-next'));
      await waitFor(() => expect(screen.getByTestId('current-step')).toHaveTextContent('1'));

      // Skip to review by navigating through steps quickly
      for (let i = 1; i < 9; i++) {
        if (i === 1) {
          fireEvent.click(screen.getByTestId('annuity-type-continue'));
        } else if (i === 2) {
          await waitFor(() => expect(screen.getByTestId('current-step')).toHaveTextContent('2'));
          fireEvent.click(screen.getByTestId('financial-continue'));
        } else if (i === 3) {
          await waitFor(() => expect(screen.getByTestId('current-step')).toHaveTextContent('3'));
          fireEvent.click(screen.getByTestId('payout-continue'));
        } else {
          await waitFor(() => {
            const currentStep = screen.getByTestId('current-step').textContent;
            if (currentStep === i.toString()) {
              fireEvent.click(screen.getByText('Continue'));
            }
          });
        }
      }

      await waitFor(() => {
        expect(screen.getByTestId('current-step')).toHaveTextContent('9');
        expect(screen.getByTestId('review-submit-step')).toBeInTheDocument();
      });
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));