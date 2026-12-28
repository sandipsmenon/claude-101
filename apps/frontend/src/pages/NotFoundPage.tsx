import { Link } from 'react-router';
import { PageHeading } from '../components/PageHeading';

export function NotFoundPage() {
  return (
    <>
      <PageHeading title="Page not found" description="No page exists at this address." />
      <Link to="/" className="text-accent text-sm underline underline-offset-4">
        Go to the overview
      </Link>
    </>
  );
}
