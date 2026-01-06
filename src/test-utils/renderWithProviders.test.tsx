import React from 'react';
import { render } from '@testing-library/react';
import renderWithProviders from './renderWithProviders';

describe('Render With Providers', () => {
  test('renders component with providers', () => {
    const TestComponent = () => <div>Test</div>;
    const result = renderWithProviders(<TestComponent />);
    expect(result).toBeDefined();
  });
});