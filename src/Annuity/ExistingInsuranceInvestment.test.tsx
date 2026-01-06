import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import ExistingInsuranceInvestment from './ExistingInsuranceInvestment';
import { MemoryRouter } from 'react-router-dom';

// Mock lucide-react
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop)}-icon`, ...props });
  }
}));

// Mock crypto.randomUUID with unique IDs
let mockIdCounter = 0;
Object.defineProperty(global, 'crypto', {
  value: {
    randomUUID: jest.fn(() => `test-uuid-${++mockIdCounter}`),
  },
});

describe('ExistingInsuranceInvestment', () => {
  // Basic Rendering Tests
  describe('Rendering', () => {
    it('renders with default state', () => {
      render(<MemoryRouter><ExistingInsuranceInvestment /></MemoryRouter>);

      expect(screen.getByRole('heading', { name: 'Existing Insurance & Investment Information' })).toBeInTheDocument();
      expect(screen.getByText('Do you currently have any existing annuities?')).toBeInTheDocument();
      expect(screen.getByText('Are you interested in exploring other insurance products as well?')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /continue/i })).toBeInTheDocument();
    });

    it('renders back button when onBack is provided', () => {
      const onBack = jest.fn();
      render(<MemoryRouter><ExistingInsuranceInvestment onBack={onBack} /></MemoryRouter>);

      expect(screen.getByRole('button', { name: /back/i })).toBeInTheDocument();
    });

    it('does not render back button when onBack is not provided', () => {
      render(<MemoryRouter><ExistingInsuranceInvestment /></MemoryRouter>);

      expect(screen.queryByRole('button', { name: /back/i })).not.toBeInTheDocument();
    });

    it('renders default annuity card when hasExisting is true', () => {
      render(<MemoryRouter><ExistingInsuranceInvestment /></MemoryRouter>);

      expect(screen.getByText('Annuity 1')).toBeInTheDocument();
      expect(screen.getByLabelText('Type')).toBeInTheDocument();
      expect(screen.getByLabelText('Issuer')).toBeInTheDocument();
      expect(screen.getByLabelText('Value ($)')).toBeInTheDocument();
      expect(screen.getByLabelText('Duration')).toBeInTheDocument();
    });

    it('renders product checkboxes when exploreOther is true', () => {
      render(<MemoryRouter><ExistingInsuranceInvestment /></MemoryRouter>);

      expect(screen.getByRole('checkbox', { name: 'Life Insurance' })).toBeInTheDocument();
      expect(screen.getByRole('checkbox', { name: 'Long-Term Care' })).toBeInTheDocument();
      expect(screen.getByRole('checkbox', { name: 'Disability Insurance' })).toBeInTheDocument();
      expect(screen.getByRole('checkbox', { name: 'Other' })).toBeInTheDocument();
    });
  });

  // Yes/No Toggle Tests
  describe('Yes/No Toggles', () => {
    it('toggles existing annuities question', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ExistingInsuranceInvestment /></MemoryRouter>);

      // Initially Yes is selected
      expect(screen.getByText('Annuity 1')).toBeInTheDocument();

      // Click No
      const noButton = screen.getAllByText('No')[0];
      await user.click(noButton);

      // Annuity card should be hidden
      expect(screen.queryByText('Annuity 1')).not.toBeInTheDocument();

      // Click Yes again
      const yesButton = screen.getAllByText('Yes')[0];
      await user.click(yesButton);

      // Annuity card should be visible again
      expect(screen.getByText('Annuity 1')).toBeInTheDocument();
    });

    it('toggles explore other products question', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ExistingInsuranceInvestment /></MemoryRouter>);

      // Initially Yes is selected and products are visible
      expect(screen.getByRole('checkbox', { name: 'Life Insurance' })).toBeInTheDocument();

      // Click No for explore other
      const noButtons = screen.getAllByText('No');
      await user.click(noButtons[1]); // Second No button is for explore other

      // Product checkboxes should be hidden
      expect(screen.queryByRole('checkbox', { name: 'Life Insurance' })).not.toBeInTheDocument();

      // Click Yes again
      const yesButtons = screen.getAllByText('Yes');
      await user.click(yesButtons[1]); // Second Yes button is for explore other

      // Product checkboxes should be visible again
      expect(screen.getByRole('checkbox', { name: 'Life Insurance' })).toBeInTheDocument();
    });
  });

  // Annuity Management Tests
  describe('Annuity Management', () => {
    it('adds new annuity when Add Annuity button is clicked', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ExistingInsuranceInvestment /></MemoryRouter>);

      expect(screen.getByText('Annuity 1')).toBeInTheDocument();
      expect(screen.queryByText('Annuity 2')).not.toBeInTheDocument();

      const addButton = screen.getByRole('button', { name: /add annuity/i });
      await user.click(addButton);

      expect(screen.getByText('Annuity 1')).toBeInTheDocument();
      expect(screen.getByText('Annuity 2')).toBeInTheDocument();
    });

    it('removes annuity when delete button is clicked', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ExistingInsuranceInvestment /></MemoryRouter>);

      // Add a second annuity first
      const addButton = screen.getByRole('button', { name: /add annuity/i });
      await user.click(addButton);

      expect(screen.getByText('Annuity 1')).toBeInTheDocument();
      expect(screen.getByText('Annuity 2')).toBeInTheDocument();

      // Delete the second annuity
      const deleteButtons = screen.getAllByRole('button', { name: /delete annuity/i });
      await user.click(deleteButtons[1]); // Delete Annuity 2

      expect(screen.getByText('Annuity 1')).toBeInTheDocument();
      expect(screen.queryByText('Annuity 2')).not.toBeInTheDocument();
    });

    it('does not show delete button when only one annuity exists', () => {
      render(<MemoryRouter><ExistingInsuranceInvestment /></MemoryRouter>);

      expect(screen.getByText('Annuity 1')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /delete annuity/i })).not.toBeInTheDocument();
    });

    it('shows delete button when multiple annuities exist', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ExistingInsuranceInvestment /></MemoryRouter>);

      const addButton = screen.getByRole('button', { name: /add annuity/i });
      await user.click(addButton);

      const deleteButtons = screen.getAllByRole('button', { name: /delete annuity/i });
      expect(deleteButtons).toHaveLength(2);
    });
  });

  // Form Input Tests
  describe('Form Inputs', () => {
    it('updates annuity type when selected', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ExistingInsuranceInvestment /></MemoryRouter>);

      const typeSelect = screen.getByLabelText('Type');
      await user.selectOptions(typeSelect, 'Fixed');

      expect(typeSelect).toHaveValue('Fixed');
    });

    it('updates annuity issuer when typed', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ExistingInsuranceInvestment /></MemoryRouter>);

      const issuerInput = screen.getByLabelText('Issuer');
      await user.type(issuerInput, 'MetLife');

      expect(issuerInput).toHaveValue('MetLife');
    });

    it('formats annuity value correctly', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ExistingInsuranceInvestment /></MemoryRouter>);

      const valueInput = screen.getByLabelText('Value ($)');
      await user.type(valueInput, '100000');

      expect(valueInput).toHaveValue('100,000');
    });

    it('updates annuity duration when typed', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ExistingInsuranceInvestment /></MemoryRouter>);

      const durationInput = screen.getByLabelText('Duration');
      await user.type(durationInput, '10 years');

      expect(durationInput).toHaveValue('10 years');
    });

    it('filters invalid characters in issuer field', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ExistingInsuranceInvestment /></MemoryRouter>);

      const issuerInput = screen.getByLabelText('Issuer');
      await user.type(issuerInput, 'MetLife@#$%');

      expect(issuerInput).toHaveValue('MetLife');
    });

    it('filters invalid characters in duration field', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ExistingInsuranceInvestment /></MemoryRouter>);

      const durationInput = screen.getByLabelText('Duration');
      await user.type(durationInput, '10 years@#$%');

      expect(durationInput).toHaveValue('10 years');
    });
  });

  // Product Selection Tests
  describe('Product Selection', () => {
    it('toggles product checkboxes', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ExistingInsuranceInvestment /></MemoryRouter>);

      const lifeInsuranceCheckbox = screen.getByRole('checkbox', { name: 'Life Insurance' });

      expect(lifeInsuranceCheckbox).not.toBeChecked();

      await user.click(lifeInsuranceCheckbox);
      expect(lifeInsuranceCheckbox).toBeChecked();

      await user.click(lifeInsuranceCheckbox);
      expect(lifeInsuranceCheckbox).not.toBeChecked();
    });

    it('allows multiple product selections', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ExistingInsuranceInvestment /></MemoryRouter>);

      const lifeInsuranceCheckbox = screen.getByRole('checkbox', { name: 'Life Insurance' });
      const longTermCareCheckbox = screen.getByRole('checkbox', { name: 'Long-Term Care' });

      await user.click(lifeInsuranceCheckbox);
      await user.click(longTermCareCheckbox);

      expect(lifeInsuranceCheckbox).toBeChecked();
      expect(longTermCareCheckbox).toBeChecked();
    });
  });

  // Validation Tests
  describe('Validation', () => {
    it('shows validation errors when continue is clicked with empty required fields', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ExistingInsuranceInvestment /></MemoryRouter>);

      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      await waitFor(() => {
        expect(screen.getByText('Please select an annuity type')).toBeInTheDocument();
        expect(screen.getByText('Issuer name is required')).toBeInTheDocument();
        expect(screen.getByText('Annuity value is required')).toBeInTheDocument();
        expect(screen.getByText('Duration is required')).toBeInTheDocument();
        expect(screen.getByText('Please select at least one product of interest')).toBeInTheDocument();
      });
    });

    it('validates minimum annuity value', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ExistingInsuranceInvestment /></MemoryRouter>);

      const valueInput = screen.getByLabelText('Value ($)');
      await user.type(valueInput, '500');

      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      await waitFor(() => {
        expect(screen.getByText('Minimum annuity value is $1,000')).toBeInTheDocument();
      });
    });

    it('validates maximum annuity value', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ExistingInsuranceInvestment /></MemoryRouter>);

      const valueInput = screen.getByLabelText('Value ($)');
      await user.type(valueInput, '60000000');

      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      await waitFor(() => {
        expect(screen.getByText('Maximum annuity value is $50,000,000')).toBeInTheDocument();
      });
    });

    it('validates issuer name length', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ExistingInsuranceInvestment /></MemoryRouter>);

      const issuerInput = screen.getByLabelText('Issuer');
      await user.type(issuerInput, 'A');

      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      await waitFor(() => {
        expect(screen.getByText('Issuer name must be at least 2 characters')).toBeInTheDocument();
      });
    });

    it('validates duration length', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ExistingInsuranceInvestment /></MemoryRouter>);

      const durationInput = screen.getByLabelText('Duration');
      await user.type(durationInput, 'A');

      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      await waitFor(() => {
        expect(screen.getByText('Duration must be at least 2 characters')).toBeInTheDocument();
      });
    });

    it('clears validation errors when fields are corrected', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ExistingInsuranceInvestment /></MemoryRouter>);

      // Trigger validation errors
      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      await waitFor(() => {
        expect(screen.getByText('Please select an annuity type')).toBeInTheDocument();
      });

      // Fix the type field
      const typeSelect = screen.getByLabelText('Type');
      await user.selectOptions(typeSelect, 'Fixed');

      // Error should be cleared
      expect(screen.queryByText('Please select an annuity type')).not.toBeInTheDocument();
    });

    it('does not validate annuities when hasExisting is false', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ExistingInsuranceInvestment /></MemoryRouter>);

      // Set hasExisting to false
      const noButton = screen.getAllByText('No')[0];
      await user.click(noButton);

      // Select at least one product to avoid product validation error
      const lifeInsuranceCheckbox = screen.getByRole('checkbox', { name: 'Life Insurance' });
      await user.click(lifeInsuranceCheckbox);

      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      // Should not show annuity validation errors
      expect(screen.queryByText('Please select an annuity type')).not.toBeInTheDocument();
      expect(screen.queryByText('Issuer name is required')).not.toBeInTheDocument();
    });

    it('does not validate products when exploreOther is false', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ExistingInsuranceInvestment /></MemoryRouter>);

      // Fill required annuity fields
      const typeSelect = screen.getByLabelText('Type');
      await user.selectOptions(typeSelect, 'Fixed');

      const issuerInput = screen.getByLabelText('Issuer');
      await user.type(issuerInput, 'MetLife');

      const valueInput = screen.getByLabelText('Value ($)');
      await user.type(valueInput, '100000');

      const durationInput = screen.getByLabelText('Duration');
      await user.type(durationInput, '10 years');

      // Set exploreOther to false
      const noButtons = screen.getAllByText('No');
      await user.click(noButtons[1]); // Second No button is for explore other

      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      // Should not show product validation error
      expect(screen.queryByText('Please select at least one product of interest')).not.toBeInTheDocument();
    });
  });

  // Callback Tests
  describe('Callbacks', () => {
    it('calls onBack when back button is clicked', async () => {
      const user = userEvent.setup();
      const onBack = jest.fn();
      render(<MemoryRouter><ExistingInsuranceInvestment onBack={onBack} /></MemoryRouter>);

      const backButton = screen.getByRole('button', { name: /back/i });
      await user.click(backButton);

      expect(onBack).toHaveBeenCalled();
    });

    it('calls onContinue with valid data when form is submitted successfully', async () => {
      const user = userEvent.setup();
      const onContinue = jest.fn();
      render(<MemoryRouter><ExistingInsuranceInvestment onContinue={onContinue} /></MemoryRouter>);

      // Fill all required fields
      const typeSelect = screen.getByLabelText('Type');
      await user.selectOptions(typeSelect, 'Fixed');

      const issuerInput = screen.getByLabelText('Issuer');
      await user.type(issuerInput, 'MetLife');

      const valueInput = screen.getByLabelText('Value ($)');
      await user.type(valueInput, '100000');

      const durationInput = screen.getByLabelText('Duration');
      await user.type(durationInput, '10 years');

      const lifeInsuranceCheckbox = screen.getByRole('checkbox', { name: 'Life Insurance' });
      await user.click(lifeInsuranceCheckbox);

      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      expect(onContinue).toHaveBeenCalledWith(
        expect.objectContaining({
          hasExisting: true,
          exploreOther: true,
          annuities: expect.arrayContaining([
            expect.objectContaining({
              type: 'Fixed',
              issuer: 'MetLife',
              value: '100,000',
              duration: '10 years',
            }),
          ]),
          products: expect.objectContaining({
            'Life Insurance': true,
          }),
        })
      );
    });

    it('does not call onContinue when validation fails', async () => {
      const user = userEvent.setup();
      const onContinue = jest.fn();
      render(<MemoryRouter><ExistingInsuranceInvestment onContinue={onContinue} /></MemoryRouter>);

      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      expect(onContinue).not.toHaveBeenCalled();
    });
  });

  // Accessibility Tests
  describe('Accessibility', () => {
    it('has proper heading structure', () => {
      render(<MemoryRouter><ExistingInsuranceInvestment /></MemoryRouter>);

      const heading = screen.getByRole('heading', { level: 1 });
      expect(heading).toHaveTextContent('Existing Insurance & Investment Information');
    });

    it('has proper form labels', () => {
      render(<MemoryRouter><ExistingInsuranceInvestment /></MemoryRouter>);

      expect(screen.getByLabelText('Type')).toBeInTheDocument();
      expect(screen.getByLabelText('Issuer')).toBeInTheDocument();
      expect(screen.getByLabelText('Value ($)')).toBeInTheDocument();
      expect(screen.getByLabelText('Duration')).toBeInTheDocument();
    });

    it('has proper ARIA attributes for checkboxes', () => {
      render(<MemoryRouter><ExistingInsuranceInvestment /></MemoryRouter>);

      const checkbox = screen.getByRole('checkbox', { name: 'Life Insurance' });
      expect(checkbox).toHaveAttribute('aria-checked', 'false');
    });

    it('has proper error associations', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ExistingInsuranceInvestment /></MemoryRouter>);

      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      await waitFor(() => {
        const typeSelect = screen.getByLabelText('Type');
        const errorId = typeSelect.getAttribute('aria-describedby');
        expect(errorId).toBeTruthy();
        expect(screen.getAllByRole('alert')).toHaveLength(5); // Multiple error messages
      });
    });
  });

  // Edge Cases
  describe('Edge Cases', () => {
    it('handles undefined callbacks gracefully', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ExistingInsuranceInvestment /></MemoryRouter>);

      // Should not throw errors when callbacks are undefined
      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      expect(screen.getByRole('heading')).toBeInTheDocument();
    });

    it('handles crypto.randomUUID fallback', () => {
      // Temporarily remove crypto.randomUUID
      const originalUUID = global.crypto.randomUUID;
      delete (global.crypto as any).randomUUID;

      render(<MemoryRouter><ExistingInsuranceInvestment /></MemoryRouter>);

      // Should still render without errors
      expect(screen.getByText('Annuity 1')).toBeInTheDocument();

      // Restore crypto.randomUUID
      global.crypto.randomUUID = originalUUID;
    });

    it('handles multiple rapid annuity additions', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><ExistingInsuranceInvestment /></MemoryRouter>);

      const addButton = screen.getByRole('button', { name: /add annuity/i });

      // Add multiple annuities rapidly
      await user.click(addButton);
      await user.click(addButton);
      await user.click(addButton);

      expect(screen.getByText('Annuity 1')).toBeInTheDocument();
      expect(screen.getByText('Annuity 2')).toBeInTheDocument();
      expect(screen.getByText('Annuity 3')).toBeInTheDocument();
      expect(screen.getByText('Annuity 4')).toBeInTheDocument();
    });
  });

  // Component Memoization
  describe('Component Memoization', () => {
    it('is memoized', () => {
      expect(typeof ExistingInsuranceInvestment).toBe('object'); // memo returns an object
    });
  });
});
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
