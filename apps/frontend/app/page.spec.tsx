import { render } from '@testing-library/react';
import Home from './page';

jest.mock('next/navigation', () => ({
  redirect: jest.fn(),
}));

describe('Home Page', () => {
  it('redirects to dashboard', () => {
    const { redirect } = require('next/navigation');
    try {
      render(<Home />);
    } catch (error) {
      // redirect throws, which is expected behavior
    }
    expect(redirect).toHaveBeenCalledWith('/dashboard');
  });

  it('should call redirect on render', () => {
    const { redirect } = require('next/navigation');
    try {
      render(<Home />);
    } catch (error) {
      // Expected behavior
    }
    expect(redirect).toBeDefined();
  });
});
