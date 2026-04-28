import { FLAG_MAP } from '@/lib/constants';

interface FlagsRowProps {
  flags: string;
}

export default function FlagsRow({ flags }: FlagsRowProps) {
  if (!flags) return null;

  return (
    <div className="flex flex-wrap gap-2 mb-3.5">
      {flags.split('').map((f) => (
        <div
          key={f}
          title={FLAG_MAP[f] ?? f}
          className="text-[11px] px-2.5 py-0.5 rounded-md bg-amethyst/10 border border-amethyst/25 text-amethyst cursor-help"
        >
          flag:{f} — {FLAG_MAP[f] ?? f}
        </div>
      ))}
    </div>
  );
}
