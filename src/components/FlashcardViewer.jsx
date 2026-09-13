import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, RotateCw, CheckCircle2, AlertCircle, Sparkles, BookOpen, ThumbsUp } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

export const FlashcardViewer = ({ deck }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const { updateCardStatus } = useAppStore();

  if (!deck || !deck.cards || deck.cards.length === 0) {
    return (
      <div className="p-8 text-center bg-surface-container-low rounded-3xl border border-outline-variant/40">
        <p className="text-sm text-on-surface-variant">No cards in this deck.</p>
      </div>
    );
  }

  const currentCard = deck.cards[currentIndex];
  const totalCards = deck.cards.length;

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % totalCards);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + totalCards) % totalCards);
  };

  const toggleStatus = (status) => {
    updateCardStatus(deck.id, currentCard.id, status);
  };

  const masteredCount = deck.cards.filter((c) => c.status === 'mastered').length;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header Deck Info & Progress */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface-container-lowest p-5 rounded-3xl border border-outline-variant/40 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center font-bold shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-primary">
              Flashcard Review Deck
            </span>
            <h2 className="font-display text-lg font-bold text-on-surface">{deck.topic}</h2>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-xs font-bold text-on-surface">
              {masteredCount} / {totalCards} Mastered
            </div>
            <div className="w-32 bg-surface-container-high h-2 rounded-full overflow-hidden mt-1.5">
              <motion.div
                className="bg-emerald-500 h-full"
                animate={{ width: `${(masteredCount / totalCards) * 100}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 3D Flip Card Container with Framer Motion */}
      <div
        className="perspective-1000 min-h-[340px] cursor-pointer"
        onClick={() => setIsFlipped(!isFlipped)}
      >
        <motion.div
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.6, type: 'spring', stiffness: 260, damping: 20 }}
          className="relative w-full h-80 rounded-4xl border border-outline-variant/50 shadow-md hover:shadow-xl transform-style-3d bg-surface-container-lowest"
        >
          {/* FRONT FACE (Question) */}
          <div className="absolute inset-0 w-full h-full p-8 flex flex-col justify-between backface-hidden rounded-4xl bg-surface-container-lowest">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <BookOpen className="w-3.5 h-3.5" />
                </div>
                Question ({currentIndex + 1} of {totalCards})
              </span>

              <span
                className={`text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider ${
                  currentCard.status === 'mastered'
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                    : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                }`}
              >
                {currentCard.status === 'mastered' ? 'Mastered' : 'Learning'}
              </span>
            </div>

            <div className="text-center py-6 px-2">
              <p className="font-display text-xl sm:text-2xl font-bold text-on-surface leading-snug">
                {currentCard.question}
              </p>
            </div>

            <div className="flex items-center justify-center gap-2 text-xs font-semibold text-outline hover:text-primary transition-colors">
              <RotateCw className="w-4 h-4" />
              <span>Click card to reveal answer</span>
            </div>
          </div>

          {/* BACK FACE (Answer) */}
          <div className="absolute inset-0 w-full h-full p-8 flex flex-col justify-between backface-hidden rotate-y-180 rounded-4xl bg-gradient-to-br from-surface-container-low to-surface-container border border-primary/30">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-primary text-white flex items-center justify-center shadow-xs">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
                Answer Breakdown
              </span>
              <span className="text-xs font-bold text-on-surface-variant">
                Card {currentIndex + 1}
              </span>
            </div>

            <div className="text-center py-4 px-2">
              <p className="text-base sm:text-lg font-medium text-on-surface leading-relaxed">
                {currentCard.answer}
              </p>
            </div>

            <div className="flex items-center justify-center gap-2 text-xs font-bold text-primary">
              <RotateCw className="w-4 h-4" />
              <span>Click card to view question</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Controls & Rating Triggers */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handlePrev}
            className="p-3 rounded-full border border-outline-variant/60 hover:bg-surface-container-high text-on-surface transition-all"
            title="Previous Card"
          >
            <ChevronLeft className="w-5 h-5" />
          </motion.button>
          <span className="text-xs font-bold text-on-surface-variant px-3">
            {currentIndex + 1} / {totalCards}
          </span>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleNext}
            className="p-3 rounded-full border border-outline-variant/60 hover:bg-surface-container-high text-on-surface transition-all"
            title="Next Card"
          >
            <ChevronRight className="w-5 h-5" />
          </motion.button>
        </div>

        {/* Confidence Rating Buttons */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              toggleStatus('learning');
              handleNext();
            }}
            className="flex-1 sm:flex-initial px-4 py-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 text-xs font-bold flex items-center justify-center gap-2 transition-all"
          >
            <AlertCircle className="w-4 h-4" />
            <span>Need Review</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              toggleStatus('mastered');
              handleNext();
            }}
            className="flex-1 sm:flex-initial px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-600/20"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Mark Mastered</span>
          </motion.button>
        </div>
      </div>
    </div>
  );
};
