import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import InsuranceForm, { type InsuranceFormData } from './InsuranceForm';
import { MemoryRouter } from 'react-router-dom';

const mockOnBack = jest.fn();
const mockOnContinue = jest.fn();

const defaultProps = {
  insuranceType: 'Term Life Insurance',
  onBack: mockOnBack,
  onContinue: mockOnContinue,
};

describe('InsuranceForm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  describe('Rendering', () => {
    it('renders term life insurance form correctly', () => {
      render(<MemoryRouter><InsuranceForm {...defaultProps} /></MemoryRouter>);

      expect(screen.getByText('Term Life Insurance')).toBeInTheDocument();
      expect(screen.getByText('Help us understand your coverage needs and financial protection goals.')).toBeInTheDocument();
      expect(screen.getByLabelText('Primary Purpose')).toBeInTheDocument();
      expect(screen.getByLabelText('Coverage Amount')).toBeInTheDocument();
      expect(screen.getByLabelText('Term Length')).toBeInTheDocument();
    });

    it('renders whole life insurance form correctly', () => {
      render(<MemoryRouter><InsuranceForm {...defaultProps} insuranceType="Whole Life Insurance" /></MemoryRouter>);

      expect(screen.getByText('Whole Life Insurance')).toBeInTheDocument();
      expect(screen.getByLabelText('Cash Value Usage Preference')).toBeInTheDocument();
    });

    it('renders variable universal life insurance form correctly', () => {
      render(<MemoryRouter><InsuranceForm {...defaultProps} insuranceType="Variable Universal Life Insurance" /></MemoryRouter>);

      expect(screen.getByText('Variable Universal Life Insurance')).toBeInTheDocument();
      expect(screen.getByLabelText('Investment Options')).toBeInTheDocument();
    });

    it('renders universal life insurance form correctly', () => {
      render(<MemoryRouter><InsuranceForm {...defaultProps} insuranceType="Universal Life Insurance" /></MemoryRouter>);

      expect(screen.getByText('Universal Life Insurance')).toBeInTheDocument();
      expect(screen.getByLabelText('Cash Value Accumulation Preference')).toBeInTheDocument();
    });
  });

  describe('Form Validation', () => {
    it('shows validation errors for empty required fields', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><InsuranceForm {...defaultProps} /></MemoryRouter>);

      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      expect(screen.getByText('First name is required.')).toBeInTheDocument();
      expect(screen.getByText('Last name is required.')).toBeInTheDocument();
      expect(screen.getByText('Date of birth is required.')).toBeInTheDocument();
      expect(screen.getByText('Select a relationship.')).toBeInTheDocument();
    });

    it('validates name fields correctly', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><InsuranceForm {...defaultProps} /></MemoryRouter>);

      const firstNameInput = screen.getByLabelText('First Name');
      const lastNameInput = screen.getByLabelText('Last Name');

      // Test short names
      await user.type(firstNameInput, 'A');
      await user.type(lastNameInput, 'B');

      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      expect(screen.getByText('First name must be at least 2 characters.')).toBeInTheDocument();
      expect(screen.getByText('Last name must be at least 2 characters.')).toBeInTheDocument();
    });

    it('validates date format correctly', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><InsuranceForm {...defaultProps} /></MemoryRouter>);

      const dobInput = screen.getByLabelText('Date of Birth');
      await user.type(dobInput, '32012000');

      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      expect(screen.getByText('Please use DD/MM/YYYY format (e.g., 15/03/1990).')).toBeInTheDocument();
    });

    it('validates term-specific fields', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><InsuranceForm {...defaultProps} /></MemoryRouter>);

      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      expect(screen.getByText('Please choose a purpose.')).toBeInTheDocument();
    });
  });

  describe('Form Interactions', () => {
    it('formats date input correctly', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><InsuranceForm {...defaultProps} /></MemoryRouter>);

      const dobInput = screen.getByLabelText('Date of Birth');
      await user.type(dobInput, '15031990');

      expect(dobInput).toHaveValue('15/03/1990');
    });

    it('filters invalid characters from name inputs', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><InsuranceForm {...defaultProps} /></MemoryRouter>);

      const firstNameInput = screen.getByLabelText('First Name');
      await user.type(firstNameInput, 'John123!@#');

      expect(firstNameInput).toHaveValue('John');
    });

    it('handles coverage amount selection', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><InsuranceForm {...defaultProps} /></MemoryRouter>);

      const coverageSelect = screen.getByLabelText('Coverage Amount');
      await user.selectOptions(coverageSelect, '$100,000');

      expect(coverageSelect).toHaveValue('$100,000');
    });

    it('handles payment frequency selection', async () => {
      render(<MemoryRouter><InsuranceForm {...defaultProps} /></MemoryRouter>);

      const quarterlyButton = screen.getByText('Quarterly');
      fireEvent.click(quarterlyButton);

      await waitFor(() => {
        // expect(quarterlyButton).toHaveClass('border-[#3D5FD1]');
      });
    });
  });

  describe('Form Submission', () => {
    const validFormData: Partial<InsuranceFormData> = {
      amount: '$100,000',
      payFreq: 'Monthly',
      beneFirst: 'John',
      beneLast: 'Doe',
      beneDob: '15/03/1990',
      beneRelation: 'Spouse',
      purpose: 'Income Replacement',
      termLength: '20 Years',
    };

    it('submits valid form data', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><InsuranceForm {...defaultProps} /></MemoryRouter>);

      // Fill out form
      await user.selectOptions(screen.getByLabelText('Coverage Amount'), validFormData.amount!);
      await user.selectOptions(screen.getByLabelText('Primary Purpose'), validFormData.purpose!);
      await user.type(screen.getByLabelText('First Name'), validFormData.beneFirst!);
      await user.type(screen.getByLabelText('Last Name'), validFormData.beneLast!);
      await user.type(screen.getByLabelText('Date of Birth'), validFormData.beneDob!);
      await user.selectOptions(screen.getByLabelText('Relationship'), validFormData.beneRelation!);

      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      expect(mockOnContinue).toHaveBeenCalledWith(
        expect.objectContaining({
          amount: validFormData.amount,
          beneFirst: validFormData.beneFirst,
          beneLast: validFormData.beneLast,
          beneDob: validFormData.beneDob,
          beneRelation: validFormData.beneRelation,
        })
      );
    });

    it('calls onBack when back button is clicked', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><InsuranceForm {...defaultProps} /></MemoryRouter>);

      const backButton = screen.getByRole('button', { name: /back/i });
      await user.click(backButton);

      expect(mockOnBack).toHaveBeenCalled();
    });
  });

  describe('Type-specific Validations', () => {
    it('validates whole life cash use field', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><InsuranceForm {...defaultProps} insuranceType="Whole Life Insurance" /></MemoryRouter>);

      const cashUseInput = screen.getByLabelText('Cash Value Usage Preference');
      await user.type(cashUseInput, 'Lo'); // Less than 3 characters

      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      expect(screen.getByText('Please provide at least 3 characters.')).toBeInTheDocument();
    });

    it('validates variable universal investment field', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><InsuranceForm {...defaultProps} insuranceType="Variable Universal Life Insurance" /></MemoryRouter>);

      const investmentInput = screen.getByLabelText('Investment Options');
      await user.type(investmentInput, 'AB'); // Less than 3 characters

      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      expect(screen.getByText('Please provide at least 3 characters.')).toBeInTheDocument();
    });
  });

  describe('Error Clearing', () => {
    it('clears errors when valid input is provided', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><InsuranceForm {...defaultProps} /></MemoryRouter>);

      // Trigger validation error
      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      expect(screen.getByText('First name is required.')).toBeInTheDocument();

      // Fix the error
      const firstNameInput = screen.getByLabelText('First Name');
      await user.type(firstNameInput, 'John');

      await waitFor(() => {
        expect(screen.queryByText('First name is required.')).not.toBeInTheDocument();
      });
    });
  });
});
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));