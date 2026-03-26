import { classNames } from '../../utils/classNames';

const toneMap = {
  info: 'border-cyan-300/20 bg-cyan-400/10 text-cyan-50',
  success: 'border-emerald-300/20 bg-emerald-400/10 text-emerald-50',
  warning: 'border-amber-300/20 bg-amber-300/10 text-amber-50',
  error: 'border-rose-300/20 bg-rose-400/10 text-rose-50',
};

const dotMap = {
  info: 'bg-cyan-200',
  success: 'bg-emerald-200',
  warning: 'bg-amber-200',
  error: 'bg-rose-200',
};

export default function StatusNotice({
  title,
  children,
  tone = 'info',
  className = '',
}) {
  return (
    <div
      className={classNames(
        'rounded-[1.25rem] border px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]',
        toneMap[tone] ?? toneMap.info,
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <span
          className={classNames(
            'mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full',
            dotMap[tone] ?? dotMap.info,
          )}
        />
        <div>
          {title ? <p className="font-semibold text-white">{title}</p> : null}
          <div className={classNames('text-sm leading-6', title ? 'mt-1' : '')}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
