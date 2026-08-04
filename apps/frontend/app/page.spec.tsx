import { render, screen } from '@testing-library/react';
import Home from './page';

describe('Home Page', () => {
  it('renders the main heading', () => {
    render(<Home />);
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveTextContent('INI ToDoManager');
  });

  it('renders welcome text', () => {
    render(<Home />);
    const text = screen.getByText('Welcome to the task management system');
    expect(text).toBeInTheDocument();
  });
});
