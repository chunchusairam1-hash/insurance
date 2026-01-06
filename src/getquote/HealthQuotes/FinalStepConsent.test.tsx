import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import FinalStepConsent from './FinalStepConsent';
import { MemoryRouter } from 'react-router-dom';

describe('FinalStepConsent', () => {
  test('renders with default title', () => {
    render(<MemoryRouter><FinalStepConsent /></MemoryRouter>);
    expect(screen.getByText('Final Step - Consent & Submit')).toBeInTheDocument();
  });

  test('renders checkboxes', () => {
    render(<MemoryRouter><FinalStepConsent /></MemoryRouter>);
    expect(screen.getByText('I agree to the Electronic Consent Statement')).toBeInTheDocument();
    expect(screen.getByText(/HIPAA Authorization/)).toBeInTheDocument();
  });

  test('checkboxes toggle state', () => {
    const onChangeConsent = jest.fn();
    render(<MemoryRouter><FinalStepConsent onChangeConsent={onChangeConsent} /></MemoryRouter>);

    // Find checkbox "I agree..."
    // Note: The component uses a custom checkbox implementation with label wrapping inputs
    // We can click the label text
    const label = screen.getByText('I agree to the Electronic Consent Statement');
    fireEvent.click(label);

    expect(onChangeConsent).toHaveBeenCalledWith(true);
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));