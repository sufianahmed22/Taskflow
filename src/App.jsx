import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { WorkspaceProvider } from './context/WorkspaceContext';
import { SocketProvider } from './context/SocketContext';
import { ConfirmProvider } from './components/ui/ConfirmDialog';
import { DemoProvider, DemoScope } from './context/DemoContext';
import { TourProvider } from './components/tutorial/TourContext';
import ProtectedRoute from './components/ProtectedRoute';
import PublicLayout from './components/layout/PublicLayout';
import { lazyPage } from './utils/lazyPage';
import FrameSwitch from './components/layout/FrameSwitch';

// The dashboard shell is only needed after sign-in, so visitors on the public pages do not download it
const SiteDetailsPage = lazyPage(() => import('./pages/SiteDetailsPage'));
const SiteDashboardPage = lazyPage(() => import('./pages/SiteDashboardPage'));
const SiteVisitorsPage = lazyPage(() => import('./pages/SiteVisitorsPage'));
const SiteSeoPage = lazyPage(() => import('./pages/SiteSeoPage'));
const SitePerformancePage = lazyPage(() => import('./pages/SitePerformancePage'));
const SiteHealthPage = lazyPage(() => import('./pages/SiteHealthPage'));
const SiteBillingPage = lazyPage(() => import('./pages/SiteBillingPage'));
const PricingPage = lazyPage(() => import('./pages/PricingPage'));
const BillingCheckoutPage = lazyPage(() => import('./pages/BillingCheckoutPage'));
const BillingSuccessPage = lazyPage(() => import('./pages/BillingSuccessPage'));
const BillingCancelledPage = lazyPage(() => import('./pages/BillingCancelledPage'));

// Public Marketing & Legal Pages
import HomePage from './pages/HomePage';
const AboutPage = lazyPage(() => import('./pages/AboutPage'));
const HowToUsePage = lazyPage(() => import('./pages/HowToUsePage'));
const PrivacyPage = lazyPage(() => import('./pages/PrivacyPage'));
const TermsPage = lazyPage(() => import('./pages/TermsPage'));

// Auth Pages (Clean standalone cards)
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
const JoinWorkspacePage = lazyPage(() => import('./pages/JoinWorkspacePage'));

// Authenticated Application Pages
const DashboardPage = lazyPage(() => import('./pages/DashboardPage'));
const ProjectsPage = lazyPage(() => import('./pages/ProjectsPage'));
const ProjectDetailsPage = lazyPage(() => import('./pages/ProjectDetailsPage'));
const TasksPage = lazyPage(() => import('./pages/TasksPage'));
const SettingsPage = lazyPage(() => import('./pages/SettingsPage'));
const ReportsPage = lazyPage(() => import('./pages/ReportsPage'));
const ActivityPage = lazyPage(() => import('./pages/ActivityPage'));
const MembersPage = lazyPage(() => import('./pages/MembersPage'));
const FeedbackPage = lazyPage(() => import('./pages/FeedbackPage'));
const LeaderboardPage = lazyPage(() => import('./pages/LeaderboardPage'));
const AdminOverviewPage = lazyPage(() => import('./pages/AdminOverviewPage'));
import NotFoundPage from './pages/NotFoundPage';
const ForgotPasswordPage = lazyPage(() => import('./pages/ForgotPasswordPage'));
const ResetPasswordPage = lazyPage(() => import('./pages/ResetPasswordPage'));
const VerifyEmailPage = lazyPage(() => import('./pages/VerifyEmailPage'));
const UnsubscribePage = lazyPage(() => import('./pages/UnsubscribePage'));
import ScrollToTop from './components/common/ScrollToTop';
import PlanLimitWatcher from './components/billing/PlanLimitWatcher';
import PageViewTracker from './components/common/PageViewTracker';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 1000 * 60 * 5, // 5 minutes
    },
  },
});

export default function App() {
  return (
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <AuthProvider>
            <WorkspaceProvider>
              <SocketProvider>
              <ConfirmProvider>
                <DemoProvider>
                <BrowserRouter>
                  <TourProvider>
                  <ScrollToTop />
                  <PlanLimitWatcher />
                  <PageViewTracker />
                  <DemoScope>
                  <Routes>
                    {/* Public Informational, Marketing & Auth Pages (with Public Navbar & Footer) */}
                    <Route element={<PublicLayout />}>
                      <Route path="/" element={<HomePage />} />
                      <Route path="/about" element={<AboutPage />} />
                      <Route path="/how-to-use" element={<HowToUsePage />} />
                      <Route path="/howtouse" element={<Navigate to="/how-to-use" replace />} />
                      <Route path="/pricing" element={<PricingPage />} />
                      <Route path="/privacy" element={<PrivacyPage />} />
                      <Route path="/terms" element={<TermsPage />} />
                      <Route path="/termsofuse" element={<Navigate to="/terms" replace />} />
                      <Route path="/login" element={<LoginPage />} />
                      <Route path="/register" element={<RegisterPage />} />
                      <Route path="/join" element={<JoinWorkspacePage />} />
                      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                      <Route path="/reset-password" element={<ResetPasswordPage />} />
                      <Route path="/verify-email" element={<VerifyEmailPage />} />
                      <Route path="/unsubscribe" element={<UnsubscribePage />} />
                    </Route>

                    {/* Protected Routes (Wrapped in ProtectedRoute and AppLayout) */}
                    <Route element={<ProtectedRoute />}>
                      <Route element={<FrameSwitch />}>
                        <Route path="/dashboard" element={<DashboardPage />} />
                        <Route path="/projects" element={<ProjectsPage />} />
                        <Route path="/projects/:projectId" element={<ProjectDetailsPage />} />
                        <Route path="/tasks" element={<TasksPage />} />
                        <Route path="/reports" element={<ReportsPage />} />
                        <Route path="/activity" element={<ActivityPage />} />
                        <Route path="/members" element={<MembersPage />} />
                        <Route path="/feedback" element={<FeedbackPage />} />
                        <Route path="/leaderboard" element={<LeaderboardPage />} />
                        <Route path="/settings" element={<SettingsPage />} />
                        <Route path="/admin" element={<AdminOverviewPage />} />
                        <Route path="/site" element={<SiteDashboardPage />} />
                        <Route path="/site/visitors" element={<SiteVisitorsPage />} />
                        <Route path="/site/seo" element={<SiteSeoPage />} />
                        <Route path="/site/performance" element={<SitePerformancePage />} />
                        <Route path="/site/health" element={<SiteHealthPage />} />
                        <Route path="/site/billing" element={<SiteBillingPage />} />
                        <Route path="/site/developer" element={<SiteDetailsPage />} />
                        <Route path="/billing/checkout" element={<BillingCheckoutPage />} />
                        <Route path="/billing/success" element={<BillingSuccessPage />} />
                        <Route path="/billing/cancelled" element={<BillingCancelledPage />} />
                      </Route>
                    </Route>

                    {/* Catch-all 404 */}
                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                  </DemoScope>
                  </TourProvider>
                </BrowserRouter>
                </DemoProvider>
              </ConfirmProvider>
              </SocketProvider>
            </WorkspaceProvider>
          </AuthProvider>
        </ThemeProvider>
      </QueryClientProvider>
  );
}
