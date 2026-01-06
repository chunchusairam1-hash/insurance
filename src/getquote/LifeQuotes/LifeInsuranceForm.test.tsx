import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import '@testing-library/jest-dom';
import LifeInsuranceForm from './LifeInsuranceForm';

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

// Mock child components
jest.mock('./HealthLifestyle', () => {
  return function MockHealthLifestyle({ onNext }: any) {
    const React = require('react');
    return React.createElement('div', { "data-testid": "health-lifestyle" },
      React.createElement('button', { onClick: () => onNext({ height: '5\'10"', weight: '180 lbs', tobaccoUse: 'No', healthConditions: 'Good', lifestyle: 'Active' }) }, 'Continue Health')
    );
  };
});

jest.mock('./ContactDeliveryStep', () => {
  return function MockContactDeliveryStep({ onSubmit }: any) {
    const React = require('react');
    return React.createElement('div', { "data-testid": "contact-delivery" },
      React.createElement('button', { onClick: () => onSubmit({ email: 'test@example.com', phone: '1234567890', method: 'email' }) }, 'Submit Contact')
    );
  };
});

jest.mock('./CoverageGoals', () => {
  return function MockCoverageGoals({ onNext }: any) {
    const React = require('react');
    return React.createElement('div', { "data-testid": "coverage-goals" },
      React.createElement('button', { onClick: () => onNext({ insuranceType: 'Term', amount: '$500,000' }) }, 'Continue Coverage')
    );
  };
});

jest.mock('./LifeReviewSubmit', () => {
  return function MockLifeReviewSubmit({ onSubmit }: any) {
    const React = require('react');
    return React.createElement('div', { "data-testid": "life-review-submit" },
      React.createElement('button', { onClick: onSubmit }, 'Final Submit')
    );
  };
});

jest.mock('../../components/HeadersBar', () => {
  return function MockHeadersBar() {
    const React = require('react');
    return React.createElement('div', { "data-testid": "headers-bar" }, 'HeadersBar');
  };
});

jest.mock('../../components/StatsSatisfaction', () => {
  return function MockStatsSatisfaction() {
    const React = require('react');
    return React.createElement('div', { "data-testid": "stats-satisfaction" }, 'Stats');
  };
});

describe('LifeInsuranceForm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  const renderForm = () => {
    return render(
      <MemoryRouter>
        <LifeInsuranceForm />
      </MemoryRouter>
    );
  };

  test('renders step 0 initially', () => {
    renderForm();
    expect(screen.getByRole('heading', { level: 2 }).textContent).toMatch(/Who needs Life Insurance coverage/i);
    expect(screen.getByText('Applicant Type')).toBeInTheDocument();
    expect(screen.getByText('First Name')).toBeInTheDocument();
    expect(screen.getByText('Last Name')).toBeInTheDocument();
  });

  test('validates step 0 fields', async () => {
    renderForm();
    const getStartedBtn = screen.getByRole('button', { name: /Get Started/i });
    fireEvent.click(getStartedBtn);

    await waitFor(() => {
      expect(screen.getByText('Select at least one applicant.')).toBeInTheDocument();
      expect(screen.getByText('First name is required.')).toBeInTheDocument();
      expect(screen.getByText('Last name is required.')).toBeInTheDocument();
      expect(screen.getByText('Date of Birth is required.')).toBeInTheDocument();
      expect(screen.getByText('Please select gender.')).toBeInTheDocument();
      expect(screen.getByText('Select a US state.')).toBeInTheDocument();
    });
  });

  test('proceeds through all steps successfully', async () => {
    const user = userEvent.setup();
    renderForm();

    // Step 0
    await user.click(screen.getByText('Self'));
    await user.type(screen.getAllByRole('textbox')[0], 'John');
    await user.type(screen.getAllByRole('textbox')[1], 'Doe');
    await user.type(screen.getByPlaceholderText('DD/MM/YYYY'), '15/03/1990');
    await user.click(screen.getByText('Male'));
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'NY' } });

    await user.click(screen.getByRole('button', { name: /Get Started/i }));

    // Step 1: Coverage Goals
    await waitFor(() => expect(screen.getByTestId('coverage-goals')).toBeInTheDocument());
    await user.click(screen.getByText('Continue Coverage'));

    // Step 2: Health Lifestyle
    await waitFor(() => expect(screen.getByTestId('health-lifestyle')).toBeInTheDocument());
    await user.click(screen.getByText('Continue Health'));

    // Step 3: Contact Delivery
    await waitFor(() => expect(screen.getByTestId('contact-delivery')).toBeInTheDocument());
    await user.click(screen.getByText('Submit Contact'));

    // Step 4: Review Submit
    await waitFor(() => expect(screen.getByTestId('life-review-submit')).toBeInTheDocument());
    await user.click(screen.getByText('Final Submit'));

    expect(mockNavigate).toHaveBeenCalledWith('/insurance/life-quote-submitted');
  });

  test('handles date of birth formatting', async () => {
    const user = userEvent.setup();
    renderForm();
    const dobInput = screen.getByPlaceholderText('DD/MM/YYYY');
    await user.type(dobInput, '15031990');
    expect(dobInput).toHaveValue('15/03/1990');
  });

  test('toggles applicant types', async () => {
    const user = userEvent.setup();
    renderForm();
    const selfBtn = screen.getByText('Self');
    await user.click(selfBtn);
    // Checking for visual state is hard without specific classes, but we can check if validation clears
    const getStartedBtn = screen.getByRole('button', { name: /Get Started/i });
    await user.click(getStartedBtn);
    await waitFor(() => {
      expect(screen.queryByText('Select at least one applicant.')).not.toBeInTheDocument();
    });
  });
});