import React, { useEffect } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { useAppStore } from '../store/useAppStore';
 
export const Layout = () => {
  const { user, fetchNotes, fetchQuizzes, fetchDecks } = useAppStore();
  const location = useLocation();
 
  // Load the user's real notes/quizzes/flashcard decks once on entering the app shell
  useEffect(() => {
    if (user) {
      fetchNotes();
      fetchQuizzes();
      fetchDecks();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);
 
  if (!user) {
    return <Navigate to="/login" replace />;
  }
 
  return (
    <div className="min-h-screen bg-surface text-on-surface antialiased flex relative selection:bg-primary/20 selection:text-primary">
      {/* Fixed Sidebar */}
      <Sidebar />
 
      {/* Main Content Area */}
      <div className="pl-64 flex-1 flex flex-col min-w-0">
        {/* Fixed Header */}
        <Header />
 
        {/* Dynamic Route Viewport with Framer Motion Animation */}
        <main className="w-full pt-20 px-8 py-8 min-h-screen">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};
 