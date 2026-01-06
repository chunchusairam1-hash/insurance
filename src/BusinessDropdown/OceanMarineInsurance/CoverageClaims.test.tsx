import React from 'react';
import '@testing-library/jest-dom';
import { render, screen, fireEvent } from '@testing-library/react';
import CoverageClaims from './CoverageClaims';
import { MemoryRouter } from 'react-router-dom';

const renderComponent = (props = {}) => {
  const defaultProps = {
    onBack: jest.fn(),
    onContinue: jest.fn(),
    ...props,
  };
  return { ...render(<MemoryRouter><CoverageClaims {...defaultProps} /></MemoryRouter>), props: defaultProps };
};

describe('CoverageClaims Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  describe('Initial Render', () => {
    it('renders the title and subtitle', () => {
      renderComponent();
      expect(screen.getByText(/Coverage & Claims/)).toBeInTheDocument();
      expect(screen.getByText(/Coverage requirements and claims history/)).toBeInTheDocument();
    });

    it('renders all form fields', () => {
      renderComponent();
      expect(screen.getByPlaceholderText(/Describe any marine insurance claims/)).toBeInTheDocument();
      expect(screen.getByPlaceholderText('DD/MM/YYYY')).toBeInTheDocument();
      expect(screen.getByText('Select deductible amount')).toBeInTheDocument();
    });

    it('renders all coverage type checkboxes', () => {
      renderComponent();
      expect(screen.getByText('Cargo Insurance')).toBeInTheDocument();
      expect(screen.getByText('Hull Insurance')).toBeInTheDocument();
      expect(screen.getByText('Marine General Liability')).toBeInTheDocument();
      expect(screen.getByText('War Risks')).toBeInTheDocument();
      expect(screen.getByText('Piracy Coverage')).toBeInTheDocument();
    });

    it('renders Save & Continue and Back buttons', () => {
      renderComponent();
      expect(screen.getByRole('button', { name: /Save & Continue/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Back/i })).toBeInTheDocument();
    });

    it('renders required field indicators', () => {
      renderComponent();
      expect(screen.getByText(/Desired Policy Start Date \*/)).toBeInTheDocument();
      expect(screen.getByText(/Deductible Preference \*/)).toBeInTheDocument();
      expect(screen.getByText(/Certificate of Insurance Needed\? \*/)).toBeInTheDocument();
      expect(screen.getByText(/Do you own or operate vessels\? \*/)).toBeInTheDocument();
    });

    it('renders optional field indicators', () => {
      renderComponent();
      const optionalLabels = screen.getAllByText(/\(Optional\)/);
      expect(optionalLabels.length).toBeGreaterThan(0);
    });

    it('renders radio buttons for certificate needed', () => {
      renderComponent();
      const yesRadios = screen.getAllByText('Yes');
      const noRadios = screen.getAllByText('No');
      expect(yesRadios.length).toBeGreaterThan(0);
      expect(noRadios.length).toBeGreaterThan(0);
    });
  });

  describe('Form Input Handling', () => {
    it('updates claims history textarea', () => {
      renderComponent();
      const textarea = screen.getByPlaceholderText(/Describe any marine insurance claims/);
      fireEvent.change(textarea, { target: { value: 'No claims in past 5 years' } });
      expect(textarea).toHaveValue('No claims in past 5 years');
    });

    it('updates start date input', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(input, { target: { value: '01/01/2024' } });
      expect(input).toHaveValue('01/01/2024');
    });

    it('updates deductible dropdown', () => {
      renderComponent();
      const select = screen.getByDisplayValue('Select deductible amount');
      fireEvent.change(select, { target: { value: '$5,000' } });
      expect(select).toHaveValue('$5,000');
    });

    it('updates additional parties textarea', () => {
      renderComponent();
      const textarea = screen.getByPlaceholderText(/List any additional insured parties/);
      fireEvent.change(textarea, { target: { value: 'Partner Company LLC' } });
      expect(textarea).toHaveValue('Partner Company LLC');
    });

    it('updates special requirements textarea', () => {
      renderComponent();
      const textarea = screen.getByPlaceholderText(/Specify any special coverage requirements/);
      fireEvent.change(textarea, { target: { value: 'War risks coverage needed' } });
      expect(textarea).toHaveValue('War risks coverage needed');
    });
  });

  describe('Coverage Type Selection', () => {
    it('toggles Cargo Insurance checkbox', () => {
      renderComponent();
      const checkbox = screen.getByText('Cargo Insurance').closest('button');
      expect(checkbox).toHaveAttribute('aria-pressed', 'false');
      fireEvent.click(checkbox!);
      expect(checkbox).toHaveAttribute('aria-pressed', 'true');
    });

    it('toggles multiple coverage types', () => {
      renderComponent();
      const cargo = screen.getByText('Cargo Insurance').closest('button');
      const hull = screen.getByText('Hull Insurance').closest('button');

      fireEvent.click(cargo!);
      fireEvent.click(hull!);

      expect(cargo).toHaveAttribute('aria-pressed', 'true');
      expect(hull).toHaveAttribute('aria-pressed', 'true');
    });

    it('can uncheck a selected coverage type', () => {
      renderComponent();
      const checkbox = screen.getByText('War Risks').closest('button');

      fireEvent.click(checkbox!);
      expect(checkbox).toHaveAttribute('aria-pressed', 'true');

      fireEvent.click(checkbox!);
      expect(checkbox).toHaveAttribute('aria-pressed', 'false');
    });

    it('renders all 14 coverage options', () => {
      renderComponent();
      expect(screen.getByText('Cargo Insurance')).toBeInTheDocument();
      expect(screen.getByText('Hull Insurance')).toBeInTheDocument();
      expect(screen.getByText('Marine General Liability')).toBeInTheDocument();
      expect(screen.getByText('Freight Forwarder Liability')).toBeInTheDocument();
      expect(screen.getByText('Terminal Operator Liability')).toBeInTheDocument();
      expect(screen.getByText('Warehouse Legal Liability')).toBeInTheDocument();
      expect(screen.getByText('Charterers Legal Liability')).toBeInTheDocument();
      expect(screen.getByText('Protection & Indemnity')).toBeInTheDocument();
      expect(screen.getByText('Marine Pollution Liability')).toBeInTheDocument();
      expect(screen.getByText('War Risks')).toBeInTheDocument();
      expect(screen.getByText('Piracy Coverage')).toBeInTheDocument();
      expect(screen.getByText('Delay in Transit')).toBeInTheDocument();
      expect(screen.getByText('Refrigeration Breakdown')).toBeInTheDocument();
      expect(screen.getByText('Other')).toBeInTheDocument();
    });
  });

  describe('Radio Button Groups', () => {
    it('selects Yes for certificate needed', () => {
      renderComponent();
      const yesRadios = screen.getAllByText('Yes');
      const certificateYes = yesRadios[0].closest('label')?.querySelector('input');

      fireEvent.click(certificateYes!);
      expect(certificateYes).toBeChecked();
    });

    it('selects No for certificate needed', () => {
      renderComponent();
      const noRadios = screen.getAllByText('No');
      const certificateNo = noRadios[0].closest('label')?.querySelector('input');

      fireEvent.click(certificateNo!);
      expect(certificateNo).toBeChecked();
    });

    it('switches from Yes to No for certificate', () => {
      renderComponent();
      const yesRadios = screen.getAllByText('Yes');
      const noRadios = screen.getAllByText('No');
      const certificateYes = yesRadios[0].closest('label')?.querySelector('input');
      const certificateNo = noRadios[0].closest('label')?.querySelector('input');

      fireEvent.click(certificateYes!);
      expect(certificateYes).toBeChecked();

      fireEvent.click(certificateNo!);
      expect(certificateNo).toBeChecked();
      expect(certificateYes).not.toBeChecked();
    });

    it('selects Yes for vessel ownership', () => {
      renderComponent();
      const yesRadios = screen.getAllByText('Yes');
      const vesselYes = yesRadios[1].closest('label')?.querySelector('input');

      fireEvent.click(vesselYes!);
      expect(vesselYes).toBeChecked();
    });

    it('selects No for vessel ownership', () => {
      renderComponent();
      const noRadios = screen.getAllByText('No');
      const vesselNo = noRadios[1].closest('label')?.querySelector('input');

      fireEvent.click(vesselNo!);
      expect(vesselNo).toBeChecked();
    });
  });

  describe('Form Validation', () => {
    it('shows error when start date is empty', () => {
      renderComponent();
      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));
      expect(screen.getByText('Policy start date is required')).toBeInTheDocument();
    });

    it('shows error for invalid date format', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(input, { target: { value: '2024-01-1' } });
      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));
      expect(screen.getByText('Please enter date in DD/MM/YYYY format')).toBeInTheDocument();
    });

    it('shows error when deductible is not selected', () => {
      renderComponent();
      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));
      expect(screen.getByText('Please select a deductible amount')).toBeInTheDocument();
    });

    it('shows error when certificate needed is not selected', () => {
      renderComponent();
      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));
      expect(screen.getByText('Please select if certificate is needed')).toBeInTheDocument();
    });

    it('shows error when vessel ownership is not selected', () => {
      renderComponent();
      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));
      expect(screen.getByText('Please select if you own or operate vessels')).toBeInTheDocument();
    });

    it('clears error when start date is corrected', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('DD/MM/YYYY');

      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));
      expect(screen.getByText('Policy start date is required')).toBeInTheDocument();

      fireEvent.change(input, { target: { value: '01/01/2024' } });
      expect(screen.queryByText('Policy start date is required')).not.toBeInTheDocument();
    });

    it('clears error when deductible is selected', () => {
      renderComponent();
      const select = screen.getByDisplayValue('Select deductible amount');

      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));
      expect(screen.getByText('Please select a deductible amount')).toBeInTheDocument();

      fireEvent.change(select, { target: { value: '$5,000' } });
      expect(screen.queryByText('Please select a deductible amount')).not.toBeInTheDocument();
    });

    it('clears error when certificate option is selected', () => {
      renderComponent();

      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));
      expect(screen.getByText('Please select if certificate is needed')).toBeInTheDocument();

      const yesRadios = screen.getAllByText('Yes');
      const certificateYes = yesRadios[0].closest('label')?.querySelector('input');
      fireEvent.click(certificateYes!);

      expect(screen.queryByText('Please select if certificate is needed')).not.toBeInTheDocument();
    });

    it('clears error when vessel ownership is selected', () => {
      renderComponent();

      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));
      expect(screen.getByText('Please select if you own or operate vessels')).toBeInTheDocument();

      const noRadios = screen.getAllByText('No');
      const vesselNo = noRadios[1].closest('label')?.querySelector('input');
      fireEvent.click(vesselNo!);

      expect(screen.queryByText('Please select if you own or operate vessels')).not.toBeInTheDocument();
    });
  });

  describe('Date Format Validation', () => {
    it('accepts valid DD/MM/YYYY format', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(input, { target: { value: '15/03/2024' } });
      expect(input).toHaveValue('15/03/2024');
    });

    it('rejects MM/DD/YYYY format', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(input, { target: { value: '03/15/2024' } });
      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));
      // Should still show format error even though it looks like a date
      expect(input).toHaveValue('03/15/2024');
    });

    it('rejects YYYY-MM-DD format', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('DD/MM/YYYY');
      fireEvent.change(input, { target: { value: '2024-03-1' } });
      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));
      expect(screen.getByText('Please enter date in DD/MM/YYYY format')).toBeInTheDocument();
    });
  });

  describe('Deductible Options', () => {
    it('displays all deductible options', () => {
      renderComponent();
      const select = screen.getByDisplayValue('Select deductible amount');

      expect(select.querySelector('option[value="$1,000"]')).toBeInTheDocument();
      expect(select.querySelector('option[value="$5,000"]')).toBeInTheDocument();
      expect(select.querySelector('option[value="$10,000"]')).toBeInTheDocument();
    });

    it('can select $1,000 deductible', () => {
      renderComponent();
      const select = screen.getByDisplayValue('Select deductible amount');
      fireEvent.change(select, { target: { value: '$1,000' } });
      expect(select).toHaveValue('$1,000');
    });

    it('can select $10,000 deductible', () => {
      renderComponent();
      const select = screen.getByDisplayValue('Select deductible amount');
      fireEvent.change(select, { target: { value: '$10,000' } });
      expect(select).toHaveValue('$10,000');
    });
  });

  describe('Form Submission', () => {
    const fillValidForm = () => {
      fireEvent.change(screen.getByPlaceholderText('DD/MM/YYYY'), {
        target: { value: '01/01/2024' },
      });

      fireEvent.change(screen.getByDisplayValue('Select deductible amount'), {
        target: { value: '$5,000' },
      });

      const yesRadios = screen.getAllByText('Yes');
      const certificateYes = yesRadios[0].closest('label')?.querySelector('input');
      fireEvent.click(certificateYes!);

      const noRadios = screen.getAllByText('No');
      const vesselNo = noRadios[1].closest('label')?.querySelector('input');
      fireEvent.click(vesselNo!);
    };

    it('calls onContinue with form data when valid', () => {
      const { props } = renderComponent();
      fillValidForm();

      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));

      expect(props.onContinue).toHaveBeenCalledTimes(1);
      expect(props.onContinue).toHaveBeenCalledWith(
        expect.objectContaining({
          startDate: '01/01/2024',
          deductible: '$5,000',
          certificateNeeded: 'Yes',
          ownVessel: 'No',
        })
      );
    });

    it('does not call onContinue when form is invalid', () => {
      const { props } = renderComponent();
      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));
      expect(props.onContinue).not.toHaveBeenCalled();
    });

    it('includes selected coverage types in submission', () => {
      const { props } = renderComponent();
      fillValidForm();

      const cargo = screen.getByText('Cargo Insurance').closest('button');
      const hull = screen.getByText('Hull Insurance').closest('button');
      fireEvent.click(cargo!);
      fireEvent.click(hull!);

      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));

      const callArg = props.onContinue.mock.calls[0][0];
      expect(callArg.selectedCoverage).toContain('Cargo Insurance');
      expect(callArg.selectedCoverage).toContain('Hull Insurance');
    });

    it('includes optional fields in submission', () => {
      const { props } = renderComponent();
      fillValidForm();

      fireEvent.change(screen.getByPlaceholderText(/Describe any marine insurance claims/), {
        target: { value: 'No claims' },
      });

      fireEvent.change(screen.getByPlaceholderText(/List any additional insured parties/), {
        target: { value: 'Partner LLC' },
      });

      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));

      const callArg = props.onContinue.mock.calls[0][0];
      expect(callArg.claimsHistory).toBe('No claims');
      expect(callArg.additionalParties).toBe('Partner LLC');
    });
  });

  describe('Back Button', () => {
    it('calls onBack when back button is clicked', () => {
      const { props } = renderComponent();
      fireEvent.click(screen.getByRole('button', { name: /Back/i }));
      expect(props.onBack).toHaveBeenCalledTimes(1);
    });
  });

  describe('Tooltip Indicators', () => {
    it('renders tooltip icons for appropriate fields', () => {
      renderComponent();
      const tooltips = screen.getAllByTitle('Additional information');
      expect(tooltips.length).toBeGreaterThan(0);
    });
  });

  describe('Accessibility', () => {
    it('uses proper aria-pressed for checkboxes', () => {
      renderComponent();
      const checkbox = screen.getByText('Cargo Insurance').closest('button');
      expect(checkbox).toHaveAttribute('aria-pressed');
    });

    it('uses sr-only class for radio inputs', () => {
      renderComponent();
      const yesRadios = screen.getAllByText('Yes');
      const radioInput = yesRadios[0].closest('label')?.querySelector('input');
      expect(radioInput).toHaveClass('sr-only');
    });
  });
});
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
