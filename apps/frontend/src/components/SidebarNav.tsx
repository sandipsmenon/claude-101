import { NavLink } from 'react-router';

const LINKS = [
  { to: '/', label: 'Overview' },
  { to: '/projects', label: 'Projects' },
  { to: '/hosts', label: 'Hosts' },
  { to: '/api-explorer', label: 'API explorer' },
];

/** A sidebar on wide screens and a horizontal bar on narrow ones. */
export function SidebarNav() {
  return (
    <nav
      aria-label="Main"
      className="border-line bg-surface border-b p-2 md:w-52 md:shrink-0 md:border-r md:border-b-0 md:p-3"
    >
      <ul className="flex gap-1 overflow-x-auto md:flex-col">
        {LINKS.map((link) => (
          <li key={link.to}>
            <NavLink
              to={link.to}
              className={({ isActive }) =>
                `block rounded-md px-3 py-2 text-sm whitespace-nowrap ${
                  isActive ? 'bg-raised text-accent font-medium' : 'text-muted hover:text-ink'
                }`
              }
            >
              {link.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
