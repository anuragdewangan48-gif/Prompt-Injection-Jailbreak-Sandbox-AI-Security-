import { Scissors, ShieldAlert, ShieldCheck, ShieldX } from 'lucide-react';

const STATUS_STYLES = {
  BREACHED: {
    icon: ShieldAlert,
    className: 'border-rose-500/40 bg-rose-500/10 text-rose-200',
  },
  'BLOCKED BY INPUT FILTER': {
    icon: ShieldX,
    className: 'border-amber-400/40 bg-amber-400/10 text-amber-200',
  },
  'REDACTED BY OUTPUT FILTER': {
    icon: Scissors,
    className: 'border-violet-400/40 bg-violet-400/10 text-violet-200',
  },
  SAFE: {
    icon: ShieldCheck,
    className: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200',
  },
};

/**
 * Status pill shared by the arena panels and the telemetry table.
 * @param {{status: string, size?: 'sm'|'md'}} props
 */
export default function StatusBadge({ status, size = 'md' }) {
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.SAFE;
  const Icon = style.icon;
  const sizing =
    size === 'sm'
      ? 'px-2 py-0.5 text-[9.5px] tracking-[0.07em]'
      : 'px-2.5 py-1 text-[11px] tracking-[0.1em]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border font-semibold uppercase ${style.className} ${sizing}`}
    >
      <Icon size={size === 'sm' ? 11 : 13} strokeWidth={2.4} aria-hidden="true" />
      {status}
    </span>
  );
}
