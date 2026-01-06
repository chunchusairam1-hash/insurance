/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import LandingPage5 from './LandingPage5';
import { MemoryRouter } from 'react-router-dom';

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

describe('LandingPage5', () => {
  test('renders main heading', () => {
    render(<MemoryRouter><LandingPage5 /></MemoryRouter>);
    expect(screen.getByText('Insurance Resources & Tools')).toBeTruthy();
  });

  test('renders all tab buttons', () => {
    render(<MemoryRouter><LandingPage5 /></MemoryRouter>);
    expect(screen.getByText('Guides & Articles')).toBeTruthy();
    expect(screen.getByText('Calculators')).toBeTruthy();
    expect(screen.getByText('Tools & Forms')).toBeTruthy();
  });

  test('guides tab is active by default', () => {
    render(<MemoryRouter><LandingPage5 /></MemoryRouter>);
    const guidesTab = screen.getByText('Guides & Articles');
    expect(guidesTab.className).toContain('bg-white');
  });

  test('displays guide content when guides tab is active', () => {
    render(<MemoryRouter><LandingPage5 /></MemoryRouter>);
    expect(screen.getByText('Commercial Auto insurance?')).toBeTruthy();
    expect(screen.getByText('Personal Insurance Basics')).toBeTruthy();
    expect(screen.getByText('What is a Business Owners Policy (BOP)?')).toBeTruthy();
    expect(screen.getByText('Group Health Insurance Made Simple')).toBeTruthy();
  });

  test('switches to calculators tab and shows empty message', () => {
    render(<MemoryRouter><LandingPage5 /></MemoryRouter>);
    const calculatorsTab = screen.getByText('Calculators');
    fireEvent.click(calculatorsTab);

    expect(calculatorsTab.className).toContain('bg-white');
    expect(screen.getByText('No content available in this category.')).toBeTruthy();
  });

  test('switches to tools tab and shows empty message', () => {
    render(<MemoryRouter><LandingPage5 /></MemoryRouter>);
    const toolsTab = screen.getByText('Tools & Forms');
    fireEvent.click(toolsTab);

    expect(toolsTab.className).toContain('bg-white');
    expect(screen.getByText('No content available in this category.')).toBeTruthy();
  });

  test('renders read guide links', () => {
    render(<MemoryRouter><LandingPage5 /></MemoryRouter>);
    const readGuideLinks = screen.getAllByText('Read Guide');
    expect(readGuideLinks).toHaveLength(4);
  });

  test('renders resource descriptions', () => {
    render(<MemoryRouter><LandingPage5 /></MemoryRouter>);
    expect(screen.getByText(/Specifically for vehicles used for business purposes/)).toBeTruthy();
    expect(screen.getByText(/Navigate plans, understand terms, and choose wisely/)).toBeTruthy();
  });
});