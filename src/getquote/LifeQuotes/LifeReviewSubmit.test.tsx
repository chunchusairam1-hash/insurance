import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import axios from 'axios';
import LifeReviewSubmit from './LifeReviewSubmit';

// Mock dependencies
jest.mock('axios');
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

interface MockFinalStepConditionsProps {
  agreeConsent: boolean;
  agreeHipaa: boolean;
  onChangeConsent: (checked: boolean) => void;
  onChangeHipaa: (checked: boolean) => void;
}

jest.mock('../../components/FinalStepConditions', () => {
  const React = require('react');
  return function MockFinalStepConditions({
    agreeConsent,
    agreeHipaa,
    onChangeConsent,
    onChangeHipaa
  }: MockFinalStepConditionsProps) {
    return React.createElement('div', { 'data-testid': 'final-step-conditions' },
      React.createElement('label', null,
        React.createElement('input', {
          type: 'checkbox',
          checked: Boolean(agreeConsent),
          onChange: (e: React.ChangeEvent<HTMLInputElement>) => onChangeConsent(e.target.checked),
          'data-testid': 'consent-checkbox'
        }),
        'Consent Agreement'
      ),
      React.createElement('label', null,
        React.createElement('input', {
          type: 'checkbox',
          checked: Boolean(agreeHipaa),
          onChange: (e: React.ChangeEvent<HTMLInputElement>) => onChangeHipaa(e.target.checked),
          'data-testid': 'hipaa-checkbox'
        }),
        'HIPAA Agreement'
      )
    );
  };
});

const mockedAxios = axios as jest.Mocked<typeof axios>;

const mockSummary = {
  applicantType: 'Self',
  applicants: 'John Doe',
  dateOfBirth: '15/03/1990',
  gender: 'Male',
  goals: 'Income Protection',
  coverageAmount: '$500,000',
  coverageTerm: '20 Years',
  productType: 'Term Life',
  health: 'Excellent',
  lifestyle: 'Active',
  height: '6\'0"',
  weight: '180 lbs',
  tobaccoUse: 'No',
  phone: '+1 (555) 123-4567',
  email: 'john.doe@example.com',
  state: 'NY',
  address: '123 Main St, New York, NY',
  contactMethod: 'Email'
};

const mockProps = {
  summary: mockSummary,
  onEditCoverage: jest.fn(),
  onEditGoals: jest.fn(),
  onEditHealth: jest.fn(),
  onEditContact: jest.fn(),
  onSubmit: jest.fn(),
  onBack: jest.fn(),
};
const renderWithRouter = (component: React.ReactElement) => {
  return render(<MemoryRouter>{component}</MemoryRouter>);
};

describe('LifeReviewSubmit', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedAxios.post.mockClear();
  });

  describe('Rendering', () => {
    it('renders the component with all sections', () => {
      renderWithRouter(<LifeReviewSubmit {...mockProps} />);

      expect(screen.getByRole('heading', { name: /Review & Submit/i })).toBeInTheDocument();
      expect(screen.getByText('Who Needs Coverage')).toBeInTheDocument();
      expect(screen.getByText('Coverage Goals')).toBeInTheDocument();
      expect(screen.getByText('Health & Lifestyle')).toBeInTheDocument();
      expect(screen.getByText('Contact Info')).toBeInTheDocument();
    });

    it('displays summary data correctly', () => {
      renderWithRouter(<LifeReviewSubmit {...mockProps} />);

      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByText('15/03/1990')).toBeInTheDocument();
      expect(screen.getByText('Male')).toBeInTheDocument();
      expect(screen.getByText('$500,000')).toBeInTheDocument();
      expect(screen.getByText('john.doe@example.com')).toBeInTheDocument();
    });

    it('renders edit buttons for each section', () => {
      renderWithRouter(<LifeReviewSubmit {...mockProps} />);

      const editButtons = screen.getAllByText('Edit');
      expect(editButtons).toHaveLength(4);
    });

    it('renders final step conditions component', () => {
      renderWithRouter(<LifeReviewSubmit {...mockProps} />);

      expect(screen.getByTestId('final-step-conditions')).toBeInTheDocument();
    });

    it('renders submit button as disabled initially', () => {
      renderWithRouter(<LifeReviewSubmit {...mockProps} />);

      const submitButton = screen.getByRole('button', { name: /review & submit/i });
      expect(submitButton).toBeDisabled();
    });
  });

  describe('Edit Functionality', () => {
    it('calls onEditCoverage when coverage edit button is clicked', async () => {
      const user = userEvent.setup();
      renderWithRouter(<LifeReviewSubmit {...mockProps} />);

      const editButtons = screen.getAllByText('Edit');
      await user.click(editButtons[0]);

      expect(mockProps.onEditCoverage).toHaveBeenCalled();
    });

    it('calls onEditGoals when goals edit button is clicked', async () => {
      const user = userEvent.setup();
      renderWithRouter(<LifeReviewSubmit {...mockProps} />);

      const editButtons = screen.getAllByText('Edit');
      await user.click(editButtons[1]);

      expect(mockProps.onEditGoals).toHaveBeenCalled();
    });

    it('calls onEditHealth when health edit button is clicked', async () => {
      const user = userEvent.setup();
      renderWithRouter(<LifeReviewSubmit {...mockProps} />);

      const editButtons = screen.getAllByText('Edit');
      await user.click(editButtons[2]);

      expect(mockProps.onEditHealth).toHaveBeenCalled();
    });

    it('calls onEditContact when contact edit button is clicked', async () => {
      const user = userEvent.setup();
      renderWithRouter(<LifeReviewSubmit {...mockProps} />);

      const editButtons = screen.getAllByText('Edit');
      await user.click(editButtons[3]);

      expect(mockProps.onEditContact).toHaveBeenCalled();
    });
  });

  describe('Consent Management', () => {
    it('enables submit button when both consents are accepted', async () => {
      const user = userEvent.setup();
      renderWithRouter(<LifeReviewSubmit {...mockProps} />);

      const consentCheckbox = screen.getByTestId('consent-checkbox');
      const hipaaCheckbox = screen.getByTestId('hipaa-checkbox');
      const submitButton = screen.getByRole('button', { name: /review & submit/i });

      expect(submitButton).toBeDisabled();

      await user.click(consentCheckbox);
      expect(submitButton).toBeDisabled();

      await user.click(hipaaCheckbox);
      expect(submitButton).toBeEnabled();
    });

    it('disables submit button when only one consent is accepted', async () => {
      const user = userEvent.setup();
      renderWithRouter(<LifeReviewSubmit {...mockProps} />);

      const consentCheckbox = screen.getByTestId('consent-checkbox');
      const submitButton = screen.getByRole('button', { name: /review & submit/i });

      await user.click(consentCheckbox);
      expect(submitButton).toBeDisabled();
    });
  });

  describe('Form Submission', () => {
    it('submits form successfully with valid data', async () => {
      const user = userEvent.setup();
      const mockResponse = {
        data: {
          id: '123',
          transaction_no: 'LIFE-2024-001'
        }
      };
      mockedAxios.post.mockImplementationOnce(() => new Promise(resolve => setTimeout(() => resolve(mockResponse), 100)));

      renderWithRouter(<LifeReviewSubmit {...mockProps} />);

      // Accept both consents
      await user.click(screen.getByTestId('consent-checkbox'));
      await user.click(screen.getByTestId('hipaa-checkbox'));

      const submitButton = screen.getByRole('button', { name: /review & submit/i });
      await user.click(submitButton);

      expect(submitButton).toHaveTextContent('Submitting...');

      await waitFor(() => {
        expect(mockedAxios.post).toHaveBeenCalledWith(
          '/api/v1/life-insurance/',
          expect.objectContaining({
            full_name: 'John Doe',
            email_address: 'john.doe@example.com',
            phone_number: '+1 (555) 123-4567',
            consent_to_contact: true,
            consent_to_share_data: true
          }),
          { headers: { 'Content-Type': 'application/json' } }
        );
      });
    });

    it('handles API error correctly', async () => {
      const user = userEvent.setup();
      const errorMessage = 'Network Error';
      mockedAxios.post.mockRejectedValueOnce(new Error(errorMessage));

      renderWithRouter(<LifeReviewSubmit {...mockProps} />);

      // Accept both consents
      await user.click(screen.getByTestId('consent-checkbox'));
      await user.click(screen.getByTestId('hipaa-checkbox'));

      const submitButton = screen.getByRole('button', { name: /review & submit/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(errorMessage)).toBeInTheDocument();
      });
    });

    it('handles validation errors from API', async () => {
      const user = userEvent.setup();
      const validationError = {
        response: {
          data: {
            detail: [
              { msg: 'Email is required', loc: ['email'] },
              { msg: 'Phone is invalid', loc: ['phone'] }
            ]
          }
        }
      };
      mockedAxios.post.mockRejectedValueOnce(validationError);

      renderWithRouter(<LifeReviewSubmit {...mockProps} />);

      // Accept both consents
      await user.click(screen.getByTestId('consent-checkbox'));
      await user.click(screen.getByTestId('hipaa-checkbox'));

      const submitButton = screen.getByRole('button', { name: /review & submit/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/Validation errors: Email is required, Phone is invalid/)).toBeInTheDocument();
      });
    });

    it('shows success message after successful submission', async () => {
      const user = userEvent.setup();
      const mockResponse = {
        data: {
          id: '123',
          transaction_no: 'LIFE-2024-001'
        }
      };
      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      renderWithRouter(<LifeReviewSubmit {...mockProps} />);

      // Accept both consents
      await user.click(screen.getByTestId('consent-checkbox'));
      await user.click(screen.getByTestId('hipaa-checkbox'));

      const submitButton = screen.getByRole('button', { name: /review & submit/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('✅ Application submitted successfully! Redirecting...')).toBeInTheDocument();
      });

      await waitFor(() => {
        expect(submitButton).toHaveTextContent('Success!');
      });
    });

    it('prevents multiple submissions when loading', async () => {
      const user = userEvent.setup();
      mockedAxios.post.mockImplementation(() => new Promise(() => { /* Empty block */ })); // Never resolves

      renderWithRouter(<LifeReviewSubmit {...mockProps} />);

      // Accept both consents
      await user.click(screen.getByTestId('consent-checkbox'));
      await user.click(screen.getByTestId('hipaa-checkbox'));

      const submitButton = screen.getByRole('button', { name: /review & submit/i });
      await user.click(submitButton);
      await user.click(submitButton); // Try to click again

      expect(mockedAxios.post).toHaveBeenCalledTimes(1);
    });
  });

  describe('Date Format Conversion', () => {
    it('converts DD/MM/YYYY to YYYY-MM-DD format', async () => {
      const user = userEvent.setup();
      const mockResponse = { data: { id: '123' } };
      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      renderWithRouter(<LifeReviewSubmit {...mockProps} />);

      // Accept both consents
      await user.click(screen.getByTestId('consent-checkbox'));
      await user.click(screen.getByTestId('hipaa-checkbox'));

      const submitButton = screen.getByRole('button', { name: /review & submit/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockedAxios.post).toHaveBeenCalledWith(
          expect.any(String),
          expect.objectContaining({
            date_of_birth: '1990-03-15'
          }),
          expect.any(Object)
        );
      });
    });

    it('handles already formatted YYYY-MM-DD dates', async () => {
      const user = userEvent.setup();
      const mockResponse = { data: { id: '123' } };
      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const propsWithFormattedDate = {
        ...mockProps,
        summary: {
          ...mockSummary,
          dateOfBirth: '1990-03-15'
        }
      };

      renderWithRouter(<LifeReviewSubmit {...propsWithFormattedDate} />);

      // Accept both consents
      await user.click(screen.getByTestId('consent-checkbox'));
      await user.click(screen.getByTestId('hipaa-checkbox'));

      const submitButton = screen.getByRole('button', { name: /review & submit/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockedAxios.post).toHaveBeenCalledWith(
          expect.any(String),
          expect.objectContaining({
            date_of_birth: '1990-03-15'
          }),
          expect.any(Object)
        );
      });
    });

    it('uses fallback date for invalid date format', async () => {
      const user = userEvent.setup();
      const mockResponse = { data: { id: '123' } };
      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const propsWithInvalidDate = {
        ...mockProps,
        summary: {
          ...mockSummary,
          dateOfBirth: 'invalid-date'
        }
      };

      renderWithRouter(<LifeReviewSubmit {...propsWithInvalidDate} />);

      // Accept both consents
      await user.click(screen.getByTestId('consent-checkbox'));
      await user.click(screen.getByTestId('hipaa-checkbox'));

      const submitButton = screen.getByRole('button', { name: /review & submit/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockedAxios.post).toHaveBeenCalledWith(
          expect.any(String),
          expect.objectContaining({
            date_of_birth: '1990-01-01'
          }),
          expect.any(Object)
        );
      });
    });
  });

  describe('Navigation', () => {
    it('calls onBack when back button is clicked', async () => {
      const user = userEvent.setup();
      renderWithRouter(<LifeReviewSubmit {...mockProps} />);

      const backButton = screen.getByRole('button', { name: /back/i });
      await user.click(backButton);

      expect(mockProps.onBack).toHaveBeenCalled();
    });
  });

  describe('Data Display', () => {
    it('displays "Not provided" for missing optional fields', () => {
      const summaryWithMissingFields = {
        ...mockSummary,
        height: '',
        weight: '',
        address: ''
      };

      renderWithRouter(<LifeReviewSubmit {...mockProps} summary={summaryWithMissingFields} />);

      const notProvidedTexts = screen.getAllByText('Not provided');
      expect(notProvidedTexts.length).toBeGreaterThan(0);
    });

    it('displays default values for certain fields', () => {
      const summaryWithDefaults = {
        ...mockSummary,
        productType: '',
        contactMethod: ''
      };

      renderWithRouter(<LifeReviewSubmit {...mockProps} summary={summaryWithDefaults} />);

      expect(screen.getByText('Term Life')).toBeInTheDocument();
      expect(screen.getByText('Email')).toBeInTheDocument();
    });
  });

  describe('API Data Transformation', () => {
    it('transforms coverage amount correctly', async () => {
      const user = userEvent.setup();
      const mockResponse = { data: { id: '123' } };
      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      renderWithRouter(<LifeReviewSubmit {...mockProps} />);

      // Accept both consents
      await user.click(screen.getByTestId('consent-checkbox'));
      await user.click(screen.getByTestId('hipaa-checkbox'));

      const submitButton = screen.getByRole('button', { name: /review & submit/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockedAxios.post).toHaveBeenCalledWith(
          expect.any(String),
          expect.objectContaining({
            coverage_amount: 500000
          }),
          expect.any(Object)
        );
      });
    });

    it('includes all required API fields', async () => {
      const user = userEvent.setup();
      const mockResponse = { data: { id: '123' } };
      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      renderWithRouter(<LifeReviewSubmit {...mockProps} />);

      // Accept both consents
      await user.click(screen.getByTestId('consent-checkbox'));
      await user.click(screen.getByTestId('hipaa-checkbox'));

      const submitButton = screen.getByRole('button', { name: /review & submit/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockedAxios.post).toHaveBeenCalledWith(
          expect.any(String),
          expect.objectContaining({
            full_name: expect.any(String),
            date_of_birth: expect.any(String),
            gender: expect.any(String),
            email_address: expect.any(String),
            phone_number: expect.any(String),
            state: expect.any(String),
            coverage_amount: expect.any(Number),
            coverage_term: expect.any(String),
            product_type: expect.any(String),
            consent_to_contact: expect.any(Boolean),
            consent_to_share_data: expect.any(Boolean)
          }),
          expect.any(Object)
        );
      });
    });
  });
});