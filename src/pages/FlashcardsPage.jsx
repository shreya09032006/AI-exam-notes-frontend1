import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '../store/useAppStore';
import { FlashcardViewer } from '../components/FlashcardViewer';
import { Layers, Plus, Sparkles, BookOpen, Play, CheckCircle2, RotateCcw, X, Loader2 } from 'lucide-react';
 
export const FlashcardsPage = () => {
  const { flashcardDecks, generateDeck, user } = useAppStore();
  const [activeDeck, setActiveDeck] = useState(null);
  const [showGeneratorModal, setShowGeneratorModal] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState(null);
 
  const [topic, setTopic] = useState('');
  const [numCards, setNumCards] = useState(8);
 
  const handleCreateDeck = async (e) => {
    e.preventDefault();
    if (!topic.trim()) return;
 
    if ((user?.credits ?? 0) <= 0) {
      setGenError("Insufficient credits! Please top up.");
      return;
    }
 
    setGenError(null);
    setIsGenerating(true);
    const result = await generateDeck({ topic, numCards: Number(numCards) });
    setIsGenerating(false);
 
    if (result.success) {
      setShowGeneratorModal(false);
      setActiveDeck(result.deck);
      setTopic('');
    } else {
      setGenError(result.message);
    }
  };
 
  return (
    <div className="space-y-8 pb-20">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface-container-lowest p-6 sm:p-8 rounded-4xl border border-outline-variant/40 shadow-sm">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400 mb-2 border border-sky-500/20">
            <Layers className="w-4 h-4" />
            <span className="text-xs font-extrabold uppercase tracking-wider">
              Spaced Repetition Deck System
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-on-surface">Flashcard Review Decks</h1>
          <p className="text-xs text-on-surface-variant font-medium mt-1">
            Review 3D interactive flip cards and track your mastered vs active learning cards.
          </p>
        </div>
 
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowGeneratorModal(true)}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow-md shadow-sky-600/20 transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>+ Generate Deck</span>
        </motion.button>
      </div>
 
      {/* Active Deck Runner */}
      {activeDeck ? (
        <div className="bg-surface-container-lowest p-6 sm:p-8 rounded-4xl border border-sky-500/30 shadow-md space-y-4">
          <div className="flex justify-end">
            <button
              onClick={() => setActiveDeck(null)}
              className="text-xs text-on-surface-variant hover:text-on-surface flex items-center gap-1.5 bg-surface-container-low px-3.5 py-1.5 rounded-full border border-outline-variant/30 font-bold"
            >
              <X className="w-4 h-4" />
              <span>Close Flashcard Viewer</span>
            </button>
          </div>
          <FlashcardViewer deck={activeDeck} />
        </div>
      ) : (
        /* Flashcard Decks Grid */
        <div className="space-y-4">
          <h2 className="font-display text-base font-bold text-on-surface text-center">Your Flashcard Decks</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {flashcardDecks.map((deck) => {
              const mastered = deck.cards.filter((c) => c.status === 'mastered').length;
              return (
                <motion.div
                  key={deck.id}
                  whileHover={{ y: -4, scale: 1.01 }}
                  className="bg-surface-container-lowest border border-outline-variant/40 hover:border-sky-500/50 rounded-3xl p-6 shadow-sm hover:shadow-card-hover transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="text-[10px] font-extrabold px-3 py-1 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 uppercase tracking-wider">
                        {deck.cards.length} Cards
                      </span>
                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        {mastered}/{deck.cards.length} Mastered
                      </span>
                    </div>
 
                    <h3 className="font-display text-base font-bold text-on-surface leading-snug line-clamp-2">
                      {deck.topic}
                    </h3>
                  </div>
 
                  <div className="mt-6 pt-4 border-t border-outline-variant/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="w-full sm:w-28 bg-surface-container-high h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-emerald-500 h-full transition-all"
                        style={{ width: `${(mastered / deck.cards.length) * 100}%` }}
                      ></div>
                    </div>
 
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setActiveDeck(deck)}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow-xs transition-all"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>Study Deck</span>
                    </motion.button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
 
      {/* Generator Modal */}
      <AnimatePresence>
        {showGeneratorModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-surface-container-lowest border border-outline-variant/40 rounded-4xl p-8 max-w-md w-full shadow-2xl relative space-y-6"
            >
              <button
                onClick={() => setShowGeneratorModal(false)}
                className="absolute top-5 right-5 p-2 rounded-full text-on-surface-variant hover:bg-surface-container-high transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
 
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center font-bold">
                  <Layers className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-on-surface">Generate Flashcard Deck</h3>
                  <p className="text-xs text-on-surface-variant mt-0.5 font-medium">Synthesize spaced repetition review cards.</p>
                </div>
              </div>
 
              <form onSubmit={handleCreateDeck} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-on-surface">Deck Topic</label>
                  <input
                    type="text"
                    required
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g. Organic Chemistry Reactions"
                    className="w-full h-11 px-4 bg-surface-container-low border border-outline-variant/50 focus:border-sky-500 text-on-surface text-xs font-medium rounded-2xl outline-none"
                  />
                </div>
 
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-on-surface">Number of Cards</label>
                  <select
                    value={numCards}
                    onChange={(e) => setNumCards(e.target.value)}
                    className="w-full h-11 px-3.5 bg-surface-container-low border border-outline-variant/50 focus:border-sky-500 text-on-surface text-xs font-bold rounded-2xl outline-none"
                  >
                    <option value="6">6 Cards</option>
                    <option value="8">8 Cards</option>
                    <option value="12">12 Cards</option>
                  </select>
                </div>
 
                {genError && (
                  <div className="text-xs font-bold text-rose-600 bg-rose-500/10 border border-rose-500/20 rounded-2xl p-3">
                    {genError}
                  </div>
                )}
 
                <div className="pt-2 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowGeneratorModal(false)}
                    className="flex-1 py-3 rounded-2xl border border-outline-variant/60 text-xs font-bold text-on-surface-variant hover:bg-surface-container-high transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isGenerating}
                    className="flex-1 py-3 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow-md shadow-sky-600/20 transition-all active:scale-95 disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Generate (1 Credit)</span>}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
 