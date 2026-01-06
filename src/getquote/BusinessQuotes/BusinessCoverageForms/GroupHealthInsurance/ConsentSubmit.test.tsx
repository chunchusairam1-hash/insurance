import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import ConsentSubmit from './ConsentSubmit';
import { MemoryRouter } from 'react-router-dom';

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

describe('ConsentSubmit (Group Health)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders without crashing', () => {
    render(
      <MemoryRouter>
        <ConsentSubmit />
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Consent & Submit' })).toBeInTheDocument();
  });

  test('navigates to the correct path on submit', async () => {
    const onSubmit = jest.fn();
    render(
      <MemoryRouter>
        <ConsentSubmit onSubmit={onSubmit} />
      </MemoryRouter>
    );

    // Check the checkboxes
    const checkboxes = screen.getAllByRole('checkbox', { hidden: true });
    fireEvent.click(checkboxes[0]);
    fireEvent.click(checkboxes[1]);

    // Click submit button
    const submitBtn = screen.getByRole('button', { name: /Consent & Submit/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalled();
      const call = mockNavigate.mock.calls[0][0];
      expect(call).toContain('/insurance/group-health-quote-submitted');
      expect(call).toContain('type=group-health');
      expect(call).toContain('ref=GH-');
      expect(onSubmit).toHaveBeenCalled();
    });
  });
});
