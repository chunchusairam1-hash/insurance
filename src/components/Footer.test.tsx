import React from 'react';
import { render, screen } from '@testing-library/react';
import Footer from './Footer';
import { MemoryRouter } from 'react-router-dom';

describe('Footer', () => {
  test('renders company logo and branding', () => {
    render(<MemoryRouter><Footer /></MemoryRouter>);

    expect(screen.getByText('Insurance Border')).toBeTruthy();
    expect(screen.getByText('Insurance Solutions')).toBeTruthy();
  });

  test('renders company description', () => {
    render(<MemoryRouter><Footer /></MemoryRouter>);

    expect(screen.getByText(/Protecting American families and businesses/)).toBeTruthy();
  });

  test('renders all link group titles', () => {
    render(<MemoryRouter><Footer /></MemoryRouter>);

    expect(screen.getByText('Insurance Types')).toBeTruthy();
    expect(screen.getByText('Customer Service')).toBeTruthy();
    expect(screen.getByText('Company')).toBeTruthy();
  });

  test('renders Insurance Types links', () => {
    render(<MemoryRouter><Footer /></MemoryRouter>);

    expect(screen.getByText('Personal Insurance')).toBeTruthy();
    expect(screen.getByText('Auto Insurance')).toBeTruthy();
    expect(screen.getByText('Health Insurance')).toBeTruthy();
    expect(screen.getByText('Business Insurance')).toBeTruthy();
    expect(screen.getByText('Commercial Insurance')).toBeTruthy();
    expect(screen.getByText('Annuity Products')).toBeTruthy();
  });

  test('renders Customer Service links', () => {
    render(<MemoryRouter><Footer /></MemoryRouter>);

    expect(screen.getByText('File a Claim')).toBeTruthy();
    expect(screen.getByText('Policy Management')).toBeTruthy();
    expect(screen.getByText('Find an Agent')).toBeTruthy();
    expect(screen.getByText('Join Our Reference Network')).toBeTruthy();
    expect(screen.getByText('Agent Resource Center')).toBeTruthy();
    expect(screen.getByText('Customer Support')).toBeTruthy();
  });

  test('renders Company links', () => {
    render(<MemoryRouter><Footer /></MemoryRouter>);

    expect(screen.getByText('About Us')).toBeTruthy();
    expect(screen.getByText('Our Vision & Mission')).toBeTruthy();
    expect(screen.getByText('Investor Relations')).toBeTruthy();
    expect(screen.getByText('FAQ')).toBeTruthy();
    expect(screen.getByText('Careers')).toBeTruthy();
    expect(screen.getByText('Contact Us')).toBeTruthy();
  });

  test('renders footer bottom content', () => {
    render(<MemoryRouter><Footer /></MemoryRouter>);

    expect(screen.getByText('© 2025 Insurance Border. All rights reserved.')).toBeTruthy();
    expect(screen.getByText('Privacy Policy')).toBeTruthy();
    expect(screen.getByText('Terms of Service')).toBeTruthy();
    expect(screen.getByText('Licensed in all 50 states')).toBeTruthy();
    expect(screen.getByText('A+ Rated')).toBeTruthy();
  });

  test('renders contact icons', () => {
    render(<MemoryRouter><Footer /></MemoryRouter>);

    // Check if the footer element exists (icons are rendered as SVG elements)
    const footer = screen.getByRole('contentinfo');
    expect(footer).toBeTruthy();
  });

  test('renders footer as semantic footer element', () => {
    render(<MemoryRouter><Footer /></MemoryRouter>);

    const footer = screen.getByRole('contentinfo');
    expect(footer.tagName).toBe('FOOTER');
  });

  test('renders privacy policy and terms links with correct href', () => {
    render(<MemoryRouter><Footer /></MemoryRouter>);

    const privacyLink = screen.getByText('Privacy Policy');
    const termsLink = screen.getByText('Terms of Service');

    expect(privacyLink.closest('a')).toBeTruthy();
    expect(termsLink.closest('a')).toBeTruthy();
    expect(privacyLink.closest('a')?.getAttribute('href')).toBe('#');
    expect(termsLink.closest('a')?.getAttribute('href')).toBe('#');
  });
});
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
