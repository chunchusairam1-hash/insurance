import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import AdditionalInfo from './AdditionalInfo';
import { MemoryRouter } from 'react-router-dom';

jest.mock('../../components/HeadersBar', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "header-bar" }, "HeaderBar")
}));

jest.mock('../../components/StepBar', () => ({
  __esModule: true,
  default: ({ active, progressLabel }: any) => {
    const React = require('react');
    return React.createElement('div', { "data-testid": "step-bar" }, [
      React.createElement('div', { key: 'active' }, `Active: ${active}`),
      React.createElement('div', { key: 'progress' }, `Progress: ${progressLabel}`)
    ]);
  }
}));

describe('AdditionalInfo', () => {
  it('renders the component with title and subtitle', () => {
    render(<MemoryRouter><AdditionalInfo /></MemoryRouter>);
    expect(screen.getByText('Additional Information')).toBeInTheDocument();
    expect(screen.getByText('Coverage limits and additional requirements')).toBeInTheDocument();
  });

  it('renders HeaderBar and StepBar', () => {
    render(<MemoryRouter><AdditionalInfo /></MemoryRouter>);
    expect(screen.getByTestId('header-bar')).toBeInTheDocument();
    expect(screen.getByTestId('step-bar')).toBeInTheDocument();
    expect(screen.getByText(/Active: 5/)).toBeInTheDocument();
    expect(screen.getByText(/Progress: Application 90% completed/)).toBeInTheDocument();
  });

  it('renders all form fields', () => {
    render(<MemoryRouter><AdditionalInfo /></MemoryRouter>);
    expect(screen.getByText('Desired Coverage Start Date')).toBeInTheDocument();
    expect(screen.getByText('Desired Property Coverage Limit')).toBeInTheDocument();
    expect(screen.getByText('Desired General Liability Coverage Limit')).toBeInTheDocument();
  });

  it('formats start date input', () => {
    render(<MemoryRouter><AdditionalInfo /></MemoryRouter>);
    const input = screen.getByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(input, { target: { value: '15122024' } });
    expect(input).toHaveValue('15/12/2024');
  });

  it('updates selects', () => {
    render(<MemoryRouter><AdditionalInfo /></MemoryRouter>);
    const selects = screen.getAllByRole('combobox');

    fireEvent.change(selects[0], { target: { value: '$1,000,000' } });
    expect(selects[0]).toHaveValue('$1,000,000');

    fireEvent.change(selects[1], { target: { value: '$2,000,000' } });
    expect(selects[1]).toHaveValue('$2,000,000');
  });

  it('calls onNext with form data when valid', async () => {
    const onNext = jest.fn();
    render(<MemoryRouter><AdditionalInfo onNext={onNext} /></MemoryRouter>);

    // Use a date far in the future to avoid validation issues
    const futureDate = new Date();
    futureDate.setFullYear(futureDate.getFullYear() + 1);
    const futureDateStr = `${futureDate.getDate().toString().padStart(2, '0')}${(futureDate.getMonth() + 1).toString().padStart(2, '0')}${futureDate.getFullYear()}`;
    const expectedDateStr = `${futureDate.getDate().toString().padStart(2, '0')}/${(futureDate.getMonth() + 1).toString().padStart(2, '0')}/${futureDate.getFullYear()}`;

    const input = screen.getByPlaceholderText('DD/MM/YYYY');
    fireEvent.change(input, { target: { value: futureDateStr } });

    // Wait for date to be formatted
    await waitFor(() => {
      expect(input).toHaveValue(expectedDateStr);
    });

    const selects = screen.getAllByRole('combobox');
    fireEvent.change(selects[0], { target: { value: '$1,000,000' } });
    fireEvent.change(selects[1], { target: { value: '$2,000,000' } });

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(onNext).toHaveBeenCalledWith(expect.objectContaining({
        startDate: expectedDateStr,
        propertyLimit: '$1,000,000',
        liabilityLimit: '$2,000,000'
      }));
    });
  });

  it('renders limit options', () => {
    render(<MemoryRouter><AdditionalInfo /></MemoryRouter>);
    // Check for some expected values using getAllByText since they appear in multiple selects
    expect(screen.getAllByText('$1,000,000').length).toBeGreaterThan(0);
    expect(screen.getAllByText('$2,000,000').length).toBeGreaterThan(0);
    expect(screen.getAllByText('$5,000,000').length).toBeGreaterThan(0);
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
