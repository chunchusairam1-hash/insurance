/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen } from '@testing-library/react';
import LifeReviewSubmit from '../LifeReviewSubmit';
import { MemoryRouter } from 'react-router-dom';

// Mock react-router-dom
jest.mock('react-router-dom', () => ({ ...jest.requireActual('react-router-dom'), useNavigate: () => jest.fn() }));

// Mock axios
jest.mock('axios');

// Mock FinalStepConditions component
jest.mock('../../../components/FinalStepConditions', () => {
  return function MockFinalStepConditions() {
    return require('react').createElement('div', { "data-testid": "final-step-conditions" }, "Mocked Conditions");
  };
});

const mockSummary = {
  applicantType: 'Individual',
  applicants: 'John Doe',
  dateOfBirth: '01/01/1990',
  gender: 'Male',
  goals: 'Family Protection',
  coverageAmount: '$500,000',
  coverageTerm: '20 Years',
  productType: 'Term Life',
  health: 'Excellent',
  lifestyle: 'Active',
  height: "5'10\"",
  weight: '180 lbs',
  tobaccoUse: 'No',
  phone: '555-123-4567',
  email: 'john.doe@example.com',
  state: 'NY',
  address: '123 Main St',
  contactMethod: 'Email'
};

const renderComponent = (props = { /* Empty block */ }) => {
  return render(<MemoryRouter><LifeReviewSubmit summary={mockSummary} {...props} /></MemoryRouter>);
};

describe('LifeReviewSubmit Component', () => {
  test('renders component with basic structure', () => {
    renderComponent();

    // Check if main heading exists (use getAllByText for duplicates)
    expect(screen.getAllByText('Review & Submit')).toHaveLength(2); // heading + button

    // Check if summary data is displayed
    expect(screen.getByText('John Doe')).toBeTruthy();
    expect(screen.getByText('01/01/1990')).toBeTruthy();
    expect(screen.getByText('Male')).toBeTruthy();
    expect(screen.getByText('$500,000')).toBeTruthy();
  });

  test('displays all required sections', () => {
    renderComponent();

    expect(screen.getByText('Who Needs Coverage')).toBeTruthy();
    expect(screen.getByText('Coverage Goals')).toBeTruthy();
    expect(screen.getByText('Health & Lifestyle')).toBeTruthy();
    expect(screen.getByText('Contact Info')).toBeTruthy();
  });

  test('shows edit buttons for each section when handlers provided', () => {
    renderComponent({
      onEditCoverage: jest.fn(),
      onEditGoals: jest.fn(),
      onEditHealth: jest.fn(),
      onEditContact: jest.fn(),
    });

    const editButtons = screen.getAllByText('Edit');
    expect(editButtons).toHaveLength(4);
  });

  test('hides edit buttons when no handlers provided', () => {
    renderComponent();

    const editButtons = screen.queryAllByText('Edit');
    expect(editButtons).toHaveLength(0);
  });

  test('displays contact information correctly', () => {
    renderComponent();

    expect(screen.getByText('555-123-4567')).toBeTruthy();
    expect(screen.getByText('john.doe@example.com')).toBeTruthy();
    // NY appears in both "State of Residence" and "State" sections
    expect(screen.getAllByText('NY')).toHaveLength(2);
  });

  test('shows health and lifestyle information', () => {
    renderComponent();

    expect(screen.getByText('Excellent')).toBeTruthy();
    expect(screen.getByText('Active')).toBeTruthy();
    expect(screen.getByText('No')).toBeTruthy(); // Tobacco use
  });

  test('displays coverage information', () => {
    renderComponent();

    expect(screen.getByText('Family Protection')).toBeTruthy();
    expect(screen.getByText('20 Years')).toBeTruthy();
    expect(screen.getByText('Term Life')).toBeTruthy();
  });

  test('handles missing data gracefully', () => {
    const incompleteSummary = {
      ...mockSummary,
      dateOfBirth: '',
      gender: '',
      height: '',
      weight: '',
      address: ''
    };

    renderComponent({ summary: incompleteSummary });

    // Should show "Not provided" for missing fields
    const notProvidedElements = screen.getAllByText('Not provided');
    expect(notProvidedElements.length).toBeGreaterThan(0);
  });
});

// Test the date conversion function indirectly
describe('Date Format Conversion', () => {
  test('component handles different date formats', () => {
    const summaryWithDifferentDate = {
      ...mockSummary,
      dateOfBirth: '2024-01-15' // Already in YYYY-MM-DD format
    };

    renderComponent({ summary: summaryWithDifferentDate });
    expect(screen.getByText('2024-01-15')).toBeTruthy();
  });

  test('component handles invalid date gracefully', () => {
    const summaryWithInvalidDate = {
      ...mockSummary,
      dateOfBirth: 'invalid-date'
    };

    renderComponent({ summary: summaryWithInvalidDate });
    expect(screen.getByText('invalid-date')).toBeTruthy();
  });
});