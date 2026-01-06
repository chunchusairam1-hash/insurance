import React from 'react';

import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import RiskAssessment from './RiskAssessment';
import { MemoryRouter } from 'react-router-dom';

describe('RiskAssessment', () => {
  const mockOnBack = jest.fn();
  const mockOnContinue = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  it('renders form with all elements', () => {
    render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    expect(screen.getByText('Risk Assessment')).toBeInTheDocument();
    expect(screen.getByText('Security features and risk factors')).toBeInTheDocument();
    expect(screen.getByText('Business Interruption Coverage Needed?')).toBeInTheDocument();
    expect(screen.getByText('Security Features')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Enter distance in feet')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Enter distance in miles')).toBeInTheDocument();
  });

  it('validates business interruption is required', () => {
    render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    fireEvent.click(screen.getByText('Continue'));

    expect(screen.getByText('Please select if business interruption coverage is needed')).toBeInTheDocument();
    expect(mockOnContinue).not.toHaveBeenCalled();
  });

  it('validates fire hydrant distance is required', () => {
    render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    fireEvent.click(screen.getByText('Continue'));

    expect(screen.getByText('Distance to fire hydrant is required')).toBeInTheDocument();
  });

  it('validates fire station distance is required', () => {
    render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    fireEvent.click(screen.getByText('Continue'));

    expect(screen.getByText('Distance to fire station is required')).toBeInTheDocument();
  });

  it('validates fire hydrant distance maximum limit', () => {
    render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const hydrantInput = screen.getByPlaceholderText('Enter distance in feet');
    fireEvent.change(hydrantInput, { target: { value: '60000' } });
    fireEvent.click(screen.getByText('Continue'));

    expect(screen.getByText('Distance seems too large (max 50,000 ft)')).toBeInTheDocument();
  });

  it('validates fire station distance maximum limit', () => {
    render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const stationInput = screen.getByPlaceholderText('Enter distance in miles');
    fireEvent.change(stationInput, { target: { value: '600' } });
    fireEvent.click(screen.getByText('Continue'));

    expect(screen.getByText('Distance seems too large (max 500 miles)')).toBeInTheDocument();
  });

  it('formats fire hydrant distance with commas', () => {
    render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const hydrantInput = screen.getByPlaceholderText('Enter distance in feet');
    fireEvent.change(hydrantInput, { target: { value: '5000' } });

    expect(hydrantInput).toHaveValue('5,000');
  });

  it('allows decimal input for fire station distance', () => {
    render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const stationInput = screen.getByPlaceholderText('Enter distance in miles');
    fireEvent.change(stationInput, { target: { value: '2.5' } });

    expect(stationInput).toHaveValue('2.5');
  });

  it('limits decimal places to 2 for fire station distance', () => {
    render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const stationInput = screen.getByPlaceholderText('Enter distance in miles');
    fireEvent.change(stationInput, { target: { value: '2.555' } });

    expect(stationInput).toHaveValue('2.55');
  });

  it('selects Yes for business interruption', () => {
    render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const yesButton = screen.getByRole('button', { name: /Yes/i, pressed: false });
    fireEvent.click(yesButton);

    expect(yesButton).toHaveAttribute('aria-pressed', 'true');
  });

  it('selects No for business interruption', () => {
    render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const noButton = screen.getByRole('button', { name: /No/i, pressed: false });
    fireEvent.click(noButton);

    expect(noButton).toHaveAttribute('aria-pressed', 'true');
  });

  it('clears error when business interruption is selected', () => {
    render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    fireEvent.click(screen.getByText('Continue'));
    expect(screen.getByText('Please select if business interruption coverage is needed')).toBeInTheDocument();

    const yesButton = screen.getByRole('button', { name: /Yes/i, pressed: false });
    fireEvent.click(yesButton);

    expect(screen.queryByText('Please select if business interruption coverage is needed')).not.toBeInTheDocument();
  });

  it('clears error when typing in hydrant distance field', () => {
    render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    fireEvent.click(screen.getByText('Continue'));
    expect(screen.getByText('Distance to fire hydrant is required')).toBeInTheDocument();

    const hydrantInput = screen.getByPlaceholderText('Enter distance in feet');
    fireEvent.change(hydrantInput, { target: { value: '500' } });

    expect(screen.queryByText('Distance to fire hydrant is required')).not.toBeInTheDocument();
  });

  it('clears error when typing in station distance field', () => {
    render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    fireEvent.click(screen.getByText('Continue'));
    expect(screen.getByText('Distance to fire station is required')).toBeInTheDocument();

    const stationInput = screen.getByPlaceholderText('Enter distance in miles');
    fireEvent.change(stationInput, { target: { value: '2' } });

    expect(screen.queryByText('Distance to fire station is required')).not.toBeInTheDocument();
  });

  it('toggles security feature on', () => {
    render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const alarmButton = screen.getByRole('button', { name: /Burglar\/Fire Alarm/i });
    fireEvent.click(alarmButton);

    expect(alarmButton).toHaveClass('border-[#3D5FD1]');
  });

  it('toggles security feature off', () => {
    render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const alarmButton = screen.getByRole('button', { name: /Burglar\/Fire Alarm/i });
    fireEvent.click(alarmButton);
    expect(alarmButton).toHaveClass('border-[#3D5FD1]');

    fireEvent.click(alarmButton);
    expect(alarmButton).toHaveClass('border-[#E5E7EB]');
  });

  it('renders all 9 security features', () => {
    render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    expect(screen.getByText('Burglar/Fire Alarm')).toBeInTheDocument();
    expect(screen.getByText('Sprinkler System')).toBeInTheDocument();
    expect(screen.getByText('Security Cameras')).toBeInTheDocument();
    expect(screen.getByText('Security Guards')).toBeInTheDocument();
    expect(screen.getByText('Fire Extinguishers')).toBeInTheDocument();
    expect(screen.getByText('Smoke Detectors')).toBeInTheDocument();
    expect(screen.getByText('Perimeter Fencing')).toBeInTheDocument();
    expect(screen.getByText('Motion Detectors')).toBeInTheDocument();
    expect(screen.getByText('Access Control System')).toBeInTheDocument();
  });

  it('calls onBack when back button is clicked', () => {
    render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    fireEvent.click(screen.getByText('Back'));

    expect(mockOnBack).toHaveBeenCalledTimes(1);
  });

  it('submits form with valid data and no security features', () => {
    render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const yesButton = screen.getByRole('button', { name: /Yes/i, pressed: false });
    fireEvent.click(yesButton);

    const hydrantInput = screen.getByPlaceholderText('Enter distance in feet');
    fireEvent.change(hydrantInput, { target: { value: '500' } });

    const stationInput = screen.getByPlaceholderText('Enter distance in miles');
    fireEvent.change(stationInput, { target: { value: '2.5' } });

    fireEvent.click(screen.getByText('Continue'));

    expect(mockOnContinue).toHaveBeenCalledWith({
      interruption: 'yes',
      features: {
        'Burglar/Fire Alarm': false,
        'Sprinkler System': false,
        'Security Cameras': false,
        'Security Guards': false,
        'Fire Extinguishers': false,
        'Smoke Detectors': false,
        'Perimeter Fencing': false,
        'Motion Detectors': false,
        'Access Control System': false
      },
      hydrantFt: '500',
      stationMiles: '2.5'
    });
  });

  it('submits form with selected security features', () => {
    render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const noButton = screen.getByRole('button', { name: /No/i, pressed: false });
    fireEvent.click(noButton);

    const alarmButton = screen.getByRole('button', { name: /Burglar\/Fire Alarm/i });
    fireEvent.click(alarmButton);

    const sprinklerButton = screen.getByRole('button', { name: /Sprinkler System/i });
    fireEvent.click(sprinklerButton);

    const hydrantInput = screen.getByPlaceholderText('Enter distance in feet');
    fireEvent.change(hydrantInput, { target: { value: '1000' } });

    const stationInput = screen.getByPlaceholderText('Enter distance in miles');
    fireEvent.change(stationInput, { target: { value: '5' } });

    fireEvent.click(screen.getByText('Continue'));

    expect(mockOnContinue).toHaveBeenCalledWith({
      interruption: 'no',
      features: {
        'Burglar/Fire Alarm': true,
        'Sprinkler System': true,
        'Security Cameras': false,
        'Security Guards': false,
        'Fire Extinguishers': false,
        'Smoke Detectors': false,
        'Perimeter Fencing': false,
        'Motion Detectors': false,
        'Access Control System': false
      },
      hydrantFt: '1,000',
      stationMiles: '5'
    });
  });

  it('filters non-numeric characters from hydrant distance', () => {
    render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const hydrantInput = screen.getByPlaceholderText('Enter distance in feet');
    fireEvent.change(hydrantInput, { target: { value: 'abc123xyz' } });

    expect(hydrantInput).toHaveValue('123');
  });

  it('filters non-numeric and non-decimal characters from station distance', () => {
    render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const stationInput = screen.getByPlaceholderText('Enter distance in miles');
    fireEvent.change(stationInput, { target: { value: 'abc12.5xyz' } });

    expect(stationInput).toHaveValue('12.5');
  });

  it('prevents multiple decimal points in station distance', () => {
    render(<MemoryRouter><RiskAssessment onBack={mockOnBack} onContinue={mockOnContinue} /></MemoryRouter>);

    const stationInput = screen.getByPlaceholderText('Enter distance in miles');
    fireEvent.change(stationInput, { target: { value: '2.5.5' } });

    expect(stationInput).toHaveValue('2.55');
  });
});
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
