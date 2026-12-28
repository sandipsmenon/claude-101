import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ApiExplorerPage } from '../../pages/ApiExplorerPage';
import { mockApi, renderWithProviders } from '../testUtils';

describe('ApiExplorerPage', () => {
  it('shows the raw response of the selected endpoint', async () => {
    mockApi();
    renderWithProviders(<ApiExplorerPage />);

    expect(
      await screen.findByRole('region', { name: 'Response body for /api/v1/health' }),
    ).toHaveTextContent('"status": "healthy"');

    await userEvent.click(screen.getByRole('radio', { name: 'GET /api/v1/items' }));

    expect(
      await screen.findByRole('region', { name: 'Response body for /api/v1/items' }),
    ).toHaveTextContent('"total": 2');
  });

  it('sends the request again on demand', async () => {
    const fetchMock = mockApi();
    renderWithProviders(<ApiExplorerPage />);
    await screen.findByText('200');

    await userEvent.click(screen.getByRole('button', { name: 'Send again' }));

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
