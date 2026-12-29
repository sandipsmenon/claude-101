import { formatLabel } from '../utils/format';

type Tone = 'ok' | 'bad' | 'neutral';

const TONE_BY_STATUS: Record<string, Tone> = {
  active: 'ok',
  available: 'ok',
  healthy: 'ok',
  operational: 'ok',
  degraded: 'bad',
  offline: 'bad',
  strained: 'bad',
  unavailable: 'bad',
  unreachable: 'bad',
};

const TONE_CLASSES: Record<Tone, string> = {
  ok: 'text-ok',
  bad: 'text-bad',
  neutral: 'text-muted',
};

interface StatusBadgeProps {
  status: string;
}

/** Shows a status as text. The dot is decorative, so color is never the only signal. */
export function StatusBadge({ status }: StatusBadgeProps) {
  const tone = TONE_BY_STATUS[status] ?? 'neutral';

  return (
    <span className={`inline-flex items-center gap-2 text-sm font-medium ${TONE_CLASSES[tone]}`}>
      <span aria-hidden="true" className="size-2 rounded-full bg-current" />
      {formatLabel(status)}
    </span>
  );
}
