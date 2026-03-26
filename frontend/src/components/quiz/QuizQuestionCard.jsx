import { classNames } from '../../utils/classNames';

function getFlagImageUrl(countryCode) {
  return `https://flagcdn.com/w160/${countryCode.toLowerCase()}.png`;
}

export default function QuizQuestionCard({
  question,
  questionNumber,
  totalQuestions,
  selectedOption,
  timeLimitSeconds,
  timeRemaining,
  onSelectOption,
}) {
  const timerWidth = Math.max(0, Math.min(100, (timeRemaining / timeLimitSeconds) * 100));
  const timerBarClass =
    timeRemaining <= 5
      ? 'bg-[linear-gradient(90deg,#fb7185_0%,#ef4444_100%)]'
      : timeRemaining <= 10
        ? 'bg-[linear-gradient(90deg,#fbbf24_0%,#f97316_100%)]'
        : 'bg-[linear-gradient(90deg,#67e8f9_0%,#34d399_100%)]';

  return (
    <div className="grid gap-4 lg:grid-cols-[1.12fr_0.88fr]">
      <div className="wr-subcard rounded-[1.7rem] p-5">
        <p className="wr-kicker text-amber-200/80">Question {questionNumber}</p>
        <h2 className="mt-3 text-2xl font-bold leading-tight text-white sm:text-[2rem]">
          {question.question}
        </h2>
      </div>

      <div className="wr-subcard rounded-[1.7rem] p-5">
        <p className="wr-kicker">Progress</p>
        <p className="mt-2 text-3xl font-black text-white sm:text-[2.35rem]">
          {questionNumber}/{totalQuestions}
        </p>
        <div className="wr-progress-track mt-3">
          <div
            className="wr-progress-bar"
            style={{ width: `${(questionNumber / totalQuestions) * 100}%` }}
          />
        </div>
        <div className="mt-4 border-t border-white/8 pt-4">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-sm uppercase tracking-[0.26em] text-slate-400">Time left</p>
              <p className="mt-1 text-2xl font-black text-white sm:text-[2rem]">
                {timeRemaining}s
              </p>
            </div>
          </div>
          <div className="wr-progress-track mt-3">
            <div
              className={`h-full rounded-full transition-all duration-500 ${timerBarClass}`}
              style={{ width: `${timerWidth}%` }}
            />
          </div>
        </div>
      </div>

      <div className="lg:col-span-2">
        <div className="grid gap-2.5 sm:grid-cols-2">
          {question.options.map((option, index) => {
            const isSelected = selectedOption === index;
            const isFlag = question.optionType === 'flag';

            return (
              <button
                key={`${question.id}-${index}`}
                type="button"
                onClick={() => onSelectOption(index)}
                className={classNames(
                  'rounded-[1.35rem] border px-4 py-4 text-left transition duration-200',
                  isSelected
                    ? 'border-cyan-300/45 bg-cyan-400/15 text-white shadow-[0_18px_50px_rgba(34,211,238,0.16)]'
                    : 'border-white/10 bg-white/5 text-slate-200 hover:-translate-y-0.5 hover:border-cyan-300/30 hover:bg-white/8',
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className={classNames('min-w-0', isFlag && 'w-full')}>
                    {isFlag ? (
                      <div className="mt-2 flex min-h-[4.7rem] items-center justify-center rounded-[1rem] border border-white/10 bg-slate-950/35 px-3 py-3">
                        <img
                          src={getFlagImageUrl(option)}
                          alt="Flag option"
                          className="h-12 w-auto rounded-[0.55rem] object-contain shadow-[0_10px_24px_rgba(2,6,23,0.24)] sm:h-14"
                          loading="eager"
                          onError={(event) => {
                            event.currentTarget.style.display = 'none';
                            const fallback = event.currentTarget.nextElementSibling;

                            if (fallback instanceof HTMLElement) {
                              fallback.style.display = 'flex';
                            }
                          }}
                        />
                        <span className="hidden h-12 items-center justify-center text-lg font-bold uppercase tracking-[0.3em] text-slate-200 sm:h-14">
                          {option}
                        </span>
                      </div>
                    ) : (
                      <p className="mt-2 text-base font-medium sm:text-[1.05rem]">{option}</p>
                    )}
                  </div>
                  <span
                    className={classNames(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[0.7rem] font-bold',
                      isSelected
                        ? 'border-cyan-200/50 bg-cyan-200/15 text-cyan-50'
                        : 'border-white/10 bg-white/5 text-slate-500',
                    )}
                  >
                    {String.fromCharCode(65 + index)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
