import { HostsPanel } from '../components/HostsPanel';
import { PageHeading } from '../components/PageHeading';

export function HostsPage() {
  return (
    <>
      <PageHeading
        title="Hosts"
        description="The machines that run the projects. The ones that need attention come first."
      />
      <HostsPanel />
    </>
  );
}
