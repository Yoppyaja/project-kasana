import type { ReactNode } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { AppLayout } from '../layouts/AppLayout';
import { OnboardingLayout } from '../layouts/OnboardingLayout';
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { DashboardPage } from '../pages/dashboard/DashboardPage';
import { BusinessProfilePage } from '../pages/business/BusinessProfilePage';
import { ActivitiesPage } from '../pages/activities/ActivitiesPage';
import { ProductsPage } from '../pages/products/ProductsPage';
import { CategoriesPage } from '../pages/categories/CategoriesPage';
import { AnalyticsPage } from '../pages/analytics/AnalyticsPage';
import { RecommendationsPage } from '../pages/recommendations/RecommendationsPage';
import { ReportsPage } from '../pages/reports/ReportsPage';
import { SettingsPage } from '../pages/settings/SettingsPage';
import { ProfilePage } from '../pages/settings/ProfilePage';
import { BusinessProfileStep } from '../pages/onboarding/BusinessProfileStep';
import { BusinessScaleStep } from '../pages/onboarding/BusinessScaleStep';
import { BusinessTypeStep } from '../pages/onboarding/BusinessTypeStep';
import { ConfigurationStep } from '../pages/onboarding/ConfigurationStep';
import { ConfirmationStep } from '../pages/onboarding/ConfirmationStep';
import { isOnboardingCompleted } from '../services/businessConfig';

function RequireAuth({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace />;
  const inOnboarding = location.pathname.startsWith('/onboarding');
  if (!isOnboardingCompleted(user.id) && !inOnboarding) {
    return <Navigate to="/onboarding/business-profile" replace />;
  }
  return <>{children}</>;
}

function PublicOnly({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  if (user) {
    return (
      <Navigate
        to={isOnboardingCompleted(user.id) ? '/dashboard' : '/onboarding/business-profile'}
        replace
      />
    );
  }
  return <>{children}</>;
}

function RootRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return (
    <Navigate
      to={isOnboardingCompleted(user.id) ? '/dashboard' : '/onboarding/business-profile'}
      replace
    />
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />

      <Route
        path="/login"
        element={
          <PublicOnly>
            <LoginPage />
          </PublicOnly>
        }
      />
      <Route
        path="/register"
        element={
          <PublicOnly>
            <RegisterPage />
          </PublicOnly>
        }
      />

      <Route
        element={
          <RequireAuth>
            <OnboardingLayout />
          </RequireAuth>
        }
      >
        <Route path="/onboarding/business-profile" element={<BusinessProfileStep />} />
        <Route path="/onboarding/business-scale" element={<BusinessScaleStep />} />
        <Route path="/onboarding/business-type" element={<BusinessTypeStep />} />
        <Route path="/onboarding/configuration" element={<ConfigurationStep />} />
        <Route path="/onboarding/confirmation" element={<ConfirmationStep />} />
      </Route>

      <Route
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/business-profile" element={<BusinessProfilePage />} />
        <Route path="/activities" element={<ActivitiesPage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
        <Route path="/recommendations" element={<RecommendationsPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>

      <Route path="*" element={<RootRedirect />} />
    </Routes>
  );
}
