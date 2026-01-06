import { yesNo } from './ReviewUtils';

describe('ReviewUtils', () => {
  test('yesNo returns Yes for truthy values', () => {
    expect(yesNo(true)).toBe('Yes');
    expect(yesNo('true')).toBe('Yes');
    expect(yesNo(1)).toBe('Yes');
  });

  test('yesNo returns No for falsy values', () => {
    expect(yesNo(false)).toBe('No');
    expect(yesNo('')).toBe('No');
    expect(yesNo(0)).toBe('No');
    expect(yesNo(null)).toBe('No');
    expect(yesNo(undefined)).toBe('No');
  });
});