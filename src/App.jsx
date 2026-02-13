import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import SetupPage from './pages/SetupPage';
import FeedPage from './pages/FeedPage';
import ReportPage from './pages/ReportPage';
import SettingsPage from './pages/SettingsPage';
import { useStorage } from './hooks/useStorage';

export default function App() {
  const [profile] = useStorage('user_profile', null);
  const hasProfile = profile !== null;

  return (
    <Routes>
      <Route path="/setup" element={<SetupPage />} />
      <Route element={<Layout />}>
        <Route
          path="/"
          element={hasProfile ? <FeedPage /> : <Navigate to="/setup" replace />}
        />
        <Route
          path="/report"
          element={hasProfile ? <ReportPage /> : <Navigate to="/setup" replace />}
        />
        <Route
          path="/settings"
          element={hasProfile ? <SettingsPage /> : <Navigate to="/setup" replace />}
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
