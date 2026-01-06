import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import LandingPage from './LandingPage';
import '@testing-library/jest-dom';

const mockNavigate = jest.fn();

jest.mock('react-router-dom', () => {
  const actual = jest.requireActual('react-router-dom');
  return {
    ...actual,
    __esModule: true,
    useNavigate: () => mockNavigate,
  };
});

jest.mock('./LandingPage2', () => () => require('react').createElement('div', { "data-testid": "landing-page-2" }, "LandingPage2"));
jest.mock('./LandingPage3', () => () => require('react').createElement('div', { "data-testid": "landing-page-3" }, "LandingPage3"));
jest.mock('./LandingPage5', () => () => require('react').createElement('div', { "data-testid": "landing-page-5" }, "LandingPage5"));
jest.mock('../components/Header', () => () => require('react').createElement('div', { "data-testid": "header" }, "Header"));
jest.mock('../components/Footer', () => () => require('react').createElement('div', { "data-testid": "footer" }, "Footer"));

const renderWithRouter = (component: React.ReactElement) => {
  return render(<MemoryRouter>{component}</MemoryRouter>);
};

describe('LandingPage', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  test('renders main heading', () => {
    renderWithRouter(<LandingPage />);
    expect(screen.getByText('Insurance that')).toBeInTheDocument();
    expect(screen.getByText('protects what matters')).toBeInTheDocument();
  });

  test('renders all insurance categories', () => {
    renderWithRouter(<LandingPage />);
    expect(screen.getByText('Auto')).toBeInTheDocument();
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Health')).toBeInTheDocument();
    expect(screen.getByText('Life')).toBeInTheDocument();
    expect(screen.getByText('Business')).toBeInTheDocument();
    expect(screen.getByText('Crop')).toBeInTheDocument();
  });

  test('Life is selected by default', () => {
    renderWithRouter(<LandingPage />);
    const lifeRadio = screen.getByRole('radio', { name: /life/i });
    expect(lifeRadio).toBeChecked();
  });

  test('can select different insurance category', () => {
    renderWithRouter(<LandingPage />);
    const autoRadio = screen.getByRole('radio', { name: /auto/i });
    fireEvent.click(autoRadio);
    expect(autoRadio).toBeChecked();
  });

  test('navigates to correct path when Start Quote is clicked', () => {
    renderWithRouter(<LandingPage />);
    const startButton = screen.getByRole('button', { name: /start quote/i });
    fireEvent.click(startButton);
    expect(mockNavigate).toHaveBeenCalledWith('/insurance/life/term');
  });

  test('navigates to Auto path when Auto is selected', () => {
    renderWithRouter(<LandingPage />);
    const autoRadio = screen.getByRole('radio', { name: /auto/i });
    fireEvent.click(autoRadio);

    const startButton = screen.getByRole('button', { name: /start quote/i });
    fireEvent.click(startButton);
    expect(mockNavigate).toHaveBeenCalledWith('/insurance/personal/Auto/AboutVechilestep');
  });
});