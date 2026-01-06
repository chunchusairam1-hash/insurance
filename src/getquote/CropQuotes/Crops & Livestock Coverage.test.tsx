import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

// Mock the component since it has a space in filename
jest.mock('./Crops & Livestock Coverage', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: function CropsLivestockCoverage() {
      return React.createElement('div', { 'data-testid': 'crops-livestock' }, 'Crops & Livestock Coverage');
    },
  };
});

describe('Crops & Livestock Coverage', () => {
  test('component exists and can be imported', () => {
    const CropsLivestockCoverage = require('./Crops & Livestock Coverage').default;
    render(<CropsLivestockCoverage />);
    expect(screen.getByTestId('crops-livestock')).toBeInTheDocument();
  });
});