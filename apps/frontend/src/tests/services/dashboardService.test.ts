import { describe, expect, it } from 'vitest';
import { getDashboard, getHealth, getItems, getRawResponse } from '../../services/dashboardService';
import { dashboardFixture, healthFixture, itemsFixture, mockApi } from '../testUtils';

describe('dashboardService', () => {
  it('returns the body of each endpoint', async () => {
    mockApi();

    await expect(getHealth()).resolves.toEqual(healthFixture);
    await expect(getDashboard()).resolves.toEqual(dashboardFixture);
    await expect(getItems()).resolves.toEqual({ items: itemsFixture, total: 2 });
  });

  it('keeps the response metadata for the API explorer', async () => {
    mockApi();

    await expect(getRawResponse('/api/v1/health')).resolves.toMatchObject({
      status: 200,
      data: healthFixture,
    });
  });
});
