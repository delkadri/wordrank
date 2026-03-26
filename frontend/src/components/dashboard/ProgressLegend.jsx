import { classNames } from '../../utils/classNames';

const legendItems = [
  {
    key: 'not-started',
    label: 'Not started',
    dot: 'bg-slate-400',
    card: 'border-slate-300/15 bg-slate-300/8',
  },
  {
    key: 'easy',
    label: 'Easy completed',
    dot: 'bg-amber-300',
    card: 'border-amber-300/35 bg-amber-300/10',
  },
  {
    key: 'medium',
    label: 'Medium completed',
    dot: 'bg-sky-300',
    card: 'border-sky-300/35 bg-sky-300/10',
  },
  {
    key: 'validated',
    label: 'Hard completed / validated',
    dot: 'bg-emerald-300',
    card: 'border-emerald-300/35 bg-emerald-300/10',
  },
];

export default function ProgressLegend() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {legendItems.map((item) => (
        <div
          key={item.key}
          className={classNames(
            'rounded-[1.4rem] border px-4 py-3 text-sm text-slate-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]',
            item.card,
          )}
        >
          <div className="flex items-center gap-3">
            <span className={classNames('h-3 w-3 rounded-full', item.dot)} />
            <span>{item.label}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
