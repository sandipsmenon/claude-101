import { ItemsPanel } from '../components/ItemsPanel';
import { PageHeading } from '../components/PageHeading';

export function ProjectsPage() {
  return (
    <>
      <PageHeading title="Projects" description="Every application in the monorepo." />
      <ItemsPanel />
    </>
  );
}
