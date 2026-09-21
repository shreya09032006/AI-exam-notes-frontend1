import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '../store/useAppStore';
import { Sparkles, BookOpen, Layers, HelpCircle, BarChart2, GitFork, ArrowRight, Loader2, CheckCircle2, ShieldAlert } from 'lucide-react';
 
export const GenerateNotes = () => {
  const [searchParams] = useSearchParams();
  const initialTopic = searchParams.get('topic') || '';
  const initialSubject = searchParams.get('subject') || '';
 
  const [subject, setSubject] = useState(initialSubject || 'Organic Chemistry');
  const [courseClass, setCourseClass] = useState(initialSubject ? '' : 'CHEM 301');
  const [topic, setTopic] = useState(initialTopic || 'Electrophilic Aromatic Substitution & Ring Activation');
  const [mode, setMode] = useState('Detailed');
  const [difficulty, setDifficulty] = useState('Critical');
 
  const [includeQuiz, setIncludeQuiz] = useState(true);
  const [includeFlashcards, setIncludeFlashcards] = useState(true);
 
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState(0);
  const [generationError, setGenerationError] = useState(null);
  const stepIntervalRef = useRef(null);
 
  const { user, generateNote, generateQuiz, generateDeck } = useAppStore();
  const navigate = useNavigate();
 
  const generationStepsText = [
    'Parsing academic syllabus parameters & course level...',
    'Extracting high-yield exam concepts & formula derivations...',
    'Generating interactive Recharts & Mermaid.js visual flows...',
    'Structuring self-test quizzes & flashcard decks...',
    'Finalizing formatted markdown guide...'
  ];
 
  // Advances the visual step indicator while the real API call is in flight.
  // Clamped so it never finishes on its own - only the actual response does that.
  const startFakeProgress = () => {
    setGenerationStep(0);
    stepIntervalRef.current = setInterval(() => {
      setGenerationStep((prev) => Math.min(prev + 1, generationStepsText.length - 2));
    }, 900);
  };
 
  const stopFakeProgress = () => {
    if (stepIntervalRef.current) {
      clearInterval(stepIntervalRef.current);
      stepIntervalRef.current = null;
    }
  };
 
  useEffect(() => () => stopFakeProgress(), []); // cleanup on unmount
 
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!topic.trim()) return;
 
    if ((user?.credits ?? 0) <= 0) {
      setGenerationError("You don't have enough credits! Please top up in Pricing or Account settings.");
      return;
    }
 
    setGenerationError(null);
    setIsGenerating(true);
    startFakeProgress();
 
    const noteResult = await generateNote({ subject, topic, courseClass, mode, difficulty });
 
    if (!noteResult.success) {
      stopFakeProgress();
      setIsGenerating(false);
      setGenerationError(noteResult.message);
      return;
    }
 
    const note = noteResult.note;
 
    // Optionally generate a grounded quiz and/or flashcard deck from the new note.
    // These run after the note so they can use its content as context; failures
    // here don't block navigation since the note itself already succeeded.
    // NOTE: we read fresh credits via getState() here rather than the `user`
    // variable above - that variable is a stale snapshot from before
    // generateNote() updated the store's credit balance, so checking it would
    // be checking the pre-deduction balance instead of the real current one.
    if (includeQuiz && (useAppStore.getState().user?.credits ?? 0) > 1) {
      await generateQuiz({ topic, difficulty: 'Medium', numQuestions: 5, noteId: note.id });
    }
    if (includeFlashcards && (useAppStore.getState().user?.credits ?? 0) > 2) {
      await generateDeck({ topic, numCards: 8, noteId: note.id });
    }
 
    stopFakeProgress();
    setGenerationStep(generationStepsText.length - 1);
    setIsGenerating(false);
    navigate(`/notes/${note.id}`);
  };
 
  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-16">
      {/* Header Banner */}
      <div className="bg-surface-container-lowest p-6 sm:p-8 rounded-4xl border border-outline-variant/40 shadow-sm space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">
          <Sparkles className="w-4 h-4" />
          <span className="text-xs font-extrabold uppercase tracking-wider">
            AI Exam Synthesis Engine
          </span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-on-surface">Generate Exam Notes & Study Guide</h1>
        <p className="text-xs text-on-surface-variant font-medium">
          Enter your course subject and topic parameters to generate structured notes, interactive diagrams, charts, and quizzes.
        </p>
      </div>
 
      {/* Main Generator Form */}
      <form onSubmit={handleFormSubmit} className="bg-surface-container-lowest p-6 sm:p-8 rounded-4xl border border-outline-variant/40 shadow-sm space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-on-surface">Subject / Domain</label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Organic Chemistry"
              className="w-full h-11 px-4 bg-surface-container-low border border-outline-variant/50 focus:border-primary focus:bg-surface-container-lowest text-on-surface text-xs font-medium rounded-2xl outline-none transition-all shadow-inner"
            />
          </div>
 
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-on-surface">Course Code / Class</label>
            <input
              type="text"
              required
              value={courseClass}
              onChange={(e) => setCourseClass(e.target.value)}
              placeholder="e.g. CHEM 301"
              className="w-full h-11 px-4 bg-surface-container-low border border-outline-variant/50 focus:border-primary focus:bg-surface-container-lowest text-on-surface text-xs font-medium rounded-2xl outline-none transition-all shadow-inner"
            />
          </div>
        </div>
 
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-on-surface">Specific Exam Topic</label>
          <input
            type="text"
            required
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. SN1 vs SN2 Mechanisms, Nucleophilic Attack, Walden Inversion"
            className="w-full h-12 px-4 bg-surface-container-low border border-outline-variant/50 focus:border-primary focus:bg-surface-container-lowest text-on-surface text-xs rounded-2xl outline-none transition-all font-bold shadow-inner"
          />
        </div>
 
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-on-surface">Study Mode</label>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="w-full h-11 px-3.5 bg-surface-container-low border border-outline-variant/50 focus:border-primary focus:bg-surface-container-lowest text-on-surface text-xs font-bold rounded-2xl outline-none transition-all"
            >
              <option value="Detailed">Detailed Guide (In-Depth)</option>
              <option value="Exam Cram">Exam Cram (High Density)</option>
              <option value="Summary Bullet">Summary Bullet Points</option>
              <option value="Concept Map">Concept Map Emphasis</option>
            </select>
          </div>
 
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-on-surface">Exam Yield Difficulty</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full h-11 px-3.5 bg-surface-container-low border border-outline-variant/50 focus:border-primary focus:bg-surface-container-lowest text-on-surface text-xs font-bold rounded-2xl outline-none transition-all"
            >
              <option value="Critical">Critical (High Exam Weight)</option>
              <option value="Moderate">Moderate (Standard)</option>
              <option value="Easy">Easy (Foundational)</option>
            </select>
          </div>
        </div>
 
        {/* Feature Toggles */}
        <div className="pt-4 border-t border-outline-variant/30 space-y-3">
          <span className="text-xs font-extrabold text-on-surface uppercase tracking-wider block">
            Synthesize Additional Study Modules
          </span>
 
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex items-center gap-3.5 p-3.5 rounded-2xl border border-outline-variant/40 bg-surface-container-low/50 opacity-80">
              <div className="w-4 h-4 rounded bg-primary flex items-center justify-center shrink-0">
                <svg className="w-3 h-3 text-white" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" /></svg>
              </div>
              <div className="text-xs">
                <span className="font-bold text-on-surface flex items-center gap-1.5">
                  <BarChart2 className="w-4 h-4 text-primary" /> Recharts Data Graphs
                </span>
                <span className="text-[11px] text-on-surface-variant">Always included • Comparative metrics & rates</span>
              </div>
            </div>
 
            <div className="flex items-center gap-3.5 p-3.5 rounded-2xl border border-outline-variant/40 bg-surface-container-low/50 opacity-80">
              <div className="w-4 h-4 rounded bg-primary flex items-center justify-center shrink-0">
                <svg className="w-3 h-3 text-white" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" /></svg>
              </div>
              <div className="text-xs">
                <span className="font-bold text-on-surface flex items-center gap-1.5">
                  <GitFork className="w-4 h-4 text-primary" /> Mermaid.js Flowcharts
                </span>
                <span className="text-[11px] text-on-surface-variant">Always included • Decision trees & pathways</span>
              </div>
            </div>
 
            <label className="flex items-center gap-3.5 p-3.5 rounded-2xl border border-outline-variant/40 hover:bg-surface-container-low cursor-pointer transition-all">
              <input
                type="checkbox"
                checked={includeQuiz}
                onChange={(e) => setIncludeQuiz(e.target.checked)}
                className="w-4 h-4 rounded text-primary focus:ring-primary accent-primary"
              />
              <div className="text-xs">
                <span className="font-bold text-on-surface flex items-center gap-1.5">
                  <HelpCircle className="w-4 h-4 text-primary" /> Interactive Quiz Deck
                </span>
                <span className="text-[11px] text-on-surface-variant">Multiple choice self-tests</span>
              </div>
            </label>
 
            <label className="flex items-center gap-3.5 p-3.5 rounded-2xl border border-outline-variant/40 hover:bg-surface-container-low cursor-pointer transition-all">
              <input
                type="checkbox"
                checked={includeFlashcards}
                onChange={(e) => setIncludeFlashcards(e.target.checked)}
                className="w-4 h-4 rounded text-primary focus:ring-primary accent-primary"
              />
              <div className="text-xs">
                <span className="font-bold text-on-surface flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-primary" /> 3D Flip Flashcards
                </span>
                <span className="text-[11px] text-on-surface-variant">Spaced repetition cards</span>
              </div>
            </label>
          </div>
        </div>
 
        {generationError && (
          <div className="text-xs font-bold text-rose-600 bg-rose-500/10 border border-rose-500/20 rounded-2xl p-4 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{generationError}</span>
          </div>
        )}
 
        {/* Submit Button */}
        <div className="pt-2">
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            type="submit"
            disabled={isGenerating}
            className="w-full h-13 rounded-2xl bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary-dark text-white font-bold text-xs flex items-center justify-center gap-2.5 shadow-md shadow-primary/25 transition-all disabled:opacity-50"
          >
            <Sparkles className="w-4.5 h-4.5" />
            <span>Generate Study Guide (1 Credit)</span>
          </motion.button>
        </div>
      </form>
 
      {/* Animated AI Generation Loading Overlay */}
      <AnimatePresence>
        {isGenerating && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-surface-container-lowest border border-outline-variant/40 rounded-4xl p-8 max-w-md w-full shadow-2xl text-center space-y-6 relative overflow-hidden"
            >
              <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border-4 border-primary/20 border-t-primary animate-spin"></div>
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-primary to-primary-dark text-white flex items-center justify-center shadow-glow-sm">
                  <Sparkles className="w-6 h-6 animate-pulse" />
                </div>
              </div>
 
              <div>
                <h3 className="font-display text-xl font-bold text-on-surface">Synthesizing AI Exam Guide</h3>
                <p className="text-xs text-on-surface-variant mt-1 font-medium">Please wait while our models parse your topic parameters.</p>
              </div>
 
              {/* Progress Bar */}
              <div className="w-full bg-surface-container-high h-2.5 rounded-full overflow-hidden">
                <motion.div
                  className="bg-gradient-to-r from-primary to-violet-500 h-full"
                  animate={{ width: `${((generationStep + 1) / generationStepsText.length) * 100}%` }}
                  transition={{ duration: 0.4 }}
                />
              </div>
 
              <div className="space-y-3 text-left">
                {generationStepsText.map((stepMsg, idx) => {
                  const isPassed = idx < generationStep;
                  const isCurrent = idx === generationStep;
                  return (
                    <div key={idx} className="flex items-center gap-3 text-xs">
                      {isPassed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      ) : isCurrent ? (
                        <Loader2 className="w-4 h-4 text-primary animate-spin shrink-0" />
                      ) : (
                        <div className="w-4 h-4 rounded-full border border-outline-variant/50 shrink-0"></div>
                      )}
                      <span className={isCurrent ? 'font-bold text-primary' : isPassed ? 'text-on-surface font-medium' : 'text-outline font-medium'}>
                        {stepMsg}
                      </span>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
 