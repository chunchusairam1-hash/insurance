import { MemoryRouter } from 'react-router-dom';
describe('dummy', () => { it('works', () => { expect(1).toBe(1); }); });
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));