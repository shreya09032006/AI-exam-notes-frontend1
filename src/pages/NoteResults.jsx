import React, { useState, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import html2pdf from 'html2pdf.js';
import { useAppStore } from '../store/useAppStore';
import { MermaidDiagram } from '../components/MermaidDiagram';
import { ChartRenderer } from '../components/ChartRenderer';
import { ChatWidget } from '../components/ChatWidget';
import {
  BookOpen,
  Sparkles,
  HelpCircle,
  Layers,
  ArrowLeft,
  Share2,
  Download,
  Copy,
  Check,
  Zap,
  CheckCircle2,
  FileText,
  ToggleLeft,
  ToggleRight,
  Flame,
  Loader2,
} from 'lucide-react';
 
export const NoteResults = () => {
  const { id } = useParams();
  const { notes, quizzes, flashcardDecks } = useAppStore();
  const navigate = useNavigate();
 
  const [revisionMode, setRevisionMode] = useState(false);
  const [copied, setCopied] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [pdfError, setPdfError] = useState(null);
  const pdfContentRef = useRef(null);
 
  const note = notes.find((n) => n.id === id) || notes[0];
 
  if (!note) {
    return (
      <div className="p-12 text-center space-y-4">
        <p className="text-sm text-on-surface-variant">Note guide not found.</p>
        <Link to="/dashboard" className="text-xs font-bold text-primary hover:underline">
          Return to Dashboard
        </Link>
      </div>
    );
  }
 
  const matchingQuiz = quizzes.find((q) => q.topic.includes(note.subject) || q.topic.includes(note.topic));
  const matchingDeck = flashcardDecks.find((d) => d.topic.includes(note.subject) || d.topic.includes(note.topic));
 
  const handleCopyMarkdown = () => {
    const text = `# ${note.subject} - ${note.topic}\nClass: ${note.class}\n\n${note.sections
      ?.map((s) => `## ${s.heading}\n${s.points.map((p) => `- ${p}`).join('\n')}`)
      .join('\n\n')}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
 
  // Captures the rendered note content (including charts and diagrams as
  // they visually appear) and converts it into a downloadable PDF.
  const handleDownloadPdf = async () => {
    if (!pdfContentRef.current || downloadingPdf) return;
    setDownloadingPdf(true);
    setPdfError(null);
 
    const filename = `${note.subject} - ${note.topic}`.replace(/[^a-z0-9 \-_]/gi, '').slice(0, 80) + '.pdf';
 
    try {
      await html2pdf()
        .set({
          margin: 10,
          filename,
          image: { type: 'jpeg', quality: 0.95 },
          html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff' },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
          pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
        })
        .from(pdfContentRef.current)
        .save();
    } catch (err) {
      console.error('PDF export failed:', err);
      setPdfError('Sorry, PDF export failed. Please try again.');
    } finally {
      setDownloadingPdf(false);
    }
  };
 
  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      {/* Top Controls Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-xs font-bold text-on-surface-variant hover:text-on-surface transition-colors"
        >
          <div className="w-6 h-6 rounded-lg bg-surface-container-high flex items-center justify-center">
            <ArrowLeft className="w-3.5 h-3.5" />
          </div>
          <span>Back to Library</span>
        </button>
 
        <div className="flex items-center gap-3">
          {/* Revision Mode Switch */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setRevisionMode(!revisionMode)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all border shadow-xs ${
              revisionMode
                ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30'
                : 'bg-surface-container-low text-on-surface-variant border-outline-variant/40 hover:text-on-surface'
            }`}
          >
            <Flame className="w-4 h-4 fill-amber-500" />
            <span>Revision Mode {revisionMode ? 'ON' : 'OFF'}</span>
            {revisionMode ? (
              <ToggleRight className="w-5 h-5 text-amber-500" />
            ) : (
              <ToggleLeft className="w-5 h-5 text-outline" />
            )}
          </motion.button>
 
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleCopyMarkdown}
            className="p-2.5 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest hover:bg-surface-container-low text-on-surface-variant transition-colors shadow-xs"
            title="Copy Markdown"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
          </motion.button>
 
          <motion.button
            whileHover={{ scale: downloadingPdf ? 1 : 1.05 }}
            whileTap={{ scale: downloadingPdf ? 1 : 0.95 }}
            onClick={handleDownloadPdf}
            disabled={downloadingPdf}
            className="p-2.5 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest hover:bg-surface-container-low text-on-surface-variant transition-colors shadow-xs disabled:opacity-60"
            title="Download as PDF"
          >
            {downloadingPdf ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
          </motion.button>
        </div>
      </div>
 
      {pdfError && (
        <div className="text-xs font-bold text-rose-600 bg-rose-500/10 border border-rose-500/20 rounded-2xl p-3">
          {pdfError}
        </div>
      )}
 
      {/* Everything inside this wrapper is what gets captured into the PDF */}
      <div ref={pdfContentRef}>
 
      {/* Note Header Banner */}
      <div className="bg-surface-container-lowest p-6 sm:p-8 rounded-4xl border border-outline-variant/40 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">
            {note.class}
          </span>
          <span className="text-[10px] font-bold bg-surface-container-high px-3 py-1 rounded-full text-on-surface-variant">
            {note.subject}
          </span>
          <span className="text-[10px] font-bold bg-surface-container-high px-3 py-1 rounded-full text-on-surface-variant">
            {note.mode} Mode
          </span>
          {note.difficulty && (
            <span className="text-[10px] font-extrabold px-3 py-1 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
              {note.difficulty} Yield
            </span>
          )}
        </div>
 
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight leading-snug">
          {note.topic}
        </h1>
 
        {/* Quick Action Pills to Quizzes & Flashcards */}
        <div className="pt-2 flex flex-wrap items-center gap-3">
          {matchingQuiz ? (
            <Link
              to="/quizzes"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-bold hover:bg-emerald-500/20 transition-all border border-emerald-500/20 shadow-xs"
            >
              <HelpCircle className="w-4 h-4" />
              <span>Take Topic Quiz ({matchingQuiz.totalQuestions} Qs)</span>
            </Link>
          ) : (
            <Link
              to="/quizzes"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container-high text-on-surface-variant text-xs font-bold hover:text-on-surface"
            >
              <HelpCircle className="w-4 h-4" />
              <span>Generate Quiz for Note</span>
            </Link>
          )}
 
          {matchingDeck ? (
            <Link
              to="/flashcards"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-sky-500/10 text-sky-700 dark:text-sky-300 text-xs font-bold hover:bg-sky-500/20 transition-all border border-sky-500/20 shadow-xs"
            >
              <Layers className="w-4 h-4" />
              <span>Review Flashcard Deck ({matchingDeck.cards.length} Cards)</span>
            </Link>
          ) : (
            <Link
              to="/flashcards"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container-high text-on-surface-variant text-xs font-bold hover:text-on-surface"
            >
              <Layers className="w-4 h-4" />
              <span>Generate Flashcards</span>
            </Link>
          )}
        </div>
      </div>
 
      {/* REVISION MODE VIEW */}
      <AnimatePresence mode="wait">
        {revisionMode ? (
          <motion.div
            key="revision"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-amber-500/5 border border-amber-500/20 rounded-4xl p-6 sm:p-8 space-y-6"
          >
            <div className="flex items-center gap-3 text-amber-600 dark:text-amber-400">
              <div className="w-9 h-9 rounded-2xl bg-amber-500/10 flex items-center justify-center">
                <Flame className="w-5 h-5 fill-amber-500" />
              </div>
              <h2 className="font-display text-lg font-bold">Exam Cram Revision Summary</h2>
            </div>
 
            <div className="space-y-3">
              {note.revisionSummary?.map((sum, idx) => (
                <div key={idx} className="flex items-start gap-3 p-4 bg-surface-container-lowest rounded-2xl border border-outline-variant/30 text-xs text-on-surface font-semibold shadow-xs">
                  <CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <span>{sum}</span>
                </div>
              ))}
            </div>
 
            {note.importantQuestions && note.importantQuestions.length > 0 && (
              <div className="space-y-4 pt-4 border-t border-amber-500/20">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                  Must-Memorize Exam Questions
                </h3>
                {note.importantQuestions.map((q, idx) => (
                  <div key={idx} className="bg-surface-container-lowest p-5 rounded-2xl border border-outline-variant/30 text-xs space-y-2">
                    <p className="font-bold text-on-surface">Q: {q.question}</p>
                    <p className="text-on-surface-variant bg-surface-container-low p-3.5 rounded-xl border border-outline-variant/20 font-medium">
                      <strong className="text-amber-600 dark:text-amber-400">Answer:</strong> {q.answer}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        ) : (
          /* STANDARD DETAILED VIEW */
          <motion.div
            key="detailed"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-8"
          >
            {/* Main Sections */}
            <div className="space-y-6">
              {note.sections?.map((section, idx) => (
                <div
                  key={idx}
                  className="bg-surface-container-lowest p-6 sm:p-8 rounded-4xl border border-outline-variant/40 shadow-xs space-y-4"
                >
                  <h3 className="font-display text-lg font-bold text-on-surface flex items-center gap-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-primary inline-block"></span>
                    {section.heading}
                  </h3>
                  <ul className="space-y-3 pl-2">
                    {section.points?.map((pt, pIdx) => (
                      <li key={pIdx} className="text-xs text-on-surface-variant leading-relaxed flex items-start gap-3">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary/60 shrink-0 mt-2"></span>
                        <span className="font-medium">{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
 
            {/* Interactive Diagrams Section */}
            {note.diagrams && note.diagrams.length > 0 && (
              <div className="space-y-4">
                <h3 className="font-display text-xs font-extrabold text-on-surface uppercase tracking-wider">
                  Interactive Decision Diagrams
                </h3>
                {note.diagrams.map((d, idx) => (
                  <MermaidDiagram key={idx} syntax={d.syntax} title={d.title} />
                ))}
              </div>
            )}
 
            {/* Interactive Recharts Section */}
            {note.charts && note.charts.length > 0 && (
              <div className="space-y-4">
                <h3 className="font-display text-xs font-extrabold text-on-surface uppercase tracking-wider">
                  Exam Yield Data Visualizations
                </h3>
                {note.charts.map((c, idx) => (
                  <ChartRenderer key={idx} type={c.type} title={c.title} data={c.data} />
                ))}
              </div>
            )}
 
            {/* Important Questions Section */}
            {note.importantQuestions && note.importantQuestions.length > 0 && (
              <div className="bg-surface-container-lowest p-6 sm:p-8 rounded-4xl border border-outline-variant/40 shadow-xs space-y-5">
                <h3 className="font-display text-xs font-extrabold text-rose-600 dark:text-rose-400 uppercase tracking-wider flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                  Predicted High-Yield Exam Questions
                </h3>
                <div className="space-y-4">
                  {note.importantQuestions.map((q, idx) => (
                    <div key={idx} className="bg-surface-container-low p-5 rounded-3xl border border-outline-variant/30 space-y-2.5">
                      <p className="text-xs font-bold text-on-surface">
                        Question {idx + 1}: {q.question}
                      </p>
                      <div className="text-xs text-on-surface-variant bg-surface-container-lowest p-4 rounded-2xl border border-outline-variant/20 font-medium">
                        <strong className="text-primary font-bold block mb-1">Key Answer Breakdown:</strong> {q.answer}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      </div>
 
      {/* Chat lives outside the PDF capture wrapper - it's a live feature, not export content */}
      <ChatWidget noteId={note.id} noteTopic={note.topic} />
    </div>
  );
};
 