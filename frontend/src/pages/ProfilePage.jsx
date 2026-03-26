import { countries } from '../data/countries';
import SectionCard from '../components/ui/SectionCard';
import StatPill from '../components/ui/StatPill';
import EmptyState from '../components/ui/EmptyState';
import { useUserProgress } from '../context/UserProgressContext';
import {
  getAchievements,
  getBestCountries,
  getPlayedCountries,
  getProfileProgressSummary,
  getValidatedCountries,
} from '../utils/profile';

export default function ProfilePage() {
  const { user, userProgress } = useUserProgress();
  const playedCountries = getPlayedCountries(userProgress);
  const validatedCountries = getValidatedCountries(userProgress);
  const bestCountries = getBestCountries(userProgress, 5);
  const achievements = getAchievements(userProgress);
  const summary = getProfileProgressSummary(userProgress);

  return (
    <div className="space-y-6">
      <section className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <SectionCard className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-linear-to-b from-cyan-300/12 to-transparent" />
          <p className="wr-kicker">Profile</p>
          <h1 className="mt-3 text-4xl font-black text-white">{user.name}</h1>
          <p className="mt-2 text-lg text-amber-200">{user.title}</p>
          <p className="mt-4 leading-7 text-slate-300">
            Your WorldRank profile is built from quiz progress, validated
            countries, and your best route performances.
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <StatPill label="Global rank" value={`#${user.rank}`} />
            <StatPill label="Global score" value={user.globalScore} />
            <StatPill label="Validated" value={validatedCountries.length} />
            <StatPill label="Streak" value={`${user.streak} days`} />
          </div>
        </SectionCard>

        <SectionCard>
          <p className="wr-kicker text-amber-200/80">Progress summary</p>
          <h2 className="mt-2 text-2xl font-bold text-white">Campaign snapshot</h2>
          <div className="mt-6 space-y-5">
            <div>
              <div className="flex items-center justify-between gap-3 text-sm text-slate-300">
                <span>Countries played</span>
                <span>
                  {summary.playedCountriesCount}/{countries.length}
                </span>
              </div>
              <div className="wr-progress-track mt-2">
                <div
                  className="wr-progress-bar"
                  style={{
                    width: `${(summary.playedCountriesCount / countries.length) * 100}%`,
                  }}
                />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between gap-3 text-sm text-slate-300">
                <span>Validated countries</span>
                <span>
                  {summary.validatedCountriesCount}/{countries.length}
                </span>
              </div>
              <div className="wr-progress-track mt-2">
                <div
                  className="wr-progress-bar"
                  style={{
                    width: `${(summary.validatedCountriesCount / countries.length) * 100}%`,
                  }}
                />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between gap-3 text-sm text-slate-300">
                <span>Quiz levels completed</span>
                <span>
                  {summary.completedLevels}/{summary.totalLevels}
                </span>
              </div>
              <div className="wr-progress-track mt-2">
                <div
                  className="wr-progress-bar"
                  style={{
                    width: `${(summary.completedLevels / summary.totalLevels) * 100}%`,
                  }}
                />
              </div>
            </div>
          </div>
          <div className="wr-subcard mt-6 rounded-[1.5rem] p-4">
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">
              Average country completion
            </p>
            <p className="mt-2 text-3xl font-bold text-white">
              {summary.averageCountryCompletion}%
            </p>
          </div>
        </SectionCard>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <SectionCard>
          <p className="wr-kicker">Played countries</p>
          <h2 className="mt-2 text-2xl font-bold text-white">Routes you have touched</h2>
          <div className="mt-6 flex flex-wrap gap-3">
            {playedCountries.length > 0 ? (
              playedCountries.map((country) => {
                const totalScore = userProgress.countryProgress[country.code]?.totalScore ?? 0;

                return (
                  <div
                    key={country.code}
                    className="wr-subcard wr-surface-interactive rounded-[1.4rem] px-4 py-3"
                  >
                    <p className="font-semibold text-white">
                      {country.flag} {country.name}
                    </p>
                    <p className="mt-1 text-sm text-slate-400">{totalScore} pts</p>
                  </div>
                );
              })
            ) : (
              <EmptyState
                compact
                title="No countries played yet"
                description="Start a quiz from the dashboard to begin building your route history."
              />
            )}
          </div>
        </SectionCard>

        <SectionCard>
          <p className="wr-kicker text-amber-200/80">Validated countries</p>
          <h2 className="mt-2 text-2xl font-bold text-white">Officially cleared routes</h2>
          <div className="mt-6 flex flex-wrap gap-3">
            {validatedCountries.length > 0 ? (
              validatedCountries.map((country) => (
                <div
                  key={country.code}
                  className="rounded-[1.4rem] border border-emerald-300/25 bg-emerald-400/10 px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-emerald-200/35"
                >
                  <p className="font-semibold text-white">
                    {country.flag} {country.name}
                  </p>
                  <p className="mt-1 text-sm text-emerald-200">Validated</p>
                </div>
              ))
            ) : (
              <EmptyState
                compact
                title="No validated countries yet"
                description="Complete Hard mode on a country to add it to your validated collection."
              />
            )}
          </div>
        </SectionCard>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <SectionCard>
          <p className="wr-kicker">Best countries</p>
          <h2 className="mt-2 text-2xl font-bold text-white">Top routes by score</h2>
          <div className="mt-6 space-y-3">
            {bestCountries.length > 0 ? (
              bestCountries.map(({ country, totalScore }, index) => (
                <div
                  key={country.code}
                  className="wr-subcard wr-surface-interactive flex items-center justify-between rounded-[1.5rem] px-4 py-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-[1rem] bg-amber-300/12 font-semibold text-amber-100">
                      #{index + 1}
                    </div>
                    <div>
                      <p className="font-semibold text-white">
                        {country.flag} {country.name}
                      </p>
                      <p className="mt-1 text-sm text-slate-400">{country.continent}</p>
                    </div>
                  </div>
                  <p className="text-lg font-bold text-white">{totalScore} pts</p>
                </div>
              ))
            ) : (
              <EmptyState
                compact
                title="Best routes will appear here"
                description="Complete a few quizzes and your strongest countries will surface automatically."
              />
            )}
          </div>
        </SectionCard>

        <SectionCard>
          <p className="wr-kicker text-amber-200/80">Achievements</p>
          <h2 className="mt-2 text-2xl font-bold text-white">Badge cabinet</h2>
          <div className="mt-6 space-y-3">
            {achievements.map((achievement) => (
              <div
                key={achievement.id}
                className={`rounded-[1.5rem] border px-4 py-4 ${
                  achievement.unlocked
                    ? 'border-amber-300/30 bg-amber-300/10'
                    : 'border-white/10 bg-white/5'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-white">{achievement.label}</p>
                    <p className="mt-1 text-sm text-slate-400">
                      {achievement.description}
                    </p>
                  </div>
                  <span
                    className={`wr-badge ${
                      achievement.unlocked
                        ? 'wr-badge-amber'
                        : 'wr-badge-soft'
                    }`}
                  >
                    {achievement.unlocked ? 'Unlocked' : 'Locked'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </section>
    </div>
  );
}
