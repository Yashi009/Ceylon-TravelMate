import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './lib/firebase';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import DashboardOverview from './pages/DashboardOverview';
import UserManagement from './components/UserManagement';
import PackageManagement from './components/PackageManagement';
import PricingSettings from './components/PricingSettings';
import InquiryManagement from './components/InquiryManagement';
import BookingManagement from './components/BookingManagement';
import RecommendationManagement from './components/RecommendationManagement';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setIsAuthenticated(!!user);
    });
    return () => unsubscribe();
  }, []);

  if (isAuthenticated === null) {
      return (
          <div className="flex h-screen w-full items-center justify-center bg-zinc-50">
              <div className="flex flex-col items-center gap-4">
                  <div className="w-12 h-12 border-4 border-zinc-200 border-t-emerald-500 rounded-full animate-spin" />
                  <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-zinc-400">Loading System</p>
              </div>
          </div>
      );
  }

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route 
        path="/login" 
        element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <AdminLogin />} 
      />
      
      {/* Protected Dashboard Routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<AdminDashboard />}>
          <Route index element={<DashboardOverview />} />
          <Route path="users" element={<UserManagement role="traveler" />} />
          <Route path="guides" element={<UserManagement role="guide" />} />
          <Route path="packages" element={<PackageManagement />} />
          <Route path="inquiries" element={<InquiryManagement />} />
          <Route path="bookings" element={<BookingManagement />} />
          <Route path="recommendations" element={<RecommendationManagement />} />
          <Route path="settings" element={<PricingSettings />} />
        </Route>
      </Route>

      {/* Catch-all route */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;
