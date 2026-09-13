import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '../store/useAppStore';
import { NoteCard } from '../components/NoteCard';
import { Search, FolderOpen, BookOpen, HelpCircle, Layers, Plus, FileQuestion, ArrowRight, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
 
export const Library = () => {
  const { notes, quizzes, flashcardDecks, deleteQuiz, deleteDeck } = useAppStore();
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
 
  const filteredNotes = notes.filter(
    (n) =>
      n.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.class.toLowerCase().includes(searchQuery.toLowerCase())
  );
 
  const filteredQuizzes = quizzes.filter((q) =>
    q.topic.toLowerCase().includes(searchQuery.toLowerCase())
  );
 
  const filteredDecks = flashcardDecks.filter((d) =>
    d.topic.toLowerCase().includes(searchQuery.toLowerCase())
  );
 
  const totalFilteredCount = filteredNotes.length + filteredQuizzes.length + filteredDecks.length;
 
  return (
    <div className="space-y-8 pb-20">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface-container-lowest p-6 sm:p-8 rounded-4xl border border-outline-variant/40 shadow-sm">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary mb-2 border border-primary/20">
            <FolderOpen className="w-4 h-4" />
            <span className="text-xs font-extrabold uppercase tracking-wider">
              Study Resource Repository
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-on-surface">My Study Library</h1>
          <p className="text-xs text-on-surface-variant font-medium mt-1">
            Filter, search, and manage all your synthesized guides, practice quizzes, and flashcard decks.
          </p>
        </div>
 
        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
          <Link
            to="/generate"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-primary hover:bg-primary-dark text-white text-xs font-bold shadow-md shadow-primary/25 transition-all shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>+ Create New</span>
          </Link>
        </motion.div>
      </div>
 
      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Tab Buttons */}
        <div className="flex items-center gap-1.5 p-1.5 bg-surface-container-low rounded-2xl border border-outline-variant/30 overflow-x-auto relative">
          {[
            { id: 'all', label: 'All Items', count: notes.length + quizzes.length + flashcardDecks.length },
            { id: 'notes', label: 'Notes Guides', count: notes.length },
            { id: 'quizzes', label: 'Quizzes', count: quizzes.length },
            { id: 'flashcards', label: 'Flashcards', count: flashcardDecks.length },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap relative z-10 ${
                activeTab === t.id
                  ? 'text-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {activeTab === t.id && (
                <motion.div
                  layoutId="activeLibraryTab"
                  className="absolute inset-0 bg-surface-container-lowest rounded-xl shadow-xs -z-10"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              {t.label} ({t.count})
            </button>
          ))}
        </div>
 
        {/* Search Input */}
        <div className="relative w-full sm:w-80">
          <div className="w-6 h-6 rounded-lg bg-surface-container-high flex items-center justify-center absolute left-3 top-1/2 -translate-y-1/2 text-outline">
            <Search className="w-3.5 h-3.5" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search topic, subject, class..."
            className="w-full h-11 pl-11 pr-4 bg-surface-container-lowest border border-outline-variant/40 focus:border-primary text-on-surface text-xs font-medium rounded-2xl outline-none transition-all shadow-inner"
          />
        </div>
      </div>
 
      {/* Content Grids or Empty State */}
      {totalFilteredCount === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-surface-container-lowest p-12 rounded-4xl border border-outline-variant/40 text-center space-y-4 max-w-lg mx-auto shadow-sm"
        >
          <div className="w-16 h-16 rounded-3xl bg-primary/10 text-primary flex items-center justify-center mx-auto border border-primary/20">
            <FileQuestion className="w-8 h-8" />
          </div>
          <div>
            <h3 className="font-display text-lg font-bold text-on-surface">No Study Materials Found</h3>
            <p className="text-xs text-on-surface-variant mt-1 font-medium">
              We couldn't find any guides matching "{searchQuery}". Try adjusting your search query or generate a new study guide.
            </p>
          </div>
          <Link
            to="/generate"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-primary text-white text-xs font-bold shadow-md shadow-primary/20"
          >
            <Plus className="w-4 h-4" />
            <span>Generate Study Guide</span>
          </Link>
        </motion.div>
      ) : (
        <div className="space-y-10">
          {/* NOTES SECTION */}
          {(activeTab === 'all' || activeTab === 'notes') && filteredNotes.length > 0 && (
            <div className="space-y-5">
              <h2 className="font-display text-xs font-extrabold text-on-surface uppercase tracking-wider flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-primary" />
                Notes & Synthesis Guides ({filteredNotes.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredNotes.map((note) => (
                  <NoteCard key={note.id} note={note} />
                ))}
              </div>
            </div>
          )}
 
          {/* QUIZZES SECTION */}
          {(activeTab === 'all' || activeTab === 'quizzes') && filteredQuizzes.length > 0 && (
            <div className="space-y-5">
              <h2 className="font-display text-xs font-extrabold text-on-surface uppercase tracking-wider flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-emerald-500" />
                Practice Quiz Decks ({filteredQuizzes.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredQuizzes.map((quiz) => (
                  <motion.div
                    key={quiz.id}
                    whileHover={{ y: -4, scale: 1.01 }}
                    className="group bg-surface-container-lowest border border-outline-variant/40 rounded-3xl p-6 shadow-sm hover:shadow-card-hover transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-extrabold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                          {quiz.difficulty} • {quiz.totalQuestions} Questions
                        </span>
                        <button
                          onClick={() => deleteQuiz(quiz.id)}
                          title="Delete Quiz"
                          className="opacity-0 group-hover:opacity-100 p-1.5 rounded-xl text-on-surface-variant hover:text-rose-500 hover:bg-rose-500/10 transition-all shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <h3 className="font-display text-base font-bold text-on-surface mt-3 line-clamp-2">
                        {quiz.topic}
                      </h3>
                    </div>
 
                    <div className="mt-6 pt-4 border-t border-outline-variant/30 flex items-center justify-between">
                      <span className="text-xs text-on-surface-variant font-medium">
                        {quiz.score !== null && quiz.score !== undefined
                          ? `Score: ${quiz.score}/${quiz.totalQuestions}`
                          : 'Not attempted yet'}
                      </span>
                      <Link
                        to="/quizzes"
                        className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
                      >
                        <span>Start Quiz</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
 
          {/* FLASHCARDS SECTION */}
          {(activeTab === 'all' || activeTab === 'flashcards') && filteredDecks.length > 0 && (
            <div className="space-y-5">
              <h2 className="font-display text-xs font-extrabold text-on-surface uppercase tracking-wider flex items-center gap-2">
                <Layers className="w-4 h-4 text-sky-500" />
                Flashcard Decks ({filteredDecks.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredDecks.map((deck) => (
                  <motion.div
                    key={deck.id}
                    whileHover={{ y: -4, scale: 1.01 }}
                    className="group bg-surface-container-lowest border border-outline-variant/40 rounded-3xl p-6 shadow-sm hover:shadow-card-hover transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-extrabold px-3 py-1 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400 uppercase tracking-wider">
                          {deck.cards.length} Flashcards
                        </span>
                        <button
                          onClick={() => deleteDeck(deck.id)}
                          title="Delete Deck"
                          className="opacity-0 group-hover:opacity-100 p-1.5 rounded-xl text-on-surface-variant hover:text-rose-500 hover:bg-rose-500/10 transition-all shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <h3 className="font-display text-base font-bold text-on-surface mt-3 line-clamp-2">
                        {deck.topic}
                      </h3>
                    </div>
 
                    <div className="mt-6 pt-4 border-t border-outline-variant/30 flex items-center justify-between">
                      <span className="text-xs text-on-surface-variant font-medium">
                        {deck.cards.filter((c) => c.status === 'mastered').length} Mastered
                      </span>
                      <Link
                        to="/flashcards"
                        className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
                      >
                        <span>Review Deck</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
 