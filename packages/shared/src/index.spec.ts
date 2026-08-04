import { API_VERSION } from './index';

describe('Shared Package', () => {
  it('should export API_VERSION', () => {
    expect(API_VERSION).toBe('1.0.0');
  });
});
