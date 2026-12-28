import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { HealthPanel } from '../../components/HealthPanel';
import { healthFixture, mockApi, neverResponds, renderWithProviders } from '../testUtils';

describe('HealthPanel', () => {
  it('shows a loading state while waiting', () => {
    mockApi({ '/api/v1/health': neverResponds });
    renderWithProviders(<HealthPanel />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading API health');
  });

  it('shows the service details', async () => {
    mockApi();
    renderWithProviders(<HealthPanel />);

    expect(await screen.findByText('Healthy')).toBeInTheDocument();
    const panel = screen.getByRole('region', { name: 'API health' });
    expect(within(panel).getByText('1.0.0')).toBeInTheDocument();
  });

  it('shows an error and recovers when the user tries again', async () => {
    let isUp = false;
    mockApi({
      '/api/v1/health': () =>
        isUp ? Response.json(healthFixture) : new Response('', { status: 500 }),
    });
    renderWithProviders(<HealthPanel />);

    expect(await screen.findByRole('alert')).toHaveTextContent('status 500');

    isUp = true;
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('Healthy')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
