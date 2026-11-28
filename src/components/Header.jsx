import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { School, Bot, Bell, ChevronDown, Plus, Sparkles, User, Settings, LogOut } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { ThemePicker } from './ThemePicker';
 
const PAGE_LABELS = {
  '/dashboard': 'Dashboard',
  '/generate': 'Generate Notes',
  '/quizzes': 'Quizzes',
  '/flashcards': 'Flashcards',
  '/past-papers': 'Past Papers',
  '/classroom': 'Classroom',
  '/library': 'My Library',
  '/pricing': 'Pricing',
  '/account': 'Account Settings',
  '/settings': 'Account Settings',
};
 
export const Header = () => {
  const { user, logout } = useAppStore();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const location = useLocation();
 
  // Falls back to "Exam Hub" for routes without an explicit label (e.g. /notes/:id)
  const currentPageLabel = PAGE_LABELS[location.pathname] || (location.pathname.startsWith('/notes/') ? 'Note Details' : 'Exam Hub');
 
  return (
    <header className="fixed top-0 left-64 right-0 h-16 bg-surface-container-lowest/80 backdrop-blur-xl border-b border-outline-variant/30 z-40 px-8 flex items-center justify-between transition-colors">
      {/* Workspace Breadcrumb - reflects the actual current page */}
      <div className="flex items-center gap-2.5 text-on-surface-variant text-xs font-medium">
        <div className="w-6 h-6 rounded-lg bg-surface-container-high flex items-center justify-center text-on-surface-variant">
          <School className="w-3.5 h-3.5" />
        </div>
        <span>Workspace</span>
        <span className="text-outline-variant">/</span>
        <span className="text-on-surface font-display font-bold">{currentPageLabel}</span>
      </div>
 
      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {/* Quick Theme Toggle */}
        <ThemePicker compact={true} />
 
        {/* Credit Balance Pill */}
        <div className="flex items-center gap-2.5 bg-surface-container-low px-3.5 py-1.5 rounded-full border border-outline-variant/30 text-xs shadow-2xs">
          <div className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center">
            <Bot className="w-3 h-3" />
          </div>
          <span className="font-bold text-on-surface">
            {user?.credits ?? 0} Credits
          </span>
          <Link
            to="/pricing"
            className="text-primary hover:underline font-extrabold text-[11px] ml-1 flex items-center gap-0.5"
          >
            <Plus className="w-3 h-3 stroke-[3]" /> Top Up
          </Link>
        </div>
 
        {/* Notifications Button - no unread indicator since there's no real notification system yet */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          title="Notifications"
          className="relative p-2 rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors"
        >
          <Bell className="w-4 h-4" />
        </motion.button>
 
        {/* Profile Avatar & Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2 p-1 rounded-full hover:bg-surface-container-high transition-colors"
          >
            <img
              src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
              alt="Profile"
              className="w-8 h-8 rounded-full object-cover border-2 border-primary/30"
            />
            <ChevronDown className="w-3.5 h-3.5 text-on-surface-variant" />
          </button>
 
          <AnimatePresence>
            {showProfileMenu && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-2 w-60 bg-surface-container-lowest border border-outline-variant/40 rounded-3xl shadow-xl py-2 z-50 overflow-hidden"
              >
                <div className="px-4 py-3 border-b border-outline-variant/30 bg-surface-container-low/50">
                  <p className="font-display text-xs font-bold text-on-surface">{user?.name || 'Student'}</p>
                  <p className="text-[11px] text-on-surface-variant truncate mt-0.5">{user?.email}</p>
                </div>
 
                <div className="py-1">
                  <Link
                    to="/account"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors"
                  >
                    <Settings className="w-4 h-4 text-outline" />
                    Account Settings
                  </Link>
 
                  <Link
                    to="/pricing"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors"
                  >
                    <Sparkles className="w-4 h-4 text-primary" />
                    Upgrade Plan
                  </Link>
                </div>
 
                <div className="border-t border-outline-variant/30 pt-1">
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-500/10 transition-colors text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    Log Out
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};
 