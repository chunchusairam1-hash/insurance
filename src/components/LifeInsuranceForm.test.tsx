import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import LifeInsuranceForm from './LifeInsuranceForm';
import { MemoryRouter } from 'react-router-dom';

// Mock the imported components
jest.mock('./HealthLifestyle', () => {
  return function MockHealthLifestyle({ onBack, onNext }: { onBack: () => void; onNext: () => void }) {
    const React = require('react');
    return React.createElement('div', { "data-testid": "health-lifestyle" },
      React.createElement('button', { onClick: onBack }, 'Back to Step 1'),
      React.createElement('button', { onClick: onNext }, 'Next to Step 3')
    );
  };
});

jest.mock('./HeadersBar', () => {
  return function MockHeaderBar() {
    return require('react').createElement('div', { "data-testid": "header-bar" }, 'Header Bar');
  };
});

jest.mock('./ContactDeliveryStep', () => {
  return function MockContactDeliveryStep({ onBack, onSubmit }: { onBack: () => void; onSubmit: (data: any) => void }) {
    const React = require('react');
    return React.createElement('div', { "data-testid": "contact-delivery-step" },
      React.createElement('button', { onClick: onBack }, 'Back to Step 2'),
      React.createElement('button', { onClick: () => onSubmit({ email: 'test@example.com', phone: '1234567890' }) }, 'Submit')
    );
  };
});

// Mock lucide-react icons
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop).toLowerCase()}-icon`, ...props });
  }
}));

describe('LifeInsuranceForm', () => {
  const user = userEvent.setup();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  describe('Initial Rendering', () => {
    it('renders without crashing', () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);
      expect(screen.getByTestId('header-bar')).toBeInTheDocument();
    });

    it('renders step 0 by default', () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);
      expect(screen.getByText(/Who needs/)).toBeInTheDocument();
      expect(screen.getByText('Life Insurance')).toBeInTheDocument();
      expect(screen.getByText(/coverage\?/)).toBeInTheDocument();
    });

    it('renders progress bar with all steps', () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);
      expect(screen.getAllByText('Who Needs Coverage')).toHaveLength(2);
      expect(screen.getAllByText('Coverage Goals')).toHaveLength(2);
      expect(screen.getAllByText('Health & Lifestyle')).toHaveLength(2);
      expect(screen.getAllByText('Contact Info')).toHaveLength(2);
      expect(screen.getAllByText('Review & Submit')).toHaveLength(2);
    });

    it('shows active step styling for step 0', () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);
      const activeSteps = document.querySelectorAll('[aria-current="step"]');
      expect(activeSteps.length).toBeGreaterThan(0);
    });
  });

  describe('Step 0 - Who Needs Coverage', () => {
    it('renders all applicant type buttons', () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);
      const applicantTypes = ['Self', 'Spouse', 'Son', 'Daughter', 'Mother', 'Father', 'Other'];
      applicantTypes.forEach(type => {
        expect(screen.getByText(type)).toBeInTheDocument();
      });
    });

    it('allows selecting and deselecting applicant types', async () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);
      const selfButton = screen.getByText('Self').closest('button')!;

      await user.click(selfButton);
      expect(selfButton).toHaveClass('border-blue-500');

      await user.click(selfButton);
      expect(selfButton).not.toHaveClass('border-blue-500');
    });

    it('allows multiple applicant selections', async () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);
      const selfButton = screen.getByText('Self').closest('button')!;
      const spouseButton = screen.getByText('Spouse').closest('button')!;

      await user.click(selfButton);
      await user.click(spouseButton);

      expect(selfButton).toHaveClass('border-blue-500');
      expect(spouseButton).toHaveClass('border-blue-500');
    });

    it('renders form fields correctly', () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);
      expect(screen.getByText('First Name')).toBeInTheDocument();
      expect(screen.getByText('Last Name')).toBeInTheDocument();
      expect(screen.getByText('Date of Birth')).toBeInTheDocument();
      expect(screen.getByText('Gender')).toBeInTheDocument();
      expect(screen.getByText('State of Residence')).toBeInTheDocument();
    });

    it('allows typing in name fields', async () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);
      const inputs = screen.getAllByRole('textbox');
      const firstNameInput = inputs[0] as HTMLInputElement;
      const lastNameInput = inputs[1] as HTMLInputElement;

      await user.type(firstNameInput, 'John');
      await user.type(lastNameInput, 'Doe');

      expect(firstNameInput.value).toBe('John');
      expect(lastNameInput.value).toBe('Doe');
    });

    it('allows selecting gender', async () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);
      const maleButton = screen.getByText('Male').closest('button')!;
      const femaleButton = screen.getByText('Female').closest('button')!;

      await user.click(maleButton);
      expect(maleButton).toHaveClass('border-[#3D5FD1]');

      await user.click(femaleButton);
      expect(femaleButton).toHaveClass('border-[#3D5FD1]');
      expect(maleButton).not.toHaveClass('border-[#3D5FD1]');
    });

    it('allows selecting state', async () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);
      const stateSelect = screen.getByRole('combobox') as HTMLSelectElement;

      await user.selectOptions(stateSelect, 'NY');
      expect(stateSelect.value).toBe('NY');
    });

    it('renders StatsSatisfaction component', () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);
      expect(screen.getByText('Customer Satisfaction')).toBeInTheDocument();
      expect(screen.getByText('4.8/5')).toBeInTheDocument();
      expect(screen.getByText('$2.3B+')).toBeInTheDocument();
      expect(screen.getByText('3.2M+')).toBeInTheDocument();
      expect(screen.getByText('39')).toBeInTheDocument();
    });

    it('renders privacy policy links', () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);
      expect(screen.getByText('Privacy Policy')).toBeInTheDocument();
      expect(screen.getByText('Terms of Use')).toBeInTheDocument();
    });
  });

  describe('Step 0 Validation', () => {
    it('shows error when no applicant is selected', async () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);
      const getStartedButton = screen.getByText('Get Started');

      await user.click(getStartedButton);
      expect(screen.getByText('Select at least one applicant.')).toBeInTheDocument();
    });

    it('shows error for empty first name', async () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);
      const inputs = screen.getAllByRole('textbox');
      const firstNameInput = inputs[0];

      await user.click(firstNameInput);
      await user.tab();

      expect(screen.getByText('First name is required.')).toBeInTheDocument();
    });

    it('shows error for invalid first name characters', async () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);
      const inputs = screen.getAllByRole('textbox');
      const firstNameInput = inputs[0];

      await user.type(firstNameInput, 'John123');
      await user.tab();

      expect(screen.getByText('Use letters, spaces, apostrophes, or hyphens only.')).toBeInTheDocument();
    });

    it('shows error for empty last name', async () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);
      const inputs = screen.getAllByRole('textbox');
      const lastNameInput = inputs[1];

      await user.click(lastNameInput);
      await user.tab();

      expect(screen.getByText('Last name is required.')).toBeInTheDocument();
    });

    it('shows error for invalid date format', async () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);
      const dobInput = screen.getByPlaceholderText('DD/MM/YYYY');

      await user.type(dobInput, '32/13/2000');
      await user.tab();

      expect(screen.getByText('Use format DD/MM/YYYY with a real date.')).toBeInTheDocument();
    });

    it('shows error for age outside valid range', async () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);
      const dobInput = screen.getByPlaceholderText('DD/MM/YYYY');

      await user.type(dobInput, '01/01/1930');
      await user.tab();

      expect(screen.getByText('Age must be between 0 and 85.')).toBeInTheDocument();
    });

    it('shows error when no gender is selected', async () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);
      const selfButton = screen.getByText('Self').closest('button')!;
      const getStartedButton = screen.getByText('Get Started');

      await user.click(selfButton);
      await user.click(getStartedButton);

      expect(screen.getByText('Please select gender.')).toBeInTheDocument();
    });

    it('shows error when no state is selected', async () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);
      const stateSelect = screen.getByRole('combobox');

      await user.click(stateSelect);
      await user.tab();

      expect(screen.getByText('Select a US state.')).toBeInTheDocument();
    });

    it('clears errors when valid input is provided', async () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);
      const inputs = screen.getAllByRole('textbox');
      const firstNameInput = inputs[0];

      await user.click(firstNameInput);
      await user.tab();
      expect(screen.getByText('First name is required.')).toBeInTheDocument();

      await user.type(firstNameInput, 'John');
      await user.tab();
      expect(screen.queryByText('First name is required.')).not.toBeInTheDocument();
    });
  });

  describe('Step Navigation', () => {
    const fillValidForm = async () => {
      await user.click(screen.getByText('Self').closest('button')!);
      const inputs = screen.getAllByRole('textbox');
      await user.type(inputs[0], 'John');
      await user.type(inputs[1], 'Doe');
      await user.type(screen.getByPlaceholderText('DD/MM/YYYY'), '01/01/1990');
      await user.click(screen.getByText('Male').closest('button')!);
      await user.selectOptions(screen.getByRole('combobox'), 'NY');
    };

    it('advances to step 1 when validation passes', async () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);

      await fillValidForm();
      await user.click(screen.getByText('Get Started'));

      expect(screen.getByText('Coverage goals')).toBeInTheDocument();
    });

    it('does not advance when validation fails', async () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);

      await user.click(screen.getByText('Get Started'));

      expect(screen.getByText(/Who needs/)).toBeInTheDocument();
      expect(screen.queryByText('Coverage goals')).not.toBeInTheDocument();
    });
  });

  describe('Step 1 - Coverage Goals', () => {
    const navigateToStep1 = async () => {
      await user.click(screen.getByText('Self').closest('button')!);
      const inputs = screen.getAllByRole('textbox');
      await user.type(inputs[0], 'John');
      await user.type(inputs[1], 'Doe');
      await user.type(screen.getByPlaceholderText('DD/MM/YYYY'), '01/01/1990');
      await user.click(screen.getByText('Male').closest('button')!);
      await user.selectOptions(screen.getByRole('combobox'), 'NY');
      await user.click(screen.getByText('Get Started'));
    };

    beforeEach(async () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);
      await navigateToStep1();
    });

    it('renders coverage goals step', () => {
      expect(screen.getByText('Coverage goals')).toBeInTheDocument();
      expect(screen.getByText('Help us understand your coverage needs and financial protection goals.')).toBeInTheDocument();
    });

    it('renders all insurance options', () => {
      expect(screen.getByText('Term Insurance')).toBeInTheDocument();
      expect(screen.getByText('Whole Life Insurance')).toBeInTheDocument();
      expect(screen.getByText('Universal Life')).toBeInTheDocument();
      expect(screen.getByText('Indexed Universal')).toBeInTheDocument();
      expect(screen.getByText('Variable Universal')).toBeInTheDocument();
    });

    it('advances to step 2 when insurance option is selected', async () => {
      await user.click(screen.getByText('Term Insurance').closest('button')!);

      await waitFor(() => {
        expect(screen.getByTestId('health-lifestyle')).toBeInTheDocument();
      });
    });

    it('allows going back to step 0', async () => {
      await user.click(screen.getByText('Back'));

      expect(screen.getByText(/Who needs/)).toBeInTheDocument();
    });
  });

  describe('Step 2 - Health & Lifestyle', () => {
    const navigateToStep2 = async () => {
      await user.click(screen.getByText('Self').closest('button')!);
      const inputs = screen.getAllByRole('textbox');
      await user.type(inputs[0], 'John');
      await user.type(inputs[1], 'Doe');
      await user.type(screen.getByPlaceholderText('DD/MM/YYYY'), '01/01/1990');
      await user.click(screen.getByText('Male').closest('button')!);
      await user.selectOptions(screen.getByRole('combobox'), 'NY');
      await user.click(screen.getByText('Get Started'));
      await user.click(screen.getByText('Term Insurance').closest('button')!);
    };

    beforeEach(async () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);
      await navigateToStep2();
    });

    it('renders HealthLifestyle component', () => {
      expect(screen.getByTestId('health-lifestyle')).toBeInTheDocument();
    });

    it('allows going back to step 1', async () => {
      await user.click(screen.getByText('Back to Step 1'));

      expect(screen.getByText('Coverage goals')).toBeInTheDocument();
    });

    it('allows advancing to step 3', async () => {
      await user.click(screen.getByText('Next to Step 3'));

      expect(screen.getByTestId('contact-delivery-step')).toBeInTheDocument();
    });
  });

  describe('Step 3 - Contact Info', () => {
    const navigateToStep3 = async () => {
      await user.click(screen.getByText('Self').closest('button')!);
      const inputs = screen.getAllByRole('textbox');
      await user.type(inputs[0], 'John');
      await user.type(inputs[1], 'Doe');
      await user.type(screen.getByPlaceholderText('DD/MM/YYYY'), '01/01/1990');
      await user.click(screen.getByText('Male').closest('button')!);
      await user.selectOptions(screen.getByRole('combobox'), 'NY');
      await user.click(screen.getByText('Get Started'));
      await user.click(screen.getByText('Term Insurance').closest('button')!);
      await user.click(screen.getByText('Next to Step 3'));
    };

    beforeEach(async () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);
      await navigateToStep3();
    });

    it('renders ContactDeliveryStep component', () => {
      expect(screen.getByTestId('contact-delivery-step')).toBeInTheDocument();
    });

    it('allows going back to step 2', async () => {
      await user.click(screen.getByText('Back to Step 2'));

      expect(screen.getByTestId('health-lifestyle')).toBeInTheDocument();
    });

    it('handles form submission', async () => {
      await user.click(screen.getByText('Submit'));

      // Form submits and navigates to step 4 (which is currently empty)
      // So checking if current step disappears is the best proxy
      expect(screen.queryByTestId('contact-delivery-step')).not.toBeInTheDocument();
    });
  });

  describe('Progress Bar', () => {
    it('shows correct step as active', () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);

      const activeSteps = document.querySelectorAll('[aria-current="step"]');
      expect(activeSteps.length).toBeGreaterThan(0);
    });

    it('shows completed steps with check icons', async () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);

      await user.click(screen.getByText('Self').closest('button')!);
      const inputs = screen.getAllByRole('textbox');
      await user.type(inputs[0], 'John');
      await user.type(inputs[1], 'Doe');
      await user.type(screen.getByPlaceholderText('DD/MM/YYYY'), '01/01/1990');
      await user.click(screen.getByText('Male').closest('button')!);
      await user.selectOptions(screen.getByRole('combobox'), 'NY');
      await user.click(screen.getByText('Get Started'));

      const checkIcons = screen.getAllByTestId('check-icon');
      expect(checkIcons.length).toBeGreaterThan(0);
    });

    it('renders both mobile and desktop progress bars', () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);

      expect(document.querySelector('.block.lg\\:hidden')).toBeInTheDocument();
      expect(document.querySelector('.hidden.lg\\:block')).toBeInTheDocument();
    });
  });

  describe('Validation Helpers', () => {
    it('validates letters-only input correctly', async () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);
      const inputs = screen.getAllByRole('textbox');
      const firstNameInput = inputs[0];

      await user.type(firstNameInput, "O'Connor-Smith");
      await user.tab();
      expect(screen.queryByText('Use letters, spaces, apostrophes, or hyphens only.')).not.toBeInTheDocument();

      await user.clear(firstNameInput);
      await user.type(firstNameInput, 'John123');
      await user.tab();
      expect(screen.getByText('Use letters, spaces, apostrophes, or hyphens only.')).toBeInTheDocument();
    });

    it('validates date format correctly', async () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);
      const dobInput = screen.getByPlaceholderText('DD/MM/YYYY');

      await user.type(dobInput, '15/06/1990');
      await user.tab();
      expect(screen.queryByText('Use format DD/MM/YYYY with a real date.')).not.toBeInTheDocument();

      await user.clear(dobInput);
      await user.type(dobInput, '32/13/2000');
      await user.tab();
      expect(screen.getByText('Use format DD/MM/YYYY with a real date.')).toBeInTheDocument();
    });
  });

  describe('Error Styling', () => {
    it('applies error styling to invalid fields', async () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);
      const inputs = screen.getAllByRole('textbox');
      const firstNameInput = inputs[0];

      await user.click(firstNameInput);
      await user.tab();

      expect(firstNameInput).toHaveClass('border-red-500');
    });

    it('removes error styling when field becomes valid', async () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);
      const inputs = screen.getAllByRole('textbox');
      const firstNameInput = inputs[0];

      await user.click(firstNameInput);
      await user.tab();
      expect(firstNameInput).toHaveClass('border-red-500');

      await user.type(firstNameInput, 'John');
      await user.tab();
      expect(firstNameInput).not.toHaveClass('border-red-500');
    });
  });

  describe('Accessibility', () => {
    it('has proper aria-current attributes', () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);

      const currentStep = document.querySelector('[aria-current="step"]');
      expect(currentStep).toBeInTheDocument();
    });

    it('has proper aria-hidden attributes', () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);

      const hiddenElements = document.querySelectorAll('[aria-hidden]');
      expect(hiddenElements.length).toBeGreaterThan(0);
    });

    it('has proper labels for form inputs', () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);

      expect(screen.getByText('First Name')).toBeInTheDocument();
      expect(screen.getByText('Last Name')).toBeInTheDocument();
      expect(screen.getByText('Date of Birth')).toBeInTheDocument();
      expect(screen.getByText('Gender')).toBeInTheDocument();
      expect(screen.getByText('State of Residence')).toBeInTheDocument();
    });
  });

  describe('Component Integration', () => {
    it('integrates with HeaderBar component', () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);
      expect(screen.getByTestId('header-bar')).toBeInTheDocument();
    });

    it('integrates with HealthLifestyle component', async () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);

      await user.click(screen.getByText('Self').closest('button')!);
      const inputs = screen.getAllByRole('textbox');
      await user.type(inputs[0], 'John');
      await user.type(inputs[1], 'Doe');
      await user.type(screen.getByPlaceholderText('DD/MM/YYYY'), '01/01/1990');
      await user.click(screen.getByText('Male').closest('button')!);
      await user.selectOptions(screen.getByRole('combobox'), 'NY');
      await user.click(screen.getByText('Get Started'));
      await user.click(screen.getByText('Term Insurance').closest('button')!);

      expect(screen.getByTestId('health-lifestyle')).toBeInTheDocument();
    });

    it('integrates with ContactDeliveryStep component', async () => {
      render(<MemoryRouter><LifeInsuranceForm /></MemoryRouter>);

      await user.click(screen.getByText('Self').closest('button')!);
      const inputs = screen.getAllByRole('textbox');
      await user.type(inputs[0], 'John');
      await user.type(inputs[1], 'Doe');
      await user.type(screen.getByPlaceholderText('DD/MM/YYYY'), '01/01/1990');
      await user.click(screen.getByText('Male').closest('button')!);
      await user.selectOptions(screen.getByRole('combobox'), 'NY');
      await user.click(screen.getByText('Get Started'));
      await user.click(screen.getByText('Term Insurance').closest('button')!);
      await user.click(screen.getByText('Next to Step 3'));

      expect(screen.getByTestId('contact-delivery-step')).toBeInTheDocument();
    });
  });
});
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));