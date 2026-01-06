import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import SelectCoverages from './SelectCoverages';
import { MemoryRouter } from 'react-router-dom';

jest.mock('../../components/HeadersBar', () => ({
  __esModule: true,
  default: () => require('react').createElement('div', { "data-testid": "header-bar" }, "HeaderBar")
}));

jest.mock('../../components/StepBar', () => ({
  __esModule: true,
  default: ({ steps, active, selectedTags }: any) => require('react').createElement('div', { "data-testid": "step-bar" }, [
    require('react').createElement('div', { key: 'active' }, `Active: ${active}`),
    require('react').createElement('div', { key: 'steps' }, `Steps: ${steps.length}`),
    require('react').createElement('div', { key: 'tags' }, `Tags: ${selectedTags.join(', ')}`)
  ])
}));

jest.mock('lucide-react', () => new Proxy({}, {
  get: (target, prop) => {
    return ({ size, ...props }: any) => require('react').createElement('div', { 'data-testid': `${String(prop).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}-icon`, ...props });
  }
}));

describe('SelectCoverages', () => {
  it('renders with default selected coverages', () => {
    render(<MemoryRouter><SelectCoverages /></MemoryRouter>);
    expect(screen.getByText('Select Coverages')).toBeInTheDocument();
    expect(screen.getAllByText('Business Owners Policy (BOP)').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Commercial Property Insurance').length).toBeGreaterThan(0);
  });

  it('displays default selected chips', () => {
    render(<MemoryRouter><SelectCoverages /></MemoryRouter>);
    const bopChips = screen.getAllByText('Business Owners Policy (BOP)');
    const propertyChips = screen.getAllByText('Commercial Property Insurance');
    expect(bopChips.length).toBeGreaterThan(0);
    expect(propertyChips.length).toBeGreaterThan(0);
  });

  it('toggles coverage selection on click', () => {
    render(<MemoryRouter><SelectCoverages /></MemoryRouter>);
    const autoButton = screen.getByRole('button', { name: /Commercial Auto Insurance/i });

    expect(autoButton).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(autoButton);
    expect(autoButton).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(autoButton);
    expect(autoButton).toHaveAttribute('aria-pressed', 'false');
  });

  it('shows error when no coverage is selected', () => {
    render(<MemoryRouter><SelectCoverages defaultSelectedIds={[]} /></MemoryRouter>);
    expect(screen.getByText('Please select at least one coverage type')).toBeInTheDocument();
  });

  it('disables submit button when no coverage selected', () => {
    render(<MemoryRouter><SelectCoverages defaultSelectedIds={[]} /></MemoryRouter>);
    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    expect(submitButton).toBeDisabled();
  });

  it('enables submit button when coverage is selected', () => {
    render(<MemoryRouter><SelectCoverages /></MemoryRouter>);
    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    expect(submitButton).not.toBeDisabled();
  });

  it('calls onNext with selected IDs on submit', () => {
    const onNext = jest.fn();
    render(<MemoryRouter><SelectCoverages onNext={onNext} /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(onNext).toHaveBeenCalledWith(['bop', 'property']);
  });

  it('prevents submit when no coverage selected', () => {
    const onNext = jest.fn();
    render(<MemoryRouter><SelectCoverages defaultSelectedIds={['bop']} onNext={onNext} /></MemoryRouter>);

    const bopButton = screen.getByRole('button', { name: /Business Owners Policy/i });
    fireEvent.click(bopButton);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    fireEvent.click(submitButton);

    expect(onNext).not.toHaveBeenCalled();
    expect(screen.getByText('Please select at least one coverage type')).toBeInTheDocument();
  });

  it('calls onBack when back button is clicked', () => {
    const onBack = jest.fn();
    render(<MemoryRouter><SelectCoverages onBack={onBack} /></MemoryRouter>);

    const backButton = screen.getByRole('button', { name: /Back/i });
    fireEvent.click(backButton);

    expect(onBack).toHaveBeenCalled();
  });

  it('updates chips when coverages are toggled', () => {
    render(<MemoryRouter><SelectCoverages defaultSelectedIds={['bop']} /></MemoryRouter>);

    expect(screen.getAllByText('Business Owners Policy (BOP)')).toHaveLength(2);

    const autoButton = screen.getByRole('button', { name: /Commercial Auto Insurance/i });
    fireEvent.click(autoButton);

    expect(screen.getAllByText('Commercial Auto Insurance').length).toBeGreaterThan(0);
  });

  it('renders all 11 coverage options', () => {
    render(<MemoryRouter><SelectCoverages /></MemoryRouter>);

    expect(screen.getByRole('button', { name: /Business Owners Policy/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Commercial Auto Insurance/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Commercial Property Insurance/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Cyber Liability Insurance/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /General Liability Insurance/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Group Health Insurance/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Group Life Insurance/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ocean Marine Insurance/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Professional Liability/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Umbrella Insurance/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Worker's Compensation Insurance/i })).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(<MemoryRouter><SelectCoverages className="custom-class" /></MemoryRouter>);
    const section = container.querySelector('section');
    expect(section).toHaveClass('custom-class');
  });

  it('maintains selection order in onNext callback', () => {
    const onNext = jest.fn();
    render(<MemoryRouter><SelectCoverages defaultSelectedIds={[]} onNext={onNext} /></MemoryRouter>);

    fireEvent.click(screen.getByRole('button', { name: /Cyber Liability Insurance/i }));
    fireEvent.click(screen.getByRole('button', { name: /Commercial Auto Insurance/i }));
    fireEvent.click(screen.getByRole('button', { name: /Business Owners Policy/i }));

    fireEvent.click(screen.getByRole('button', { name: /Save & Continue/i }));

    expect(onNext).toHaveBeenCalledWith(['bop', 'auto', 'cyber']);
  });

  it('clears error when coverage is selected', () => {
    render(<MemoryRouter><SelectCoverages defaultSelectedIds={['bop']} /></MemoryRouter>);

    const bopButton = screen.getByRole('button', { name: /Business Owners Policy/i });
    fireEvent.click(bopButton);

    expect(screen.getByText('Please select at least one coverage type')).toBeInTheDocument();

    fireEvent.click(bopButton);

    expect(screen.queryByText('Please select at least one coverage type')).not.toBeInTheDocument();
  });

  it('renders HeaderBar component', () => {
    render(<MemoryRouter><SelectCoverages /></MemoryRouter>);
    expect(screen.getByTestId('header-bar')).toBeInTheDocument();
  });

  it('renders StepBar with correct props', () => {
    render(<MemoryRouter><SelectCoverages /></MemoryRouter>);
    const stepBar = screen.getByTestId('step-bar');
    expect(stepBar).toHaveTextContent('Active: 2');
    expect(stepBar).toHaveTextContent('Steps: 7');
  });

  it('handles form submission with preventDefault', () => {
    const onNext = jest.fn();
    render(<MemoryRouter><SelectCoverages onNext={onNext} /></MemoryRouter>);

    const form = screen.getByRole('button', { name: /Save & Continue/i }).closest('form');
    const submitEvent = new Event('submit', { bubbles: true, cancelable: true });
    const preventDefaultSpy = jest.spyOn(submitEvent, 'preventDefault');

    form?.dispatchEvent(submitEvent);

    expect(preventDefaultSpy).toHaveBeenCalled();
  });

  it('updates StepBar tags when selections change', () => {
    render(<MemoryRouter><SelectCoverages defaultSelectedIds={['bop']} /></MemoryRouter>);

    expect(screen.getByTestId('step-bar')).toHaveTextContent('Business Owners Policy (BOP)');

    fireEvent.click(screen.getByRole('button', { name: /Commercial Auto Insurance/i }));

    expect(screen.getByTestId('step-bar')).toHaveTextContent('Commercial Auto Insurance');
  });

  it('renders coverage cards with correct aria-pressed state', () => {
    render(<MemoryRouter><SelectCoverages defaultSelectedIds={['bop', 'auto']} /></MemoryRouter>);

    expect(screen.getByRole('button', { name: /Business Owners Policy/i })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /Commercial Auto Insurance/i })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /Cyber Liability Insurance/i })).toHaveAttribute('aria-pressed', 'false');
  });

  it('handles multiple rapid toggles correctly', () => {
    render(<MemoryRouter><SelectCoverages defaultSelectedIds={[]} /></MemoryRouter>);

    const bopButton = screen.getByRole('button', { name: /Business Owners Policy/i });

    fireEvent.click(bopButton);
    fireEvent.click(bopButton);
    fireEvent.click(bopButton);

    expect(bopButton).toHaveAttribute('aria-pressed', 'true');
  });

  it('does not call onNext or onBack if not provided', () => {
    render(<MemoryRouter><SelectCoverages /></MemoryRouter>);

    const submitButton = screen.getByRole('button', { name: /Save & Continue/i });
    const backButton = screen.getByRole('button', { name: /Back/i });

    expect(() => fireEvent.click(submitButton)).not.toThrow();
    expect(() => fireEvent.click(backButton)).not.toThrow();
  });
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));
