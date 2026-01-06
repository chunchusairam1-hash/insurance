import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import SubmitPage from './SubmitPage';
import { MemoryRouter } from 'react-router-dom';

// Mock useNavigate
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

// Mock FinalStepConditions
jest.mock('../../../../components/FinalStepConditions', () => ({
  __esModule: true,
  default: ({ agreeConsent, agreeHipaa, onChangeConsent, onChangeHipaa }: any) =>
    require('react').createElement('div', null, [
      require('react').createElement('input', {
        key: 'consent',
        type: 'checkbox',
        "data-testid": "consent-checkbox",
        checked: agreeConsent,
        onChange: (e: any) => onChangeConsent(e.target.checked)
      }),
      require('react').createElement('input', {
        key: 'hipaa',
        type: 'checkbox',
        "data-testid": "hipaa-checkbox",
        checked: agreeHipaa,
        onChange: (e: any) => onChangeHipaa(e.target.checked)
      })
    ])
}));

describe('SubmitPage', () => {
  const mockOnBack = jest.fn();
  const mockOnContinue = jest.fn();
  const mockOnEditBusiness = jest.fn();
  const mockOnEditDataTech = jest.fn();
  const mockOnEditCybersecurity = jest.fn();
  const mockOnEditCoverage = jest.fn();

  const defaultProps = {
    onBack: mockOnBack,
    onContinue: mockOnContinue,
    onSetStep: jest.fn(),
    onEditBusiness: mockOnEditBusiness,
    onEditDataTech: mockOnEditDataTech,
    onEditCybersecurity: mockOnEditCybersecurity,
    onEditCoverage: mockOnEditCoverage,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  const renderComponent = (props = {}) => {
    return render(
      <MemoryRouter>
        <SubmitPage {...defaultProps} {...props} />
      </MemoryRouter>
    );
  };

  test('renders review sections with mock data by default', () => {
    renderComponent();

    expect(screen.getByRole('heading', { name: /Consent & Submit/i })).toBeInTheDocument();
    expect(screen.getByText('Business Information')).toBeInTheDocument();
    expect(screen.getByText('Data & Technology')).toBeInTheDocument();
    expect(screen.getByText('Cybersecurity Measures')).toBeInTheDocument();
    expect(screen.getByText('Coverage Preferences')).toBeInTheDocument();

    // Check some mock data
    expect(screen.getByText('Transnational AI')).toBeInTheDocument();
    expect(screen.getByText('Vijay Kolla')).toBeInTheDocument();
  });

  test('renders provided form data', () => {
    const formData = {
      businessInfo: { businessName: 'Custom Corp', establishedYear: '2020', contactName: 'Jane Doe' },
    };
    renderComponent({ formData });

    expect(screen.getByText('Custom Corp')).toBeInTheDocument();
    expect(screen.getByText('(2020)')).toBeInTheDocument();
    expect(screen.getByText('Jane Doe')).toBeInTheDocument();
  });

  test('submit button is disabled until both checkboxes are checked', () => {
    renderComponent();

    const submitBtn = screen.getByRole('button', { name: /Consent & Submit/i });
    expect(submitBtn).toBeDisabled();

    fireEvent.click(screen.getByTestId('consent-checkbox'));
    expect(submitBtn).toBeDisabled();

    fireEvent.click(screen.getByTestId('hipaa-checkbox'));
    expect(submitBtn).not.toBeDisabled();
  });

  test('calls onContinue and navigates on submit', () => {
    renderComponent();

    fireEvent.click(screen.getByTestId('consent-checkbox'));
    fireEvent.click(screen.getByTestId('hipaa-checkbox'));

    fireEvent.click(screen.getByRole('button', { name: /Consent & Submit/i }));

    expect(mockOnContinue).toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalledWith(
      expect.stringContaining('/insurance/cyber-quote-submitted?type=cyber')
    );
  });

  test('calls edit handlers', () => {
    renderComponent();

    const editBtns = screen.getAllByRole('button', { name: /Edit/i });

    fireEvent.click(editBtns[0]);
    expect(mockOnEditBusiness).toHaveBeenCalled();

    fireEvent.click(editBtns[1]);
    expect(mockOnEditDataTech).toHaveBeenCalled();

    fireEvent.click(editBtns[2]);
    expect(mockOnEditCybersecurity).toHaveBeenCalled();

    fireEvent.click(editBtns[3]);
    expect(mockOnEditCoverage).toHaveBeenCalled();
  });

  test('calls onBack when back button is clicked', () => {
    renderComponent();
    fireEvent.click(screen.getByRole('button', { name: /Back/i }));
    expect(mockOnBack).toHaveBeenCalled();
  });
});
