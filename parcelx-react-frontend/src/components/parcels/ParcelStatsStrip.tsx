import type { ReactNode } from 'react';
import { Card } from '../ui/Surface';

export interface StatItem {
  label: string;
  value: number;
  icon: ReactNode;
  accentClass?: string;
}

export function ParcelStatsStrip({ stats }: { stats: StatItem[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {stats.map((item, idx) => {
        const isFirst = idx === 0;
        return (
          <Card
            key={item.label}
            className={
              isFirst
                ? 'group relative overflow-hidden border-[#0a0b0c] bg-[#0a0b0c] p-4 text-[#F7F5EF] transition-transform duration-300 hover:-translate-y-0.5 sm:p-5'
                : 'group relative overflow-hidden p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#141516]/30 hover:shadow-md hover:shadow-black/5 sm:p-5'
            }
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={
                  isFirst
                    ? 'text-[10px] font-bold tracking-[0.14em] text-[#F7F5EF]/65 uppercase sm:text-[11px]'
                    : 'text-[10px] font-bold tracking-[0.14em] text-[#8f8b8a] uppercase sm:text-[11px]'
                }
              >
                {item.label}
              </span>
              <span
                className={
                  isFirst
                    ? 'flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/12 text-[#F7F5EF] transition-transform duration-300 group-hover:scale-105'
                    : (item.accentClass ??
                      'flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0a0b0c] text-[#F7F5EF] transition-transform duration-300 group-hover:scale-105')
                }
              >
                {item.icon}
              </span>
            </div>
            <p
              className={
                isFirst
                  ? 'mt-3 text-3xl font-extrabold tracking-tight text-[#F7F5EF] tabular-nums sm:mt-4 sm:text-4xl'
                  : 'mt-3 text-3xl font-extrabold tracking-tight text-[#141516] tabular-nums sm:mt-4 sm:text-4xl'
              }
              style={{ fontFamily: "'Exo 2', system-ui, sans-serif" }}
            >
              {item.value}
            </p>
          </Card>
        );
      })}
    </div>
  );
}
