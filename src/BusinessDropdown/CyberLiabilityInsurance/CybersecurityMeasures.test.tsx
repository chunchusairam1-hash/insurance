import React from 'react';

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import CybersecurityMeasures from './CybersecurityMeasures';
import { MemoryRouter } from 'react-router-dom';

describe('CybersecurityMeasures', () => {
  const mockOnBack = jest.fn();
  const mockOnContinue = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  // 1. Component Rendering
  test('renders component with title and subtitle', () => {
    render(<MemoryRouter><CybersecurityMeasures /></MemoryRouter>);
    expect(screen.getByText('Cybersecurity Measures')).toBeInTheDocument();
    expect(screen.getByText('Current security controls and protection measures')).toBeInTheDocument();
  });

  test('renders all 12 framework checkboxes', () => {
    render(<MemoryRouter><CybersecurityMeasures /></MemoryRouter>);
    expect(screen.getByText('NIST Framework')).toBeInTheDocument();
    expect(screen.getByText('SOC 2')).toBeInTheDocument();
    expect(screen.getByText('PCI DSS')).toBeInTheDocument();
    expect(screen.getByText('CCPA Compliance')).toBeInTheDocument();
    expect(screen.getByText('COSO')).toBeInTheDocument();
    expect(screen.getByText('ITIL')).toBeInTheDocument();
    expect(screen.getByText('FAIR')).toBeInTheDocument();
    expect(screen.getByText('ISO 27001')).toBeInTheDocument();
    expect(screen.getByText('HIPAA Security Rule')).toBeInTheDocument();
    expect(screen.getByText('GDPR Compliance')).toBeInTheDocument();
    expect(screen.getByText('None Implemented')).toBeInTheDocument();
    expect(screen.getByText('Other')).toBeInTheDocument();
  });

  test('renders all 4 yes/no questions', () => {
    render(<MemoryRouter><CybersecurityMeasures /></MemoryRouter>);
    expect(screen.getByText('MFA (Multi-Factor Authentication) Used?')).toBeInTheDocument();
    expect(screen.getByText('Data Encryption Used?')).toBeInTheDocument();
    expect(screen.getByText('Endpoint Protection in Place?')).toBeInTheDocument();
    expect(screen.getByText('Cybersecurity Awareness Training Conducted?')).toBeInTheDocument();
  });

  test('shows optional labels for endpoint and training', () => {
    render(<MemoryRouter><CybersecurityMeasures /></MemoryRouter>);
    const optionalLabels = screen.getAllByText('(Optional)');
    expect(optionalLabels).toHaveLength(3); // frameworks + 2 optional fields
  });

  // 2. Framework Checkboxes
  test('toggles framework checkbox on click', () => {
    render(<MemoryRouter><CybersecurityMeasures /></MemoryRouter>);
    const checkbox = screen.getByText('NIST Framework').closest('label')?.querySelector('input');
    expect(checkbox).not.toBeChecked();
    fireEvent.click(checkbox!);
    expect(checkbox).toBeChecked();
    fireEvent.click(checkbox!);
    expect(checkbox).not.toBeChecked();
  });

  test('allows multiple frameworks to be selected', () => {
    render(<MemoryRouter><CybersecurityMeasures /></MemoryRouter>);
    const nist = screen.getByText('NIST Framework').closest('label')?.querySelector('input');
    const soc2 = screen.getByText('SOC 2').closest('label')?.querySelector('input');
    const iso = screen.getByText('ISO 27001').closest('label')?.querySelector('input');

    fireEvent.click(nist!);
    fireEvent.click(soc2!);
    fireEvent.click(iso!);

    expect(nist).toBeChecked();
    expect(soc2).toBeChecked();
    expect(iso).toBeChecked();
  });

  test('frameworks are optional - no selection required', async () => {
    render(<MemoryRouter><CybersecurityMeasures onContinue={mockOnContinue} /></MemoryRouter>);
    const radioButtons = screen.getAllByRole('radio');
    fireEvent.click(radioButtons[0]); // MFA yes
    fireEvent.click(radioButtons[2]); // Encryption yes
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(mockOnContinue).toHaveBeenCalled();
    });
  });

  // 3. MFA Validation
  test('shows error when MFA is not selected', async () => {
    render(<MemoryRouter><CybersecurityMeasures onContinue={mockOnContinue} /></MemoryRouter>);
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(screen.getByText('Please select whether MFA is used')).toBeInTheDocument();
    });
    expect(mockOnContinue).not.toHaveBeenCalled();
  });

  test('clears MFA error when yes is selected', async () => {
    render(<MemoryRouter><CybersecurityMeasures onContinue={mockOnContinue} /></MemoryRouter>);
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(screen.getByText('Please select whether MFA is used')).toBeInTheDocument();
    });
    const yesButtons = screen.getAllByRole('radio', { name: /yes/i });
    fireEvent.click(yesButtons[0]);
    expect(screen.queryByText('Please select whether MFA is used')).not.toBeInTheDocument();
  });

  test('clears MFA error when no is selected', async () => {
    render(<MemoryRouter><CybersecurityMeasures onContinue={mockOnContinue} /></MemoryRouter>);
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(screen.getByText('Please select whether MFA is used')).toBeInTheDocument();
    });
    const noButtons = screen.getAllByRole('radio', { name: /no/i });
    fireEvent.click(noButtons[0]);
    expect(screen.queryByText('Please select whether MFA is used')).not.toBeInTheDocument();
  });

  // 4. Encryption Validation
  test('shows error when encryption is not selected', async () => {
    render(<MemoryRouter><CybersecurityMeasures onContinue={mockOnContinue} /></MemoryRouter>);
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(screen.getByText('Please select whether data encryption is used')).toBeInTheDocument();
    });
    expect(mockOnContinue).not.toHaveBeenCalled();
  });

  test('clears encryption error when yes is selected', async () => {
    render(<MemoryRouter><CybersecurityMeasures onContinue={mockOnContinue} /></MemoryRouter>);
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(screen.getByText('Please select whether data encryption is used')).toBeInTheDocument();
    });
    const radioButtons = screen.getAllByRole('radio');
    fireEvent.click(radioButtons[2]); // Encryption yes
    await waitFor(() => {
      expect(screen.queryByText('Please select whether data encryption is used')).not.toBeInTheDocument();
    });
  });

  test('clears encryption error when no is selected', async () => {
    render(<MemoryRouter><CybersecurityMeasures onContinue={mockOnContinue} /></MemoryRouter>);
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(screen.getByText('Please select whether data encryption is used')).toBeInTheDocument();
    });
    const radioButtons = screen.getAllByRole('radio');
    fireEvent.click(radioButtons[3]); // Encryption no
    await waitFor(() => {
      expect(screen.queryByText('Please select whether data encryption is used')).not.toBeInTheDocument();
    });
  });

  // 5. Optional Fields
  test('endpoint protection is optional - no error when not selected', async () => {
    render(<MemoryRouter><CybersecurityMeasures onContinue={mockOnContinue} /></MemoryRouter>);
    const radioButtons = screen.getAllByRole('radio');
    fireEvent.click(radioButtons[0]); // MFA yes
    fireEvent.click(radioButtons[2]); // Encryption yes
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(mockOnContinue).toHaveBeenCalled();
    });
  });

  test('training is optional - no error when not selected', async () => {
    render(<MemoryRouter><CybersecurityMeasures onContinue={mockOnContinue} /></MemoryRouter>);
    const radioButtons = screen.getAllByRole('radio');
    fireEvent.click(radioButtons[0]); // MFA yes
    fireEvent.click(radioButtons[2]); // Encryption yes
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(mockOnContinue).toHaveBeenCalled();
    });
  });

  // 6. Yes/No Toggle Behavior
  test('MFA defaults to null (no selection)', () => {
    render(<MemoryRouter><CybersecurityMeasures /></MemoryRouter>);
    const radioButtons = screen.getAllByRole('radio');
    const mfaYes = radioButtons[0];
    const mfaNo = radioButtons[1];
    expect(mfaYes.getAttribute('aria-checked')).toBe('false');
    expect(mfaNo.getAttribute('aria-checked')).toBe('false');
  });

  test('can toggle MFA from yes to no', () => {
    render(<MemoryRouter><CybersecurityMeasures /></MemoryRouter>);
    const yesButtons = screen.getAllByRole('radio', { name: /yes/i });
    const noButtons = screen.getAllByRole('radio', { name: /no/i });

    fireEvent.click(yesButtons[0]);
    expect(yesButtons[0].getAttribute('aria-checked')).toBe('true');

    fireEvent.click(noButtons[0]);
    expect(noButtons[0].getAttribute('aria-checked')).toBe('true');
    expect(yesButtons[0].getAttribute('aria-checked')).toBe('false');
  });

  test('can select yes for all fields', () => {
    render(<MemoryRouter><CybersecurityMeasures /></MemoryRouter>);
    const yesButtons = screen.getAllByRole('radio', { name: /yes/i });

    yesButtons.forEach(btn => fireEvent.click(btn));

    yesButtons.forEach(btn => {
      expect(btn.getAttribute('aria-checked')).toBe('true');
    });
  });

  test('can select no for all fields', () => {
    render(<MemoryRouter><CybersecurityMeasures /></MemoryRouter>);
    const noButtons = screen.getAllByRole('radio', { name: /no/i });

    noButtons.forEach(btn => fireEvent.click(btn));

    noButtons.forEach(btn => {
      expect(btn.getAttribute('aria-checked')).toBe('true');
    });
  });

  // 7. Form Submission
  test('calls onContinue with valid data - all yes', async () => {
    render(<MemoryRouter><CybersecurityMeasures onContinue={mockOnContinue} /></MemoryRouter>);
    const yesButtons = screen.getAllByRole('radio', { name: /yes/i });

    yesButtons.forEach(btn => fireEvent.click(btn));

    fireEvent.click(screen.getByText(/save & continue/i));

    await waitFor(() => {
      expect(mockOnContinue).toHaveBeenCalledWith(
        expect.objectContaining({
          mfa: 'yes',
          encryption: 'yes',
          endpoint: 'yes',
          training: 'yes',
        })
      );
    });
  });

  test('calls onContinue with valid data - all no', async () => {
    render(<MemoryRouter><CybersecurityMeasures onContinue={mockOnContinue} /></MemoryRouter>);
    const noButtons = screen.getAllByRole('radio', { name: /no/i });

    noButtons.forEach(btn => fireEvent.click(btn));

    fireEvent.click(screen.getByText(/save & continue/i));

    await waitFor(() => {
      expect(mockOnContinue).toHaveBeenCalledWith(
        expect.objectContaining({
          mfa: 'no',
          encryption: 'no',
          endpoint: 'no',
          training: 'no',
        })
      );
    });
  });

  test('calls onContinue with mixed yes/no and frameworks', async () => {
    render(<MemoryRouter><CybersecurityMeasures onContinue={mockOnContinue} /></MemoryRouter>);

    const nist = screen.getByText('NIST Framework').closest('label')?.querySelector('input');
    const iso = screen.getByText('ISO 27001').closest('label')?.querySelector('input');
    if (nist) fireEvent.click(nist);
    if (iso) fireEvent.click(iso);

    const radioButtons = screen.getAllByRole('radio');

    fireEvent.click(radioButtons[0]); // MFA yes
    fireEvent.click(radioButtons[3]); // Encryption no
    fireEvent.click(radioButtons[4]); // Endpoint yes

    fireEvent.click(screen.getByText(/save & continue/i));

    await waitFor(() => {
      expect(mockOnContinue).toHaveBeenCalledWith(
        expect.objectContaining({
          mfa: 'yes',
          encryption: 'no',
          endpoint: 'yes',
          training: null,
          frameworks: expect.objectContaining({
            'NIST Framework': true,
            'ISO 27001': true,
            'SOC 2': false,
          }),
        })
      );
    });
  });

  test('does not call onContinue when validation fails', async () => {
    render(<MemoryRouter><CybersecurityMeasures onContinue={mockOnContinue} /></MemoryRouter>);
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(screen.getByText('Please select whether MFA is used')).toBeInTheDocument();
    });
    expect(mockOnContinue).not.toHaveBeenCalled();
  });

  test('shows both errors when both required fields are missing', async () => {
    render(<MemoryRouter><CybersecurityMeasures onContinue={mockOnContinue} /></MemoryRouter>);
    fireEvent.click(screen.getByText(/save & continue/i));
    await waitFor(() => {
      expect(screen.getByText('Please select whether MFA is used')).toBeInTheDocument();
      expect(screen.getByText('Please select whether data encryption is used')).toBeInTheDocument();
    });
  });

  // 8. Navigation
  test('calls onBack when back button is clicked', () => {
    render(<MemoryRouter><CybersecurityMeasures onBack={mockOnBack} /></MemoryRouter>);
    fireEvent.click(screen.getByText('Back'));
    expect(mockOnBack).toHaveBeenCalledTimes(1);
  });

  // 9. Initial Data
  test('renders with initial framework selections', () => {
    const initialData: any = {
      frameworks: {
        'NIST Framework': true,
        'SOC 2': true,
      },
    };
    render(<MemoryRouter><CybersecurityMeasures initial={initialData} /></MemoryRouter>);

    const nist = screen.getByText('NIST Framework').closest('label')?.querySelector('input');
    const soc2 = screen.getByText('SOC 2').closest('label')?.querySelector('input');

    expect(nist).toBeChecked();
    expect(soc2).toBeChecked();
  });

  test('renders with initial yes/no selections', () => {
    const initialData: any = {
      mfa: 'yes',
      encryption: 'no',
      endpoint: 'yes',
      training: 'no',
    };
    render(<MemoryRouter><CybersecurityMeasures initial={initialData} /></MemoryRouter>);

    const radioButtons = screen.getAllByRole('radio');
    expect(radioButtons[0].getAttribute('aria-checked')).toBe('true'); // MFA yes
    expect(radioButtons[3].getAttribute('aria-checked')).toBe('true'); // Encryption no
    expect(radioButtons[4].getAttribute('aria-checked')).toBe('true'); // Endpoint yes
    expect(radioButtons[7].getAttribute('aria-checked')).toBe('true'); // Training no
  });

  test('renders with complete initial data', () => {
    const initialData: any = {
      frameworks: {
        'NIST Framework': true,
        'ISO 27001': true,
      },
      mfa: 'yes',
      encryption: 'yes',
      endpoint: 'no',
      training: 'yes',
    };
    render(<MemoryRouter><CybersecurityMeasures initial={initialData} /></MemoryRouter>);

    const nist = screen.getByText('NIST Framework').closest('label')?.querySelector('input');
    const iso = screen.getByText('ISO 27001').closest('label')?.querySelector('input');

    expect(nist).toBeChecked();
    expect(iso).toBeChecked();

    const radioButtons = screen.getAllByRole('radio');
    expect(radioButtons[0].getAttribute('aria-checked')).toBe('true'); // MFA yes
    expect(radioButtons[2].getAttribute('aria-checked')).toBe('true'); // Encryption yes
    expect(radioButtons[5].getAttribute('aria-checked')).toBe('true'); // Endpoint no
    expect(radioButtons[6].getAttribute('aria-checked')).toBe('true'); // Training yes
  });
});
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
