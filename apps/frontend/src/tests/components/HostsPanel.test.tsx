import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { HostsPanel } from '../../components/HostsPanel';
import type { HostsResponse } from '../../types/api';
import { hostsFixture, mockApi, neverResponds, renderWithProviders } from '../testUtils';

async function findRowTexts(): Promise<(string | null)[][]> {
  const [, ...rows] = within(await screen.findByRole('table')).getAllByRole('row');
  return rows.map((row) =>
    within(row)
      .getAllByRole('cell')
      .map((cell) => cell.textContent),
  );
}

describe('HostsPanel', () => {
  it('shows each host in the order of the API, with unknown usage and missing projects', async () => {
    mockApi();
    renderWithProviders(<HostsPanel />);

    expect(await findRowTexts()).toEqual([
      ['spare-dev-1', 'Offline', 'Development', 'Unknown', 'Unknown', 'None'],
      [
        'api-prod-1',
        'Strained',
        'Production',
        '71%',
        '86%',
        'Frontend Application, Backend Application',
      ],
    ]);
  });

  it('summarizes the hosts by status', async () => {
    const summary = { healthy: 3, strained: 1, offline: 1 };
    mockApi({ '/api/v1/hosts': () => Response.json({ ...hostsFixture, summary }) });
    renderWithProviders(<HostsPanel />);

    expect(await screen.findByText('1 offline, 1 strained, 3 healthy')).toBeInTheDocument();
  });

  it('explains that there are no hosts', async () => {
    const empty: HostsResponse = {
      hosts: [],
      total: 0,
      summary: { healthy: 0, strained: 0, offline: 0 },
    };
    mockApi({ '/api/v1/hosts': () => Response.json(empty) });
    renderWithProviders(<HostsPanel />);

    expect(await screen.findByText(/No hosts yet/)).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('shows a loading message until the hosts arrive', () => {
    mockApi({ '/api/v1/hosts': neverResponds });
    renderWithProviders(<HostsPanel />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading hosts…');
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('recovers from a failure when the user tries again', async () => {
    mockApi({ '/api/v1/hosts': () => new Response('', { status: 500 }) });
    renderWithProviders(<HostsPanel />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load hosts');

    mockApi();
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('table')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
