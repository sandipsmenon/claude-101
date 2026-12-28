import { useId, type ReactNode } from 'react';

interface PanelProps {
  title: string;
  /** Controls shown opposite the title. */
  actions?: ReactNode;
  children: ReactNode;
}

/** A titled section, exposed to assistive technology as a named region. */
export function Panel({ title, actions, children }: PanelProps) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className="border-line bg-surface overflow-hidden rounded-lg border"
    >
      <div className="border-line flex min-h-12 flex-wrap items-center justify-between gap-3 border-b px-4 py-2">
        <h2 id={headingId} className="text-sm font-semibold">
          {title}
        </h2>
        {actions}
      </div>
      {children}
    </section>
  );
}
