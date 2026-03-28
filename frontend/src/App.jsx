import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import OnboardPage from './pages/OnboardPage';
import AdminPage   from './pages/AdminPage';
import './index.css';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <Routes>
          <Route path="/onboard" element={<OnboardPage />} />
          <Route path="/admin"   element={<AdminPage />} />
          <Route path="*"        element={<Navigate to="/onboard" replace />} />
        </Routes>
      </ToastProvider>
    </BrowserRouter>
  );
}
