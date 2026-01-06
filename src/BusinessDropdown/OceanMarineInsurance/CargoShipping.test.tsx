import React from 'react';
import '@testing-library/jest-dom';

import { render, screen, fireEvent } from '@testing-library/react';
import CargoShipping from './CargoShipping';
import { MemoryRouter } from 'react-router-dom';

const renderComponent = (props = { /* Empty block */ }) => {
  const defaultProps = {
    onBack: jest.fn(),
    onContinue: jest.fn(),
    ...props,
  };
  return { ...render(<MemoryRouter><CargoShipping {...defaultProps} /></MemoryRouter>), props: defaultProps };
};

describe('CargoShipping Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  describe('Initial Render', () => {
    it('renders the title and subtitle', () => {
      renderComponent();
      expect(screen.getByText(/Goods, vessels, and shipping information/)).toBeInTheDocument();
      const heading = screen.getByRole('heading', { level: 1 });
      expect(heading).toHaveTextContent('Cargo');
      expect(heading).toHaveTextContent('Shipping');
    });

    it('renders all currency fields with default values', () => {
      renderComponent();
      expect(screen.getByDisplayValue('15')).toBeInTheDocument();
      expect(screen.getByDisplayValue('250,000')).toBeInTheDocument();
      expect(screen.getByDisplayValue('90,000')).toBeInTheDocument();
    });

    it('renders all required field labels', () => {
      renderComponent();
      expect(screen.getByText(/Value per Shipment \*/)).toBeInTheDocument();
      expect(screen.getByText(/Annual Cargo Value \*/)).toBeInTheDocument();
      expect(screen.getByText(/Max Value Single Shipment \*/)).toBeInTheDocument();
      expect(screen.getByText(/Number of Shipments per Year \*/)).toBeInTheDocument();
    });

    it('renders all shipping method checkboxes', () => {
      renderComponent();
      expect(screen.getByText('Ocean Vessel')).toBeInTheDocument();
      expect(screen.getByText('Inland Transit')).toBeInTheDocument();
      expect(screen.getByText('Air Freight')).toBeInTheDocument();
      expect(screen.getByText('Rail')).toBeInTheDocument();
      expect(screen.getByText('Truck/Road Transport')).toBeInTheDocument();
      expect(screen.getByText('Intermodal')).toBeInTheDocument();
      expect(screen.getByText('Barge')).toBeInTheDocument();
      expect(screen.getByText('Pipeline')).toBeInTheDocument();
      expect(screen.getByText('Courier Services')).toBeInTheDocument();
    });

    it('renders Save & Continue and Back buttons', () => {
      renderComponent();
      expect(screen.getByRole('button', { name: /Save & Continue/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Back/i })).toBeInTheDocument();
    });

    it('renders optional vessel information field', () => {
      renderComponent();
      expect(screen.getByText(/Vessel Information/)).toBeInTheDocument();
      expect(screen.getByText(/\(Optional\)/)).toBeInTheDocument();
    });

    it('renders Yes/No group for vessel ownership', () => {
      renderComponent();
      expect(screen.getByText(/Do you own the vessel\?/)).toBeInTheDocument();
      const yesButtons = screen.getAllByText('Yes');
      const noButtons = screen.getAllByText('No');
      expect(yesButtons.length).toBeGreaterThan(0);
      expect(noButtons.length).toBeGreaterThan(0);
    });
  });

  describe('Form Input Handling', () => {
    it('updates value per shipment field', () => {
      renderComponent();
      const input = screen.getByDisplayValue('15');
      fireEvent.change(input, { target: { value: '20000' } });
      expect(input).toHaveValue('20,000');
    });

    it('updates annual cargo value field', () => {
      renderComponent();
      const input = screen.getByDisplayValue('250,000');
      fireEvent.change(input, { target: { value: '500000' } });
      expect(input).toHaveValue('500,000');
    });

    it('updates max single shipment field', () => {
      renderComponent();
      const input = screen.getByDisplayValue('90,000');
      fireEvent.change(input, { target: { value: '100000' } });
      expect(input).toHaveValue('100,000');
    });

    it('updates shipments per year field', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('Enter number of shipments');
      fireEvent.change(input, { target: { value: '50' } });
      expect(input).toHaveValue('50');
    });

    it('updates countries of origin field', () => {
      renderComponent();
      const input = screen.getByDisplayValue('USA, Canada, Mexico');
      fireEvent.change(input, { target: { value: 'USA, UK' } });
      expect(input).toHaveValue('USA, UK');
    });

    it('updates countries of destination dropdown', () => {
      renderComponent();
      const select = screen.getByDisplayValue('Select destination');
      fireEvent.change(select, { target: { value: 'EU Countries' } });
      expect(select).toHaveValue('EU Countries');
    });

    it('updates packaging type dropdown', () => {
      renderComponent();
      const select = screen.getByDisplayValue('Select packing type');
      fireEvent.change(select, { target: { value: 'Pallets' } });
      expect(select).toHaveValue('Pallets');
    });

    it('updates vessel information field', () => {
      renderComponent();
      const input = screen.getByPlaceholderText(/Enter vessel names/);
      fireEvent.change(input, { target: { value: 'SS Marine Vessel' } });
      expect(input).toHaveValue('SS Marine Vessel');
    });

    it('updates goods description textarea', () => {
      renderComponent();
      const textarea = screen.getByPlaceholderText(/Provide detailed description/);
      fireEvent.change(textarea, { target: { value: 'Electronics and computer parts' } });
      expect(textarea).toHaveValue('Electronics and computer parts');
    });
  });

  describe('Shipping Methods Selection', () => {
    it('toggles Ocean Vessel checkbox', () => {
      renderComponent();
      const checkbox = screen.getByText('Ocean Vessel').closest('button');
      expect(checkbox).toHaveAttribute('aria-pressed', 'false');
      fireEvent.click(checkbox!);
      expect(checkbox).toHaveAttribute('aria-pressed', 'true');
    });

    it('toggles multiple shipping methods', () => {
      renderComponent();
      const oceanVessel = screen.getByText('Ocean Vessel').closest('button');
      const airFreight = screen.getByText('Air Freight').closest('button');

      fireEvent.click(oceanVessel!);
      fireEvent.click(airFreight!);

      expect(oceanVessel).toHaveAttribute('aria-pressed', 'true');
      expect(airFreight).toHaveAttribute('aria-pressed', 'true');
    });

    it('can uncheck a selected shipping method', () => {
      renderComponent();
      const checkbox = screen.getByText('Rail').closest('button');

      fireEvent.click(checkbox!);
      expect(checkbox).toHaveAttribute('aria-pressed', 'true');

      fireEvent.click(checkbox!);
      expect(checkbox).toHaveAttribute('aria-pressed', 'false');
    });
  });

  describe('Yes/No Group for Vessel Ownership', () => {
    it('selects Yes for vessel ownership', () => {
      renderComponent();
      const yesButtons = screen.getAllByText('Yes');
      const vesselYesButton = yesButtons[0];

      fireEvent.click(vesselYesButton);
      expect(vesselYesButton.closest('button')).toHaveAttribute('aria-pressed', 'true');
    });

    it('selects No for vessel ownership', () => {
      renderComponent();
      const noButtons = screen.getAllByText('No');
      const vesselNoButton = noButtons[0];

      fireEvent.click(vesselNoButton);
      expect(vesselNoButton.closest('button')).toHaveAttribute('aria-pressed', 'true');
    });

    it('switches from Yes to No', () => {
      renderComponent();
      const yesButtons = screen.getAllByText('Yes');
      const noButtons = screen.getAllByText('No');

      fireEvent.click(yesButtons[0]);
      expect(yesButtons[0].closest('button')).toHaveAttribute('aria-pressed', 'true');

      fireEvent.click(noButtons[0]);
      expect(noButtons[0].closest('button')).toHaveAttribute('aria-pressed', 'true');
      expect(yesButtons[0].closest('button')).toHaveAttribute('aria-pressed', 'false');
    });
  });

  describe('Form Validation', () => {
    it('shows error when value per shipment is empty', () => {
      renderComponent();
      const input = screen.getByDisplayValue('15');
      fireEvent.change(input, { target: { value: '' } });
      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));
      expect(screen.getByText('Value per shipment is required')).toBeInTheDocument();
    });

    it('shows error for invalid value per shipment', () => {
      renderComponent();
      const input = screen.getByDisplayValue('15');
      fireEvent.change(input, { target: { value: '0' } });
      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));
      expect(screen.getByText(/Please enter a valid amount greater than 0/)).toBeInTheDocument();
    });

    it('shows error when annual cargo value is empty', () => {
      renderComponent();
      const input = screen.getByDisplayValue('250,000');
      fireEvent.change(input, { target: { value: '' } });
      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));
      expect(screen.getByText('Annual cargo value is required')).toBeInTheDocument();
    });

    it('shows error when max single shipment is empty', () => {
      renderComponent();
      const input = screen.getByDisplayValue('90,000');
      fireEvent.change(input, { target: { value: '' } });
      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));
      expect(screen.getByText('Max single shipment value is required')).toBeInTheDocument();
    });

    it('shows error when shipments per year is empty', () => {
      renderComponent();
      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));
      expect(screen.getByText('Number of shipments per year is required')).toBeInTheDocument();
    });

    it('shows error when no shipping method is selected', () => {
      renderComponent();
      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));
      expect(screen.getByText('Please select at least one shipping method')).toBeInTheDocument();
    });

    it('shows error when countries of origin is empty', () => {
      renderComponent();
      const input = screen.getByDisplayValue('USA, Canada, Mexico');
      fireEvent.change(input, { target: { value: '' } });
      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));
      expect(screen.getByText('Countries of origin is required')).toBeInTheDocument();
    });

    it('shows error when countries of destination is not selected', () => {
      renderComponent();
      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));
      expect(screen.getByText('Countries of destination is required')).toBeInTheDocument();
    });

    it('shows error when packaging type is not selected', () => {
      renderComponent();
      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));
      expect(screen.getByText('Packaging type selection is required')).toBeInTheDocument();
    });

    it('shows error when goods description is empty', () => {
      renderComponent();
      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));
      expect(screen.getByText('Description of goods is required')).toBeInTheDocument();
    });

    it('shows error when goods description is too short', () => {
      renderComponent();
      const textarea = screen.getByPlaceholderText(/Provide detailed description/);
      fireEvent.change(textarea, { target: { value: 'Short' } });
      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));
      expect(screen.getByText(/Please provide a more detailed description/)).toBeInTheDocument();
    });

    it('clears error when field is corrected', () => {
      renderComponent();
      const input = screen.getByDisplayValue('15');
      fireEvent.change(input, { target: { value: '' } });
      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));
      expect(screen.getByText('Value per shipment is required')).toBeInTheDocument();

      fireEvent.change(input, { target: { value: '25000' } });
      expect(screen.queryByText('Value per shipment is required')).not.toBeInTheDocument();
    });

    it('clears shipping methods error when a method is selected', () => {
      renderComponent();
      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));
      expect(screen.getByText('Please select at least one shipping method')).toBeInTheDocument();

      const oceanVessel = screen.getByText('Ocean Vessel').closest('button');
      fireEvent.click(oceanVessel!);
      expect(screen.queryByText('Please select at least one shipping method')).not.toBeInTheDocument();
    });
  });

  describe('Validation Edge Cases', () => {
    it('validates value per shipment is not too large', () => {
      renderComponent();
      const input = screen.getByDisplayValue('15');
      fireEvent.change(input, { target: { value: '20000000' } });
      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));
      expect(screen.getByText(/Amount seems too large/)).toBeInTheDocument();
    });

    it('validates annual cargo value is not too large', () => {
      renderComponent();
      const input = screen.getByDisplayValue('250,000');
      fireEvent.change(input, { target: { value: '2000000000' } });
      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));
      expect(screen.getByText(/Amount seems too large/)).toBeInTheDocument();
    });

    it('validates shipments per year is not too large', () => {
      renderComponent();
      const input = screen.getByPlaceholderText('Enter number of shipments');
      fireEvent.change(input, { target: { value: '15000' } });
      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));
      expect(screen.getByText(/Number seems too large/)).toBeInTheDocument();
    });

    it('validates goods description is not too long', () => {
      renderComponent();
      const textarea = screen.getByPlaceholderText(/Provide detailed description/);
      const longText = 'a'.repeat(1001);
      fireEvent.change(textarea, { target: { value: longText } });
      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));
      expect(screen.getByText(/Description is too long/)).toBeInTheDocument();
    });

    it('accepts valid goods description with minimum length', () => {
      renderComponent();
      const textarea = screen.getByPlaceholderText(/Provide detailed description/);
      fireEvent.change(textarea, { target: { value: 'Electronics' } });
      expect(textarea).toHaveValue('Electronics');
    });

    it('validates countries of origin minimum length', () => {
      renderComponent();
      const input = screen.getByDisplayValue('USA, Canada, Mexico');
      fireEvent.change(input, { target: { value: 'A' } });
      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));
      expect(screen.getByText(/Please provide valid country names/)).toBeInTheDocument();
    });
  });

  describe('Form Submission', () => {
    const fillValidForm = () => {
      // Keep default values for currency fields
      fireEvent.change(screen.getByPlaceholderText('Enter number of shipments'), {
        target: { value: '50' },
      });

      // Select shipping method
      const oceanVessel = screen.getByText('Ocean Vessel').closest('button');
      fireEvent.click(oceanVessel!);

      // Select destination
      fireEvent.change(screen.getByDisplayValue('Select destination'), {
        target: { value: 'EU Countries' },
      });

      // Select packaging
      fireEvent.change(screen.getByDisplayValue('Select packing type'), {
        target: { value: 'Pallets' },
      });

      // Fill description
      fireEvent.change(screen.getByPlaceholderText(/Provide detailed description/), {
        target: { value: 'Electronics and computer hardware components' },
      });
    };

    it('calls onContinue with form data when valid', () => {
      const { props } = renderComponent();
      fillValidForm();

      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));

      expect(props.onContinue).toHaveBeenCalledTimes(1);
      expect(props.onContinue).toHaveBeenCalledWith(
        expect.objectContaining({
          valuePerShipment: '15',
          annualCargoValue: '250,000',
          maxSingleShipment: '90,000',
          shipmentsPerYear: '50',
          countriesDestination: 'EU Countries',
          packagingType: 'Pallets',
          goodsDescription: 'Electronics and computer hardware components',
        })
      );
    });

    it('does not call onContinue when form is invalid', () => {
      const { props } = renderComponent();
      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));
      expect(props.onContinue).not.toHaveBeenCalled();
    });

    it('includes shipping methods in submission data', () => {
      const { props } = renderComponent();
      fillValidForm();

      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));

      const callArg = props.onContinue.mock.calls[0][0];
      expect(callArg.shippingMethods['Ocean Vessel']).toBe(true);
    });

    it('includes vessel ownership in submission data', () => {
      const { props } = renderComponent();
      fillValidForm();

      const yesButtons = screen.getAllByText('Yes');
      fireEvent.click(yesButtons[0]);

      fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));

      const callArg = props.onContinue.mock.calls[0][0];
      expect(callArg.ownVessel).toBe(true);
    });
  });

  describe('Back Button', () => {
    it('calls onBack when back button is clicked', () => {
      const { props } = renderComponent();
      fireEvent.click(screen.getByRole('button', { name: /Back/i }));
      expect(props.onBack).toHaveBeenCalledTimes(1);
    });
  });

  describe('Dropdown Options', () => {
    it('displays all destination options', () => {
      renderComponent();
      const select = screen.getByDisplayValue('Select destination');

      expect(select.querySelector('option[value="Russia, Ukraine, Belarus"]')).toBeInTheDocument();
      expect(select.querySelector('option[value="EU Countries"]')).toBeInTheDocument();
      expect(select.querySelector('option[value="Middle East"]')).toBeInTheDocument();
      expect(select.querySelector('option[value="South America"]')).toBeInTheDocument();
      expect(select.querySelector('option[value="Asia Pacific"]')).toBeInTheDocument();
    });

    it('displays all packaging options', () => {
      renderComponent();
      const select = screen.getByDisplayValue('Select packing type');

      expect(select.querySelector('option[value="Cartons"]')).toBeInTheDocument();
      expect(select.querySelector('option[value="Crates"]')).toBeInTheDocument();
      expect(select.querySelector('option[value="Drums"]')).toBeInTheDocument();
      expect(select.querySelector('option[value="Pallets"]')).toBeInTheDocument();
      expect(select.querySelector('option[value="Bulk"]')).toBeInTheDocument();
      expect(select.querySelector('option[value="Containers"]')).toBeInTheDocument();
    });
  });
});
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
