import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HostImpactDetails } from '../../components/HostImpactDetails';
import type { HostImpact } from '../../types/api';
import { hostImpactFixture } from '../testUtils';

const covered: HostImpact = {
  ...hostImpactFixture,
  projects: hostImpactFixture.projects.map((project) => ({
    ...project,
    remaining_hosts: ['web-2', 'web-3'],
    stays_available: true,
  })),
  all_stay_available: true,
};

const CAPACITY_NOTE = 'The spare capacity of the remaining hosts is not checked.';

describe('HostImpactDetails', () => {
  it('shows the condition of the host', () => {
    render(<HostImpactDetails impact={hostImpactFixture} />);

    expect(screen.getByText('Strained')).toBeInTheDocument();
    expect(screen.getByText('Production')).toBeInTheDocument();
    expect(screen.getByText('71%')).toBeInTheDocument();
    expect(screen.getByText('86%')).toBeInTheDocument();
  });

  it('says when every project stays available', () => {
    render(<HostImpactDetails impact={covered} />);

    expect(
      screen.getByText('Every project stays available without this host.'),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('cell', { name: 'Available' })).toHaveLength(2);
    expect(screen.getAllByRole('cell', { name: 'web-2, web-3' })).toHaveLength(2);
  });

  it('names only the projects that become unavailable', () => {
    render(<HostImpactDetails impact={hostImpactFixture} />);

    expect(
      screen.getByText('Not available without this host: Backend Application.'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('row', { name: 'Backend Application Unavailable None' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('row', { name: 'Frontend Application Available web-2' }),
    ).toBeInTheDocument();
  });

  it('says that spare capacity is not checked', () => {
    render(<HostImpactDetails impact={covered} />);

    expect(screen.getByText(CAPACITY_NOTE)).toBeInTheDocument();
  });

  it('explains a host without projects', () => {
    render(
      <HostImpactDetails
        impact={{ ...hostImpactFixture, projects: [], all_stay_available: true }}
      />,
    );

    expect(screen.getByText('No project runs on this host.')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(screen.queryByText(CAPACITY_NOTE)).not.toBeInTheDocument();
  });
});
