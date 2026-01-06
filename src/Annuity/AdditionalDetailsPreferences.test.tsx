import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import AdditionalDetailsPreferences from './AdditionalDetailsPreferences';
import { MemoryRouter } from 'react-router-dom';

// Mock lucide-react
jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', {
      'data-testid': `${String(prop).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}-icon`,
      ...props
    });
  }
}));

describe('AdditionalDetailsPreferences', () => {
  // Basic Rendering Tests
  describe('Rendering', () => {
    it('renders with default state', () => {
      render(<MemoryRouter><AdditionalDetailsPreferences /></MemoryRouter>);

      expect(screen.getByRole('heading', { name: 'Additional Details & Preferences' })).toBeInTheDocument();
      expect(screen.getByText('Preferred Contact Method')).toBeInTheDocument();
      expect(screen.getByText('Preferred Contact Time')).toBeInTheDocument();
      expect(screen.getByText('Additional Notes')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /continue/i })).toBeInTheDocument();
    });

    it('renders back button when onBack is provided', () => {
      const onBack = jest.fn();
      render(<MemoryRouter><AdditionalDetailsPreferences onBack={onBack} /></MemoryRouter>);

      expect(screen.getByRole('button', { name: /back/i })).toBeInTheDocument();
    });

    it('does not render back button when onBack is not provided', () => {
      render(<MemoryRouter><AdditionalDetailsPreferences /></MemoryRouter>);

      expect(screen.queryByRole('button', { name: /back/i })).not.toBeInTheDocument();
    });

    it('renders all contact method options', () => {
      render(<MemoryRouter><AdditionalDetailsPreferences /></MemoryRouter>);

      expect(screen.getByRole('radio', { name: 'Phone' })).toBeInTheDocument();
      expect(screen.getByRole('radio', { name: 'Email' })).toBeInTheDocument();
      expect(screen.getByRole('radio', { name: 'Both' })).toBeInTheDocument();
    });

    it('renders all contact time options', () => {
      render(<MemoryRouter><AdditionalDetailsPreferences /></MemoryRouter>);

      expect(screen.getByRole('radio', { name: 'Morning' })).toBeInTheDocument();
      expect(screen.getByRole('radio', { name: 'Afternoon' })).toBeInTheDocument();
      expect(screen.getByRole('radio', { name: 'Evening' })).toBeInTheDocument();
      expect(screen.getByRole('radio', { name: 'Anytime' })).toBeInTheDocument();
    });

    it('renders textarea for additional notes', () => {
      render(<MemoryRouter><AdditionalDetailsPreferences /></MemoryRouter>);

      const textarea = screen.getByRole('textbox');
      expect(textarea).toBeInTheDocument();
      expect(textarea).toHaveAttribute('placeholder', 'Any notes');
      expect(textarea).toHaveAttribute('rows', '3');
    });

    it('shows default selections (phone and morning)', () => {
      render(<MemoryRouter><AdditionalDetailsPreferences /></MemoryRouter>);

      expect(screen.getByRole('radio', { name: 'Phone' })).toHaveAttribute('aria-checked', 'true');
      expect(screen.getByRole('radio', { name: 'Morning' })).toHaveAttribute('aria-checked', 'true');
    });
  });

  // Contact Method Selection Tests
  describe('Contact Method Selection', () => {
    it('allows selecting phone method', async () => {
      render(<MemoryRouter><AdditionalDetailsPreferences /></MemoryRouter>);

      const phoneRadio = screen.getByRole('radio', { name: 'Phone' });
      expect(phoneRadio).toHaveAttribute('aria-checked', 'true'); // Already selected by default
    });

    it('allows selecting email method', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AdditionalDetailsPreferences /></MemoryRouter>);

      const emailRadio = screen.getByRole('radio', { name: 'Email' });
      await user.click(emailRadio);

      expect(emailRadio).toHaveAttribute('aria-checked', 'true');
      expect(screen.getByRole('radio', { name: 'Phone' })).toHaveAttribute('aria-checked', 'false');
    });

    it('allows selecting both method', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AdditionalDetailsPreferences /></MemoryRouter>);

      const bothRadio = screen.getByRole('radio', { name: 'Both' });
      await user.click(bothRadio);

      expect(bothRadio).toHaveAttribute('aria-checked', 'true');
      expect(screen.getByRole('radio', { name: 'Phone' })).toHaveAttribute('aria-checked', 'false');
    });

    it('maintains single selection for contact method', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AdditionalDetailsPreferences /></MemoryRouter>);

      // Select email
      await user.click(screen.getByRole('radio', { name: 'Email' }));
      expect(screen.getByRole('radio', { name: 'Email' })).toHaveAttribute('aria-checked', 'true');

      // Select both
      await user.click(screen.getByRole('radio', { name: 'Both' }));
      expect(screen.getByRole('radio', { name: 'Both' })).toHaveAttribute('aria-checked', 'true');
      expect(screen.getByRole('radio', { name: 'Email' })).toHaveAttribute('aria-checked', 'false');
    });
  });

  // Contact Time Selection Tests
  describe('Contact Time Selection', () => {
    it('allows selecting afternoon time', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AdditionalDetailsPreferences /></MemoryRouter>);

      const afternoonRadio = screen.getByRole('radio', { name: 'Afternoon' });
      await user.click(afternoonRadio);

      expect(afternoonRadio).toHaveAttribute('aria-checked', 'true');
      expect(screen.getByRole('radio', { name: 'Morning' })).toHaveAttribute('aria-checked', 'false');
    });

    it('allows selecting evening time', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AdditionalDetailsPreferences /></MemoryRouter>);

      const eveningRadio = screen.getByRole('radio', { name: 'Evening' });
      await user.click(eveningRadio);

      expect(eveningRadio).toHaveAttribute('aria-checked', 'true');
      expect(screen.getByRole('radio', { name: 'Morning' })).toHaveAttribute('aria-checked', 'false');
    });

    it('allows selecting anytime', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AdditionalDetailsPreferences /></MemoryRouter>);

      const anytimeRadio = screen.getByRole('radio', { name: 'Anytime' });
      await user.click(anytimeRadio);

      expect(anytimeRadio).toHaveAttribute('aria-checked', 'true');
      expect(screen.getByRole('radio', { name: 'Morning' })).toHaveAttribute('aria-checked', 'false');
    });

    it('maintains single selection for contact time', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AdditionalDetailsPreferences /></MemoryRouter>);

      // Select afternoon
      await user.click(screen.getByRole('radio', { name: 'Afternoon' }));
      expect(screen.getByRole('radio', { name: 'Afternoon' })).toHaveAttribute('aria-checked', 'true');

      // Select evening
      await user.click(screen.getByRole('radio', { name: 'Evening' }));
      expect(screen.getByRole('radio', { name: 'Evening' })).toHaveAttribute('aria-checked', 'true');
      expect(screen.getByRole('radio', { name: 'Afternoon' })).toHaveAttribute('aria-checked', 'false');
    });
  });

  // Notes Input Tests
  describe('Notes Input', () => {
    it('allows typing in notes textarea', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AdditionalDetailsPreferences /></MemoryRouter>);

      const textarea = screen.getByRole('textbox');
      await user.type(textarea, 'Please call after 2 PM');

      expect(textarea).toHaveValue('Please call after 2 PM');
    });

    it('starts with empty notes', () => {
      render(<MemoryRouter><AdditionalDetailsPreferences /></MemoryRouter>);

      const textarea = screen.getByRole('textbox');
      expect(textarea).toHaveValue('');
    });

    it('handles long text input', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AdditionalDetailsPreferences /></MemoryRouter>);

      const longText = 'This is a very long note that contains multiple sentences and should be handled properly by the textarea component without any issues.';
      const textarea = screen.getByRole('textbox');
      await user.type(textarea, longText);

      expect(textarea).toHaveValue(longText);
    });

    it('handles special characters in notes', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AdditionalDetailsPreferences /></MemoryRouter>);

      const specialText = 'Call me @ 555-1234 or email john@example.com!';
      const textarea = screen.getByRole('textbox');
      await user.type(textarea, specialText);

      expect(textarea).toHaveValue(specialText);
    });
  });

  // Callback Tests
  describe('Callbacks', () => {
    it('calls onBack when back button is clicked', async () => {
      const user = userEvent.setup();
      const onBack = jest.fn();
      render(<MemoryRouter><AdditionalDetailsPreferences onBack={onBack} /></MemoryRouter>);

      const backButton = screen.getByRole('button', { name: /back/i });
      await user.click(backButton);

      expect(onBack).toHaveBeenCalled();
    });

    it('calls onContinue with current state when continue is clicked', async () => {
      const user = userEvent.setup();
      const onContinue = jest.fn();
      render(<MemoryRouter><AdditionalDetailsPreferences onContinue={onContinue} /></MemoryRouter>);

      // Change some values
      await user.click(screen.getByRole('radio', { name: 'Email' }));
      await user.click(screen.getByRole('radio', { name: 'Evening' }));
      await user.type(screen.getByRole('textbox'), 'Test notes');

      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      expect(onContinue).toHaveBeenCalledWith({
        method: 'email',
        time: 'evening',
        notes: 'Test notes'
      });
    });

    it('calls onContinue with default state when no changes made', async () => {
      const user = userEvent.setup();
      const onContinue = jest.fn();
      render(<MemoryRouter><AdditionalDetailsPreferences onContinue={onContinue} /></MemoryRouter>);

      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      expect(onContinue).toHaveBeenCalledWith({
        method: 'phone',
        time: 'morning',
        notes: ''
      });
    });

    it('handles undefined callbacks gracefully', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AdditionalDetailsPreferences /></MemoryRouter>);

      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      // Should not throw errors
      expect(screen.getByRole('heading')).toBeInTheDocument();
    });
  });

  // Accessibility Tests
  describe('Accessibility', () => {
    it('has proper heading structure', () => {
      render(<MemoryRouter><AdditionalDetailsPreferences /></MemoryRouter>);

      const heading = screen.getByRole('heading', { level: 1 });
      expect(heading).toHaveTextContent('Additional Details & Preferences');
    });

    it('has proper fieldset and legend structure', () => {
      render(<MemoryRouter><AdditionalDetailsPreferences /></MemoryRouter>);

      const methodFieldset = screen.getByRole('group', { name: 'Preferred Contact Method' });
      const timeFieldset = screen.getByRole('group', { name: 'Preferred Contact Time' });

      expect(methodFieldset).toBeInTheDocument();
      expect(timeFieldset).toBeInTheDocument();
    });

    it('has proper radio button roles and aria-checked attributes', () => {
      render(<MemoryRouter><AdditionalDetailsPreferences /></MemoryRouter>);

      const radios = screen.getAllByRole('radio');
      expect(radios).toHaveLength(7); // 3 method + 4 time options

      radios.forEach(radio => {
        expect(radio).toHaveAttribute('aria-checked');
        expect(radio).toHaveAttribute('type', 'button');
      });
    });

    it('has proper label for textarea', () => {
      render(<MemoryRouter><AdditionalDetailsPreferences /></MemoryRouter>);

      const textarea = screen.getByRole('textbox');
      expect(textarea).toBeInTheDocument();

      // Check that the label text exists
      expect(screen.getByText('Additional Notes')).toBeInTheDocument();
      expect(screen.getByText('(Optional)')).toBeInTheDocument();
    });

    it('has proper button types', () => {
      render(<MemoryRouter><AdditionalDetailsPreferences onBack={jest.fn()} /></MemoryRouter>);

      const continueButton = screen.getByRole('button', { name: /continue/i });
      const backButton = screen.getByRole('button', { name: /back/i });

      expect(continueButton).toHaveAttribute('type', 'button');
      expect(backButton).toHaveAttribute('type', 'button');
    });
  });

  // State Management Tests
  describe('State Management', () => {
    it('maintains independent state for method and time selections', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AdditionalDetailsPreferences /></MemoryRouter>);

      // Change method but not time
      await user.click(screen.getByRole('radio', { name: 'Email' }));

      expect(screen.getByRole('radio', { name: 'Email' })).toHaveAttribute('aria-checked', 'true');
      expect(screen.getByRole('radio', { name: 'Morning' })).toHaveAttribute('aria-checked', 'true');

      // Change time but method should remain
      await user.click(screen.getByRole('radio', { name: 'Evening' }));

      expect(screen.getByRole('radio', { name: 'Email' })).toHaveAttribute('aria-checked', 'true');
      expect(screen.getByRole('radio', { name: 'Evening' })).toHaveAttribute('aria-checked', 'true');
    });

    it('handles rapid state changes correctly', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AdditionalDetailsPreferences /></MemoryRouter>);

      // Rapidly change selections
      await user.click(screen.getByRole('radio', { name: 'Email' }));
      await user.click(screen.getByRole('radio', { name: 'Both' }));
      await user.click(screen.getByRole('radio', { name: 'Phone' }));

      await user.click(screen.getByRole('radio', { name: 'Afternoon' }));
      await user.click(screen.getByRole('radio', { name: 'Evening' }));
      await user.click(screen.getByRole('radio', { name: 'Anytime' }));

      expect(screen.getByRole('radio', { name: 'Phone' })).toHaveAttribute('aria-checked', 'true');
      expect(screen.getByRole('radio', { name: 'Anytime' })).toHaveAttribute('aria-checked', 'true');
    });

    it('preserves notes when changing other selections', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AdditionalDetailsPreferences /></MemoryRouter>);

      const textarea = screen.getByRole('textbox');
      await user.type(textarea, 'Important notes');

      // Change selections
      await user.click(screen.getByRole('radio', { name: 'Email' }));
      await user.click(screen.getByRole('radio', { name: 'Evening' }));

      // Notes should be preserved
      expect(textarea).toHaveValue('Important notes');
    });
  });

  // Visual State Tests
  describe('Visual States', () => {
    it('applies correct styling to selected radio buttons', () => {
      render(<MemoryRouter><AdditionalDetailsPreferences /></MemoryRouter>);

      const phoneRadio = screen.getByRole('radio', { name: 'Phone' });
      const emailRadio = screen.getByRole('radio', { name: 'Email' });

      // Phone should be selected (default)
      expect(phoneRadio).toHaveClass('border-[#3D5FD1]', 'bg-white', 'text-[#3D5FD1]');

      // Email should not be selected
      expect(emailRadio).toHaveClass('border-[#E6E8F0]', 'bg-[#F9FAFB]', 'text-[#364153]');
    });

    it('shows continue button with arrow icon', () => {
      render(<MemoryRouter><AdditionalDetailsPreferences /></MemoryRouter>);

      expect(screen.getByRole('button', { name: /continue/i })).toBeInTheDocument();
      expect(screen.getByTestId('arrow-right-icon')).toBeInTheDocument();
    });

    it('applies correct CSS classes to main elements', () => {
      const { container } = render(<MemoryRouter><AdditionalDetailsPreferences /></MemoryRouter>);

      const section = container.querySelector('section');
      expect(section).toHaveClass('px-4', 'sm:px-6');

      const title = screen.getByRole('heading', { level: 1 });
      expect(title).toHaveClass('mb-5', 'text-center');
    });
  });

  // Edge Cases
  describe('Edge Cases', () => {
    it('handles clicking the same selection twice', async () => {
      const user = userEvent.setup();
      render(<MemoryRouter><AdditionalDetailsPreferences /></MemoryRouter>);

      const phoneRadio = screen.getByRole('radio', { name: 'Phone' });

      // Phone is already selected, click it again
      await user.click(phoneRadio);

      // Should remain selected
      expect(phoneRadio).toHaveAttribute('aria-checked', 'true');
    });

    it('handles empty notes submission', async () => {
      const user = userEvent.setup();
      const onContinue = jest.fn();
      render(<MemoryRouter><AdditionalDetailsPreferences onContinue={onContinue} /></MemoryRouter>);

      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      expect(onContinue).toHaveBeenCalledWith({
        method: 'phone',
        time: 'morning',
        notes: ''
      });
    });

    it('handles notes with only whitespace', async () => {
      const user = userEvent.setup();
      const onContinue = jest.fn();
      render(<MemoryRouter><AdditionalDetailsPreferences onContinue={onContinue} /></MemoryRouter>);

      const textarea = screen.getByRole('textbox');
      await user.type(textarea, '   \n\t  ');

      const continueButton = screen.getByRole('button', { name: /continue/i });
      await user.click(continueButton);

      expect(onContinue).toHaveBeenCalledWith({
        method: 'phone',
        time: 'morning',
        notes: '   \n\t  '
      });
    });
  });

  // Component Memoization
  describe('Component Memoization', () => {
    it('is memoized', () => {
      expect(typeof AdditionalDetailsPreferences).toBe('object'); // memo returns an object
    });
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));