import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { NotificationProvider } from './contexts/NotificationContext';
import ProtectedRoute, { PublicOnlyRoute } from './components/ui/ProtectedRoute';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import OnboardingPage from './pages/onboarding/OnboardingPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import ProfilePage from './pages/profile/ProfilePage';
import MyCardsPage from './pages/cards/MyCardsPage';
import CardSearchPage from './pages/cards/CardSearchPage';
import RaiseRequestPage from './pages/requests/RaiseRequestPage';
import MyRequestsPage from './pages/requests/MyRequestsPage';
import IncomingRequestsPage from './pages/requests/IncomingRequestsPage';
import RequestDetailPage from './pages/requests/RequestDetailPage';
import NotificationsPage from './pages/notifications/NotificationsPage';
import PlaceholderPage from './pages/PlaceholderPage';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NotificationProvider>
          <BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                borderRadius: '10px',
                fontSize: '14px',
              },
            }}
          />
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={
              <PublicOnlyRoute><LoginPage /></PublicOnlyRoute>
            } />
            <Route path="/register" element={
              <PublicOnlyRoute><RegisterPage /></PublicOnlyRoute>
            } />
            <Route path="/forgot-password" element={
              <PublicOnlyRoute><ForgotPasswordPage /></PublicOnlyRoute>
            } />
            <Route path="/reset-password" element={<ResetPasswordPage />} />

            {/* Onboarding — authenticated but no onboarding check */}
            <Route path="/onboarding" element={
              <ProtectedRoute redirectOnboarding={false}>
                <OnboardingPage />
              </ProtectedRoute>
            } />

            {/* Protected app routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute><DashboardPage /></ProtectedRoute>
            } />
            <Route path="/cards" element={
              <ProtectedRoute>
                <MyCardsPage />
              </ProtectedRoute>
            } />
            <Route path="/cards/search" element={
              <ProtectedRoute>
                <CardSearchPage />
              </ProtectedRoute>
            } />
            <Route path="/requests/raise" element={
              <ProtectedRoute>
                <RaiseRequestPage />
              </ProtectedRoute>
            } />
            <Route path="/requests/my" element={
              <ProtectedRoute>
                <MyRequestsPage />
              </ProtectedRoute>
            } />
            <Route path="/requests/incoming" element={
              <ProtectedRoute>
                <IncomingRequestsPage />
              </ProtectedRoute>
            } />
            <Route path="/requests/:id" element={
              <ProtectedRoute>
                <RequestDetailPage />
              </ProtectedRoute>
            } />
            <Route path="/transactions" element={
              <ProtectedRoute>
                <PlaceholderPage title="Transactions" description="Your full transaction history." phase="Phase 4" />
              </ProtectedRoute>
            } />
            <Route path="/messages" element={
              <ProtectedRoute>
                <PlaceholderPage title="Messages" description="Private conversations with your matched partners." phase="Phase 5" />
              </ProtectedRoute>
            } />
            <Route path="/notifications" element={
              <ProtectedRoute>
                <NotificationsPage />
              </ProtectedRoute>
            } />
            <Route path="/profile" element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            } />
            <Route path="/settings" element={
              <ProtectedRoute>
                <PlaceholderPage title="Settings" description="Application preferences." phase="Phase 6" />
              </ProtectedRoute>
            } />
            <Route path="/help" element={
              <ProtectedRoute>
                <PlaceholderPage title="Help & Support" description="Documentation and support resources." phase="Phase 7" />
              </ProtectedRoute>
            } />

            {/* Admin routes */}
            <Route path="/admin/*" element={
              <ProtectedRoute requiredRole="ADMIN">
                <PlaceholderPage title="Admin Dashboard" description="Platform administration." phase="Phase 6" />
              </ProtectedRoute>
            } />

            {/* 404 */}
            <Route path="*" element={
              <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
                <div className="text-center">
                  <p className="text-6xl font-black text-gray-200 dark:text-gray-800 mb-4">404</p>
                  <p className="text-lg font-medium text-gray-600 dark:text-gray-400 mb-6">Page not found</p>
                  <a href="/" className="btn-primary">Go Home</a>
                </div>
              </div>
            } />
          </Routes>
        </BrowserRouter>
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
