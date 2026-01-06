import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import '@testing-library/jest-dom';
import * as jestDomMatchers from '@testing-library/jest-dom/matchers';
import { describe, test, jest, beforeEach } from '@jest/globals';
import LifeQuoteSubmitted from './LifeQuoteSubmitted';
import { MemoryRouter } from 'react-router-dom';

// Extend jest matchers
// @ts-ignore
const { default: _, ...matchers } = jestDomMatchers;
expect.extend(matchers);

// Mock react-router-dom
const mockNavigate = jest.fn();
const mockLocation = {
  pathname: '/life-quote',
  state: null as any,
  search: '',
  hash: '',
  key: 'default'
};
// Use a real URLSearchParams behavior for the mock
let mockSearchParamsValues = new URLSearchParams();
const mockSearchParams = {
  get: jest.fn((key: string) => mockSearchParamsValues.get(key)),
  set: jest.fn((key: string, value: string) => mockSearchParamsValues.set(key, value)),
  delete: jest.fn((key: string) => mockSearchParamsValues.delete(key)),
  entries: jest.fn(() => mockSearchParamsValues.entries()),
  keys: jest.fn(() => mockSearchParamsValues.keys()),
};

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom') as any,
  useNavigate: () => mockNavigate,
  useLocation: () => mockLocation,
  useSearchParams: () => [mockSearchParams, jest.fn()],
}));

// Mock HeaderBar
jest.mock('./HeadersBar', () => ({
  __esModule: true,
  default: () => <div data-testid="header-bar">HeaderBar</div>
}));

const mockWriteText = jest.fn(() => Promise.resolve());

const mockFetch = jest.fn();
// @ts-ignore
global.fetch = mockFetch;

const originalNavigator = { ...window.navigator };
window.alert = jest.fn();

const defaultProps = {
  referenceNumber: 'LIFE-20250714-1204',
  onBack: jest.fn(),
};

const renderComponent = (props: any = {}) => {
  return render(
    <MemoryRouter>
      <LifeQuoteSubmitted {...defaultProps} {...props} />
    </MemoryRouter>
  );
};

beforeEach(() => {
  jest.clearAllMocks();
  mockSearchParamsValues = new URLSearchParams();
  mockLocation.pathname = '/life-quote';
  mockLocation.state = null;

  Object.defineProperty(window.navigator, 'clipboard', {
    value: {
      writeText: mockWriteText,
    },
    configurable: true,
  });
});

describe('Core Rendering', () => {
  test('renders reference number and main elements', () => {
    renderComponent();
    expect(screen.getByText(/LIFE-20250714-1204/)).toBeInTheDocument();
    expect(screen.getByTestId('header-bar')).toBeInTheDocument();
    expect(screen.getByText(/Thank You!/i)).toBeInTheDocument();
  });

  test('shows correct title from quoteType prop', () => {
    renderComponent({ quoteType: 'Home' });
    expect(screen.getByRole('heading', { level: 1, name: /Home Insurance Quote/i })).toBeInTheDocument();
  });

  test('shows correct title for different quote types via URL', () => {
    mockSearchParamsValues.set('type', 'commercial-auto');
    renderComponent();
    expect(screen.getByRole('heading', { level: 1, name: /Commercial Auto Insurance Quote/i })).toBeInTheDocument();
  });

  test('shows correct title for different quote types via pathname', () => {
    mockLocation.pathname = '/auto-quote';
    renderComponent();
    expect(screen.getByRole('heading', { level: 1, name: /Auto Insurance Quote/i })).toBeInTheDocument();
  });
});

describe('Navigation', () => {
  test('calls onBack when back button is clicked', async () => {
    const onBack = jest.fn();
    renderComponent({ onBack });
    const user = userEvent.setup();
    const backBtn = screen.getByRole('button', { name: /Back/i });
    await user.click(backBtn);
    expect(onBack).toHaveBeenCalled();
  });

  test('navigates to home when onBack is not provided', async () => {
    renderComponent({ onBack: undefined });
    const user = userEvent.setup();
    const backBtn = screen.getByRole('button', { name: /Back/i });
    await user.click(backBtn);
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });
});

describe('Copy Functionality', () => {
  test('copies reference number to clipboard', async () => {
    renderComponent();
    const copyButton = screen.getByLabelText('Copy reference number');
    fireEvent.click(copyButton);

    await waitFor(() => {
      expect(mockWriteText).toHaveBeenCalledWith('LIFE-20250714-1204');
    });
    expect(await screen.findByText(/Copied to clipboard/i)).toBeInTheDocument();

    // Wait for it to reset
    await waitFor(() => {
      expect(screen.queryByText(/Copied to clipboard/i)).not.toBeInTheDocument();
    }, { timeout: 2000 });
  });

  test('handles clipboard failure gracefully', async () => {
    (mockWriteText as any).mockRejectedValueOnce(new Error('Clipboard fail'));
    renderComponent();
    const copyButton = screen.getByLabelText('Copy reference number');
    fireEvent.click(copyButton);

    await waitFor(() => {
      expect(mockWriteText).toHaveBeenCalled();
    });
    // The "Copied" message should not appear if it failed
    expect(screen.queryByText(/Copied/i)).not.toBeInTheDocument();
  });
  test('fallbacks to execCommand when clipboard API is missing', async () => {
    // Clear clipboard API for this test
    Object.defineProperty(window.navigator, 'clipboard', {
      value: undefined,
      configurable: true,
    });

    const mockExec = jest.fn(() => true);
    document.execCommand = mockExec as any;

    renderComponent();
    const copyButton = screen.getByLabelText('Copy reference number');
    fireEvent.click(copyButton);

    await waitFor(() => {
      expect(mockExec).toHaveBeenCalledWith('copy');
    });
    expect(await screen.findByText(/Copied to clipboard/i)).toBeInTheDocument();

    // Restore
    Object.defineProperty(window, 'navigator', {
      value: originalNavigator,
      configurable: true,
    });
  });
});

describe('Download Functionality', () => {
  const mockBlob = new Blob(['test'], { type: 'application/pdf' });

  test('extracts ID from query params and handles download', async () => {
    mockSearchParamsValues.set('id', '5678');
    (mockFetch as any).mockResolvedValueOnce({
      ok: true,
      blob: () => Promise.resolve(mockBlob),
    });

    renderComponent();
    const downloadBtn = screen.getByRole('button', { name: /Download Application/i });
    fireEvent.click(downloadBtn);

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/5678/download-pdf'),
        expect.any(Object)
      );
    });
  });

  test('extracts ID from location state', async () => {
    mockLocation.state = { recordId: '1234' };
    (mockFetch as any).mockResolvedValueOnce({
      ok: true,
      blob: () => Promise.resolve(mockBlob),
    });

    renderComponent();
    const downloadBtn = screen.getByRole('button', { name: /Download Application/i });
    fireEvent.click(downloadBtn);

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/1234/download-pdf'),
        expect.any(Object)
      );
    });
  });

  test('extracts ID from reference number numeric part', async () => {
    renderComponent({ referenceNumber: 'QUOTE-98765' });
    (mockFetch as any).mockResolvedValueOnce({
      ok: true,
      blob: () => Promise.resolve(mockBlob),
    });
    const downloadBtn = screen.getByRole('button', { name: /Download Application/i });
    fireEvent.click(downloadBtn);

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/98765/download-pdf'),
        expect.any(Object)
      );
    });
  });

  test('tries to fetch ID from backend if not found locally', async () => {
    (mockFetch as any).mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ id: 'BackendID' }),
    });
    (mockFetch as any).mockResolvedValueOnce({
      ok: true,
      blob: () => Promise.resolve(mockBlob),
    });

    renderComponent({ referenceNumber: 'NO-NUMBERS-HERE' });
    const downloadBtn = screen.getByRole('button', { name: /Download Application/i });
    fireEvent.click(downloadBtn);

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/BackendID/download-pdf'),
        expect.any(Object)
      );
    });
  });

  test('shows alert if no ID can be found', async () => {
    (mockFetch as any).mockResolvedValue({ ok: false });
    renderComponent({ referenceNumber: 'NO-NUMBERS' });

    const downloadBtn = screen.getByRole('button', { name: /Download Application/i });
    fireEvent.click(downloadBtn);

    await waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith(expect.stringContaining('No quote ID found'));
    });
  });

  test('shows alert if download request fails', async () => {
    mockSearchParamsValues.set('id', 'error-123');
    (mockFetch as any).mockResolvedValue({ ok: false, status: 500 });

    renderComponent();
    const downloadBtn = screen.getByRole('button', { name: /Download Application/i });
    fireEvent.click(downloadBtn);

    await waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith(expect.stringContaining('Download failed'));
    });
  });
});

describe('Accessibility', () => {
  test('has appropriate aria labels for screen readers', () => {
    renderComponent();
    expect(screen.getByLabelText('Copy reference number')).toBeInTheDocument();
    expect(screen.getByLabelText('Reference Number Display')).toBeInTheDocument();
  });
});
