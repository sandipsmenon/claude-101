import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { OverviewPage } from '../../pages/OverviewPage';
import { mockApi, neverResponds, renderWithProviders } from '../testUtils';

describe('OverviewPage', () => {
  it('shows the dashboard content from the API', async () => {
    mockApi();
    renderWithProviders(<OverviewPage />);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Engineering Dashboard' }),
    ).toBeInTheDocument();
    const summary = screen.getByRole('region', { name: 'Summary' });
    expect(within(summary).getByText('2')).toBeInTheDocument();
    expect(within(summary).getAllByText('Operational')).toHaveLength(2);
    expect(await screen.findByRole('row', { name: /Frontend Application/ })).toBeInTheDocument();
  });

  it('shows a loading state for each section', () => {
    mockApi({
      '/api/v1/health': neverResponds,
      '/api/v1/dashboard': neverResponds,
      '/api/v1/items': neverResponds,
    });
    renderWithProviders(<OverviewPage />);

    expect(screen.getAllByRole('status')).toHaveLength(3);
  });

  it('keeps working sections visible when one request fails', async () => {
    mockApi({ '/api/v1/dashboard': () => new Response('', { status: 500 }) });
    renderWithProviders(<OverviewPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load summary');
    expect(await screen.findByText('Healthy')).toBeInTheDocument();
    expect(await screen.findByRole('table')).toBeInTheDocument();
  });
});
