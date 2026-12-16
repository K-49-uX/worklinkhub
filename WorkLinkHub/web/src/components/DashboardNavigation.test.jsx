import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import AdminLayout from './AdminLayout.jsx';
import OrgLayout from './OrgLayout.jsx';

vi.mock('../context/AuthContext.jsx', () => ({
  useAuth: () => ({
    user: { name: 'Test User', role: 'organization' },
    logout: vi.fn(),
  }),
}));

describe.each([
  ['organization', OrgLayout, '/org', 'Organization menu'],
  ['admin', AdminLayout, '/admin', 'Admin menu'],
])('%s dashboard navigation', (_name, Layout, initialPath, navigationLabel) => {
  it('opens accessibly and closes after choosing a destination', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={[initialPath]}>
        <Layout><p>Dashboard</p></Layout>
      </MemoryRouter>,
    );

    const toggle = screen.getByRole('button', { name: 'Open navigation menu' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    await user.click(toggle);

    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('navigation', { name: navigationLabel })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Opportunities' }));

    expect(screen.getByRole('button', { name: 'Open navigation menu' })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('link', { name: 'Opportunities' })).toHaveAttribute('aria-current', 'page');
  });
});
