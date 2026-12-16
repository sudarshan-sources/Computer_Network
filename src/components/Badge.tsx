import type { DataProvenance } from '../types/network';

const STYLES: Record<DataProvenance, string> = {
  Configured:
    'border-[#7CE7A8]/35 bg-[#7CE7A8]/10 text-[#7CE7A8]',
  Simulated:
    'border-sky-400/35 bg-sky-400/10 text-sky-300',
  Illustrative:
    'border-amber-400/35 bg-amber-400/10 text-amber-300',
};

export function ProvenanceBadge({
  type,
  className = '',
}: {
  type: DataProvenance;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider ${STYLES[type]} ${className}`}
    >
      {type}
    </span>
  );
}
