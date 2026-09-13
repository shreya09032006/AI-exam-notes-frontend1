import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '../store/useAppStore';
import { QuizViewer } from '../components/QuizViewer';
import { HelpCircle, Plus, Sparkles, Award, Play, CheckCircle2, RotateCcw, X, Loader2 } from 'lucide-react';
 
export const QuizPage = () => {
  const { quizzes, generateQuiz, submitQuiz, user } = useAppStore();
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [showGeneratorModal, setShowGeneratorModal] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState(null);
 
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('Hard');
  const [numQuestions, setNumQuestions] = useState(3);
 
  const handleCreateQuiz = async (e) => {
    e.preventDefault();
    if (!topic.trim()) return;
 
    if ((user?.credits ?? 0) <= 0) {
      setGenError("Insufficient credits! Please top up.");
      return;
    }
 
    setGenError(null);
    setIsGenerating(true);
    const result = await generateQuiz({ topic, difficulty, numQuestions: Number(numQuestions) });
    setIsGenerating(false);
 
    if (result.success) {
      setShowGeneratorModal(false);
      setActiveQuiz(result.quiz);
      setTopic('');
    } else {
      setGenError(result.message);
    }
  };
 
  // QuizViewer calls this with the array of selected option indices once the user finishes
  const handleQuizFinish = async (answers) => {
    if (!activeQuiz) return;
    await submitQuiz(activeQuiz.id, answers);
  };
 
  return (
    <div className="space-y-8 pb-20">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface-container-lowest p-6 sm:p-8 rounded-4xl border border-outline-variant/40 shadow-sm">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mb-2 border border-emerald-500/20">
            <HelpCircle className="w-4 h-4" />
            <span className="text-xs font-extrabold uppercase tracking-wider">
              Self-Assessment Quiz Engine
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-on-surface">Interactive Exam Quizzes</h1>
          <p className="text-xs text-on-surface-variant font-medium mt-1">
            Test your concept mastery with instant right/wrong feedback and detailed answer explanations.
          </p>
        </div>
 
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowGeneratorModal(true)}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>+ Generate Quiz</span>
        </motion.button>
      </div>
 
      {/* Active Quiz Runner */}
      {activeQuiz ? (
        <div className="bg-surface-container-lowest p-6 sm:p-8 rounded-4xl border border-emerald-500/30 shadow-md space-y-4">
          <div className="flex justify-end">
            <button
              onClick={() => setActiveQuiz(null)}
              className="text-xs text-on-surface-variant hover:text-on-surface flex items-center gap-1.5 bg-surface-container-low px-3.5 py-1.5 rounded-full border border-outline-variant/30 font-bold"
            >
              <X className="w-4 h-4" />
              <span>Close Quiz Runner</span>
            </button>
          </div>
          <QuizViewer quiz={activeQuiz} onFinish={handleQuizFinish} />
        </div>
      ) : (
        /* Quizzes Grid */
        <div className="space-y-4">
          <h2 className="font-display text-base font-bold text-on-surface text-center">Available Quiz Decks</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {quizzes.map((q) => (
              <motion.div
                key={q.id}
                whileHover={{ y: -4, scale: 1.01 }}
                className="bg-surface-container-lowest border border-outline-variant/40 hover:border-emerald-500/50 rounded-3xl p-6 shadow-sm hover:shadow-card-hover transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="text-[10px] font-extrabold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 uppercase tracking-wider">
                      {q.difficulty}
                    </span>
                    <span className="text-xs font-bold text-on-surface-variant">
                      {q.totalQuestions} Questions
                    </span>
                  </div>
 
                  <h3 className="font-display text-base font-bold text-on-surface leading-snug line-clamp-2">
                    {q.topic}
                  </h3>
                </div>
 
                <div className="mt-6 pt-4 border-t border-outline-variant/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-xs text-on-surface-variant font-medium">
                    {q.score !== null && q.score !== undefined ? (
                      <>Score: <strong className="text-on-surface font-bold">{q.score}/{q.totalQuestions}</strong></>
                    ) : (
                      'Not attempted yet'
                    )}
                  </div>
 
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setActiveQuiz(q)}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-all"
                  >
                    <Play className="w-3.5 h-3.5 fill-white" />
                    <span>Start Quiz</span>
                  </motion.button>
                </div>
              </motion.div>
            ))}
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
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                  <HelpCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-on-surface">Generate Quiz Deck</h3>
                  <p className="text-xs text-on-surface-variant mt-0.5 font-medium">Synthesize multiple choice questions.</p>
                </div>
              </div>
 
              <form onSubmit={handleCreateQuiz} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-on-surface">Quiz Topic</label>
                  <input
                    type="text"
                    required
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g. Organic Chemistry Reactions"
                    className="w-full h-11 px-4 bg-surface-container-low border border-outline-variant/50 focus:border-emerald-500 text-on-surface text-xs font-medium rounded-2xl outline-none"
                  />
                </div>
 
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-on-surface">Difficulty</label>
                    <select
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value)}
                      className="w-full h-11 px-3.5 bg-surface-container-low border border-outline-variant/50 focus:border-emerald-500 text-on-surface text-xs font-bold rounded-2xl outline-none"
                    >
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                    </select>
                  </div>
 
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-on-surface">Questions Count</label>
                    <select
                      value={numQuestions}
                      onChange={(e) => setNumQuestions(e.target.value)}
                      className="w-full h-11 px-3.5 bg-surface-container-low border border-outline-variant/50 focus:border-emerald-500 text-on-surface text-xs font-bold rounded-2xl outline-none"
                    >
                      <option value="3">3 Questions</option>
                      <option value="5">5 Questions</option>
                      <option value="10">10 Questions</option>
                    </select>
                  </div>
                </div>
 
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
                    className="flex-1 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition-all active:scale-95"
                  >
                    Generate (1 Credit)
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
 