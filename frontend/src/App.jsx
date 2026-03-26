import { UserProgressProvider } from './context/UserProgressContext';
import { AppRouter } from './router';

function App() {
  return (
    <UserProgressProvider>
      <AppRouter />
    </UserProgressProvider>
  );
}

export default App;
