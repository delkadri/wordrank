export default function StatPill({ label, value }) {
  return (
    <div className="wr-subcard wr-surface-interactive rounded-[1.4rem] px-4 py-4">
      <p className="text-[0.7rem] font-semibold uppercase tracking-[0.35em] text-slate-400">
        {label}
      </p>
      <p className="mt-2 text-2xl font-black text-white sm:text-[1.75rem]">{value}</p>
    </div>
  );
}
