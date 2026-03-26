import { classNames } from '../../utils/classNames';

export default function LoadingState({
  title = 'Loading data',
  description = 'Please wait while WorldRank syncs the latest information.',
  compact = false,
  className = '',
}) {
  return (
    <div
      className={classNames(
        'wr-subcard rounded-[1.7rem] px-5 py-5',
        compact ? 'px-4 py-4' : '',
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <span className="h-2.5 w-2.5 rounded-full bg-cyan-200 animate-pulse" />
        <p className="font-semibold text-white">{title}</p>
      </div>
      <p className="mt-2 text-sm leading-6 text-slate-300">{description}</p>
      <div className="mt-4 space-y-2">
        <div className="wr-loading-line h-3 rounded-full bg-white/6" />
        <div className="wr-loading-line h-3 w-10/12 rounded-full bg-white/6" />
      </div>
    </div>
  );
}
