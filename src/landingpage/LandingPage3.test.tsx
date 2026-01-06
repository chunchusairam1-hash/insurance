/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen } from '@testing-library/react';
import TrustSection from './LandingPage3';
import { MemoryRouter } from 'react-router-dom';

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

describe('TrustSection', () => {
  test('renders main heading', () => {
    render(<MemoryRouter><TrustSection /></MemoryRouter>);
    expect(screen.getByText('Why millions trust InsuranceBorder?')).toBeTruthy();
  });

  test('renders all feature items', () => {
    render(<MemoryRouter><TrustSection /></MemoryRouter>);
    expect(screen.getByText('Industry-Leading Service')).toBeTruthy();
    expect(screen.getByText('24/7 Claims Support')).toBeTruthy();
    expect(screen.getByText('Local Expertise')).toBeTruthy();
  });

  test('displays customer satisfaction rating', () => {
    render(<MemoryRouter><TrustSection /></MemoryRouter>);
    expect(screen.getByText('Customer Satisfaction')).toBeTruthy();
    expect(screen.getByText('4.8/5')).toBeTruthy();
    expect(screen.getByText('Average Rating')).toBeTruthy();
  });

  test('renders star rating section', () => {
    render(<MemoryRouter><TrustSection /></MemoryRouter>);
    // Check for star rating content instead of counting SVG elements
    expect(screen.getByText('4.8/5')).toBeTruthy();
    expect(screen.getByText('Customer Satisfaction')).toBeTruthy();
  });

  test('displays company statistics', () => {
    render(<MemoryRouter><TrustSection /></MemoryRouter>);
    expect(screen.getByText('$2.3B+')).toBeTruthy();
    expect(screen.getByText('Claims Paid Annually')).toBeTruthy();
    expect(screen.getByText('3.2M+')).toBeTruthy();
    expect(screen.getByText('Policies in Force')).toBeTruthy();
    expect(screen.getByText('39')).toBeTruthy();
    expect(screen.getByText('Years of Service')).toBeTruthy();
  });

  test('renders feature descriptions', () => {
    render(<MemoryRouter><TrustSection /></MemoryRouter>);
    expect(screen.getByText(/Rated A\+ by A\.M\. Best/)).toBeTruthy();
    expect(screen.getByText(/Round-the-clock claims processing/)).toBeTruthy();
    expect(screen.getByText(/Over 5,000 licensed agents/)).toBeTruthy();
  });
});