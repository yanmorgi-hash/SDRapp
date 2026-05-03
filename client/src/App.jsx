import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppShell from './components/layout/AppShell.jsx';
import ICPsPage from './pages/ICPsPage.jsx';
import ICPDetailPage from './pages/ICPDetailPage.jsx';
import AccountsPage from './pages/AccountsPage.jsx';
import AccountDetailPage from './pages/AccountDetailPage.jsx';
import StakeholderMapPage from './pages/StakeholderMapPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<Navigate to="/icps" replace />} />
          <Route path="/icps" element={<ICPsPage />} />
          <Route path="/icps/:id" element={<ICPDetailPage />} />
          <Route path="/accounts" element={<AccountsPage />} />
          <Route path="/accounts/:id" element={<AccountDetailPage />} />
          <Route path="/accounts/:id/stakeholders" element={<StakeholderMapPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
