import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SectionCard from '../components/ui/SectionCard';
import StatusNotice from '../components/ui/StatusNotice';
import { useUserProgress } from '../context/UserProgressContext';

function PasswordField({ label, placeholder, value, onChange, visible, onToggleVisibility }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.28em] text-slate-400">
        {label}
      </span>
      <div className="wr-password-field">
        <input
          type={visible ? 'text' : 'password'}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className="wr-input pr-14"
        />
        <button
          type="button"
          onClick={onToggleVisibility}
          className="wr-password-toggle"
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
        >
          {visible ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path
                d="M3 3l18 18M10.6 10.7A3 3 0 0012 15a3 3 0 001.3-.3M9.9 5.2A10.8 10.8 0 0112 5c5.1 0 8.6 4 9.7 6.2a1.7 1.7 0 010 1.6 13.7 13.7 0 01-4.1 4.7M6.4 6.4A13.8 13.8 0 002.3 11.2a1.7 1.7 0 000 1.6C3.4 15 6.9 19 12 19c1 0 2-.1 2.9-.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path
                d="M2.3 12.8a1.7 1.7 0 010-1.6C3.4 9 6.9 5 12 5s8.6 4 9.7 6.2a1.7 1.7 0 010 1.6C20.6 15 17.1 19 12 19S3.4 15 2.3 12.8z"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="12" cy="12" r="3" />
            </svg>
          )}
        </button>
      </div>
    </label>
  );
}

export default function AuthPage() {
  const navigate = useNavigate();
  const { authError, isAuthPending, isAuthenticated, login, logout, register, user } =
    useUserProgress();
  const [mode, setMode] = useState('login');
  const [loginPasswordVisible, setLoginPasswordVisible] = useState(false);
  const [registerPasswordVisible, setRegisterPasswordVisible] = useState(false);
  const [loginForm, setLoginForm] = useState({
    username: '',
    password: '',
  });
  const [registerForm, setRegisterForm] = useState({
    username: '',
    password: '',
  });

  async function handleLoginSubmit(event) {
    event.preventDefault();

    try {
      await login(loginForm);
      navigate('/dashboard');
    } catch {
      // Error state already handled in context.
    }
  }

  async function handleRegisterSubmit(event) {
    event.preventDefault();

    try {
      await register(registerForm);
      navigate('/dashboard');
    } catch {
      // Error state already handled in context.
    }
  }

  if (isAuthenticated) {
    return (
      <div className="mx-auto w-full max-w-3xl">
        <SectionCard className="overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-40 bg-[radial-gradient(circle_at_top,rgba(125,211,252,0.18),transparent_60%)]" />
          <div className="relative">
            <span className="wr-badge wr-badge-cyan">Signed in</span>
            <h1 className="mt-5 text-4xl font-black text-white">Your account is ready.</h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-slate-300">
              Jump back into the map and continue your progression.
            </p>
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              <div className="wr-subcard rounded-[1.4rem] p-4">
                <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Player</p>
                <p className="mt-2 font-semibold text-white">{user.name}</p>
              </div>
              <div className="wr-subcard rounded-[1.4rem] p-4">
                <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Rank</p>
                <p className="mt-2 font-semibold text-white">#{user.rank}</p>
              </div>
              <div className="wr-subcard rounded-[1.4rem] p-4">
                <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Score</p>
                <p className="mt-2 font-semibold text-white">{user.globalScore} pts</p>
              </div>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/dashboard" className="wr-button wr-button-primary">
                Open dashboard
              </Link>
              <button type="button" onClick={logout} className="wr-button wr-button-secondary">
                Log out
              </button>
            </div>
          </div>
        </SectionCard>
      </div>
    );
  }

  const isLoginMode = mode === 'login';

  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="grid items-stretch gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="flex flex-col justify-center px-1 py-4">
          <span className="wr-badge wr-badge-cyan w-fit">WorldRank</span>
          <h1 className="mt-6 max-w-xl text-5xl font-black leading-[0.95] text-white sm:text-6xl">
            Compete on the world map.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
            Build your route country by country. Earn points and climb the global rankings.
          </p>
        </div>

        <SectionCard className="mx-auto w-full max-w-xl rounded-[2rem] p-4 sm:p-5 lg:p-6">
          <div className="wr-subcard rounded-[1.35rem] p-1.5">
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`rounded-[1rem] px-4 py-3 text-sm font-semibold transition ${
                  isLoginMode
                    ? 'bg-[linear-gradient(135deg,#7dd3fc_0%,#34d399_100%)] text-slate-950 shadow-[0_12px_28px_rgba(45,212,191,0.2)]'
                    : 'text-slate-300 hover:bg-white/6 hover:text-white'
                }`}
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`rounded-[1rem] px-4 py-3 text-sm font-semibold transition ${
                  isLoginMode
                    ? 'text-slate-300 hover:bg-white/6 hover:text-white'
                    : 'bg-[linear-gradient(135deg,#fde68a_0%,#fbbf24_100%)] text-slate-950 shadow-[0_12px_28px_rgba(251,191,36,0.18)]'
                }`}
              >
                Register
              </button>
            </div>
          </div>

          <div className="mt-6 px-1">
            <h2 className="text-3xl font-black text-white">
              {isLoginMode ? 'Sign in to continue.' : 'Create your account.'}
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-300 sm:text-base">
              {isLoginMode
                ? 'Access your saved progression and jump straight back into the map.'
                : 'Set up your profile in a few seconds and start climbing the rankings.'}
            </p>
          </div>

          <form
            onSubmit={isLoginMode ? handleLoginSubmit : handleRegisterSubmit}
            className="mt-7 space-y-4"
          >
            <label className="block">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.28em] text-slate-400">
                Username
              </span>
              <input
                type="text"
                placeholder={isLoginMode ? 'Enter your username' : 'Choose a username'}
                value={isLoginMode ? loginForm.username : registerForm.username}
                onChange={(event) => {
                  const value = event.target.value;

                  if (isLoginMode) {
                    setLoginForm((current) => ({
                      ...current,
                      username: value,
                    }));
                    return;
                  }

                  setRegisterForm((current) => ({
                    ...current,
                    username: value,
                  }));
                }}
                className="wr-input"
              />
            </label>

            <PasswordField
              label="Password"
              placeholder={isLoginMode ? 'Enter your password' : 'Create a password'}
              value={isLoginMode ? loginForm.password : registerForm.password}
              onChange={(event) => {
                const value = event.target.value;

                if (isLoginMode) {
                  setLoginForm((current) => ({
                    ...current,
                    password: value,
                  }));
                  return;
                }

                setRegisterForm((current) => ({
                  ...current,
                  password: value,
                }));
              }}
              visible={isLoginMode ? loginPasswordVisible : registerPasswordVisible}
              onToggleVisibility={() => {
                if (isLoginMode) {
                  setLoginPasswordVisible((current) => !current);
                  return;
                }

                setRegisterPasswordVisible((current) => !current);
              }}
            />

            {authError ? (
              <StatusNotice tone="error" title="Authentication failed">
                {authError}
              </StatusNotice>
            ) : null}

            <button
              type="submit"
              disabled={isAuthPending}
              className={`wr-button mt-2 w-full rounded-[1.15rem] py-3.5 ${
                isAuthPending
                  ? 'wr-button-secondary wr-button-disabled'
                  : isLoginMode
                    ? 'wr-button-primary'
                    : 'wr-button-accent'
              }`}
            >
              {isAuthPending
                ? isLoginMode
                  ? 'Signing in...'
                  : 'Creating account...'
                : isLoginMode
                  ? 'Sign in'
                  : 'Register'}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-center gap-2 text-sm text-slate-400">
            <span>{isLoginMode ? 'New to WorldRank?' : 'Already have an account?'}</span>
            <button
              type="button"
              onClick={() => setMode(isLoginMode ? 'register' : 'login')}
              className="font-semibold text-cyan-200 transition hover:text-white"
            >
              {isLoginMode ? 'Register' : 'Sign in'}
            </button>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
