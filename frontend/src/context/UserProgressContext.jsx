import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { loginUser, logoutUser, registerUser } from '../services/authService';
import { fetchBackendProgress, submitQuizResult } from '../services/progressService';
import { createInitialUserProgress } from '../utils/userProgressStorage';

const UserProgressContext = createContext(null);

export function UserProgressProvider({ children }) {
  const [userProgress, setUserProgress] = useState(() => createInitialUserProgress());
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isHydrating, setIsHydrating] = useState(true);
  const [isAuthPending, setIsAuthPending] = useState(false);
  const [authError, setAuthError] = useState('');
 
  const clearSessionState = useCallback(() => {
    setIsAuthenticated(false);
    setUserProgress(createInitialUserProgress());
    setAuthError('');
  }, []);

  const refreshBackendProgress = useCallback(async () => {
    const response = await fetchBackendProgress();
    setIsAuthenticated(true);
    setUserProgress(response.userProgress);
    return response.userProgress;
  }, []);

  useEffect(() => {
    let isCancelled = false;

    async function hydrateSession() {
      try {
        const response = await fetchBackendProgress();

        if (!isCancelled) {
          setIsAuthenticated(true);
          setUserProgress(response.userProgress);
          setAuthError('');
        }
      } catch (error) {
        if (!isCancelled) {
          clearSessionState();

          if (error?.status && error.status !== 401) {
            setAuthError(error.message ?? 'Unable to reach the server.');
          } else if (!error?.status) {
            setAuthError('Unable to reach the server.');
          }
        }
      } finally {
        if (!isCancelled) {
          setIsHydrating(false);
        }
      }
    }

    hydrateSession();

    return () => {
      isCancelled = true;
    };
  }, [clearSessionState]);

  const login = useCallback(
    async (credentials) => {
      setIsAuthPending(true);
      setAuthError('');

      try {
        await loginUser(credentials);
        return await refreshBackendProgress();
      } catch (error) {
        const message = error?.message ?? 'Unable to log in.';
        setAuthError(message);
        throw error;
      } finally {
        setIsAuthPending(false);
      }
    },
    [refreshBackendProgress],
  );

  const register = useCallback(
    async (credentials) => {
      setIsAuthPending(true);
      setAuthError('');

      try {
        await registerUser(credentials);
        return await refreshBackendProgress();
      } catch (error) {
        const message = error?.message ?? 'Unable to register.';
        setAuthError(message);
        throw error;
      } finally {
        setIsAuthPending(false);
      }
    },
    [refreshBackendProgress],
  );

  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } catch {
      // Clear the local session state even if the request fails.
    }

    clearSessionState();
  }, [clearSessionState]);

  const persistQuizResult = useCallback(
    async (result) => {
      if (!isAuthenticated) {
        const error = new Error('Authentication required.');
        error.status = 401;
        throw error;
      }

      const response = await submitQuizResult(result);
      setUserProgress(response.userProgress);
      return response;
    },
    [isAuthenticated],
  );

  const value = useMemo(
    () => ({
      user: userProgress.user,
      userProgress,
      isAuthenticated,
      isHydrating,
      isAuthPending,
      authError,
      login,
      register,
      logout,
      refreshBackendProgress,
      persistQuizResult,
    }),
    [
      authError,
      isAuthPending,
      isAuthenticated,
      isHydrating,
      login,
      logout,
      persistQuizResult,
      refreshBackendProgress,
      register,
      userProgress,
    ],
  );

  return (
    <UserProgressContext.Provider value={value}>
      {children}
    </UserProgressContext.Provider>
  );
}

export function useUserProgress() {
  const context = useContext(UserProgressContext);

  if (!context) {
    throw new Error('useUserProgress must be used within UserProgressProvider.');
  }

  return context;
}
