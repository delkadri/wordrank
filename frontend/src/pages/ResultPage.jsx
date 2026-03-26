import { useEffect, useRef } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import EmptyState from '../components/ui/EmptyState';
import SectionCard from '../components/ui/SectionCard';
import StatusNotice from '../components/ui/StatusNotice';
import { useUserProgress } from '../context/UserProgressContext';
import { countriesByCode } from '../data/countries';
import { difficultyMeta, getQuiz } from '../data/quizzes';
import { calculateQuizResult } from '../utils/quiz';

export default function ResultPage() {
  const { userProgress, persistQuizResult } = useUserProgress();
  const location = useLocation();
  const { countryCode, difficulty } = useParams();
  const normalizedCountryCode = countryCode?.toLowerCase() ?? '';
  const country = countriesByCode[normalizedCountryCode];
  const quiz = getQuiz(normalizedCountryCode, difficulty);
  const progress =
    userProgress.countryProgress[normalizedCountryCode]?.difficulties[difficulty];

  if (!country || !quiz) {
    return (
      <SectionCard>
        <EmptyState
          title="Result not found"
          description="This result page expects a valid country and difficulty combination."
          actionLabel="Back to dashboard"
          actionTo="/dashboard"
        />
      </SectionCard>
    );
  }

  const incomingResult = location.state?.result ?? null;
  const storedResult =
    userProgress.lastQuizResult?.countryCode === normalizedCountryCode &&
    userProgress.lastQuizResult?.difficulty === difficulty
      ? userProgress.lastQuizResult
      : null;

  useEffect(() => {
    if (incomingResult) {
      persistQuizResult(incomingResult);
    }
  }, [incomingResult, persistQuizResult]);

  const result =
    incomingResult ??
    storedResult ??
    calculateQuizResult(quiz, Array.from({ length: quiz.questionCount }, () => -1));
  const nextUnlock =
    difficulty === 'easy'
      ? 'Medium'
      : difficulty === 'medium'
        ? 'Hard'
        : 'Country validated';
  const resultKey = `${normalizedCountryCode}-${difficulty}`;
  const initialBestScoreRef = useRef({
    key: resultKey,
    value: progress?.bestScore ?? 0,
  });

  if (initialBestScoreRef.current.key !== resultKey) {
    initialBestScoreRef.current = {
      key: resultKey,
      value: progress?.bestScore ?? 0,
    };
  }

  const bestScore = progress?.bestScore ?? 0;
  const isNewBest = result.score > initialBestScoreRef.current.value;
  const maxPossibleScore = quiz.questionCount * quiz.pointsPerCorrect;

  return (
    <div className="mx-auto w-full max-w-4xl">
      <SectionCard>
        <p className="wr-kicker">Results</p>
        <h1 className="mt-3 text-4xl font-black text-white">
          {difficultyMeta[difficulty].label} run complete for {country.name}
        </h1>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="wr-subcard rounded-[1.5rem] p-4">
            <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Score</p>
            <p className="mt-2 text-3xl font-bold text-white">{result.score}</p>
          </div>
          <div className="wr-subcard rounded-[1.5rem] p-4">
            <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Best</p>
            <p className="mt-2 text-3xl font-bold text-white">{bestScore}</p>
          </div>
          <div className="wr-subcard rounded-[1.5rem] p-4">
            <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Unlock</p>
            <p className="mt-2 text-3xl font-bold text-white">{nextUnlock}</p>
          </div>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="wr-subcard rounded-[1.5rem] p-4">
            <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Correct</p>
            <p className="mt-2 text-3xl font-bold text-white">
              {result.correctAnswers}/{result.totalQuestions}
            </p>
          </div>
          <div className="wr-subcard rounded-[1.5rem] p-4">
            <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Per answer</p>
            <p className="mt-2 text-3xl font-bold text-white">{result.pointsPerCorrect}</p>
          </div>
          <div className="wr-subcard rounded-[1.5rem] p-4">
            <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Max score</p>
            <p className="mt-2 text-3xl font-bold text-white">{maxPossibleScore}</p>
          </div>
        </div>
        
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to={`/quiz/${country.code}/${difficulty}`} className="wr-button wr-button-accent">
            Replay quiz
          </Link>
          <Link to={`/countries/${country.code}`} className="wr-button wr-button-primary">
            Back to country
          </Link>
          <Link to="/dashboard" className="wr-button wr-button-secondary">
            Return to dashboard
          </Link>
        </div>
      </SectionCard>
    </div>
  );
}
