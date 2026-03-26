import { Link } from 'react-router-dom';
import { classNames } from '../../utils/classNames';

export default function EmptyState({
  kicker,
  title,
  description,
  actionLabel,
  actionTo,
  className = '',
  compact = false,
}) {
  return (
    <div
      className={classNames(
        'wr-subcard rounded-[1.7rem] border-dashed px-5 py-6 text-center',
        compact ? 'px-4 py-5 text-left' : '',
        className,
      )}
    >
      {kicker ? <p className="wr-kicker">{kicker}</p> : null}
      <h3 className={classNames('font-bold text-white', compact ? 'mt-2 text-lg' : 'mt-3 text-2xl')}>
        {title}
      </h3>
      <p className={classNames('mx-auto max-w-xl text-slate-300', compact ? 'mt-2 text-sm leading-6' : 'mt-3 leading-7')}>
        {description}
      </p>
      {actionLabel && actionTo ? (
        <Link to={actionTo} className="wr-button wr-button-secondary mt-5">
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}
