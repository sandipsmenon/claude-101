import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import { mockApi, renderWithProviders } from './testUtils';

describe('App', () => {
  it('navigates between pages from the sidebar', async () => {
    mockApi();
    renderWithProviders(<App />);
    const nav = screen.getByRole('navigation', { name: 'Main' });

    await userEvent.click(within(nav).getByRole('link', { name: 'Projects' }));

    expect(screen.getByRole('heading', { level: 1, name: 'Projects' })).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: 'Projects' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('reports an unreachable API in the header', async () => {
    mockApi({ '/api/v1/health': () => Promise.reject(new TypeError('Failed to fetch')) });
    renderWithProviders(<App />, { route: '/projects' });

    expect(await within(screen.getByRole('banner')).findByText('Unreachable')).toBeInTheDocument();
  });

  it('shows a not-found page for unknown addresses', () => {
    mockApi();
    renderWithProviders(<App />, { route: '/nope' });

    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });
});
