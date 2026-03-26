import { Link } from 'react-router-dom';
import EmptyState from '../ui/EmptyState';

export default function RecentCountriesList({ items }) {
  if (items.length === 0) {
    return (
      <EmptyState
        compact
        kicker="Fresh start"
        title="No recent countries yet"
        description="Your latest routes will appear here after your first quiz session."
        actionLabel="Open dashboard map"
        actionTo="/dashboard"
      />
    );
  }

  return (
    <div className="space-y-3">
      {items.map(({ country, status, progress }) => (
        <Link
          key={country.code}
          to={`/countries/${country.code}`}
          className="wr-subcard wr-surface-interactive flex items-center justify-between rounded-[1.5rem] px-4 py-3"
        >
          <div>
            <p className="font-semibold text-white">
              {country.flag} {country.name}
            </p>
            <p className="mt-1 text-xs uppercase tracking-[0.25em] text-slate-400">
              {status.shortLabel}
            </p>
          </div>
          <div className="text-right text-sm text-slate-300">
            <p>{progress?.totalScore ?? 0} pts</p>
            <p className="mt-1 text-xs uppercase tracking-[0.25em] text-slate-500">
              {country.continent}
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}
