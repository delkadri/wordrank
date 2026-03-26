import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import LoadingState from '../components/ui/LoadingState';
import SectionCard from '../components/ui/SectionCard';
import { useUserProgress } from '../context/UserProgressContext';
import AuthPage from '../pages/AuthPage';
import CountryPage from '../pages/CountryPage';
import DashboardPage from '../pages/DashboardPage';
import LeaderboardPage from '../pages/LeaderboardPage';
import ProfilePage from '../pages/ProfilePage';
import QuizPage from '../pages/QuizPage';
import ResultPage from '../pages/ResultPage';

function ProtectedRoute({ children }) {
  const { isAuthenticated, isHydrating } = useUserProgress();

  if (isHydrating) {
    return (
      <SectionCard>
        <LoadingState
          title="Preparing your session"
          description="We are verifying your account before opening WorldRank."
        />
      </SectionCard>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  return children;
}

export function AppRouter() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route
          path="/dashboard"
          element={(
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/countries/:countryCode"
          element={(
            <ProtectedRoute>
              <CountryPage />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/quiz/:countryCode/:difficulty"
          element={(
            <ProtectedRoute>
              <QuizPage />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/results/:countryCode/:difficulty"
          element={(
            <ProtectedRoute>
              <ResultPage />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/leaderboard"
          element={(
            <ProtectedRoute>
              <LeaderboardPage />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/profile"
          element={(
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          )}
        />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
