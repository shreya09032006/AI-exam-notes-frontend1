import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, HelpCircle, ArrowRight, RotateCcw, Award, Sparkles } from 'lucide-react';
 
export const QuizViewer = ({ quiz, onFinish }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showExplanation, setShowExplanation] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
 
  if (!quiz || !quiz.questions || quiz.questions.length === 0) {
    return (
      <div className="p-8 text-center bg-surface-container-low rounded-3xl border border-outline-variant/40">
        <p className="text-sm text-on-surface-variant">No questions in this quiz.</p>
      </div>
    );
  }
 
  const currentQ = quiz.questions[currentIndex];
  const totalQ = quiz.questions.length;
  const currentSelected = selectedAnswers[currentIndex];
  const isAnswered = currentSelected !== undefined;
 
  const handleSelectOption = (idx) => {
    if (isAnswered) return;
    setSelectedAnswers((prev) => ({ ...prev, [currentIndex]: idx }));
    setShowExplanation(true);
  };
 
  const handleNextQuestion = () => {
    setShowExplanation(false);
    if (currentIndex + 1 < totalQ) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setIsCompleted(true);
      // Build the ordered answers array (one selected index per question) and
      // hand it to the parent, which submits it to the backend for real,
      // server-verified scoring and persistence.
      const orderedAnswers = quiz.questions.map((_, i) => selectedAnswers[i] ?? -1);
      if (onFinish) onFinish(orderedAnswers);
    }
  };
 
  const handleRestart = () => {
    setSelectedAnswers({});
    setCurrentIndex(0);
    setShowExplanation(false);
    setIsCompleted(false);
  };
 
  // Render Completed Score Summary Screen
  if (isCompleted) {
    let finalScore = 0;
    quiz.questions.forEach((q, i) => {
      if (selectedAnswers[i] === q.correctAnswerIndex) finalScore += 1;
    });
    const percentage = Math.round((finalScore / totalQ) * 100);
 
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-xl mx-auto bg-surface-container-lowest border border-outline-variant/40 rounded-4xl p-8 shadow-xl text-center space-y-6"
      >
        <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 text-white mx-auto flex items-center justify-center shadow-glow-sm">
          <Award className="w-10 h-10 stroke-[2.5]" />
        </div>
 
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            Quiz Completed!
          </span>
          <h2 className="font-display text-2xl font-bold text-on-surface mt-1">{quiz.topic}</h2>
          <p className="text-xs text-on-surface-variant mt-1">Difficulty: {quiz.difficulty}</p>
        </div>
 
        {/* Score Ring Display */}
        <div className="bg-surface-container-low p-6 rounded-3xl flex flex-col items-center justify-center max-w-xs mx-auto border border-outline-variant/30 shadow-inner">
          <div className="text-5xl font-extrabold text-on-surface font-display">
            {finalScore} <span className="text-2xl text-on-surface-variant font-normal">/ {totalQ}</span>
          </div>
          <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-1.5">
            {percentage}% Mastered
          </div>
          <p className="text-xs text-on-surface-variant mt-2 font-medium">
            {percentage >= 80 ? '🎉 Outstanding retention! You are exam-ready.' : percentage >= 50 ? '👍 Solid progress. Review flagged questions.' : '⚡ Re-read the revision summary and retry.'}
          </p>
        </div>
 
        <div className="flex items-center justify-center gap-3 pt-2">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleRestart}
            className="px-6 py-3 rounded-2xl border border-outline-variant/60 hover:bg-surface-container-high text-on-surface text-xs font-bold flex items-center gap-2 transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Retake Quiz</span>
          </motion.button>
        </div>
      </motion.div>
    );
  }
 
  // Active Question Runner UI
  return (
    <div className="max-w-2xl lg:max-w-3xl xl:max-w-4xl mx-auto space-y-6">
      {/* Header Info */}
      <div className="flex items-center justify-between bg-surface-container-lowest p-5 rounded-3xl border border-outline-variant/40 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold shrink-0">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Self-Assessment Quiz
            </span>
            <h2 className="font-display text-base font-bold text-on-surface">{quiz.topic}</h2>
          </div>
        </div>
        <div className="text-xs font-extrabold bg-surface-container-high px-3.5 py-1.5 rounded-full text-on-surface">
          Q {currentIndex + 1} of {totalQ}
        </div>
      </div>
 
      {/* Progress Bar */}
      <div className="w-full bg-surface-container-high h-2.5 rounded-full overflow-hidden">
        <motion.div
          className="bg-emerald-500 h-full"
          animate={{ width: `${((currentIndex + 1) / totalQ) * 100}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>
 
      {/* Question Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
          className="bg-surface-container-lowest border border-outline-variant/40 rounded-4xl p-8 shadow-sm space-y-6"
        >
          <h3 className="font-display text-lg sm:text-xl font-bold text-on-surface leading-snug">
            {currentQ.question}
          </h3>
 
          {/* Multiple Choice Options */}
          <div className="space-y-3">
            {currentQ.options.map((option, idx) => {
              const isChosen = currentSelected === idx;
              const isCorrect = idx === currentQ.correctAnswerIndex;
              let optionStyles = 'border-outline-variant/50 hover:border-primary/50 bg-surface-container-low text-on-surface';
 
              if (isAnswered) {
                if (isCorrect) {
                  optionStyles = 'border-emerald-500 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200 font-bold shadow-xs';
                } else if (isChosen && !isCorrect) {
                  optionStyles = 'border-rose-500 bg-rose-500/10 text-rose-800 dark:text-rose-200 font-bold shadow-xs';
                } else {
                  optionStyles = 'border-outline-variant/30 opacity-50 text-on-surface-variant';
                }
              }
 
              return (
                <motion.button
                  key={idx}
                  whileHover={!isAnswered ? { scale: 1.01 } : {}}
                  whileTap={!isAnswered ? { scale: 0.99 } : {}}
                  disabled={isAnswered}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full p-5 rounded-2xl border text-left text-xs sm:text-sm transition-all flex items-center justify-between gap-4 ${optionStyles}`}
                >
                  <div className="flex items-center gap-3.5">
                    <span className="w-8 h-8 rounded-xl bg-surface-container-highest flex items-center justify-center font-bold text-xs shrink-0">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="font-medium">{option}</span>
                  </div>
 
                  {isAnswered && isCorrect && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  )}
                  {isAnswered && isChosen && !isCorrect && (
                    <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                  )}
                </motion.button>
              );
            })}
          </div>
 
          {/* Instant Feedback & Explanation */}
          {showExplanation && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-5 rounded-2xl border text-xs leading-relaxed space-y-1.5 ${
                currentSelected === currentQ.correctAnswerIndex
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-200'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-800 dark:text-rose-200'
              }`}
            >
              <div className="font-bold flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                {currentSelected === currentQ.correctAnswerIndex ? 'Correct Answer!' : 'Incorrect'}
              </div>
              <p className="opacity-90">{currentQ.explanation}</p>
            </motion.div>
          )}
 
          {/* Next Question Trigger */}
          {isAnswered && (
            <div className="flex justify-end pt-2">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleNextQuestion}
                className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-2 shadow-md shadow-emerald-600/20 transition-all"
              >
                <span>{currentIndex + 1 === totalQ ? 'Finish Quiz' : 'Next Question'}</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
 