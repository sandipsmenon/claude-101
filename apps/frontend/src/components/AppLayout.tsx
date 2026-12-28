import { Outlet } from 'react-router';
import { AppHeader } from './AppHeader';
import { SidebarNav } from './SidebarNav';

export function AppLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="bg-accent text-canvas sr-only z-10 rounded-md px-3 py-2 text-sm font-medium focus:not-sr-only focus:absolute focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <AppHeader />
      <div className="flex flex-1 flex-col md:flex-row">
        <SidebarNav />
        <main id="main" tabIndex={-1} className="min-w-0 flex-1 p-4 outline-none md:p-8">
          <div className="mx-auto flex max-w-5xl flex-col gap-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
