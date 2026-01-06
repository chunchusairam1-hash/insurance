import React from 'react';

import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import CyberLiabilityIntake from './LiabilithInsurance';

// Mock child components
// Mock child components
jest.mock('./DataTechnologyAssessment', () => ({
  __esModule: true,
  default: ({ onBack, onContinue }: any) => {
    const React = require('react');
    return React.createElement('div', { 'data-testid': 'data-tech-assessment' },
      React.createElement('button', { onClick: () => onContinue({}) }, 'Continue'),
      React.createElement('button', { onClick: onBack }, 'Back')
    );
  }
}));

jest.mock('./CybersecurityMeasures', () => ({
  __esModule: true,
  default: ({ onBack, onContinue }: any) => {
    const React = require('react');
    return React.createElement('div', { 'data-testid': 'cybersecurity-measures' },
      React.createElement('button', { onClick: () => onContinue({}) }, 'Continue'),
      React.createElement('button', { onClick: onBack }, 'Back')
    );
  }
}));

jest.mock('./CoveragePreferences', () => ({
  __esModule: true,
  default: ({ onBack, onContinue }: any) => {
    const React = require('react');
    return React.createElement('div', { 'data-testid': 'coverage-preferences' },
      React.createElement('button', { onClick: () => onContinue({}) }, 'Continue'),
      React.createElement('button', { onClick: onBack }, 'Back')
    );
  }
}));

jest.mock('./SubmitPage', () => ({
  __esModule: true,
  default: () => {
    const React = require('react');
    return React.createElement('div', { 'data-testid': 'consent-submit' });
  }
}));

jest.mock('../../components/StepProgressBarLiability', () => ({
  __esModule: true,
  default: ({ step }: any) => {
    const React = require('react');
    return React.createElement('div', { 'data-testid': 'step-progress' }, `Step ${step}`);
  }
}));

describe('CyberLiabilityIntake', () => {

  // Test 1: Component Rendering
  it('should render initial business information form', () => {
    render(<MemoryRouter><CyberLiabilityIntake /></MemoryRouter>);
    expect(screen.getByText(/Who needs/i)).toBeInTheDocument();
    expect(screen.getByText(/Cyber Liability Insurance/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Enter business name')).toBeInTheDocument();
  });

  // Test 2: All form fields render
  it('should render all business information fields', () => {
    render(<MemoryRouter>
      <CyberLiabilityIntake />
    </MemoryRouter>);

    expect(screen.getByPlaceholderText('Enter business name')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Enter contact name')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Enter email address')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('(555) 123-4567')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Street Address')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('City')).toBeInTheDocument();
  });

  // Test 3: Business name validation - required
  it('should show error when business name is empty', async () => {
    render(<MemoryRouter>
      <CyberLiabilityIntake />
    </MemoryRouter>);

    const continueButton = screen.getByRole('button', { name: /get started/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(screen.getByText('Business name is required')).toBeInTheDocument();
    });
  });

  // Test 4: Business name validation - minimum length
  it('should show error when business name is too short', async () => {
    render(<MemoryRouter>
      <CyberLiabilityIntake />
    </MemoryRouter>);

    const businessNameInput = screen.getByPlaceholderText('Enter business name');
    fireEvent.change(businessNameInput, { target: { value: 'A' } });

    const continueButton = screen.getByRole('button', { name: /get started/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(screen.getByText('Business name must be at least 2 characters')).toBeInTheDocument();
    });
  });

  // Test 5: Contact name validation - required
  it('should show error when contact name is empty', async () => {
    render(<MemoryRouter>
      <CyberLiabilityIntake />
    </MemoryRouter>);

    const continueButton = screen.getByRole('button', { name: /get started/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(screen.getByText('Contact name is required')).toBeInTheDocument();
    });
  });

  // Test 6: Email validation - required
  it('should show error when email is empty', async () => {
    render(<MemoryRouter>
      <CyberLiabilityIntake />
    </MemoryRouter>);

    const continueButton = screen.getByRole('button', { name: /get started/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(screen.getByText('Email is required')).toBeInTheDocument();
    });
  });

  // Test 7: Email validation - format
  it('should show error for invalid email format', async () => {
    render(<MemoryRouter>
      <CyberLiabilityIntake />
    </MemoryRouter>);

    const emailInput = screen.getByPlaceholderText('Enter email address');
    fireEvent.change(emailInput, { target: { value: 'invalidemail' } });

    const continueButton = screen.getByRole('button', { name: /get started/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(screen.getByText('Please enter a valid email address')).toBeInTheDocument();
    });
  });

  // Test 8: Phone validation - required
  it('should show error when phone is empty', async () => {
    render(<MemoryRouter>
      <CyberLiabilityIntake />
    </MemoryRouter>);

    const continueButton = screen.getByRole('button', { name: /get started/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(screen.getByText('Phone number is required')).toBeInTheDocument();
    });
  });

  // Test 9: Phone formatting
  it('should format phone number correctly', () => {
    render(<MemoryRouter>
      <CyberLiabilityIntake />
    </MemoryRouter>);

    const phoneInput = screen.getByPlaceholderText('(555) 123-4567');
    fireEvent.change(phoneInput, { target: { value: '5551234567' } });

    expect(phoneInput).toHaveValue('(555) 123-4567');
  });

  // Test 10: Address validation - street required
  it('should show error when street address is empty', async () => {
    render(<MemoryRouter>
      <CyberLiabilityIntake />
    </MemoryRouter>);

    const continueButton = screen.getByRole('button', { name: /get started/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(screen.getByText('Street address is required')).toBeInTheDocument();
    });
  });

  // Test 11: City validation - required
  it('should show error when city is empty', async () => {
    render(<MemoryRouter>
      <CyberLiabilityIntake />
    </MemoryRouter>);

    const continueButton = screen.getByRole('button', { name: /get started/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(screen.getByText('City is required')).toBeInTheDocument();
    });
  });

  // Test 12: State validation - required
  it('should show error when state is not selected', async () => {
    render(<MemoryRouter>
      <CyberLiabilityIntake />
    </MemoryRouter>);

    const continueButton = screen.getByRole('button', { name: /get started/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(screen.getByText('State is required')).toBeInTheDocument();
    });
  });

  // Test 13: ZIP code validation - required
  it('should show error when ZIP code is empty', async () => {
    render(<MemoryRouter>
      <CyberLiabilityIntake />
    </MemoryRouter>);

    const continueButton = screen.getByRole('button', { name: /get started/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(screen.getByText('ZIP code is required')).toBeInTheDocument();
    });
  });

  // Test 14: ZIP code formatting
  it('should format ZIP code correctly', () => {
    render(<MemoryRouter>
      <CyberLiabilityIntake />
    </MemoryRouter>);

    const zipInput = screen.getByPlaceholderText('12345 or 12345-6789');
    fireEvent.change(zipInput, { target: { value: '123456789' } });

    expect(zipInput).toHaveValue('12345-6789');
  });

  // Test 15: Industry validation - required
  it('should show error when industry is not selected', async () => {
    render(<MemoryRouter>
      <CyberLiabilityIntake />
    </MemoryRouter>);

    const continueButton = screen.getByRole('button', { name: /get started/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(screen.getByText('Business type is required')).toBeInTheDocument();
    });
  });

  // Test 16: Years in business validation - required
  it('should show error when years in business is empty', async () => {
    render(<MemoryRouter>
      <CyberLiabilityIntake />
    </MemoryRouter>);

    const continueButton = screen.getByRole('button', { name: /get started/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(screen.getByText('Years in business is required')).toBeInTheDocument();
    });
  });

  // Test 17: Employees validation - required
  it('should show error when employees is not selected', async () => {
    render(<MemoryRouter>
      <CyberLiabilityIntake />
    </MemoryRouter>);

    const continueButton = screen.getByRole('button', { name: /get started/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(screen.getByText('Number of employees is required')).toBeInTheDocument();
    });
  });

  // Test 18: Annual revenue validation - required
  it('should show error when annual revenue is empty', async () => {
    render(<MemoryRouter>
      <CyberLiabilityIntake />
    </MemoryRouter>);

    const continueButton = screen.getByRole('button', { name: /get started/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(screen.getByText('Annual revenue is required')).toBeInTheDocument();
    });
  });

  // Test 19: Currency formatting
  it('should format annual revenue with commas', () => {
    render(<MemoryRouter>
      <CyberLiabilityIntake />
    </MemoryRouter>);

    const revenueInput = screen.getByPlaceholderText('250,000');
    fireEvent.change(revenueInput, { target: { value: '1000000' } });

    expect(revenueInput).toHaveValue('1,000,000');
  });

  // Test 20: Error clearing on field update
  it('should clear error when field is corrected', async () => {
    render(<MemoryRouter>
      <CyberLiabilityIntake />
    </MemoryRouter>);

    const continueButton = screen.getByRole('button', { name: /get started/i });
    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(screen.getByText('Business name is required')).toBeInTheDocument();
    });

    const businessNameInput = screen.getByPlaceholderText('Enter business name');
    fireEvent.change(businessNameInput, { target: { value: 'Test Business' } });

    await waitFor(() => {
      expect(screen.queryByText('Business name is required')).not.toBeInTheDocument();
    });
  });

  // Test 21: Complete form submission
  it('should proceed to next step with valid data', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter>
      <CyberLiabilityIntake />
    </MemoryRouter>);

    // Fill all required fields
    await user.type(screen.getByPlaceholderText('Enter business name'), 'Test Business LLC');
    await user.type(screen.getByPlaceholderText('Enter contact name'), 'John Doe');
    await user.type(screen.getByPlaceholderText('Enter email address'), 'john@test.com');
    await user.type(screen.getByPlaceholderText('(555) 123-4567'), '5551234567');
    await user.type(screen.getByPlaceholderText('Street Address'), '123 Main Street');
    await user.type(screen.getByPlaceholderText('City'), 'New York');

    const stateSelect = screen.getAllByRole('combobox')[0];
    await user.selectOptions(stateSelect, 'NY');

    await user.type(screen.getByPlaceholderText('12345 or 12345-6789'), '10001');

    const industrySelect = screen.getAllByRole('combobox')[1];
    await user.selectOptions(industrySelect, 'Tech/Software');

    await user.type(screen.getByPlaceholderText('Enter Years (0-200)'), '5');

    const employeesSelect = screen.getAllByRole('combobox')[3];
    await user.selectOptions(employeesSelect, '10-50 Employees');

    await user.type(screen.getByPlaceholderText('250,000'), '500000');

    const continueButton = screen.getByRole('button', { name: /get started/i });
    await user.click(continueButton);

    await waitFor(() => {
      expect(screen.getByTestId('data-tech-assessment')).toBeInTheDocument();
    }, { timeout: 10000 });
  }, 15000);

  // Test 22: Step navigation - forward
  it('should navigate through all steps forward', async () => {
    render(<MemoryRouter>
      <CyberLiabilityIntake />
    </MemoryRouter>);

    // Fill form and go to step 1
    await act(async () => {
      fireEvent.change(screen.getByPlaceholderText('Enter business name'), { target: { value: 'Test Business' } });
      fireEvent.change(screen.getByPlaceholderText('Enter contact name'), { target: { value: 'John Doe' } });
      fireEvent.change(screen.getByPlaceholderText('Enter email address'), { target: { value: 'john@test.com' } });
      fireEvent.change(screen.getByPlaceholderText('(555) 123-4567'), { target: { value: '5551234567' } });
      fireEvent.change(screen.getByPlaceholderText('Street Address'), { target: { value: '123 Main Street' } });
      fireEvent.change(screen.getByPlaceholderText('City'), { target: { value: 'New York' } });

      const selects = screen.getAllByRole('combobox');
      fireEvent.change(selects[0], { target: { value: 'NY' } });
      fireEvent.change(screen.getByPlaceholderText('12345 or 12345-6789'), { target: { value: '10001' } });
      fireEvent.change(selects[1], { target: { value: 'Retail' } });
      fireEvent.change(screen.getByPlaceholderText('Enter Years (0-200)'), { target: { value: '5' } });
      fireEvent.change(selects[3], { target: { value: '1-9 Employees' } });
      fireEvent.change(screen.getByPlaceholderText('250,000'), { target: { value: '100000' } });
    });

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /get started/i }));
    });

    await waitFor(() => {
      expect(screen.getByTestId('data-tech-assessment')).toBeInTheDocument();
    }, { timeout: 3000 });

    // Go to step 2
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /continue/i }));
    });

    await waitFor(() => {
      expect(screen.getByTestId('cybersecurity-measures')).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  // Test 23: Step navigation - backward
  it('should navigate backward through steps', async () => {
    render(<MemoryRouter>
      <CyberLiabilityIntake />
    </MemoryRouter>);

    // Navigate to step 1 first
    await act(async () => {
      fireEvent.change(screen.getByPlaceholderText('Enter business name'), { target: { value: 'Test Business' } });
      fireEvent.change(screen.getByPlaceholderText('Enter contact name'), { target: { value: 'John Doe' } });
      fireEvent.change(screen.getByPlaceholderText('Enter email address'), { target: { value: 'john@test.com' } });
      fireEvent.change(screen.getByPlaceholderText('(555) 123-4567'), { target: { value: '5551234567' } });
      fireEvent.change(screen.getByPlaceholderText('Street Address'), { target: { value: '123 Main Street' } });
      fireEvent.change(screen.getByPlaceholderText('City'), { target: { value: 'New York' } });

      const selects = screen.getAllByRole('combobox');
      fireEvent.change(selects[0], { target: { value: 'NY' } });
      fireEvent.change(screen.getByPlaceholderText('12345 or 12345-6789'), { target: { value: '10001' } });
      fireEvent.change(selects[1], { target: { value: 'Retail' } });
      fireEvent.change(screen.getByPlaceholderText('Enter Years (0-200)'), { target: { value: '5' } });
      fireEvent.change(selects[3], { target: { value: '1-9 Employees' } });
      fireEvent.change(screen.getByPlaceholderText('250,000'), { target: { value: '100000' } });
    });

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /get started/i }));
    });

    await waitFor(() => {
      expect(screen.getByTestId('data-tech-assessment')).toBeInTheDocument();
    }, { timeout: 3000 });

    // Go back
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /back/i }));
    });

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter business name')).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  // Test 24: Contact name character filtering
  it('should only allow letters, spaces, hyphens, and apostrophes in contact name', () => {
    render(<MemoryRouter>
      <CyberLiabilityIntake />
    </MemoryRouter>);

    const contactNameInput = screen.getByPlaceholderText('Enter contact name');
    fireEvent.change(contactNameInput, { target: { value: 'John123 Doe@#$' } });

    expect(contactNameInput).toHaveValue('John Doe');
  });

  // Test 25: Business name character filtering
  it('should allow alphanumeric and special chars in business name', () => {
    render(<MemoryRouter>
      <CyberLiabilityIntake />
    </MemoryRouter>);

    const businessNameInput = screen.getByPlaceholderText('Enter business name');
    fireEvent.change(businessNameInput, { target: { value: 'Test & Co., Inc.' } });

    expect(businessNameInput).toHaveValue('Test & Co., Inc.');
  });

  // Test 26: Email lowercase conversion
  it('should convert email to lowercase', () => {
    render(<MemoryRouter>
      <CyberLiabilityIntake />
    </MemoryRouter>);

    const emailInput = screen.getByPlaceholderText('Enter email address');
    fireEvent.change(emailInput, { target: { value: 'JOHN@TEST.COM' } });

    expect(emailInput).toHaveValue('john@test.com');
  });

  // Test 27: Website URL formatting
  it('should format website URL correctly', () => {
    render(<MemoryRouter>
      <CyberLiabilityIntake />
    </MemoryRouter>);

    const websiteInput = screen.getByPlaceholderText('www.yourwebsiteurl.com');
    fireEvent.change(websiteInput, { target: { value: 'WWW.TEST.COM' } });

    expect(websiteInput).toHaveValue('www.test.com');
  });

  // Test 28: Years in business max length
  it('should limit years in business to 3 digits', () => {
    render(<MemoryRouter>
      <CyberLiabilityIntake />
    </MemoryRouter>);

    const yearsInput = screen.getByPlaceholderText('Enter Years (0-200)');
    fireEvent.change(yearsInput, { target: { value: '12345' } });

    expect(yearsInput).toHaveValue('123');
  });

  // Test 29: Optional fields can be empty
  it('should allow optional fields to be empty', async () => {
    render(<MemoryRouter>
      <CyberLiabilityIntake />
    </MemoryRouter>);

    // Fill only required fields
    await act(async () => {
      fireEvent.change(screen.getByPlaceholderText('Enter business name'), { target: { value: 'Test Business' } });
      fireEvent.change(screen.getByPlaceholderText('Enter contact name'), { target: { value: 'John Doe' } });
      fireEvent.change(screen.getByPlaceholderText('Enter email address'), { target: { value: 'john@test.com' } });
      fireEvent.change(screen.getByPlaceholderText('(555) 123-4567'), { target: { value: '5551234567' } });
      fireEvent.change(screen.getByPlaceholderText('Street Address'), { target: { value: '123 Main Street' } });
      fireEvent.change(screen.getByPlaceholderText('City'), { target: { value: 'New York' } });

      const selects = screen.getAllByRole('combobox');
      fireEvent.change(selects[0], { target: { value: 'NY' } });
      fireEvent.change(screen.getByPlaceholderText('12345 or 12345-6789'), { target: { value: '10001' } });
      fireEvent.change(selects[1], { target: { value: 'Retail' } });
      fireEvent.change(screen.getByPlaceholderText('Enter Years (0-200)'), { target: { value: '5' } });
      fireEvent.change(selects[3], { target: { value: '1-9 Employees' } });
      fireEvent.change(screen.getByPlaceholderText('250,000'), { target: { value: '100000' } });
    });

    // Leave website and entity type empty

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /get started/i }));
    });

    await waitFor(() => {
      expect(screen.getByTestId('data-tech-assessment')).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  // Test 30: Step progress bar updates
  it('should update step progress bar', async () => {
    render(<MemoryRouter>
      <CyberLiabilityIntake />
    </MemoryRouter>);

    expect(screen.getByTestId('step-progress')).toHaveTextContent('Step 0');

    // Navigate to step 1
    await act(async () => {
      fireEvent.change(screen.getByPlaceholderText('Enter business name'), { target: { value: 'Test Business' } });
      fireEvent.change(screen.getByPlaceholderText('Enter contact name'), { target: { value: 'John Doe' } });
      fireEvent.change(screen.getByPlaceholderText('Enter email address'), { target: { value: 'john@test.com' } });
      fireEvent.change(screen.getByPlaceholderText('(555) 123-4567'), { target: { value: '5551234567' } });
      fireEvent.change(screen.getByPlaceholderText('Street Address'), { target: { value: '123 Main Street' } });
      fireEvent.change(screen.getByPlaceholderText('City'), { target: { value: 'New York' } });

      const selects = screen.getAllByRole('combobox');
      fireEvent.change(selects[0], { target: { value: 'NY' } });
      fireEvent.change(screen.getByPlaceholderText('12345 or 12345-6789'), { target: { value: '10001' } });
      fireEvent.change(selects[1], { target: { value: 'Retail' } });
      fireEvent.change(screen.getByPlaceholderText('Enter Years (0-200)'), { target: { value: '5' } });
      fireEvent.change(selects[3], { target: { value: '1-9 Employees' } });
      fireEvent.change(screen.getByPlaceholderText('250,000'), { target: { value: '100000' } });
    });

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /get started/i }));
    });


    await waitFor(() => {
      expect(screen.getByTestId('step-progress')).toHaveTextContent('Step 1');
    }, { timeout: 3000 });
  });
});

jest.mock('../../components/HeadersBar', () => ({
  __esModule: true,
  default: () => {
    const React = require('react');
    return React.createElement('div', { 'data-testid': 'header-bar' });
  }
}));

jest.mock('../../components/StatsSatisfaction', () => ({
  __esModule: true,
  default: () => {
    const React = require('react');
    return React.createElement('div', { 'data-testid': 'stats-satisfaction' });
  }
}));

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
