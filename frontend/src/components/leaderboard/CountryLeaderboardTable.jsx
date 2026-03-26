import { classNames } from '../../utils/classNames';
import EmptyState from '../ui/EmptyState';

export default function CountryLeaderboardTable({ entries, compact = false }) {
  if (entries.length === 0) {
    return (
      <EmptyState
        compact={compact}
        title="No validated runs yet"
        description="Finish Hard mode on this country to enter the official ranking."
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-[1.8rem] border border-white/10 bg-slate-950/28 shadow-[0_24px_60px_rgba(2,6,23,0.32)]">
      <div
        className={classNames(
          'hidden gap-4 border-b border-white/10 bg-white/6 px-5 py-4 text-xs uppercase tracking-[0.3em] text-slate-400 md:grid',
          compact ? 'md:grid-cols-[0.7fr_2fr_1fr]' : 'md:grid-cols-[0.6fr_2fr_1fr_1fr]',
        )}
      >
        <span>Rank</span>
        <span>Player</span>
        <span>Score</span>
        {!compact ? <span>Status</span> : null}
      </div>
      {entries.map((entry) => (
        <div
          key={`country-${entry.name}`}
          className={classNames(
            'grid gap-3 border-b border-white/6 px-4 py-4 text-sm last:border-b-0 md:gap-4 md:px-5',
            compact ? 'md:grid-cols-[0.7fr_2fr_1fr]' : 'md:grid-cols-[0.6fr_2fr_1fr_1fr]',
            entry.isCurrentUser
              ? 'bg-cyan-400/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]'
              : 'bg-transparent hover:bg-white/4',
          )}
        >
          <span className="font-semibold text-amber-200">#{entry.rank}</span>
          <span className="font-semibold text-white">
            {entry.name}
            {entry.isCurrentUser ? ' (You)' : ''}
          </span>
          <span className="hidden text-slate-200 md:block">{entry.score}</span>
          {!compact ? (
            <span className={`hidden md:block ${entry.validated ? 'text-emerald-200' : 'text-slate-400'}`}>
              {entry.validated ? 'Validated' : 'Pending'}
            </span>
          ) : null}
          <div className="grid gap-1 text-xs uppercase tracking-[0.22em] text-slate-500 md:hidden">
            <span>Score {entry.score}</span>
            {!compact ? <span>{entry.validated ? 'Validated' : 'Pending'}</span> : null}
          </div>
        </div>
      ))}
    </div>
  );
}
