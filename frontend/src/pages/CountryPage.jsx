import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import CountryLeaderboardTable from '../components/leaderboard/CountryLeaderboardTable';
import EmptyState from '../components/ui/EmptyState';
import LoadingState from '../components/ui/LoadingState';
import SectionCard from '../components/ui/SectionCard';
import StatusNotice from '../components/ui/StatusNotice';
import StatPill from '../components/ui/StatPill';
import { useUserProgress } from '../context/UserProgressContext';
import { countriesByCode } from '../data/countries';
import { difficultyMeta, difficultyOrder, getQuiz } from '../data/quizzes';
import { fetchCountryLeaderboard } from '../services/leaderboardService';
import {
  getCompletedDifficultyCount,
  getCountryDashboardStatus,
  getQuizAvailability,
  getQuizCardState,
  getProgressPercent,
} from '../utils/progress';

function getActionLabel(cardState, difficultyLabel) {
  if (cardState.key === 'completed') {
    return `Replay ${difficultyLabel}`;
  }

  if (cardState.key === 'unlocked') {
    return `Start ${difficultyLabel}`;
  }

  return `${difficultyLabel} locked`;
}

function getLockCopy(difficulty) {
  if (difficulty === 'medium') {
    return 'Complete Easy to unlock Medium.';
  }

  if (difficulty === 'hard') {
    return 'Complete Medium to unlock Hard.';
  }

  return 'Available immediately.';
}

export default function CountryPage() {
  const { user, userProgress } = useUserProgress();
  const { countryCode } = useParams();
  const normalizedCountryCode = countryCode?.toLowerCase() ?? '';
  const country = countriesByCode[normalizedCountryCode];

  if (!country) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-1 items-center">
        <SectionCard className="w-full">
          <EmptyState
            kicker="Country not found"
            title="This country route does not exist"
            description="The selected country code is missing from the current WorldRank dataset. Head back to the dashboard and pick one of the available routes."
            actionLabel="Return to dashboard"
            actionTo="/dashboard"
          />
          <div className="mt-4">
            <Link to="/leaderboard" className="wr-button wr-button-secondary">
              View leaderboard
            </Link>
          </div>
        </SectionCard>
      </div>
    );
  }

  const countryProgress = userProgress.countryProgress[country.code];
  const dashboardStatus = getCountryDashboardStatus(countryProgress);
  const progressPercent = getProgressPercent(countryProgress);
  const completedLevels = getCompletedDifficultyCount(countryProgress);
  const [countryLeaderboard, setCountryLeaderboard] = useState([]);
  const [isCountryLeaderboardLoading, setIsCountryLeaderboardLoading] = useState(false);
  const [countryLeaderboardError, setCountryLeaderboardError] = useState('');

  useEffect(() => {
    let isCancelled = false;

    async function loadCountryLeaderboard() {
      try {
        setIsCountryLeaderboardLoading(true);
        setCountryLeaderboardError('');
        const response = await fetchCountryLeaderboard(country.code, 10);

        if (!isCancelled) {
          setCountryLeaderboard(
            response.entries.map((entry) => ({
              ...entry,
              isCurrentUser: entry.name === user.name,
            })),
          );
        }
      } catch {
        if (!isCancelled) {
          setCountryLeaderboard([]);
          setCountryLeaderboardError('Unable to load the ranking for this country right now.');
        }
      } finally {
        if (!isCancelled) {
          setIsCountryLeaderboardLoading(false);
        }
      }
    }

    loadCountryLeaderboard();

    return () => {
      isCancelled = true;
    };
  }, [country.code, user.name]);

  return (
    <div className="space-y-8">
      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
      </section>
      <section className="grid gap-4 lg:grid-cols-3">
        {difficultyOrder.map((difficulty) => {
          const quiz = getQuiz(country.code, difficulty);
          const difficultyProgress = countryProgress?.difficulties[difficulty];
          const cardState = getQuizCardState(countryProgress, difficulty);
          const available = getQuizAvailability(countryProgress, difficulty);

          return (
            <SectionCard key={difficulty} className={`flex flex-col border ${cardState.tone}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="wr-kicker text-amber-200/80">{difficultyMeta[difficulty].label}</p>
                  <h2 className="mt-3 text-2xl font-bold text-white">
                    {cardState.label}
                  </h2>
                </div>
                <span className="wr-badge wr-badge-soft">
                  {difficultyMeta[difficulty].pointsPerCorrect} pt
                </span>
              </div>
              <p className="mt-4 leading-7 text-slate-300">
                {available ? 'Quiz ready to play.' : getLockCopy(difficulty)}
              </p>
              <div className="mt-6 grid gap-3 text-sm text-slate-300">
                <div className="wr-subcard flex items-center justify-between rounded-[1.35rem] px-4 py-3">
                  <span>Questions</span>
                  <span>{quiz?.questionCount ?? 0}</span>
                </div>
                <div className="wr-subcard flex items-center justify-between rounded-[1.35rem] px-4 py-3">
                  <span>Best score</span>
                  <span>{difficultyProgress?.bestScore ?? 0}</span>
                </div>
                <div className="wr-subcard flex items-center justify-between rounded-[1.35rem] px-4 py-3">
                  <span>Status</span>
                  <span>{cardState.label}</span>
                </div>
              </div>
              <div className="mt-6">
                {available ? (
                  <Link
                    to={`/quiz/${country.code}/${difficulty}`}
                    className={`wr-button w-full ${cardState.buttonTone}`}
                  >
                    {getActionLabel(cardState, difficultyMeta[difficulty].label)}
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled
                    className={`wr-button wr-button-disabled w-full ${cardState.buttonTone}`}
                  >
                    {getActionLabel(cardState, difficultyMeta[difficulty].label)}
                  </button>
                )}
              </div>
            </SectionCard>
          );
        })}
      </section>

      <SectionCard>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="wr-kicker">Country leaderboard</p>
            <h2 className="mt-2 text-2xl font-bold text-white">
              Top validated scores for {country.name}
            </h2>
            <p className="mt-2 leading-7 text-slate-300">
              This preview represents the official ranking for players who completed
              Hard mode on this country.
            </p>
          </div>
        </div>

        <div className="mt-6">
          {isCountryLeaderboardLoading ? (
            <LoadingState
              title={`Loading ${country.name} ranking`}
              description="We are syncing validated runs for this country."
            />
          ) : (
            <CountryLeaderboardTable entries={countryLeaderboard} />
          )}
        </div>
        {countryLeaderboardError ? (
          <StatusNotice tone="warning" className="mt-4">
            {countryLeaderboardError}
          </StatusNotice>
        ) : null}
      </SectionCard>
    </div>
  );
}
