import { api } from './api';

describe('API Config', () => {
  test('exports api object', () => {
    expect(api).toBeDefined();
  });
});