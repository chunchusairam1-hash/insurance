/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter, MemoryRouter } from 'react-router-dom';

// Mock the navigate function
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

// Mock the SVG import
jest.mock('../assets/logo.svg', () => 'mocked-logo-url');

// Import after mocks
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

  test('renders main navigation items', () => {
    renderHeader();

    expect(screen.getAllByText('Business')[0]).toBeTruthy();
    expect(screen.getAllByText('Personal')[0]).toBeTruthy();
    expect(screen.getAllByText('Life')[0]).toBeTruthy();
    expect(screen.getAllByText('Agri')[0]).toBeTruthy();
    expect(screen.getAllByText('Health')[0]).toBeTruthy();
    expect(screen.getAllByText('Annuity')[0]).toBeTruthy();
    expect(screen.getAllByText('Find Agent')[0]).toBeTruthy();
  });

  test('renders action buttons', () => {
    renderHeader();

    expect(screen.getAllByText('Sign In')[0]).toBeTruthy();
    expect(screen.getAllByText('Talk to Agent')[0]).toBeTruthy();
    expect(screen.getAllByText('Get Quote')[0]).toBeTruthy();
  });

  test('navigates when Health nav item is clicked', () => {
    renderHeader();

    const healthNav = screen.getAllByText('Health')[0];
    fireEvent.click(healthNav);

    expect(mockNavigate).toHaveBeenCalledWith('/insurance/health');
  });

  test('navigates when Annuity nav item is clicked', () => {
    renderHeader();

    const annuityNav = screen.getAllByText('Annuity')[0];
    fireEvent.click(annuityNav);

    expect(mockNavigate).toHaveBeenCalledWith('/insurance/annuity');
  });

  test('navigates when Find Agent nav item is clicked', () => {
    renderHeader();

    const findAgentNav = screen.getAllByText('Find Agent')[0];
    fireEvent.click(findAgentNav);

    expect(mockNavigate).toHaveBeenCalledWith('/find-agent');
  });

  test('navigates when Sign In button is clicked', () => {
    renderHeader();

    const signInBtn = screen.getAllByText('Sign In')[0];
    fireEvent.click(signInBtn);

    expect(mockNavigate).toHaveBeenCalledWith('/signin');
  });

  test('navigates when Talk to Agent button is clicked', () => {
    renderHeader();

    const talkToAgentBtn = screen.getAllByText('Talk to Agent')[0];
    fireEvent.click(talkToAgentBtn);

    expect(mockNavigate).toHaveBeenCalledWith('/contact/agent');
  });

  test('navigates when Get Quote button is clicked', () => {
    renderHeader();

    const getQuoteBtn = screen.getAllByText('Get Quote')[0];
    fireEvent.click(getQuoteBtn);

    expect(mockNavigate).toHaveBeenCalledWith('/quote');
  });

  test('opens mobile menu when hamburger is clicked', () => {
    renderHeader();

    const hamburger = screen.getByLabelText('Open Menu');
    fireEvent.click(hamburger);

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

    // Menu should be closed
    expect(screen.queryByLabelText('Close Menu')).toBeFalsy();
  });

  test('renders logo with proper attributes', () => {
    renderHeader();

    const logos = screen.getAllByLabelText('Logo');
    expect(logos.length).toBeGreaterThan(0);
    expect(logos[0].getAttribute('role')).toBe('img');
  });
});