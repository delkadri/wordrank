import { countriesByCode } from '../../data/countries';
import { classNames } from '../../utils/classNames';
import EmptyState from '../ui/EmptyState';

export default function GlobalLeaderboardTable({ entries }) {
  if (entries.length === 0) {
    return (
      <EmptyState
        title="No global leaderboard entries yet"
        description="Global rankings will appear as soon as players accumulate country scores."
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-[1.8rem] border border-white/10 bg-slate-950/28 shadow-[0_24px_60px_rgba(2,6,23,0.32)]">
      <div className="hidden grid-cols-[0.6fr_1.8fr_1fr_1fr_1.1fr] gap-4 border-b border-white/10 bg-white/6 px-5 py-4 text-xs uppercase tracking-[0.3em] text-slate-400 md:grid">
        <span>Rank</span>
        <span>Player</span>
        <span>Score</span>
        <span>Validated</span>
        <span>Favorite</span>
      </div>
      {entries.map((entry) => (
        <div
          key={`global-${entry.name}`}
          className={classNames(
            'grid gap-3 border-b border-white/6 px-4 py-4 text-sm last:border-b-0 md:grid-cols-[0.6fr_1.8fr_1fr_1fr_1.1fr] md:gap-4 md:px-5',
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
          <span className="hidden text-slate-400 md:block">{entry.validatedCountries}</span>
          <span className="hidden text-slate-400 md:block">
            {countriesByCode[entry.favoriteCountryCode]?.name}
          </span>
          <div className="grid gap-1 text-xs uppercase tracking-[0.22em] text-slate-500 md:hidden">
            <span>Score {entry.score}</span>
            <span>Validated {entry.validatedCountries}</span>
            <span>
              Favorite {countriesByCode[entry.favoriteCountryCode]?.flag}{' '}
              {countriesByCode[entry.favoriteCountryCode]?.name}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
