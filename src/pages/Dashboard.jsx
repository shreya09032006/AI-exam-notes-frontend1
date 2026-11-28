import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAppStore } from '../store/useAppStore';
import { NoteCard } from '../components/NoteCard';
import { Sparkles, BookOpen, Clock, Zap, FileText, ArrowRight, TrendingUp, Bot, ShieldCheck } from 'lucide-react';
 
export const Dashboard = () => {
  const { user, notes, quizzes } = useAppStore();
  const [quickTopic, setQuickTopic] = useState('');
  const navigate = useNavigate();
 
  // Credit cap depends on the real plan - unlimited has no meaningful cap/ring
  const PLAN_CAPS = { free: 5, pro: 25, unlimited: null };
  const creditCap = PLAN_CAPS[user?.subscriptionPlan] ?? PLAN_CAPS.free;
  const creditPercent = creditCap ? Math.min(Math.round(((user?.credits ?? 0) / creditCap) * 100), 100) : 100;
 
  // Real "this week" count, computed from actual note creation dates
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const notesThisWeek = notes.filter((n) => new Date(n.createdAt) >= sevenDaysAgo).length;
 
  // Real quiz stats - only counts quizzes that have actually been submitted (score !== null)
  const scoredQuizzes = quizzes.filter((q) => q.score !== null && q.score !== undefined);
  const averageScorePercent = scoredQuizzes.length
    ? Math.round(
        (scoredQuizzes.reduce((sum, q) => sum + q.score / q.totalQuestions, 0) / scoredQuizzes.length) * 100
      )
    : null;
 
  const handleQuickSubmit = (e) => {
    e.preventDefault();
    if (!quickTopic.trim()) return;
    navigate(`/generate?topic=${encodeURIComponent(quickTopic)}`);
  };
 
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
      },
    },
  };
 
  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
  };
 
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8 pb-16 relative"
    >
      {/* Background Ambient Glows & Dot Grid */}
      <div className="absolute -top-20 -left-20 w-96 h-96 bg-primary/10 blur-3xl pointer-events-none rounded-full -z-10"></div>
      <div className="absolute top-1/2 right-0 w-80 h-80 bg-violet-500/10 blur-3xl pointer-events-none rounded-full -z-10"></div>
 
      {/* Hero Greeting & Quick CTA */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary mb-2 border border-primary/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span className="text-[10px] font-extrabold uppercase tracking-wider">
              Student Workspace
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-on-surface tracking-tight">
            Welcome back, <span className="bg-clip-text text-transparent bg-gradient-to-r from-on-surface via-primary to-primary-dark">{user?.name?.split(' ')[0] || 'Sarah'}</span>! 👋
          </h1>
          <div className="flex items-center gap-3 mt-2 flex-wrap text-xs font-medium text-on-surface-variant">
            <span>
              You have <strong className="text-primary font-extrabold">{user?.credits ?? 0} credits</strong> remaining.
            </span>
          </div>
        </div>
 
        <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
          <Link
            to="/generate"
            className="inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary-dark text-white px-6 py-3.5 rounded-2xl text-xs font-bold shadow-md shadow-primary/25 transition-all shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            <span>+ Quick Generate</span>
          </Link>
        </motion.div>
      </motion.div>
 
      {/* KPI Metric Cards Grid */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* KPI 1: Available Credits */}
        <motion.div
          whileHover={{ y: -3 }}
          className="bg-surface-container-lowest p-6 rounded-3xl border border-outline-variant/40 shadow-sm flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-2 min-h-[2.5rem]">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-on-surface-variant leading-tight">
              Available Credits
            </span>
 
            {/* Circular Progress Ring */}
            <div className="relative w-10 h-10 flex items-center justify-center shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-surface-container-high"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.5"
                ></path>
                <path
                  className="text-primary"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeDasharray={`${creditPercent}, 100`}
                  strokeLinecap="round"
                  strokeWidth="3.5"
                ></path>
              </svg>
              <span className="absolute text-[9px] font-extrabold text-primary font-display">
                {creditCap ? `${creditPercent}%` : '∞'}
              </span>
            </div>
          </div>
 
          <div className="flex flex-nowrap items-center gap-2.5 mt-2">
            <span className="font-display text-3xl font-extrabold text-on-surface">{user?.credits ?? 0}</span>
            {creditCap && (user?.credits ?? 0) <= creditCap && (
              <span className="text-xs text-outline font-semibold">/ {creditCap}</span>
            )}
            {creditCap && (user?.credits ?? 0) > creditCap && (
              <span className="text-[10px] font-extrabold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/20 whitespace-nowrap">
                +{(user?.credits ?? 0) - creditCap} extra
              </span>
            )}
          </div>
 
          <div className="mt-5 pt-3 border-t border-outline-variant/30 flex items-center justify-between text-xs">
            <span className="text-[11px] font-medium text-outline">
              {user?.subscriptionPlan === 'unlimited' ? 'Unlimited plan active' : 'Top up anytime'}
            </span>
            <Link to="/pricing" className="text-primary font-extrabold hover:underline">
              + Top up
            </Link>
          </div>
        </motion.div>
 
        {/* KPI 2: Notes Generated */}
        <motion.div
          whileHover={{ y: -3 }}
          className="bg-surface-container-lowest p-6 rounded-3xl border border-outline-variant/40 shadow-sm flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-2 min-h-[2.5rem]">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-on-surface-variant leading-tight">
              Notes Generated
            </span>
            <div className="w-9 h-9 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0 border border-primary/20">
              <FileText className="w-4 h-4" />
            </div>
          </div>
 
          <div className="flex items-baseline gap-2 mt-2">
            <span className="font-display text-3xl font-extrabold text-on-surface">{notes.length}</span>
            {notesThisWeek > 0 && (
              <span className="text-[10px] font-extrabold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/20">
                +{notesThisWeek} this week
              </span>
            )}
          </div>
 
          <div className="mt-5 pt-3 border-t border-outline-variant/30 flex items-center justify-between text-xs">
            <div className="flex items-end gap-1 h-4">
              <div className="w-1.5 bg-surface-container-high rounded-t h-2"></div>
              <div className="w-1.5 bg-surface-container-high rounded-t h-3"></div>
              <div className="w-1.5 bg-primary/40 rounded-t h-2.5"></div>
              <div className="w-1.5 bg-primary/70 rounded-t h-4"></div>
              <div className="w-1.5 bg-primary rounded-t h-3.5"></div>
            </div>
            <span className="text-[11px] font-medium text-on-surface-variant">Active velocity</span>
          </div>
        </motion.div>
 
        {/* KPI 3: Quizzes Taken (real) */}
        <motion.div
          whileHover={{ y: -3 }}
          className="bg-surface-container-lowest p-6 rounded-3xl border border-outline-variant/40 shadow-sm flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-2 min-h-[2.5rem]">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-on-surface-variant leading-tight">
              Quizzes Taken
            </span>
            <div className="w-9 h-9 rounded-2xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0 border border-sky-500/20">
              <Clock className="w-4 h-4" />
            </div>
          </div>
 
          <div className="flex items-baseline gap-1 mt-2">
            <span className="font-display text-3xl font-extrabold text-on-surface">{quizzes.length}</span>
          </div>
 
          <div className="mt-5 pt-3 border-t border-outline-variant/30 flex items-center justify-between text-xs">
            <span className="text-[11px] font-medium text-on-surface-variant">
              {scoredQuizzes.length} completed
            </span>
            <Link to="/quizzes" className="text-[11px] font-extrabold text-primary hover:underline">
              Take a quiz
            </Link>
          </div>
        </motion.div>
 
        {/* KPI 4: Average Quiz Score (real) */}
        <motion.div
          whileHover={{ y: -3 }}
          className="bg-surface-container-lowest p-6 rounded-3xl border border-outline-variant/40 shadow-sm flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-2 min-h-[2.5rem]">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-on-surface-variant leading-tight">
              Average Quiz Score
            </span>
            <div className="w-9 h-9 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
 
          <div className="flex items-baseline gap-1 mt-2">
            <span className="font-display text-3xl font-extrabold text-on-surface">
              {averageScorePercent !== null ? `${averageScorePercent}%` : '—'}
            </span>
          </div>
 
          <div className="mt-5 pt-3 border-t border-outline-variant/30 flex items-center justify-between text-xs">
            <span className="text-[11px] font-medium text-on-surface-variant">
              {scoredQuizzes.length > 0 ? 'Based on completed quizzes' : 'Take a quiz to see this'}
            </span>
          </div>
        </motion.div>
      </motion.div>
 
      {/* AI Quick Generator Prompt Bar */}
      <motion.div variants={itemVariants} className="bg-surface-container-lowest p-5 rounded-3xl border border-outline-variant/40 shadow-sm">
        <form onSubmit={handleQuickSubmit} className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <div className="w-7 h-7 rounded-xl bg-primary/10 text-primary flex items-center justify-center absolute left-3 top-1/2 -translate-y-1/2">
              <Sparkles className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={quickTopic}
              onChange={(e) => setQuickTopic(e.target.value)}
              placeholder="Type any exam topic (e.g. SN1 vs SN2 Mechanisms, Quantum Tunneling, IS-LM Curve)..."
              className="w-full h-12 pl-12 pr-4 bg-surface-container-low border border-outline-variant/40 focus:border-primary focus:bg-surface-container-lowest text-on-surface text-xs font-medium rounded-2xl outline-none transition-all shadow-inner"
            />
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="w-full sm:w-auto h-12 px-6 rounded-2xl bg-primary hover:bg-primary-dark text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-primary/20 transition-all shrink-0"
          >
            <span>Synthesize Guide</span>
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </form>
      </motion.div>
 
      {/* Google Classroom import */}
      <motion.div variants={itemVariants}>
        <Link
          to="/classroom"
          className="flex items-center justify-between gap-3 bg-surface-container-lowest p-4 rounded-3xl border border-outline-variant/40 shadow-sm hover:border-primary/40 transition-all"
        >
          <span className="text-xs font-bold text-on-surface">Import notes from Google Classroom</span>
          <ArrowRight className="w-4 h-4 text-primary" />
        </Link>
      </motion.div>

      {/* Recent Notes Grid */}
      <motion.div variants={itemVariants} className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-on-surface">Recent Study Notes</h2>
            <p className="text-xs text-on-surface-variant mt-0.5">Access your synthesized guides and breakdown sheets</p>
          </div>
          <Link
            to="/library"
            className="text-xs font-bold text-primary hover:underline flex items-center gap-1.5"
          >
            <span>View All Library</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
 
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {notes.map((note) => (
            <NoteCard key={note.id} note={note} />
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
};
 