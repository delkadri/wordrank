import { useEffect, useState } from 'react';
import { calculateQuizResult } from '../utils/quiz';

export const QUIZ_QUESTION_TIME_LIMIT = 25;

export function useQuizSession(quiz) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [currentSelection, setCurrentSelection] = useState(null);
  const [selectedAnswers, setSelectedAnswers] = useState([]);
  const [score, setScore] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(QUIZ_QUESTION_TIME_LIMIT);
  const [completedResult, setCompletedResult] = useState(null);

  const currentQuestion = quiz?.questions[currentQuestionIndex] ?? null;
  const questionNumber = currentQuestion ? currentQuestionIndex + 1 : 0;
  const isLastQuestion = quiz
    ? currentQuestionIndex === quiz.questions.length - 1
    : false;
  const hasSelection = currentSelection !== null;

  useEffect(() => {
    setCurrentQuestionIndex(0);
    setCurrentSelection(null);
    setSelectedAnswers([]);
    setScore(0);
    setTimeRemaining(QUIZ_QUESTION_TIME_LIMIT);
    setCompletedResult(null);
  }, [quiz?.id]);

  function selectAnswer(optionIndex) {
    setCurrentSelection(optionIndex);
  }

  function submitCurrentAnswer(allowEmpty = false) {
    if (!quiz || !currentQuestion) {
      return null;
    }

    const submittedAnswer =
      currentSelection === null ? (allowEmpty ? -1 : null) : currentSelection;

    if (submittedAnswer === null) {
      return null;
    }

    const nextSelectedAnswers = [...selectedAnswers];
    nextSelectedAnswers[currentQuestionIndex] = submittedAnswer;

    const isCorrect = submittedAnswer === currentQuestion.correctOption;
    const nextScore = isCorrect ? score + quiz.pointsPerCorrect : score;

    setSelectedAnswers(nextSelectedAnswers);
    setScore(nextScore);

    if (isLastQuestion) {
      const result = calculateQuizResult(quiz, nextSelectedAnswers);
      setCompletedResult(result);
      return result;
    }

    setCurrentQuestionIndex((index) => index + 1);
    setCurrentSelection(null);

    return null;
  }

  useEffect(() => {
    setTimeRemaining(QUIZ_QUESTION_TIME_LIMIT);
  }, [quiz?.id, currentQuestionIndex]);

  useEffect(() => {
    if (!quiz || !currentQuestion || completedResult) {
      return undefined;
    }

    if (timeRemaining <= 0) {
      submitCurrentAnswer(true);
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setTimeRemaining((seconds) => Math.max(0, seconds - 1));
    }, 1000);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [
    completedResult,
    currentQuestion,
    currentQuestionIndex,
    currentSelection,
    isLastQuestion,
    quiz,
    score,
    selectedAnswers,
    timeRemaining,
  ]);

  return {
    completedResult,
    currentQuestion,
    currentQuestionIndex,
    currentSelection,
    hasSelection,
    isLastQuestion,
    questionNumber,
    score,
    timeRemaining,
    selectAnswer,
    submitCurrentAnswer,
  };
}
