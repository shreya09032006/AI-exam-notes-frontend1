import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, Clock, Trash2, ArrowRight, Sparkles, Layers, FileText } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

export const NoteCard = ({ note }) => {
  const { deleteNote } = useAppStore();

  const getDifficultyBadge = (diff) => {
    switch (diff) {
      case 'Critical':
        return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20';
      case 'Moderate':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
      case 'Easy':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
      default:
        return 'bg-primary/10 text-primary border-primary/20';
    }
  };

  return (
    <motion.div
      whileHover={{ y: -5, scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      className="group bg-surface-container-lowest border border-outline-variant/40 hover:border-primary/40 rounded-3xl p-6 shadow-sm hover:shadow-card-hover transition-all flex flex-col justify-between relative overflow-hidden"
    >
      {/* Top Ambient Highlight Gradient */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>

      <div>
        {/* Header Metadata Tags */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <span className="text-[10px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-surface-container-high text-on-surface-variant">
            {note.class}
          </span>

          <div className="flex items-center gap-2">
            <span
              className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${getDifficultyBadge(
                note.difficulty
              )}`}
            >
              {note.difficulty || 'High Yield'}
            </span>
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                deleteNote(note.id);
              }}
              title="Delete Note"
              className="opacity-0 group-hover:opacity-100 p-1.5 rounded-xl text-on-surface-variant hover:text-rose-500 hover:bg-rose-500/10 transition-all"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Subject & Topic with Icon Container */}
        <div className="flex items-start gap-3 mb-3">
          <div className="w-9 h-9 rounded-2xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-primary group-hover:text-white transition-all shadow-xs">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs font-semibold text-primary block mb-0.5">
              {note.subject}
            </span>
            <h3 className="font-display text-base font-bold text-on-surface group-hover:text-primary transition-colors line-clamp-2 leading-snug">
              {note.topic}
            </h3>
          </div>
        </div>

        {/* Key Sections Preview */}
        <div className="mt-4 space-y-1.5 pl-12">
          {note.sections?.slice(0, 2).map((sec, idx) => (
            <p key={idx} className="text-xs text-on-surface-variant line-clamp-1 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary/50 shrink-0"></span>
              <span>{sec.heading}</span>
            </p>
          ))}
        </div>
      </div>

      {/* Footer Info */}
      <div className="mt-6 pt-4 border-t border-outline-variant/30 flex items-center justify-between text-xs text-on-surface-variant">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 text-[11px] font-medium">
            <Clock className="w-3.5 h-3.5 text-outline" />
            {note.createdAt || 'Recent'}
          </span>
          <span className="text-[10px] font-extrabold uppercase bg-surface-container-low px-2.5 py-0.5 rounded-lg border border-outline-variant/30">
            {note.mode}
          </span>
        </div>

        <Link
          to={`/notes/${note.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-primary group-hover:text-primary-dark"
        >
          <span>Open Guide</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
    </motion.div>
  );
};
