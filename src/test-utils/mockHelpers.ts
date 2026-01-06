import React from 'react';

// Common prop type for mock components
type MockProps = Record<string, unknown>;

// Helper to create React elements without JSX to avoid jsx_runtime_1 issues
export const createElement = (type: string, props?: MockProps, ...children: React.ReactNode[]) =>
  React.createElement(type, props, ...children);

// Common mock components
export const mockComponent = (testId: string, content?: string) => (props?: MockProps) =>
  createElement('div', { 'data-testid': testId, ...props }, content || testId);

export const mockIcon = (testId: string, symbol?: string) => () =>
  createElement('span', { 'data-testid': testId }, symbol || '→');