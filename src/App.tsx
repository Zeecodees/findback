// src/App.tsx
import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CampusProvider } from './context/CampusContext';
import { NotificationProvider } from './context/NotificationContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ProtectedRoute } from './components/ProtectedRoute';

// Public & Student Pages
import { HomePage } from './pages/HomePage';
import { LostPage } from './pages/LostPage';
import { FoundPage } from './pages/FoundPage';
import { ItemDetailPage } from './pages/ItemDetailPage';
import { ReportLostPage } from './pages/ReportLostPage';
import { ReportFoundPage } from './pages/ReportFoundPage';
import { EditItemPage } from './pages/EditItemPage';
import { DashboardPage } from './pages/DashboardPage';
import { ProfilePage } from './pages/ProfilePage';
import { NotificationsPage } from './pages/NotificationsPage';
import { AboutPage } from './pages/AboutPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';

// Admin Subpages
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminItemsPage } from './pages/admin/AdminItemsPage';
import { AdminClaimsPage } from './pages/admin/AdminClaimsPage';
import { AdminCampusesPage } from './pages/admin/AdminCampusesPage';
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage';
import { AdminFlagsPage } from './pages/admin/AdminFlagsPage';
import { AdminStatisticsPage } from './pages/admin/AdminStatisticsPage';

// Scroll to top helper on route navigation
const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

// Main Public Layout with standard Navbar & Footer
const MainLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-blue-600 selection:text-white">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <CampusProvider>
        <NotificationProvider>
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
              {/* Public & Student Portal Routes (Wrapped with MainLayout) */}
              <Route element={<MainLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/lost" element={<LostPage />} />
                <Route path="/found" element={<FoundPage />} />
                <Route path="/browse" element={<LostPage />} />
                <Route path="/item/:id" element={<ItemDetailPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />

                {/* Authenticated Student Routes */}
                <Route
                  path="/report/lost"
                  element={
                    <ProtectedRoute>
                      <ReportLostPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/report/found"
                  element={
                    <ProtectedRoute>
                      <ReportFoundPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/edit-item/:id"
                  element={
                    <ProtectedRoute>
                      <EditItemPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <DashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <ProfilePage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/notifications"
                  element={
                    <ProtectedRoute>
                      <NotificationsPage />
                    </ProtectedRoute>
                  }
                />

                {/* Fallback 404 Route */}
                <Route
                  path="*"
                  element={
                    <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
                      <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 font-extrabold text-2xl flex items-center justify-center mx-auto">
                        404
                      </div>
                      <h2 className="text-xl font-bold text-slate-900">Page Not Found</h2>
                      <p className="text-xs text-slate-500">
                        The campus page or lost listing you are looking for might have been removed or relocated.
                      </p>
                      <a
                        href="/"
                        className="inline-block px-5 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-bold shadow-xs hover:bg-blue-700 transition-colors"
                      >
                        Return Home
                      </a>
                    </div>
                  }
                />
              </Route>

              {/* Admin Console Routes (Wrapped with AdminLayout) */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute requireAdmin={true}>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<AdminDashboardPage />} />
                <Route path="users" element={<AdminUsersPage />} />
                <Route path="items" element={<AdminItemsPage />} />
                <Route path="claims" element={<AdminClaimsPage />} />
                <Route path="campuses" element={<AdminCampusesPage />} />
                <Route path="categories" element={<AdminCategoriesPage />} />
                <Route path="flags" element={<AdminFlagsPage />} />
                <Route path="statistics" element={<AdminStatisticsPage />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </NotificationProvider>
      </CampusProvider>
    </AuthProvider>
  );
}
