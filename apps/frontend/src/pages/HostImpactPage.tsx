import { Link, useParams } from 'react-router';
import { HostImpactDetails } from '../components/HostImpactDetails';
import { PageHeading } from '../components/PageHeading';
import { Panel } from '../components/Panel';
import { QueryState } from '../components/QueryState';
import { useHostImpact } from '../hooks/useHostImpact';
import { ApiError } from '../services/apiClient';

/** The API answers 404 for an unknown ID, and 422 for one that is not a number. */
function isUnknownHost(error: Error | null): boolean {
  return error instanceof ApiError && (error.status === 404 || error.status === 422);
}

export function HostImpactPage() {
  const { hostId = '' } = useParams();
  const impact = useHostImpact(hostId);

  const backLink = (
    <Link to="/hosts" className="text-accent self-start text-sm underline underline-offset-4">
      All hosts
    </Link>
  );

  if (isUnknownHost(impact.error)) {
    return (
      <>
        <PageHeading title="Host not found" description="No host exists at this address." />
        {backLink}
      </>
    );
  }

  return (
    <>
      {backLink}
      <PageHeading
        title={impact.data?.host.hostname ?? 'Host'}
        description="What happens to its projects without this host."
      />
      <Panel title="Impact">
        <QueryState query={impact} label="host impact">
          {(data) => <HostImpactDetails impact={data} />}
        </QueryState>
      </Panel>
    </>
  );
}
