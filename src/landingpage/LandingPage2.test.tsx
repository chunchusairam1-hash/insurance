/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import BusinessInsuranceSolutions from './LandingPage2';
import { MemoryRouter } from 'react-router-dom';

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

const renderComponent = () => {
  return render(<MemoryRouter><BusinessInsuranceSolutions /></MemoryRouter>);
};

describe('BusinessInsuranceSolutions', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  test('renders main heading', () => {
    renderComponent();
    expect(screen.getByText('Complete Business Insurance Solutions')).toBeTruthy();
  });

  test('renders insurance cards', () => {
    renderComponent();
    expect(screen.getByText("Business Owner's Policy (BOP)")).toBeTruthy();
    expect(screen.getByText('Commercial Auto Insurance')).toBeTruthy();
    expect(screen.getByText('Cyber Liability Insurance')).toBeTruthy();

    // Check that we have multiple "Get Quote" buttons
    expect(screen.getAllByText('Get Quote').length).toBeGreaterThan(0);
  });

  test('displays badges for cards that have them', () => {
    renderComponent();
    expect(screen.getByText('Popular')).toBeTruthy();
    expect(screen.getByText('50% Discount')).toBeTruthy();
    expect(screen.getAllByText('Save 20%')).toHaveLength(2);
  });

  test('displays prices correctly', () => {
    renderComponent();
    expect(screen.getAllByText('$15')).toHaveLength(2);
    expect(screen.getAllByText('$28')).toHaveLength(4);
    expect(screen.getAllByText('$125')).toHaveLength(2);
  });

  test('navigates when Get Quote button is clicked', () => {
    renderComponent();
    const getQuoteButtons = screen.getAllByText('Get Quote');
    fireEvent.click(getQuoteButtons[0]);
    expect(mockNavigate).toHaveBeenCalledWith('/insurance/quote/business-owner-policy');
  });

  test('renders features for cards', () => {
    renderComponent();
    // Check for some unique features
    expect(screen.getByText('Medical coverage')).toBeTruthy();
    expect(screen.getByText('Data breach response')).toBeTruthy();
    expect(screen.getByText('General liability')).toBeTruthy();
  });
});