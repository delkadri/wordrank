import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';

export default function AppLayout() {
  const location = useLocation();
  const isAuthPage = location.pathname === '/auth';
  const isQuizPage = location.pathname.startsWith('/quiz/');
  const hideNavbar = isAuthPage || isQuizPage;

  return (
    <div className="relative min-h-screen overflow-hidden text-slate-100">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(56,189,248,0.18),transparent_26%),radial-gradient(circle_at_bottom_left,rgba(34,197,94,0.14),transparent_22%)]" />
      <div className="pointer-events-none absolute left-[-10rem] top-24 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-[-8rem] right-[-5rem] h-80 w-80 rounded-full bg-amber-300/10 blur-3xl" />
      {hideNavbar ? null : <Navbar />}
      <main
        className={`relative mx-auto flex w-full max-w-[84rem] flex-col px-4 sm:px-6 lg:px-8 ${
          isAuthPage
            ? 'min-h-screen justify-center py-8 sm:py-10 lg:py-12'
            : hideNavbar
              ? 'min-h-screen py-4 sm:py-5 lg:py-6'
              : 'min-h-[calc(100vh-88px)] py-3 sm:py-4 lg:py-5'
        }`}
      >
        <Outlet />
      </main>
    </div>
  );
}
