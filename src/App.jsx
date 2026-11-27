import { BrowserRouter, Routes, Route, Navigate, useParams } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import StaffDetail from './pages/StaffDetail';
import { ThemeProvider } from './theme/ThemeProvider';

const ALLOWED_SECTIONS = ['overview', 'complaints', 'flagged', 'history', 'maintenance', 'staff-users', 'idcards', 'deletions', 'security', 'lostfound', 'master', 'analytics', 'availability'];

const isTokenExpired = (token) => {
  if (!token) return true;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return true;
    const payload = JSON.parse(atob(parts[1]));
    if (!payload.exp) return false;
    return payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
};

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('unifix_admin_token');
  if (!token || isTokenExpired(token)) {
    try { localStorage.removeItem('unifix_admin_token'); } catch {}
    return <Navigate to="/login" replace />;
  }
  return children;
};

const SectionGuard = () => {
  const { section } = useParams();
  if (!ALLOWED_SECTIONS.includes(section)) return <Navigate to="/overview" replace />;
  return <ProtectedRoute><Dashboard /></ProtectedRoute>;
};

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/:section" element={<SectionGuard />} />
          <Route path="/staff/:uid" element={<ProtectedRoute><StaffDetail /></ProtectedRoute>} />
          <Route path="/" element={<Navigate to="/overview" replace />} />
          <Route path="*" element={<Navigate to="/overview" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}
