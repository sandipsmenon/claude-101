import { describe, expect, it } from 'vitest';
import { getHostImpact, getHosts } from '../../services/hostsService';
import { hostImpactFixture, hostsFixture, mockApi } from '../testUtils';

describe('hostsService', () => {
  it('returns the hosts', async () => {
    mockApi();

    await expect(getHosts()).resolves.toEqual(hostsFixture);
  });

  it('returns the impact of the requested host', async () => {
    const fetchMock = mockApi();

    await expect(getHostImpact('2')).resolves.toEqual(hostImpactFixture);
    expect(fetchMock).toHaveBeenCalledWith(
      'http://api.test/api/v1/hosts/2/impact',
      expect.anything(),
    );
  });
});
