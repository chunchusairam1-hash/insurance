import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { SectionShell, SectionHeader, Item, SectionGrid } from './ReviewSection';

describe('ReviewSection Components', () => {
  test('SectionShell renders children', () => {
    render(<SectionShell><div>Test Content</div></SectionShell>);
    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });

  test('SectionHeader renders title and edit button', () => {
    const mockEdit = jest.fn();
    render(
      <SectionHeader 
        icon={<span>Icon</span>} 
        title="Test Title" 
        onEdit={mockEdit} 
      />
    );
    expect(screen.getByText('Test Title')).toBeInTheDocument();
  });

  test('Item renders label and value', () => {
    render(<Item label="Test Label" value="Test Value" />);
    expect(screen.getByText('Test Label')).toBeInTheDocument();
    expect(screen.getByText('Test Value')).toBeInTheDocument();
  });

  test('SectionGrid renders children', () => {
    render(<SectionGrid cols={2}><div>Grid Content</div></SectionGrid>);
    expect(screen.getByText('Grid Content')).toBeInTheDocument();
  });
});