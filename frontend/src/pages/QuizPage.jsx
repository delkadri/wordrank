import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import QuizQuestionCard from '../components/quiz/QuizQuestionCard';
import EmptyState from '../components/ui/EmptyState';
import SectionCard from '../components/ui/SectionCard';
import { useUserProgress } from '../context/UserProgressContext';
import { countriesByCode } from '../data/countries';
import { difficultyMeta, getQuiz } from '../data/quizzes';
import { QUIZ_QUESTION_TIME_LIMIT, useQuizSession } from '../hooks/useQuizSession';
import { getQuizAvailability } from '../utils/progress';

export default function QuizPage() {
  const { userProgress } = useUserProgress();
  const navigate = useNavigate();
  const { countryCode, difficulty } = useParams();
  const normalizedCountryCode = countryCode?.toLowerCase() ?? '';
  const quiz = getQuiz(normalizedCountryCode, difficulty);
  const country = countriesByCode[normalizedCountryCode];
  const countryProgress = userProgress.countryProgress[normalizedCountryCode];
  const {
    completedResult,
    currentQuestion,
    currentSelection,
    hasSelection,
    isLastQuestion,
    questionNumber,
    score,
    timeRemaining,
    selectAnswer,
    submitCurrentAnswer,
  } = useQuizSession(quiz);

  useEffect(() => {
    if (!completedResult || !country || !difficulty) {
      return;
    }

    navigate(`/results/${country.code}/${difficulty}`, {
      replace: true,
      state: {
        result: completedResult,
      },
    });
  }, [completedResult, country, difficulty, navigate]);

  if (!quiz || !country) {
    return (
      <SectionCard>
        <EmptyState
          title="Quiz not found"
          description="This route does not match an existing country or difficulty."
          actionLabel="Back to dashboard"
          actionTo="/dashboard"
        />
      </SectionCard>
    );
  }

  if (!getQuizAvailability(countryProgress, difficulty)) {
    return (
      <SectionCard>
        <EmptyState
          kicker="Quiz locked"
          title={`${difficultyMeta[difficulty].label} is not available yet`}
          description={`Complete the previous difficulty on ${country.name} before starting this run.`}
        />
        <button
          type="button"
          onClick={() => navigate(`/countries/${country.code}`)}
          className="wr-button wr-button-primary mt-6"
        >
          Back to country page
        </button>
      </SectionCard>
    );
  }

  function handleNextQuestion() {
    submitCurrentAnswer();
  }

  return (
    <div className="mx-auto w-full max-w-5xl">
      <SectionCard className="p-4 sm:p-5 lg:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="wr-kicker">Quiz session</p>
            <h1 className="mt-2 text-3xl font-black text-white sm:text-[2.15rem]">
              {country.name} {difficultyMeta[difficulty].label}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => navigate(`/countries/${country.code}`)}
            className="wr-button wr-button-secondary"
          >
            Leave quiz
          </button>
        </div>

        <div className="mt-4">
          <QuizQuestionCard
          question={currentQuestion}
          questionNumber={questionNumber}
          totalQuestions={quiz.questionCount}
          selectedOption={currentSelection}
          timeLimitSeconds={QUIZ_QUESTION_TIME_LIMIT}
          timeRemaining={timeRemaining}
          onSelectOption={selectAnswer}
          />
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={!hasSelection}
            onClick={handleNextQuestion}
            className={`wr-button ${
              hasSelection
                ? 'wr-button-primary'
                : 'wr-button-secondary wr-button-disabled text-slate-500'
            }`}
          >
            {isLastQuestion ? 'Finish quiz' : 'Next question'}
          </button>
        </div>
      </SectionCard>
    </div>
  );
}
