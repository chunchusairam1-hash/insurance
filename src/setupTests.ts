import '@testing-library/jest-dom';
import React from 'react';
import { TextEncoder, TextDecoder } from 'util';

declare global {
  // Type declaration for the global mockElement helper used in tests
  // eslint-disable-next-line no-var
  var mockElement: (tag: string, props?: any, children?: any) => ReturnType<typeof React.createElement>;
}

// Polyfills for Node.js environment
global.TextEncoder = TextEncoder as any;
global.TextDecoder = TextDecoder as any;

// Global mock for React components to avoid jsx_runtime_1 issues
global.React = React;

// Global createElement function for mocks
(global as any).mockElement = (tag: string, props: any = {}, children?: any) =>
  React.createElement(tag, props, children);

// Mocks for browser APIs
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: any) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  }),
});

// ResizeObserver mock
class ResizeObserverMock {
  observe() { }
  unobserve() { }
  disconnect() { }
}
(global as any).ResizeObserver = ResizeObserverMock;

// scrollTo mock
window.scrollTo = jest.fn();
(global as any).scrollTo = window.scrollTo;

// Lucide-react global mock
jest.mock('lucide-react', () => {
  return new Proxy(
    {},
    {
      get: (target, prop) => {
        return (props: any) => {
          return require('react').createElement('div', {
            'data-testid': `icon-${String(prop).toLowerCase()}`,
            ...props,
          });
        };
      },
    }
  );
});

// Performance optimization for tests
Object.defineProperty(window, 'performance', {
  value: {
    now: jest.fn(() => 50),
  },
});
