import { useEffect, useState } from 'react';
import CountryLeaderboardTable from '../components/leaderboard/CountryLeaderboardTable';
import GlobalLeaderboardTable from '../components/leaderboard/GlobalLeaderboardTable';
import EmptyState from '../components/ui/EmptyState';
import LoadingState from '../components/ui/LoadingState';
import SectionCard from '../components/ui/SectionCard';
import StatusNotice from '../components/ui/StatusNotice';
import { useUserProgress } from '../context/UserProgressContext';
import { countries } from '../data/countries';
import {
  fetchCountryLeaderboard,
  fetchGlobalLeaderboard,
} from '../services/leaderboardService';

export default function LeaderboardPage() {
  const { user } = useUserProgress();
  const [globalLeaderboard, setGlobalLeaderboard] = useState([]);
  const [isLoadingLeaderboards, setIsLoadingLeaderboards] = useState(false);
  const [leaderboardError, setLeaderboardError] = useState('');
  const [countryLeaderboards, setCountryLeaderboards] = useState({});
  const [countrySearchQuery, setCountrySearchQuery] = useState('');
  const normalizedCountrySearch = countrySearchQuery.trim().toLowerCase();
  const filteredCountries = countries.filter((country) =>
    [country.name, country.continent, country.code].some((value) =>
      value.toLowerCase().includes(normalizedCountrySearch),
    ),
  );

  useEffect(() => {
    let isCancelled = false;

    async function loadLeaderboards() {
      try {
        setIsLoadingLeaderboards(true);
        setLeaderboardError('');
        const [globalResponse, ...countryResponses] = await Promise.all([
          fetchGlobalLeaderboard(20),
          ...countries.map((country) => fetchCountryLeaderboard(country.code, 5)),
        ]);

        if (isCancelled) {
          return;
        }

        setGlobalLeaderboard(globalResponse.entries);
        setCountryLeaderboards(
          Object.fromEntries(
            countries.map((country, index) => [
              country.code,
              countryResponses[index].entries.map((entry) => ({
                ...entry,
                isCurrentUser: entry.name === user.name,
              })),
            ]),
          ),
        );
      } catch {
        if (!isCancelled) {
          setGlobalLeaderboard([]);
          setCountryLeaderboards({});
          setLeaderboardError('Unable to load rankings right now.');
        }
      } finally {
        if (!isCancelled) {
          setIsLoadingLeaderboards(false);
        }
      }
    }

    loadLeaderboards();

    return () => {
      isCancelled = true;
    };
  }, [user.name]);

  return (
    <div className="space-y-6">
      <SectionCard>
        <h1 className="mt-3 text-4xl font-black text-white">Rankings center</h1>
        <p className="mt-4 max-w-2xl leading-7 text-slate-300">
          Global rankings sum each player's best country totals, while official
          country boards only include validated runs with Hard completed.
        </p>
      </SectionCard>

      <SectionCard>
        <p className="wr-kicker">Global ranking</p>
        <h2 className="mt-2 text-2xl font-bold text-white">Top world players</h2>
        <p className="mt-2 leading-7 text-slate-300">
          Rankings update from the best country totals and validated runs of every player.
        </p>
        <div className="mt-6">
          {isLoadingLeaderboards ? (
            <LoadingState
              title="Refreshing global ranking"
              description="We are collecting the latest total scores and validated country counts."
            />
          ) : (
            <GlobalLeaderboardTable entries={globalLeaderboard} />
          )}
        </div>
        {leaderboardError ? (
          <StatusNotice tone="warning" className="mt-4">
            {leaderboardError}
          </StatusNotice>
        ) : null}
      </SectionCard>

      <SectionCard>
        <p className="wr-kicker text-amber-200/80">Country rankings</p>
        <h2 className="mt-2 text-2xl font-bold text-white">Official validated boards</h2>
        <p className="mt-2 leading-7 text-slate-300">
          Each country ranking is separate from the global board and only lists
          players who finished Hard mode for that route.
        </p>
        <div className="mt-5">
          <input
            type="text"
            value={countrySearchQuery}
            onChange={(event) => setCountrySearchQuery(event.target.value)}
            placeholder="Search a country or continent"
            className="wr-input"
            aria-label="Search country rankings"
          />
        </div>
        {isLoadingLeaderboards ? (
          <div className="mt-6">
            <LoadingState
              title="Refreshing country boards"
              description="Validated runs for each country are being pulled into the ranking center."
            />
          </div>
        ) : filteredCountries.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              compact
              title="No country board matches this search"
              description="Try another country name, code, or continent to narrow the official ranking list."
            />
          </div>
        ) : (
          <div className="mt-6 grid gap-6 xl:grid-cols-2">
            {filteredCountries.map((country) => (
              <div key={country.code} className="wr-subcard space-y-4 rounded-[1.7rem] p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-lg font-semibold text-white">
                      {country.flag} {country.name}
                    </p>
                    <p className="mt-1 text-xs uppercase tracking-[0.25em] text-slate-400">
                      {country.continent}
                    </p>
                  </div>
                  <span className="wr-badge wr-badge-soft">
                    Official
                  </span>
                </div>
                <CountryLeaderboardTable entries={countryLeaderboards[country.code] ?? []} compact />
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
