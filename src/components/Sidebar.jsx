import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutGrid,
  Sparkles,
  FolderOpen,
  HelpCircle,
  Layers,
  CreditCard,
  Settings,
  LogOut,
  Zap,
  FileSearch, GraduationCap } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
 
export const Sidebar = () => {
  const { user, logout } = useAppStore();
 
  const PLAN_DISPLAY = {
    free: { name: 'Free Trial', badge: 'Free', badgeClass: 'bg-surface-container-high text-on-surface-variant border-outline-variant/30' },
    pro: { name: 'Fall Semester Pass', badge: 'Pro Active', badgeClass: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20' },
    unlimited: { name: 'University Unlimited', badge: 'Unlimited', badgeClass: 'bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20' },
  };
  const currentPlan = PLAN_DISPLAY[user?.subscriptionPlan] || PLAN_DISPLAY.free;
 
  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutGrid },
    { label: 'Generate Notes', path: '/generate', icon: Sparkles },
    { label: 'My Library', path: '/library', icon: FolderOpen },
    { label: 'Quizzes', path: '/quizzes', icon: HelpCircle },
    { label: 'Flashcards', path: '/flashcards', icon: Layers },
    { label: 'Past Papers', path: '/past-papers', icon: FileSearch },
    { label: 'Classroom', path: '/classroom', icon: GraduationCap },
    { label: 'Pricing', path: '/pricing', icon: CreditCard },
    { label: 'Account', path: '/account', icon: Settings },
  ];
 
  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-surface-container-lowest border-r border-outline-variant/30 z-50 flex flex-col justify-between py-6 transition-colors">
      <div className="flex flex-col">
        {/* Brand Logo Header */}
        <div className="h-12 px-6 flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-primary to-primary-dark flex items-center justify-center text-white shadow-glow-sm">
            <Zap className="w-5 h-5 fill-white" />
          </div>
          <div>
            <span className="font-display font-bold text-lg text-on-surface tracking-tight block leading-none">
              STUDY<span className="text-primary font-black">GENIE</span>
            </span>
            <span className="text-[10px] font-semibold text-on-surface-variant tracking-wider uppercase">
              Academic Hub
            </span>
          </div>
        </div>
 
        {/* Navigation Links */}
        <nav className="flex flex-col gap-1.5 px-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.path} to={item.path}>
                {({ isActive }) => (
                  <div
                    className={`relative flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition-all ${
                      isActive
                        ? 'text-primary bg-primary/10 shadow-2xs'
                        : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeNavIndicator"
                        className="absolute left-0 top-2 bottom-2 w-1.5 bg-primary rounded-r-full"
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      />
                    )}
                    <div
                      className={`w-7 h-7 rounded-xl flex items-center justify-center transition-colors ${
                        isActive
                          ? 'bg-primary text-white shadow-xs'
                          : 'bg-surface-container-high text-on-surface-variant'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span>{item.label}</span>
                  </div>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>
 
      {/* Footer Active Plan & Logout */}
      <div className="px-4 space-y-3">
        <div className="bg-surface-container-low p-4 rounded-2xl border border-outline-variant/30 flex flex-col gap-1.5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-on-surface-variant">
              Subscription
            </span>
            <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${currentPlan.badgeClass}`}>
              {currentPlan.badge}
            </span>
          </div>
          <span className="font-display text-xs font-bold text-on-surface truncate">
            {currentPlan.name}
          </span>
        </div>
 
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-xs font-bold text-on-surface-variant hover:text-rose-600 hover:bg-rose-500/10 transition-colors"
        >
          <div className="w-6 h-6 rounded-lg bg-surface-container-high flex items-center justify-center text-outline">
            <LogOut className="w-3.5 h-3.5" />
          </div>
          <span>Log Out</span>
        </button>
      </div>
    </aside>
  );
};
 