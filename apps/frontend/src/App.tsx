import { Route, Routes } from 'react-router';
import { AppLayout } from './components/AppLayout';
import { ApiExplorerPage } from './pages/ApiExplorerPage';
import { HostImpactPage } from './pages/HostImpactPage';
import { HostsPage } from './pages/HostsPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { OverviewPage } from './pages/OverviewPage';
import { ProjectsPage } from './pages/ProjectsPage';

export function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<OverviewPage />} />
        <Route path="projects" element={<ProjectsPage />} />
        <Route path="hosts" element={<HostsPage />} />
        <Route path="hosts/:hostId" element={<HostImpactPage />} />
        <Route path="api-explorer" element={<ApiExplorerPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
