import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from './components/layout';
import { useAuthStore } from './store';
import { Suspense, lazy, useEffect, useState } from 'react';
import * as authService from './services/authService';
import { colors } from './styles/colors';

const HomePage = lazy(async () => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const WorkoutsPage = lazy(async () => import('./pages/WorkoutsPage').then((m) => ({ default: m.WorkoutsPage })));
const NutritionPage = lazy(async () => import('./pages/NutritionPage').then((m) => ({ default: m.NutritionPage })));
const ProgressPage = lazy(async () => import('./pages/ProgressPage').then((m) => ({ default: m.ProgressPage })));
const MorePage = lazy(async () => import('./pages/MorePage').then((m) => ({ default: m.MorePage })));
const LoginPage = lazy(async () => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(async () => import('./pages/RegisterPage').then((m) => ({ default: m.RegisterPage })));
const OnboardingPage = lazy(async () => import('./pages/OnboardingPage').then((m) => ({ default: m.OnboardingPage })));

const RouteFallback = () => (
  <div
    className="min-h-screen flex items-center justify-center"
    style={{ backgroundColor: colors.background.primary, color: colors.text.secondary }}
  >
    <div className="surface-card px-5 py-3 text-sm font-semibold">Loading your training dashboard...</div>
  </div>
);

// ProtectedRoute component
function ProtectedRoute({ children }: { children: any }) {
  const { user } = useAuthStore();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function ProfileReadyRoute({ children }: { children: any }) {
  const { user } = useAuthStore();

  if (user && !user.onboardingComplete) {
    return <Navigate to="/onboarding" replace />;
  }

  return children;
}

function OnboardingOnlyRoute({ children }: { children: any }) {
  const { user } = useAuthStore();

  if (user?.onboardingComplete) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default function App() {
  const { user, setUser } = useAuthStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem('accessToken');
      if (token && !user) {
        try {
          const currentUser = await authService.getCurrentUser();
          setUser(currentUser);
        } catch {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
        }
      }
      setMounted(true);
    };

    void restoreSession();
  }, [user, setUser]);

  if (!mounted) {
    return null; // Loading state
  }

  return (
    <Router>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected routes */}
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <MainLayout userName={user?.name}>
                  <Routes>
                    <Route path="/onboarding" element={<OnboardingOnlyRoute><OnboardingPage /></OnboardingOnlyRoute>} />
                    <Route path="/" element={<ProfileReadyRoute><HomePage /></ProfileReadyRoute>} />
                    <Route path="/workouts" element={<ProfileReadyRoute><WorkoutsPage /></ProfileReadyRoute>} />
                    <Route path="/nutrition" element={<ProfileReadyRoute><NutritionPage /></ProfileReadyRoute>} />
                    <Route path="/progress" element={<ProfileReadyRoute><ProgressPage /></ProfileReadyRoute>} />
                    <Route path="/more" element={<ProfileReadyRoute><MorePage /></ProfileReadyRoute>} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </MainLayout>
              </ProtectedRoute>
            }
          />
        </Routes>
      </Suspense>
    </Router>
  );
}
