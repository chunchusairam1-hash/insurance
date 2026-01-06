import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import UmbrellaReviewSubmit from './UmbrellaReviewSubmit';
import { MemoryRouter } from 'react-router-dom';

jest.mock('react-router-dom', () => ({ ...jest.requireActual('react-router-dom'), useNavigate: () => jest.fn() }));

// Mock components
jest.mock('../../../../components/FinalStepConditions', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: () => React.createElement('div', { "data-testid": "final-conditions" }, 'FinalConditions'),
  };
});

jest.mock('lucide-react', () => {
  const React = require('react');
  return {
    Briefcase: () => React.createElement('div', null, 'BriefcaseIcon'),
    Scale: () => React.createElement('div', null, 'ScaleIcon'),
    ClipboardList: () => React.createElement('div', null, 'ClipboardListIcon'),
    Umbrella: () => React.createElement('div', null, 'UmbrellaIcon'),
    ArrowRight: () => React.createElement('div', null, 'ArrowRightIcon'),
    ShieldCheck: () => React.createElement('div', null, 'ShieldCheckIcon'),
    Plus: () => React.createElement('div', null, 'PlusIcon'),
    ChevronDown: () => React.createElement('div', null, 'ChevronDownIcon'),
    ChevronUp: () => React.createElement('div', null, 'ChevronUpIcon'),
    FileText: () => React.createElement('div', null, 'FileTextIcon'),
    AlertCircle: () => React.createElement('div', null, 'AlertCircleIcon'),
    CheckCircle2: () => React.createElement('div', null, 'CheckCircle2Icon'),
  };
});

describe('UmbrellaReviewSubmit', () => {
  let user: any;

  beforeEach(() => {
    user = userEvent.setup();
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    test('renders without crashing', () => {
      render(<MemoryRouter><UmbrellaReviewSubmit /></MemoryRouter>);
      expect(document.body).toBeInTheDocument();
    });

    test('renders main title', () => {
      render(<MemoryRouter><UmbrellaReviewSubmit /></MemoryRouter>);
      expect(screen.getByText(/Review & Submit/i)).toBeInTheDocument();
    });
  });

  describe('Sections Rendering', () => {
    const mockProps = {
      business: {
        businessName: 'Test Biz',
        businessType: 'LLC',
        entityType: 'Corporation',
        contactName: 'John Doe',
        contactEmail: 'john@example.com',
        contactPhone: '123-456-7890',
        street: '123 Main St',
        city: 'New York',
        state: 'NY',
        zip: '10001',
        employees: '10',
        yearsInOperation: '5',
        annualRevenue: '500000',
        annualPayroll: '100000',
        totalAssets: '1000000',
      },
      policy: {
        limit: '$1,000,000',
        startDate: '2025-01-01',
        brokerName: 'Test Broker',
        additionalInsured: 'None',
        specialNotes: 'Notes'
      }
    };

    test('renders business info section when data is provided', () => {
      render(<MemoryRouter><UmbrellaReviewSubmit {...mockProps} /></MemoryRouter>);
      expect(screen.getByText('Business & Financial Info')).toBeInTheDocument();
      expect(screen.getByText('Test Biz')).toBeInTheDocument();
    });

    test('renders policy details section when data is provided', () => {
      render(<MemoryRouter><UmbrellaReviewSubmit {...mockProps} /></MemoryRouter>);
      expect(screen.getByText('Policy Details')).toBeInTheDocument();
      expect(screen.getByText('2025-01-01')).toBeInTheDocument();
    });
  });

  describe('User Interactions', () => {
    test('calls edit callbacks when edit buttons are clicked', async () => {
      const onEditBusiness = jest.fn();
      const mockBusiness = {
        businessName: 'Test',
        contactName: 'Test',
        contactEmail: 'test@test.com',
        contactPhone: '1234',
        street: 'Test',
        city: 'Test',
        state: 'Test',
        zip: 'Test',
        businessType: 'Test',
        entityType: 'Test',
        employees: '1',
        yearsInOperation: '1',
        annualRevenue: '1',
        annualPayroll: '1',
        totalAssets: '1'
      };
      render(<MemoryRouter><UmbrellaReviewSubmit onEditBusiness={onEditBusiness} business={mockBusiness} /></MemoryRouter>);

      const editButtons = screen.getAllByRole('button', { name: /Edit/i });
      await user.click(editButtons[0]);
      expect(onEditBusiness).toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    test('has proper heading structure', () => {
      render(<MemoryRouter><UmbrellaReviewSubmit /></MemoryRouter>);
      expect(screen.getByRole('heading', { level: 1, name: /Review & Submit/i })).toBeInTheDocument();
    });
  });
});