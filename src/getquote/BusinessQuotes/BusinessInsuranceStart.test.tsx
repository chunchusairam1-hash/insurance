import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '@testing-library/jest-dom';
import BusinessInsuranceStart from './BusinessInsuranceStart';

// Mock all child components
const MockComponent = ({ onNext, onBack, onSubmit, testid, nextData }: any) => {
  return require('react').createElement('div', { 'data-testid': testid }, [
    onBack && require('react').createElement('button', { key: 'back', onClick: onBack }, 'Back'),
    onNext && require('react').createElement('button', { key: 'next', onClick: () => onNext(nextData || {}) }, 'Next'),
    onSubmit && require('react').createElement('button', { key: 'submit', onClick: () => onSubmit('TXN123', 'REC456') }, 'Submit')
  ]);
};

jest.mock('../../components/Header', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "header" }, 'Header'),
}));

jest.mock('./BusinessInfo', () => ({
  __esModule: true,
  default: (props: any) => require('react').createElement(MockComponent, {
    ...props,
    testid: 'business-info',
    nextData: {
      businessName: 'Test Co',
      businessType: 'LLC',
      industry: 'Tech',
      ein: '12-3456789',
      yearEstablished: '2020',
      employees: '10',
      annualRevenue: '500000',
      street: '123 Main',
      city: 'NYC',
      state: 'NY',
      zip: '10001',
      fullName: 'John Doe',
      phone: '5551234567',
      email: 'test@test.com',
      title: 'CEO'
    }
  })
}));

jest.mock('./InsuranceHistory', () => ({
  __esModule: true,
  default: (props: any) => require('react').createElement(MockComponent, { ...props, testid: 'insurance-history' })
}));

jest.mock('./SelectCoverages', () => ({
  __esModule: true,
  default: (props: any) => require('react').createElement(MockComponent, { ...props, testid: 'select-coverages', nextData: ['bop'] })
}));

jest.mock('./RiskFactors', () => ({
  __esModule: true,
  default: (props: any) => require('react').createElement(MockComponent, { ...props, testid: 'risk-factors' })
}));

jest.mock('./CoveragePreferences', () => ({
  __esModule: true,
  default: (props: any) => require('react').createElement(MockComponent, { ...props, testid: 'coverage-preferences' })
}));

jest.mock('./AdditionalInfo', () => ({
  __esModule: true,
  default: (props: any) => require('react').createElement(MockComponent, { ...props, testid: 'additional-info' })
}));

jest.mock('./ReviewSubmit', () => ({
  __esModule: true,
  default: (props: any) => require('react').createElement(MockComponent, { ...props, testid: 'review-submit' })
}));

jest.mock('./coverageforms/BopPropertyInfo', () => ({
  __esModule: true,
  default: (props: any) => require('react').createElement(MockComponent, { ...props, testid: 'bop-property' })
}));

jest.mock('./coverageforms/CoverageRequirements', () => ({
  __esModule: true,
  default: (props: any) => require('react').createElement(MockComponent, { ...props, testid: 'bop-coverage' })
}));

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

const renderWithRouter = (ui: React.ReactElement) => {
  return render(
    <MemoryRouter>
      {ui}
    </MemoryRouter>
  );
};

describe('BusinessInsuranceStart Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.alert = jest.fn();
  });

  describe('Initial Rendering', () => {
    it('should render BusinessInfo component on initial load', () => {
      renderWithRouter(<BusinessInsuranceStart />);
      expect(screen.getByTestId('business-info')).toBeInTheDocument();
    });

    it('should apply custom className', () => {
      const { container } = renderWithRouter(<BusinessInsuranceStart className="custom-class" />);
      expect(container.firstChild).toHaveClass('custom-class');
    });
  });

  describe('Step Navigation', () => {
    it('should navigate from BusinessInfo to InsuranceHistory', async () => {
      renderWithRouter(<BusinessInsuranceStart />);
      fireEvent.click(screen.getByText('Next'));
      await waitFor(() => {
        expect(screen.getByTestId('insurance-history')).toBeInTheDocument();
      });
    });

    it('should navigate back from InsuranceHistory to BusinessInfo', async () => {
      renderWithRouter(<BusinessInsuranceStart />);
      fireEvent.click(screen.getByText('Next'));
      await waitFor(() => expect(screen.getByTestId('insurance-history')).toBeInTheDocument());
      fireEvent.click(screen.getByText('Back'));
      await waitFor(() => {
        expect(screen.getByTestId('business-info')).toBeInTheDocument();
      });
    });

    it('should navigate through all steps sequentially', async () => {
      renderWithRouter(<BusinessInsuranceStart />);

      // Step 0 -> 1 (BusinessInfo -> InsuranceHistory)
      fireEvent.click(screen.getByText('Next'));
      await waitFor(() => expect(screen.getByTestId('insurance-history')).toBeInTheDocument());

      // Step 1 -> 2 (InsuranceHistory -> SelectCoverages)
      fireEvent.click(screen.getByText('Next'));
      await waitFor(() => expect(screen.getByTestId('select-coverages')).toBeInTheDocument());

      // Step 2 -> 3 (SelectCoverages -> BopPropertyInfo as we mocked nextData as ['bop'])
      fireEvent.click(screen.getByText('Next'));
      await waitFor(() => expect(screen.getByTestId('bop-property')).toBeInTheDocument());
    });
  });

  describe('Review and Submit', () => {
    it('should navigate to submitted page on submit', async () => {
      renderWithRouter(<BusinessInsuranceStart />);

      // BusinessInfo -> InsuranceHistory
      fireEvent.click(screen.getByText('Next'));
      await waitFor(() => expect(screen.getByTestId('insurance-history')).toBeInTheDocument());

      // InsuranceHistory -> SelectCoverages
      fireEvent.click(screen.getByText('Next'));
      await waitFor(() => expect(screen.getByTestId('select-coverages')).toBeInTheDocument());

      // SelectCoverages -> BopPropertyInfo
      fireEvent.click(screen.getByText('Next'));
      await waitFor(() => expect(screen.getByTestId('bop-property')).toBeInTheDocument());

      // BopPropertyInfo -> CoverageRequirements
      fireEvent.click(screen.getByText('Next'));
      await waitFor(() => expect(screen.getByTestId('bop-coverage')).toBeInTheDocument());

      // CoverageRequirements -> RiskFactors
      fireEvent.click(screen.getByText('Next'));
      await waitFor(() => expect(screen.getByTestId('risk-factors')).toBeInTheDocument());

      // RiskFactors -> CoveragePreferences
      fireEvent.click(screen.getByText('Next'));
      await waitFor(() => expect(screen.getByTestId('coverage-preferences')).toBeInTheDocument());

      // CoveragePreferences -> AdditionalInfo
      fireEvent.click(screen.getByText('Next'));
      await waitFor(() => expect(screen.getByTestId('additional-info')).toBeInTheDocument());

      // AdditionalInfo -> ReviewSubmit
      fireEvent.click(screen.getByText('Next'));
      await waitFor(() => expect(screen.getByTestId('review-submit')).toBeInTheDocument());

      // Final Submit
      fireEvent.click(screen.getByText('Submit'));

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalled();
      });
    });
  });
});