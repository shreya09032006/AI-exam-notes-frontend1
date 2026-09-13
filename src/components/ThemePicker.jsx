import React from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '../store/useAppStore';
import { Sun, Moon, Monitor, Check, Sparkles } from 'lucide-react';

export const ThemePicker = ({ compact = false }) => {
  const { theme, setThemeMode, setThemeAccent } = useAppStore();

  const modes = [
    { id: 'light', label: 'Light', icon: Sun },
    { id: 'dark', label: 'Dark', icon: Moon },
    { id: 'system', label: 'System', icon: Monitor },
  ];

  const accents = [
    { id: 'indigo', label: 'Indigo', color: 'bg-indigo-600', ring: 'ring-indigo-500' },
    { id: 'violet', label: 'Violet', color: 'bg-purple-600', ring: 'ring-purple-500' },
    { id: 'emerald', label: 'Emerald', color: 'bg-emerald-600', ring: 'ring-emerald-500' },
    { id: 'ocean', label: 'Ocean', color: 'bg-sky-600', ring: 'ring-sky-500' },
  ];

  if (compact) {
    return (
      <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-full border border-outline-variant/40">
        {modes.map((m) => {
          const Icon = m.icon;
          const isActive = theme.mode === m.id;
          return (
            <button
              key={m.id}
              onClick={() => setThemeMode(m.id)}
              title={`${m.label} mode`}
              className={`p-1.5 rounded-full transition-all text-xs flex items-center justify-center relative ${
                isActive
                  ? 'text-white font-bold'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="activeThemeCompact"
                  className="absolute inset-0 bg-primary rounded-full shadow-xs -z-0"
                  transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                />
              )}
              <Icon className="w-3.5 h-3.5 relative z-10" />
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="bg-surface-container-lowest p-6 sm:p-8 rounded-3xl border border-outline-variant/40 shadow-sm space-y-6">
      <div>
        <h3 className="font-display text-base font-bold text-on-surface flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          Color Theme Mode
        </h3>
        <p className="text-xs text-on-surface-variant mt-1">
          Choose between Light, Dark, or sync dynamically with OS preferences.
        </p>

        <div className="grid grid-cols-3 gap-3 mt-4">
          {modes.map((m) => {
            const Icon = m.icon;
            const isActive = theme.mode === m.id;
            return (
              <motion.button
                key={m.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setThemeMode(m.id)}
                className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all ${
                  isActive
                    ? 'border-primary bg-primary/10 text-primary font-bold shadow-xs'
                    : 'border-outline-variant/50 hover:border-outline text-on-surface-variant hover:text-on-surface bg-surface-container-low'
                }`}
              >
                <Icon className="w-5 h-5 mb-1.5" />
                <span className="text-xs">{m.label}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className="pt-5 border-t border-outline-variant/30">
        <h3 className="font-display text-base font-bold text-on-surface">Accent Color Palette</h3>
        <p className="text-xs text-on-surface-variant mt-1">
          Select your primary brand accent color across buttons, focus rings, and badges.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
          {accents.map((acc) => {
            const isActive = theme.accent === acc.id;
            return (
              <motion.button
                key={acc.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setThemeAccent(acc.id)}
                className={`flex items-center gap-3 p-3 rounded-2xl border transition-all ${
                  isActive
                    ? `border-primary bg-surface-container-high text-on-surface font-bold ring-2 ${acc.ring}`
                    : 'border-outline-variant/50 hover:border-outline text-on-surface-variant hover:text-on-surface bg-surface-container-low'
                }`}
              >
                <span className={`w-6 h-6 rounded-full ${acc.color} flex items-center justify-center shadow-inner shrink-0`}>
                  {isActive && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
                </span>
                <span className="text-xs font-semibold">{acc.label}</span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
