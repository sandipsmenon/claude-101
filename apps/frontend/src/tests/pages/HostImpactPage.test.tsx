import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../../App';
import { mockApi, neverResponds, renderWithProviders } from '../testUtils';

const IMPACT_PATH = '/api/v1/hosts/{host_id}/impact';

describe('HostImpactPage', () => {
  it('requests the host in the address', async () => {
    const fetchMock = mockApi();
    renderWithProviders(<App />, { route: '/hosts/2' });

    expect(await screen.findByRole('heading', { level: 1, name: 'api-prod-1' })).toBeVisible();
    expect(fetchMock).toHaveBeenCalledWith(
      'http://api.test/api/v1/hosts/2/impact',
      expect.anything(),
    );
  });

  it.each([
    ['/hosts/999', 404],
    ['/hosts/abc', 422],
  ])('explains that %s is not a host', async (route, status) => {
    mockApi({ [IMPACT_PATH]: () => new Response('', { status }) });
    renderWithProviders(<App />, { route });

    expect(await screen.findByRole('heading', { name: 'Host not found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'All hosts' })).toHaveAttribute('href', '/hosts');
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument();
  });

  it('shows a loading message until the impact arrives', () => {
    mockApi({ [IMPACT_PATH]: neverResponds });
    renderWithProviders(<App />, { route: '/hosts/2' });

    expect(screen.getByRole('status')).toHaveTextContent('Loading host impact…');
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('recovers from a failure when the user tries again', async () => {
    mockApi({ [IMPACT_PATH]: () => new Response('', { status: 500 }) });
    renderWithProviders(<App />, { route: '/hosts/2' });
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load host impact');

    mockApi();
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('table')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
