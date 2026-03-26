import { NavLink } from 'react-router-dom';
import { useUserProgress } from '../../context/UserProgressContext';
import { classNames } from '../../utils/classNames';

const navItems = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/leaderboard', label: 'Leaderboard' },
];

export default function Navbar() {
  const { isAuthenticated, logout, user } = useUserProgress();
  const brandTarget = isAuthenticated ? '/dashboard' : '/auth';

  async function handleLogout() {
    await logout();
    window.location.replace('/auth');
  }

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/68 shadow-[0_18px_45px_rgba(2,6,23,0.34)] backdrop-blur-2xl">
      <div className="mx-auto max-w-[84rem] px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <NavLink to={brandTarget} className="group flex items-center gap-3">
            <div className="relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-[1.25rem] border border-cyan-200/15 bg-[linear-gradient(135deg,#7dd3fc_0%,#2dd4bf_55%,#fcd34d_100%)] text-lg font-black text-slate-950 shadow-[0_16px_35px_rgba(45,212,191,0.28)] transition duration-200 group-hover:scale-[1.03]">
              <span className="relative z-10">WR</span>
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.32),transparent_45%)]" />
            </div>
            <div>
              <p className="text-lg font-semibold text-white">WorldRank</p>
              <p className="wr-kicker mt-1 text-[0.66rem] text-cyan-100/80">
                Quiz the map
              </p>
            </div>
          </NavLink>

          <nav className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/5 p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] md:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  classNames(
                    'rounded-full px-4 py-2.5 text-sm font-semibold transition duration-200',
                    isActive
                      ? 'bg-[linear-gradient(135deg,#7dd3fc_0%,#34d399_100%)] text-slate-950 shadow-[0_10px_24px_rgba(45,212,191,0.2)]'
                      : 'text-slate-300 hover:bg-white/8 hover:text-white',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-3 sm:flex">
            {isAuthenticated ? (
              <NavLink
                to="/profile"
                className="min-w-56 rounded-[1.4rem] border border-amber-300/15 bg-[linear-gradient(180deg,rgba(251,191,36,0.13),rgba(251,191,36,0.05))] px-4 py-3 text-right shadow-[0_12px_30px_rgba(251,191,36,0.08)] transition duration-200 hover:-translate-y-0.5 hover:border-amber-200/25"
              >
                <p className="text-sm font-semibold text-white">{user.name}</p>
                <div className="mt-1 flex items-center justify-end gap-2 text-xs uppercase tracking-[0.22em] text-amber-100/85">
                  <span>{`Rank #${user.rank}`}</span>
                  <span className="h-1 w-1 rounded-full bg-amber-200/60" />
                  <span>{user.globalScore} pts</span>
                </div>
              </NavLink>
            ) : null}
            {isAuthenticated ? (
              <button
                type="button"
                onClick={handleLogout}
                className="wr-button wr-button-secondary"
              >
                Log out
              </button>
            ) : (
              <NavLink to="/auth" className="wr-button wr-button-secondary">
                Sign in
              </NavLink>
            )}
          </div>
        </div>

        <nav className="wr-mobile-scroll mt-4 flex gap-2 overflow-x-auto pb-1 md:hidden">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                classNames(
                  'shrink-0 rounded-full border px-4 py-2.5 text-sm font-semibold transition duration-200',
                  isActive
                    ? 'border-cyan-200/20 bg-cyan-300/90 text-slate-950 shadow-[0_10px_24px_rgba(34,211,238,0.16)]'
                    : 'border-white/10 bg-white/5 text-slate-200',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-3 flex items-center justify-between gap-3 sm:hidden">
          <div className="min-w-0">
            {isAuthenticated ? (
              <NavLink to="/profile" className="block">
                <p className="truncate text-sm font-semibold text-white">{user.name}</p>
                <p className="mt-1 text-xs uppercase tracking-[0.22em] text-slate-400">
                  {`Rank #${user.rank}`}
                </p>
              </NavLink>
            ) : (
              <p className="truncate text-sm font-semibold text-white">Account</p>
            )}
          </div>
          {isAuthenticated ? (
            <button
              type="button"
              onClick={handleLogout}
              className="wr-button wr-button-secondary"
            >
              Log out
            </button>
          ) : (
            <NavLink to="/auth" className="wr-button wr-button-secondary">
              Sign in
            </NavLink>
          )}
        </div>
      </div>
    </header>
  );
}
