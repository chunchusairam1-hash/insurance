/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter, MemoryRouter } from 'react-router-dom';

// Mock the logo import
jest.mock('../assets/logo.svg', () => 'mocked-logo.svg');

// Mock useNavigate
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

import Header from './Header';

const renderHeader = () => {
  return render(
    <MemoryRouter>
      <Header />
    </MemoryRouter>
  );
};

describe('Header', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  test('renders logo and main navigation items', () => {
    renderHeader();

    // Check if logo is present
    const logos = screen.getAllByLabelText('Logo');
    expect(logos.length).toBeGreaterThan(0);
    expect(logos[0].getAttribute('role')).toBe('img');

    // Check if main nav items are present
    expect(screen.getAllByText('Business').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Personal').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Life').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Agri').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Health').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Annuity').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Find Agent').length).toBeGreaterThan(0);
  });

  test('renders desktop action buttons', () => {
    renderHeader();

    expect(screen.getAllByText('Sign In').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Talk to Agent').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Get Quote').length).toBeGreaterThan(0);
  });

  test('opens and closes dropdown on click', async () => {
    renderHeader();

    const businessNav = screen.getAllByText('Business')[0];
    fireEvent.click(businessNav);

    await waitFor(() => {
      expect(screen.getAllByText("Business Owner’s Policy (BOP)")[0]).toBeTruthy();
    });

    // Click again to close
    fireEvent.click(businessNav);

    await waitFor(() => {
      const dropdown = screen.queryByText("Business Owner's Policy (BOP)");
      expect(dropdown).toBeFalsy();
    });
  });

  test('navigates to correct path when dropdown item is clicked', async () => {
    renderHeader();

    const businessNav = screen.getAllByText('Business')[0];
    fireEvent.click(businessNav);

    await waitFor(() => {
      const bopOption = screen.getAllByText("Business Owner’s Policy (BOP)")[0];
      fireEvent.click(bopOption);
    });

    expect(mockNavigate).toHaveBeenCalledWith('/insurance/business/bop');
  });

  test('navigates when non-dropdown nav item is clicked', () => {
    renderHeader();

    const healthNav = screen.getAllByText('Health')[0];
    fireEvent.click(healthNav);

    expect(mockNavigate).toHaveBeenCalledWith('/insurance/health');
  });

  test('navigates when action buttons are clicked', () => {
    renderHeader();

    const signInBtn = screen.getAllByText('Sign In')[0];
    fireEvent.click(signInBtn);
    expect(mockNavigate).toHaveBeenCalledWith('/signin');

    const talkToAgentBtn = screen.getAllByText('Talk to Agent')[0];
    fireEvent.click(talkToAgentBtn);
    expect(mockNavigate).toHaveBeenCalledWith('/contact/agent');

    const getQuoteBtn = screen.getAllByText('Get Quote')[0];
    fireEvent.click(getQuoteBtn);
    expect(mockNavigate).toHaveBeenCalledWith('/quote');
  });

  test('opens mobile menu when hamburger is clicked', () => {
    renderHeader();

    const hamburger = screen.getByLabelText('Open Menu');
    fireEvent.click(hamburger);

    // Check if mobile menu items are visible
    expect(screen.getByLabelText('Close Menu')).toBeTruthy();
  });

  test('closes mobile menu when close button is clicked', () => {
    renderHeader();

    // Open mobile menu
    const hamburger = screen.getByLabelText('Open Menu');
    fireEvent.click(hamburger);

    // Close mobile menu
    const closeBtn = screen.getByLabelText('Close Menu');
    fireEvent.click(closeBtn);

    // Menu should be closed (close button should not be visible)
    expect(screen.queryByLabelText('Close Menu')).toBeFalsy();
  });

  test('displays correct dropdown options for each category', async () => {
    renderHeader();

    // Test Business dropdown
    const businessNav = screen.getAllByText('Business')[0];
    fireEvent.click(businessNav);

    await waitFor(() => {
      expect(screen.getAllByText('Commercial Auto Insurance')[0]).toBeTruthy();
      expect(screen.getAllByText('General Liability Insurance')[0]).toBeTruthy();
    });

    // Close and test Personal dropdown
    fireEvent.click(businessNav);

    const personalNav = screen.getAllByText('Personal')[0];
    fireEvent.click(personalNav);

    await waitFor(() => {
      expect(screen.getAllByText('Auto Insurance')[0]).toBeTruthy();
      expect(screen.getAllByText('Home Insurance')[0]).toBeTruthy();
    });
  });

  test('closes dropdown when clicking outside', async () => {
    renderHeader();

    const businessNav = screen.getAllByText('Business')[0];
    fireEvent.click(businessNav);

    await waitFor(() => {
      expect(screen.getAllByText("Business Owner’s Policy (BOP)")[0]).toBeTruthy();
    });

    // Click outside (on document body)
    fireEvent.mouseDown(document.body);

    await waitFor(() => {
      const dropdown = screen.queryByText("Business Owner's Policy (BOP)");
      expect(dropdown).toBeFalsy();
    });
  });

  test('renders mobile navigation items', () => {
    renderHeader();

    const hamburger = screen.getByLabelText('Open Menu');
    fireEvent.click(hamburger);

    // All nav items should be present in mobile menu
    const mobileNavItems = screen.getAllByText('Business');
    expect(mobileNavItems.length).toBeGreaterThan(0);

    expect(screen.getAllByText('Personal').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Life').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Agri').length).toBeGreaterThan(0);
  });
});