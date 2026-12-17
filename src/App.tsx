import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from '@/features/auth/AuthProvider';
import { AuthPage } from '@/features/auth/AuthPage';
import { OnboardingPage } from '@/features/auth/OnboardingPage';
import { LandingPage } from '@/features/landing/LandingPage';
import { PlannerDataProvider } from '@/hooks/usePlannerData';
import { AppShell } from '@/components/layout/AppShell';
import { TodayPage } from '@/features/today/TodayPage';

const CalendarPage = lazy(() =>
  import('@/features/calendar/CalendarPage').then((m) => ({ default: m.CalendarPage }))
);
const GoalsPage = lazy(() =>
  import('@/features/goals/GoalsPage').then((m) => ({ default: m.GoalsPage }))
);
const JournalPage = lazy(() =>
  import('@/features/journal/JournalPage').then((m) => ({ default: m.JournalPage }))
);
const YearGardenPage = lazy(() =>
  import('@/features/garden/YearGardenPage').then((m) => ({ default: m.YearGardenPage }))
);
const LibraryPage = lazy(() =>
  import('@/features/library/LibraryPage').then((m) => ({ default: m.LibraryPage }))
);
const MoneyPage = lazy(() =>
  import('@/features/money/MoneyPage').then((m) => ({ default: m.MoneyPage }))
);
const VisionBoardPage = lazy(() =>
  import('@/features/vision/VisionBoardPage').then((m) => ({ default: m.VisionBoardPage }))
);
const NotesPage = lazy(() =>
  import('@/features/notes/NotesPage').then((m) => ({ default: m.NotesPage }))
);
const SundayResetPage = lazy(() =>
  import('@/features/sunday/SundayResetPage').then((m) => ({ default: m.SundayResetPage }))
);
const LifeAreaPage = lazy(() =>
  import('@/features/areas/LifeAreaPage').then((m) => ({ default: m.LifeAreaPage }))
);
const SettingsPage = lazy(() =>
  import('@/features/profile/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, retry: 1 },
  },
});

function PageLoader() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center text-xs text-[var(--text-tertiary)]">
      Loading…
    </div>
  );
}

function ProtectedPlannerRoutes() {
  const { user, profile, isDemo, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[var(--bg-page)] text-sm text-[var(--text-secondary)]">
        Waking up your meadow…
      </div>
    );
  }

  if (!user && !isDemo) {
    return <Navigate to="/login" replace />;
  }

  if (user && !isDemo && profile && !profile.onboarding_completed) {
    return <OnboardingPage />;
  }

  return (
    <PlannerDataProvider>
      <AppShell>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/planner" element={<TodayPage />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/goals" element={<GoalsPage />} />
            <Route path="/journal" element={<JournalPage />} />
            <Route path="/garden" element={<YearGardenPage />} />
            <Route path="/library" element={<LibraryPage />} />
            <Route path="/money" element={<MoneyPage />} />
            <Route path="/vision" element={<VisionBoardPage />} />
            <Route path="/notes" element={<NotesPage />} />
            <Route path="/sunday-reset" element={<SundayResetPage />} />
            <Route path="/areas/:slug" element={<LifeAreaPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/planner" replace />} />
          </Routes>
        </Suspense>
      </AppShell>
    </PlannerDataProvider>
  );
}

function AppRoutes() {
  const { user, isDemo } = useAuth();
  const isAuthed = Boolean(user || isDemo);

  return (
    <Routes>
      {/* Root URL is ALWAYS the Daybloom Welcome / Information Page */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/welcome" element={<LandingPage />} />

      {/* Auth routes */}
      <Route
        path="/login"
        element={isAuthed ? <Navigate to="/planner" replace /> : <AuthPage initialMode="login" />}
      />
      <Route
        path="/signup"
        element={isAuthed ? <Navigate to="/planner" replace /> : <AuthPage initialMode="signup" />}
      />

      {/* Protected Planner App (/planner and all sub-modules) */}
      <Route path="/*" element={<ProtectedPlannerRoutes />} />
    </Routes>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
