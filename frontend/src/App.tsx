import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';
import Login from './pages/Login';
import Register from './pages/Register';
import HubDashboard from './pages/hub/Dashboard';
import SupplierDashboard from './pages/supplier/Dashboard';
import AssessmentPage from './pages/supplier/Assessment';

function App() {
  const { isAuthenticated, user, accessToken } = useAuthStore();
  const actuallyAuthenticated = !!(isAuthenticated && user && accessToken);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={!actuallyAuthenticated ? <Login /> : <Navigate to="/" />} />
        <Route path="/register" element={!actuallyAuthenticated ? <Register /> : <Navigate to="/" />} />
        <Route
          path="/"
          element={
            actuallyAuthenticated ? (
              user?.role === 'hub_user' ? (
                <HubDashboard />
              ) : (
                <SupplierDashboard />
              )
            ) : (
              <Navigate to="/login" />
            )
          }
        />
        <Route
          path="/assessment/:hubSupplierId"
          element={
            actuallyAuthenticated && user?.role === 'supplier_user' ? (
              <AssessmentPage />
            ) : (
              <Navigate to="/login" />
            )
          }
        />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

