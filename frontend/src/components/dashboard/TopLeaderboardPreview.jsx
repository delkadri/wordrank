import { Link } from 'react-router-dom';
import { countriesByCode } from '../../data/countries';
import EmptyState from '../ui/EmptyState';

export default function TopLeaderboardPreview({ entries }) {
  if (entries.length === 0) {
    return (
      <EmptyState
        compact
        kicker="Season warmup"
        title="No leaderboard entries yet"
        description="Once players validate countries, the live top three will appear here."
        actionLabel="Open leaderboard"
        actionTo="/leaderboard"
      />
    );
  }

  return (
    <div className="space-y-3">
      {entries.map((entry) => (
        <div
          key={entry.rank}
          className="wr-subcard wr-surface-interactive flex items-center justify-between rounded-[1.5rem] px-4 py-3"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-[1rem] bg-amber-300/12 text-sm font-semibold text-amber-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
              #{entry.rank}
            </div>
            <div>
              <p className="font-semibold text-white">{entry.name}</p>
              <p className="text-xs uppercase tracking-[0.25em] text-slate-400">
                Fav {countriesByCode[entry.favoriteCountryCode]?.flag}{' '}
                {countriesByCode[entry.favoriteCountryCode]?.name}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="font-semibold text-white">{entry.score} pts</p>
            <p className="text-xs uppercase tracking-[0.25em] text-slate-400">
              {entry.validatedCountries} validated
            </p>
          </div>
        </div>
      ))}

      <Link to="/leaderboard" className="wr-button wr-button-secondary w-fit">
        Open leaderboard
      </Link>
    </div>
  );
}
