import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { CourierDashboardPage } from './pages/CourierDashboardPage';
import { CreateParcelPage } from './pages/CreateParcelPage';
import { CustomerDashboardPage } from './pages/CustomerDashboardPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { UnauthorizedPage } from './pages/UnauthorizedPage';
import { RegisterPage } from './pages/RegisterPage';
import { TrackingPage } from './pages/TrackingPage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route index element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/courier/login" element={<LoginPage defaultPortal="COURIER" />} />
        <Route path="/admin/login" element={<LoginPage defaultPortal="ADMIN" />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route element={<AppShell />}>
          <Route element={<ProtectedRoute allowedRoles={['CUSTOMER']} />}>
            <Route path="/track" element={<TrackingPage />} />
            <Route path="/track/:trackingNumber" element={<TrackingPage />} />
          </Route>
          <Route path="/unauthorized" element={<UnauthorizedPage />} />

          <Route element={<ProtectedRoute allowedRoles={['CUSTOMER']} />}>
            <Route path="/dashboard" element={<CustomerDashboardPage />} />
            <Route path="/parcels/new" element={<CreateParcelPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['COURIER']} />}>
            <Route path="/courier" element={<CourierDashboardPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
            <Route path="/admin" element={<AdminDashboardPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
