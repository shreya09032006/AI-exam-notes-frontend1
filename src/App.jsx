import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAppStore } from './store/useAppStore';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { GenerateNotes } from './pages/GenerateNotes';
import { NoteResults } from './pages/NoteResults';
import { QuizPage } from './pages/QuizPage';
import { FlashcardsPage } from './pages/FlashcardsPage';
import { Library } from './pages/Library';
import { Pricing } from './pages/Pricing';
import { PastPapersPage } from './pages/PastPapersPage';
import { AccountSettings } from './pages/AccountSettings';
import { ClassroomPage } from './pages/ClassroomPage';
 
// Redirects to /login if there's no authenticated user once the initial
// session check has finished. Shows nothing (blank) during that brief check
// rather than flashing the login page for logged-in users on refresh.
function ProtectedRoute({ children }) {
  const { user, authLoading } = useAppStore();
 
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-on-surface-variant">
        Loading...
      </div>
    );
  }
 
  if (!user) {
    return <Navigate to="/login" replace />;
  }
 
  return children;
}
 
export function App() {
  const initAuth = useAppStore((state) => state.initAuth);
 
  useEffect(() => {
    initAuth();
  }, [initAuth]);
 
  return (
    <Routes>
      {/* Public Auth Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Login />} />
 
      {/* Main App Layout Shell - protected */}
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/generate" element={<GenerateNotes />} />
        <Route path="/notes/:id" element={<NoteResults />} />
        <Route path="/quizzes" element={<QuizPage />} />
        <Route path="/flashcards" element={<FlashcardsPage />} />
        <Route path="/library" element={<Library />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/past-papers" element={<PastPapersPage />} />
        <Route path="/classroom" element={<ClassroomPage />} />
        <Route path="/account" element={<AccountSettings />} />
        <Route path="/settings" element={<AccountSettings />} />
      </Route>
 
      {/* Catch-all fallback */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
 
export default App;
 